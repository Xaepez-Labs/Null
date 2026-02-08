import { z } from 'zod';

export const ExperimentSchema = z.object({
  hypothesis: z.string().min(10, "Hypothesis must be at least 10 characters").max(5000),
  expectedOutcome: z.string().min(5, "Expected outcome is required").max(2000),
  sampleSize: z.string().min(1, "Sample size is required"),
  methodology: z.string().min(20, "Methodology must be detailed").max(10000),
  researcherWallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address"),
  chainExperimentId: z.string().optional()
});

export const ProposalSchema = z.object({
  id: z.number(),
  proposer: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address"),
  description: z.string().min(5, "Description too short").max(1000)
});

export const VoteSchema = z.object({
  proposalId: z.number(),
  voter: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address"),
  support: z.boolean(),
  weight: z.number().min(1)
});
