import { prisma } from '@/lib/db';

export class GovernanceService {

  static async createProposal(id: number, proposer: string, description: string) {
    try {
      return await prisma.proposal.create({
        data: {
          id, // Explicitly set ID to match chain
          proposerWallet: proposer,
          description
        }
      });
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  static async recordVote(proposalId: number, voter: string, support: boolean, weight: number) {
    try {
      return await prisma.vote.create({
        data: {
            proposalId,
            voterWallet: voter,
            support,
            weight
        }
      });
    } catch (e) {
      console.error(e);
      return null;
    }
  }

  static async getProposals() {
    try {
        return await prisma.proposal.findMany({
            include: { votes: true },
            orderBy: { createdAt: 'desc' }
        });
    } catch (e) {
        console.error(e);
        return [];
    }
  }
}
