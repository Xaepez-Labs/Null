'use server';

import { ExperimentService } from '@/lib/services/experimentService';

export async function getUserProfileAction(walletAddress: string) {
  try {
    const user = await ExperimentService.getUserProfile(walletAddress);
    const reviews = await ExperimentService.getUserReviews(walletAddress);
    
    return { success: true, data: { user, reviews } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch profile' };
  }
}
