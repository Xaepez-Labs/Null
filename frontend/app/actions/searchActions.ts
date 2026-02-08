'use server';

import { ExperimentService } from '@/lib/services/experimentService';
import { ExperimentDTO } from '@/lib/types/dto';

export async function searchExperimentsAction(query?: string, status?: string) {
  try {
    const results = await ExperimentService.searchExperiments(query, status);
    return { success: true, data: results as unknown as ExperimentDTO[] };
  } catch (error) {
    return { success: false, error: 'Failed to search experiments' };
  }
}
