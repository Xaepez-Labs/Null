import { ethers } from 'ethers';
import { prisma } from '@/lib/db';

export class PollingIndexer {
    
    // Addresses
    static NULL_PROTOCOL = process.env.NEXT_PUBLIC_NULL_PROTOCOL_ADDRESS || "";
    static PEER_REVIEW = process.env.NEXT_PUBLIC_PEER_REVIEW_ADDRESS || "";

    // ABIs
    static PROTOCOL_ABI = [
        "event HypothesisRegistered(uint256 indexed experimentId, address indexed researcher, bytes32 commitHash)",
        "event RewardMinted(uint256 indexed experimentId, address indexed researcher, uint256 amount)"
    ];

    static REVIEW_ABI = [
        "event ReviewersAssigned(uint256 indexed experimentId, address[] reviewers)",
        "event ReviewCommitted(uint256 indexed experimentId, address indexed reviewer, bytes32 commitHash)",
        "event ReviewRevealed(uint256 indexed experimentId, address indexed reviewer, bool approved)"
    ];

    static BOUNTY_ABI = [
        "event BountyCreated(uint256 indexed id, address indexed creator, string description, uint256 amount)",
        "event BountyClaimed(uint256 indexed id, address indexed claimer, uint256 experimentId, uint256 amount)"
    ];

    static BOUNTY_ADDRESS = process.env.NEXT_PUBLIC_RESEARCH_BOUNTY_ADDRESS || "";

    static async syncEvents(providerUrl: string) {
        if (!this.NULL_PROTOCOL || !this.PEER_REVIEW) return { success: false, error: "Missing contract addresses" };
        
        try {
            // Note: In production use JsonRpcProvider
            // Here we might be limited if no env var, but logic stands.
            const provider = new ethers.JsonRpcProvider(providerUrl);
            
            // 1. Sync Experiments
            const protocol = new ethers.Contract(this.NULL_PROTOCOL, this.PROTOCOL_ABI, provider);
            // Fetch last 1000 blocks or from lastIndexedBlock
            const experimentEvents = await protocol.queryFilter("HypothesisRegistered", -1000);
            
            for (const event of experimentEvents) {
                if ('args' in event) {
                    const { experimentId, researcher, commitHash } = event.args;
                    const chainId = experimentId.toString(); // Store as String
                    
                    // Upsert Experiment
                    // We assume title/desc came from off-chain submission, 
                    // if not found we create a placeholder waiting for metadata
                    const exists = await prisma.experiment.findUnique({ where: { chainExperimentId: chainId }});
                    if (!exists) {
                        await prisma.experiment.create({
                            data: {
                                chainExperimentId: chainId,
                                title: `On-Chain Experiment #${chainId}`,
                                description: `Imported from chain. Hash: ${commitHash}`,
                                hypothesis: "Pending metadata...",
                                expectedOutcome: "Pending...",
                                sampleSize: "Pending...",
                                methodology: "Pending...",
                                researcherWallet: researcher, // We need a User
                                status: "PENDING",
                                researcher: {
                                    connectOrCreate: {
                                        where: { walletAddress: researcher },
                                        create: { walletAddress: researcher }
                                    }
                                }
                            }
                        });
                    }
                }
            }

            // 2. Sync Reviews
            const review = new ethers.Contract(this.PEER_REVIEW, this.REVIEW_ABI, provider);
            const assignEvents = await review.queryFilter("ReviewersAssigned", -1000);

            for (const event of assignEvents) {
                if ('args' in event) {
                    const { experimentId, reviewers } = event.args;
                    const chainId = experimentId.toString();
                    
                    // Find experiment DB ID
                    const exp = await prisma.experiment.findUnique({ where: { chainExperimentId: chainId }});
                    if (exp) {
                        for (const reviewer of reviewers) {
                            // Find/Create User
                            await prisma.user.upsert({
                                where: { walletAddress: reviewer },
                                update: {},
                                create: { walletAddress: reviewer }
                            });

                            // Create Review
                            const existingReview = await prisma.review.findFirst({
                                where: { experimentId: exp.id, reviewerWallet: reviewer }
                            });

                            if (!existingReview) {
                                await prisma.review.create({
                                    data: {
                                        experimentId: exp.id,
                                        reviewerWallet: reviewer,
                                        status: "ASSIGNED"
                                    }
                                });

                                // Create Notification for Reviewer
                                const user = await prisma.user.findUnique({ where: { walletAddress: reviewer }});
                                if (user) {
                                    await prisma.notification.create({
                                        data: {
                                            userId: user.id,
                                            message: `You have been assigned to review experiment #${chainId}`,
                                            type: "ASSIGNMENT"
                                        }
                                    });
                                }
                            }
                        }
                    }
                }
            }

            // 3. Sync Bounties
            let bountyCount = 0;
            if (this.BOUNTY_ADDRESS) {
                const bountyContract = new ethers.Contract(this.BOUNTY_ADDRESS, this.BOUNTY_ABI, provider);
                const bountyEvents = await bountyContract.queryFilter("BountyCreated", -1000);
                
                for (const event of bountyEvents) {
                    if ('args' in event) {
                        const { id, creator, description, amount } = event.args;
                        const bountyId = Number(id);
                        
                        await prisma.bounty.upsert({
                            where: { id: bountyId },
                            update: {},
                            create: {
                                id: bountyId,
                                creatorWallet: creator,
                                description: description,
                                amount: amount.toString(),
                                claimed: false
                            }
                        });
                        bountyCount++;
                    }
                }
            }

            return { success: true, indexed: experimentEvents.length + assignEvents.length + bountyCount };

        } catch (error: unknown) {
            console.error("Indexing failed:", error);
            const msg = error instanceof Error ? error.message : String(error);
            return { success: false, error: msg };
        }
    }
}
