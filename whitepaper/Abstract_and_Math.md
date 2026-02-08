# Abstract: The Economic Value of Negative Knowledge

## Introduction

In the current scientific paradigm, "positive results" (experiments that prove a hypothesis) are disproportionately rewarded with publication, tenure, and grants. "Negative results" (experiments that disprove a hypothesis) are often discarded, leading to the "file drawer problem." This creates a systemic inefficiency: global resources are wasted repeating failed experiments simply because the failure was never recorded.

Null Protocol proposes a decentralized economic system that incentivizes the recording of negative results. By treating "failed" experiments as valuable data points, we can prevent redundancy and accelerate scientific discovery. We introduce a mechanism where a negative result, verified through a commit-reveal peer review process, is rewarded more highly than a standard positive result, reflecting its scarcity and utility in guiding future research.

## Mathematical Model

The economic incentive is governed by the **Null Reward Function**. The reward $R$ for a verified experiment is calculated as follows:

$$
R = B \times C \times F
$$

Where:
- $B$ is the **Base Reward**, a constant determined by protocol governance.
- $C$ is the **Complexity Score**, derived from the staked amount and the reputation of the researcher (h-index).
- $F$ is the **Failure Multiplier** (or Rarity of Failure).

### The Failure Multiplier ($F$)

To incentivize the publication of negative results, the protocol defines $F$ based on the result type:

$$
F = \begin{cases} 
2 & \text{if Result is NULL (Negative)} \\
1 & \text{if Result is POSITIVE} 
\end{cases}
$$

Thus, a rigorously conducted experiment that yields a negative result rewards the researcher with double the tokens of a positive result, directly combating publication bias.

### slashing Condition

If the peer review process determines the methodology was flawed or the data manipulated:

$$
\text{Stake}_{\text{slashed}} = \text{Stake}_{\text{total}} \times 100\%
$$

This ensures that only high-quality, honest research is incentivized, regardless of the outcome.
