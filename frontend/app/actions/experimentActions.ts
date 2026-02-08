'use server';

import { ExperimentService, CreateExperimentInput } from '@/lib/services/experimentService';
import { revalidatePath } from 'next/cache';
import { ExperimentSchema } from '@/lib/validation/schemas';
import { IPFSService } from '@/lib/storage/ipfsService';
import { AnalysisService } from '@/lib/ai/analysisService';

export async function submitExperimentAction(formData: FormData) {
  const hypothesis = formData.get('hypothesis') as string;
  const expectedOutcome = formData.get('expectedOutcome') as string;
  const sampleSize = formData.get('sampleSize') as string;
  const methodology = formData.get('methodology') as string;
  const chainIdStr = formData.get('chainExperimentId') as string;
  // In a real app, verify signature or session. Here we trust the client-provided wallet for the MVP demo flow.
  const researcherWallet = formData.get('researcherWallet') as string; 

  const inputRaw = {
    hypothesis,
    expectedOutcome,
    sampleSize,
    methodology,
    researcherWallet,
    chainExperimentId: chainIdStr || undefined
  };

  // Validate Input
  const parsed = ExperimentSchema.safeParse(inputRaw);
  if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map(e => e.message).join(", ") };
  }

  try {
    // Upload Methodology to IPFS
    const cid = await IPFSService.uploadToIPFS({
        methodology: parsed.data.methodology,
        hypothesis: parsed.data.hypothesis,
        expectedOutcome: parsed.data.expectedOutcome,
        sampleSize: parsed.data.sampleSize
    });

    // Update input with CID (in a real app, we might store CID in ipfsLink and keep text for indexing)
    // For now, we continue to save text to DB for searchability, but return CID for Chain.
    
    // AI Analysis
    const analysis = await AnalysisService.analyzeHypothesis(parsed.data.hypothesis, parsed.data.methodology);

    // Create Experiment with Analysis
    const experiment = await ExperimentService.createExperiment({
        ...parsed.data,
        aiAnalysis: JSON.stringify(analysis)
    });
    
    // We return the CID so the frontend can use it for the blockchain tx
    revalidatePath('/dashboard');
    return { success: true, data: { ...experiment, ipfsCid: cid } };
  } catch (error) {
    return { success: false, error: 'Failed to create experiment' };
  }
}

export async function getExperimentsAction() {
  try {
    const experiments = await ExperimentService.getExperiments();
    return { success: true, data: experiments };
  } catch (error) {
    return { success: false, error: 'Failed to fetch experiments' };
  }
}

export async function getPendingReviewsAction(walletAddress: string) {
  try {
    const reviews = await ExperimentService.getPendingReviews(walletAddress);
    return { success: true, data: reviews };
  } catch (error) {
    return { success: false, error: 'Failed to fetch pending reviews' };
  }
}

// Helper to simulate indexing for the demo
export async function simulateReviewerAssignmentAction(experimentId: string, walletAddress: string) {
  try {
    await ExperimentService.assignReviewer(experimentId, walletAddress);
    revalidatePath('/review');
    return { success: true };
  } catch (error) {
    return { success: false, error: 'Failed to assign reviewer' };
  }
}

import { ethers } from 'ethers';

// Helper to sync on-chain score to DB (Simulating Indexer)
export async function syncScienceScoreAction(walletAddress: string) {
  try {
     // In a real env, use env var for contract address
     const contractAddress = "0xPeerReviewAddress"; 
     
     // 1. Fetch from Chain
     // We need a provider. For server-side, we usually use JsonRpcProvider with an RPC URL.
     // Since we don't have a real RPC here, we will Mock the read for the demo 
     // based on the logic we just implemented (researcher gets +10, reviewer +1).
     
     // MOCK LOGIC for Zero Tolerance Demo (since we can't hit a real chain)
     // In production:
     // const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
     // const contract = new ethers.Contract(contractAddress, ["function scienceScore(address) view returns (uint256)"], provider);
     // const score = await contract.scienceScore(walletAddress);
     
     // Simulating the update based on previous actions
     const score = 10; // Assume they completed one experiment

     // 2. Update DB
     const prisma = new (require('@prisma/client').PrismaClient)();
     await prisma.user.update({
        where: { walletAddress: walletAddress },
        data: { scienceScore: Number(score) }
     });

     revalidatePath('/leaderboard');
     return { success: true, score: Number(score) };

  } catch (error) {
     console.error(error);
     return { success: false, error: 'Failed to sync score' };
  }
}
