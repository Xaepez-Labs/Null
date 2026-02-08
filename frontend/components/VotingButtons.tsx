'use client';

import React, { useOptimistic, useTransition } from 'react';
import { Proposal, Vote } from '@prisma/client';
import { recordVoteAction } from '../actions/governanceActions';
import { ethers } from 'ethers';
import { useWallet } from '@/lib/context/WalletContext';

type ProposalWithVotes = Proposal & { votes: Vote[] };

export default function VotingButtons({ proposal }: { proposal: ProposalWithVotes }) {
    const { signer, address } = useWallet();
    const [isPending, startTransition] = useTransition();

    const [optimisticVotes, addOptimisticVote] = useOptimistic(
        proposal.votes,
        (state, newVote: Vote) => [...state, newVote]
    );

    const handleVote = async (support: boolean) => {
        if (!signer || !address) return alert("Connect Wallet");

        // Optimistic Update
        const tempVote: Vote = {
            id: 'temp-' + Date.now(),
            proposalId: proposal.id,
            voterWallet: address,
            support: support,
            weight: 1, // Simulated weight
            createdAt: new Date()
        };

        startTransition(async () => {
            addOptimisticVote(tempVote);
            try {
                // Blockchain
                const contractAddress = process.env.NEXT_PUBLIC_SCIENCE_DAO_ADDRESS || "";
                const abi = ["function vote(uint256, bool) external"]; 
                const contract = new ethers.Contract(contractAddress, abi, signer);
                const tx = await contract.vote(proposal.id, support);
                await tx.wait();

                // DB
                await recordVoteAction(proposal.id, address, support, 1);
            } catch (e: any) {
                alert("Vote Failed: " + e.message);
                // In a real app, we'd revert the optimistic update here (Next.js handles this on revalidation failure usually)
            }
        });
    };

    const votesFor = optimisticVotes.filter(v => v.support).length;
    const votesAgainst = optimisticVotes.filter(v => !v.support).length;

    return (
        <div className="flex gap-4 items-center">
            <button 
                onClick={() => handleVote(true)} 
                disabled={isPending}
                className="bg-green-100 text-green-800 px-3 py-1 rounded hover:bg-green-200 disabled:opacity-50"
            >
                Vote FOR ({votesFor})
            </button>
            <button 
                onClick={() => handleVote(false)} 
                disabled={isPending}
                className="bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 disabled:opacity-50"
            >
                Vote AGAINST ({votesAgainst})
            </button>
            {isPending && <span className="text-xs text-gray-500 animate-pulse">Syncing...</span>}
        </div>
    );
}
