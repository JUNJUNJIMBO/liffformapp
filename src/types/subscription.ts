export type Subscription = {
  id: string;
  name: string;
  /** Optional monthly amount label, e.g. "¥980". */
  amountLabel: string;
  /** Day of month billed (1–28 recommended). */
  billingDay: number;
  /** Next due date YYYY-MM-DD. */
  nextDueAt: string;
  createdAt: string;
};

export type SubscriptionState = {
  subscriptions: Subscription[];
};
