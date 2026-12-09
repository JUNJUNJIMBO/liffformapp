import AsyncStorage from '@react-native-async-storage/async-storage';

import { todayKey } from '@/lib/progress-storage';
import type { ActivityDay, ActivityHistoryState } from '@/types/activity';

const KEY = 'little-orbit.activity-history.v1';

/** Seed a quiet week where higher-step days tend to feel better. */
export function seedActivityHistory(now = new Date()): ActivityHistoryState {
  const pattern = [2100, 8200, 1500, 9500, 4200, 7800, 6320];
  const days: ActivityDay[] = pattern.map((steps, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (pattern.length - 1 - i));
    return { dayKey: todayKey(d), steps };
  });
  return { days, walkThreshold: 6000 };
}

export async function loadActivityHistory(): Promise<ActivityHistoryState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seedActivityHistory();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as ActivityHistoryState;
    if (!Array.isArray(parsed.days)) return seedActivityHistory();
    return {
      days: parsed.days.filter(
        (d): d is ActivityDay => !!d && typeof d.dayKey === 'string' && typeof d.steps === 'number',
      ),
      walkThreshold: typeof parsed.walkThreshold === 'number' ? parsed.walkThreshold : 6000,
    };
  } catch {
    return seedActivityHistory();
  }
}

export async function saveActivityHistory(state: ActivityHistoryState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

export function upsertActivityDay(
  state: ActivityHistoryState,
  dayKey: string,
  steps: number,
): ActivityHistoryState {
  const existing = state.days.find((d) => d.dayKey === dayKey);
  const days = existing
    ? state.days.map((d) => (d.dayKey === dayKey ? { ...d, steps: Math.max(d.steps, steps) } : d))
    : [{ dayKey, steps }, ...state.days];
  // Keep last ~30 days
  const trimmed = [...days].sort((a, b) => (a.dayKey < b.dayKey ? 1 : -1)).slice(0, 30);
  return { ...state, days: trimmed };
}
