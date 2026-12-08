export type StreakKind = 'login' | 'todo';

export type StreakMilestone = {
  id: string;
  kind: StreakKind;
  days: number;
  title: string;
  description: string;
  rewardItemId: string;
};

export type StreakState = {
  /** Days with an app open / login check-in. */
  loginDays: string[];
  /** Days with ≥1 ToDo completed. */
  todoDays: string[];
  /** Milestone ids already claimed. */
  claimedMilestoneIds: string[];
  loginStreak: number;
  todoStreak: number;
  bestLoginStreak: number;
  bestTodoStreak: number;
};
