export type RecurringKind = 'toothbrush' | 'ac' | 'haircut' | 'custom';

export type RecurringTask = {
  id: string;
  title: string;
  kind: RecurringKind;
  /** Interval in days between completions. */
  intervalDays: number;
  /** ISO date of last completion (YYYY-MM-DD or full ISO). */
  lastDoneAt: string | null;
  /** ISO date when next due (computed / stored). */
  nextDueAt: string;
  createdAt: string;
};

export type RecurringState = {
  tasks: RecurringTask[];
};
