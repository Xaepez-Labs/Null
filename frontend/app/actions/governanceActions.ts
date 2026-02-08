'use server';

import { GovernanceService } from '@/lib/services/governanceService';
import { revalidatePath } from 'next/cache';
import { ProposalSchema, VoteSchema } from '@/lib/validation/schemas';

export async function createProposalAction(id: number, proposer: string, description: string) {
    const parsed = ProposalSchema.safeParse({ id, proposer, description });
    if (!parsed.success) throw new Error("Invalid proposal data");
    
    await GovernanceService.createProposal(parsed.data.id, parsed.data.proposer, parsed.data.description);
    revalidatePath('/governance');
}

export async function recordVoteAction(proposalId: number, voter: string, support: boolean, weight: number) {
    const parsed = VoteSchema.safeParse({ proposalId, voter, support, weight });
    if (!parsed.success) throw new Error("Invalid vote data");

    await GovernanceService.recordVote(parsed.data.proposalId, parsed.data.voter, parsed.data.support, parsed.data.weight);
    revalidatePath('/governance');
}

export async function getProposalsAction() {
    const data = await GovernanceService.getProposals();
    return { success: true, data };
}
