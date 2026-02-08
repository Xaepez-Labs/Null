'use server';

import { ExperimentService } from '@/lib/services/experimentService';

export async function getExperimentsNeedingReviewAction() {
  try {
    const experiments = await ExperimentService.getExperimentsNeedingReview();
    return { success: true, data: experiments };
  } catch (error) {
    return { success: false, error: 'Failed to fetch experiments' };
  }
}

export async function getReviewerCandidatesAction(excludeResearcherId: string) {
  try {
    const candidates = await ExperimentService.getReviewerCandidates(excludeResearcherId);
    return { success: true, data: candidates };
  } catch (error) {
    return { success: false, error: 'Failed to fetch candidates' };
  }
}
