export type SavingsMilestone = {
  id: string;
  /** Progress ratio 0–1 required. */
  at: number;
  rewardName: string;
  claimed: boolean;
};

export type SavingsState = {
  goalLabel: string;
  goalAmount: number;
  savedAmount: number;
  currency: string;
  milestones: SavingsMilestone[];
};
