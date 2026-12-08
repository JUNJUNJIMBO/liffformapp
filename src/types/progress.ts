export type TodoItem = {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
  completedAt?: string;
};

export type MissionKind = 'todos_completed' | 'steps';

export type MissionDef = {
  id: string;
  title: string;
  description: string;
  kind: MissionKind;
  /** Target count (todos completed lifetime, or steps today). */
  target: number;
  /** Wardrobe item unlocked on claim. */
  rewardItemId: string;
};

export type ProgressState = {
  todos: TodoItem[];
  /** Wardrobe item ids unlocked by the user. */
  unlockedItemIds: string[];
  /** Mission ids already claimed. */
  claimedMissionIds: string[];
  /** Mock / sensor step count for the current local day. */
  stepsToday: number;
  stepsDayKey: string;
};
