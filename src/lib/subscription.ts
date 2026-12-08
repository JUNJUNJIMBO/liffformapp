import { addDays, daysUntil, toDayKey } from '@/lib/recurring';
import type { Subscription } from '@/types/subscription';

/** Next calendar occurrence of billingDay on/after fromDay. */
export function nextBillingDate(billingDay: number, fromDay = toDayKey()): string {
  const day = Math.min(28, Math.max(1, Math.floor(billingDay)));
  const [y, m] = fromDay.split('-').map(Number);
  const candidate = `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (candidate >= fromDay) return candidate;
  const next = new Date(y, m, day); // month is 0-based; m is next month index when using Date(y, m, day)
  return toDayKey(next);
}

export function advanceSubscription(sub: Subscription, today = toDayKey()): Subscription {
  return {
    ...sub,
    nextDueAt: nextBillingDate(sub.billingDay, addDays(today, 1)),
  };
}

export function sortSubscriptions(list: Subscription[]): Subscription[] {
  return [...list].sort((a, b) => a.nextDueAt.localeCompare(b.nextDueAt));
}

export function subscriptionsDueSoon(list: Subscription[], withinDays = 1, today = toDayKey()) {
  return list.filter((s) => {
    const d = daysUntil(s.nextDueAt, today);
    return d >= 0 && d <= withinDays;
  });
}
