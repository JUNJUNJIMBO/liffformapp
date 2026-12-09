export type ActivityDay = {
  dayKey: string;
  steps: number;
};

export type ActivityHistoryState = {
  days: ActivityDay[];
  /** Steps threshold that counts as a “walked” day. */
  walkThreshold: number;
};
