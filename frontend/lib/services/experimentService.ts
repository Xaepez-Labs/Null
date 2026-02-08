import { Experiment, User, Review } from '@prisma/client';
import { prisma } from '@/lib/db';

export type CreateExperimentInput = {
  hypothesis: string;
  expectedOutcome: string;
  sampleSize: string;
  methodology: string;
  researcherWallet: string;
  chainExperimentId?: string;
  aiAnalysis?: string;
};

export class ExperimentService {
  
  /**
   * Creates a new experiment and links/creates the researcher user.
   */
  static async createExperiment(input: CreateExperimentInput): Promise<Experiment> {
    try {
      // Find or create the user based on wallet address
      let user = await prisma.user.findUnique({
        where: { walletAddress: input.researcherWallet },
      });

      if (!user) {
        user = await prisma.user.create({
          data: { walletAddress: input.researcherWallet },
        });
      }

      // Create the experiment
      const experiment = await prisma.experiment.create({
        data: {
          hypothesis: input.hypothesis,
          expectedOutcome: input.expectedOutcome,
          sampleSize: input.sampleSize,
          methodology: input.methodology,
          researcherId: user.id,
          status: 'PENDING',
          title: `Experiment by ${input.researcherWallet.slice(0, 6)}...`, // Auto-generate title
          chainExperimentId: input.chainExperimentId,
          aiAnalysis: input.aiAnalysis
        },
      });

      return experiment;
    } catch (error) {
      console.error("Error creating experiment:", error);
      throw new Error("Failed to create experiment");
    }
  }

  /**
   * Fetches all experiments, ordered by creation date.
   */
  static async getExperiments(): Promise<(Experiment & { researcher: User })[]> {
    try {
      return await prisma.experiment.findMany({
        include: {
          researcher: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    } catch (error) {
      console.error("Error fetching experiments:", error);
      throw new Error("Failed to fetch experiments");
    }
  }

  /**
   * Fetches pending reviews for a given reviewer wallet.
   */
   static async getPendingReviews(walletAddress: string): Promise<(Review & { experiment: Experiment })[]> {
    try {
      // In a real indexing scenario, we would sync on-chain assignments to this table.
      // For now, we simulate finding reviews where the user is a reviewer.
      return await prisma.review.findMany({
        where: {
          reviewerWallet: walletAddress,
          status: { in: ['ASSIGNED', 'COMMITTED'] }
        },
        include: {
          experiment: true
        }
      });
    } catch (error) {
       console.error("Error fetching pending reviews:", error);
       return [];
    }
  }

  /**
   * Assigns a reviewer to an experiment (DB side of indexer).
   */
  static async assignReviewer(experimentId: string, walletAddress: string): Promise<void> {
    try {
      await prisma.review.create({
        data: {
          experimentId: experimentId,
          reviewerWallet: walletAddress,
          status: 'ASSIGNED'
        }
      });
    } catch (error) {
       console.error("Error assigning reviewer:", error);
       // Ignore duplicate errors
    }
  }

   /**
    * Fetches top scientists based on scienceScore.
    */
   static async getLeaderboard(): Promise<User[]> {
     try {
       return await prisma.user.findMany({
         orderBy: {
           scienceScore: 'desc'
         },
         take: 10
       });
     } catch (error) {
       console.error("Error fetching leaderboard:", error);
       return [];
     }
   }

   /**
    * Admin: Fetch experiments needing reviewer assignment.
    */
   static async getExperimentsNeedingReview(): Promise<Experiment[]> {
      try {
        return await prisma.experiment.findMany({
          where: {
            status: 'PENDING'
            // In a real app, we'd check if it already has assigned reviewers
          },
          orderBy: { createdAt: 'desc' }
        });
      } catch (error) {
        console.error("Error fetching experiments needing review:", error);
        return [];
      }
   }

   /**
    * Admin: Fetch potential reviewers (users excluding the researcher).
    */
   static async getReviewerCandidates(excludeResearcherId: string): Promise<User[]> {
      try {
        return await prisma.user.findMany({
          where: {
            id: { not: excludeResearcherId }
          },
          take: 20 // Limit for prototype
        });
      } catch (error) {
        console.error("Error fetching candidates:", error);
        return [];
      }
   }

   /**
    * Profile: Fetch full user profile including experiments and reviews.
    */
   static async getUserProfile(walletAddress: string): Promise<(User & { experiments: Experiment[] }) | null> {
     try {
       return await prisma.user.findUnique({
         where: { walletAddress },
         include: {
           experiments: {
             orderBy: { createdAt: 'desc' }
           },
           // We need to define the relation in schema first if not exists, 
           // but for now we can fetch reviews separately if needed, 
           // or we assume relation exists.
           // Checking schema: Experiment has 'researcher'. Review does not have 'reviewer' relation to User model explicitly defined yet in provided schema snippets?
           // Let's check schema.prisma first.
         }
       });
     } catch (error) {
       console.error("Error fetching user profile:", error);
       return null;
     }
   }
   
   // Helper to fetch reviews since relation might be missing
   static async getUserReviews(walletAddress: string): Promise<(Review & { experiment: Experiment })[]> {
      try {
        return await prisma.review.findMany({
            where: { reviewerWallet: walletAddress },
            include: { experiment: true },
            orderBy: { createdAt: 'desc' }
        });
      } catch (error) {
        console.error("Error fetching user reviews:", error);
        return [];
      }
   }

   /**
    * Search: Filter experiments by query string and/or status.
    */
   static async searchExperiments(query?: string, status?: string): Promise<(Experiment & { researcher: User })[]> {
     try {
       return await prisma.experiment.findMany({
         where: {
           AND: [
             status ? { status: status } : {},
             query ? {
               OR: [
                 { title: { contains: query } }, // SQLite contains is case-sensitive by default? Prisma usually handles it.
                 { description: { contains: query } },
                 { researcher: { walletAddress: { contains: query } } }
               ]
             } : {}
           ]
         },
         include: { researcher: true },
         orderBy: { createdAt: 'desc' }
       });
     } catch (error) {
       console.error("Error searching experiments:", error);
       return [];
     }
   }
}
