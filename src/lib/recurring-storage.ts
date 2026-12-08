import AsyncStorage from '@react-native-async-storage/async-storage';

import { addDays, toDayKey } from '@/lib/recurring';
import type { RecurringState, RecurringTask } from '@/types/recurring';

const KEY = 'little-orbit.recurring.v1';

function seed(): RecurringState {
  const today = toDayKey();
  const now = new Date().toISOString();
  const tasks: RecurringTask[] = [
    {
      id: 'rec-toothbrush',
      title: 'Replace toothbrush',
      kind: 'toothbrush',
      intervalDays: 90,
      lastDoneAt: addDays(today, -70),
      nextDueAt: addDays(today, 20),
      createdAt: now,
    },
    {
      id: 'rec-ac',
      title: 'Clean air conditioner',
      kind: 'ac',
      intervalDays: 180,
      lastDoneAt: addDays(today, -160),
      nextDueAt: addDays(today, 20),
      createdAt: now,
    },
    {
      id: 'rec-haircut',
      title: 'Haircut',
      kind: 'haircut',
      intervalDays: 45,
      lastDoneAt: addDays(today, -40),
      nextDueAt: addDays(today, 5),
      createdAt: now,
    },
  ];
  return { tasks };
}

export async function loadRecurring(): Promise<RecurringState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seed();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as RecurringState;
    if (!Array.isArray(parsed.tasks)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export async function saveRecurring(state: RecurringState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
