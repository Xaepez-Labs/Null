import { Experiment, Review, User } from '@prisma/client';

export type ExperimentDTO = Experiment;

// Review might include the related experiment data
export type ReviewWithExperiment = Review & {
  experiment: Experiment;
};

export type UserProfileDTO = {
  user: User & {
    experiments: ExperimentDTO[];
  };
  reviews: ReviewWithExperiment[];
};
