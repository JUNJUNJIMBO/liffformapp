import AsyncStorage from '@react-native-async-storage/async-storage';

import { nextBillingDate, sortSubscriptions } from '@/lib/subscription';
import { toDayKey } from '@/lib/recurring';
import type { Subscription, SubscriptionState } from '@/types/subscription';

const KEY = 'little-orbit.subscriptions.v1';

function seed(): SubscriptionState {
  const today = toDayKey();
  const now = new Date().toISOString();
  const subscriptions: Subscription[] = [
    {
      id: 'sub-stream',
      name: 'Streaming',
      amountLabel: '¥1,280',
      billingDay: Number(today.slice(8, 10)),
      nextDueAt: today, // due today — good for tip demos when day-before also covered
      createdAt: now,
    },
    {
      id: 'sub-cloud',
      name: 'Cloud storage',
      amountLabel: '¥250',
      billingDay: 15,
      nextDueAt: nextBillingDate(15, today),
      createdAt: now,
    },
    {
      id: 'sub-music',
      name: 'Music',
      amountLabel: '¥980',
      billingDay: Number(today.slice(8, 10)) % 28 || 1,
      nextDueAt: (() => {
        // Due tomorrow for day-before tip hook demos
        const [y, m, d] = today.split('-').map(Number);
        const dt = new Date(y, m - 1, d + 1);
        return toDayKey(dt);
      })(),
      createdAt: now,
    },
  ];
  // Align music billingDay with its nextDue day-of-month
  const musicDueDay = Number(subscriptions[2].nextDueAt.slice(8, 10));
  subscriptions[2].billingDay = Math.min(28, musicDueDay);
  return { subscriptions: sortSubscriptions(subscriptions) };
}

export async function loadSubscriptions(): Promise<SubscriptionState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seed();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as SubscriptionState;
    if (!Array.isArray(parsed.subscriptions)) return seed();
    return { subscriptions: sortSubscriptions(parsed.subscriptions) };
  } catch {
    return seed();
  }
}

export async function saveSubscriptions(state: SubscriptionState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
