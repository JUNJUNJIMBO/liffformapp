import { todayKey } from '@/lib/progress-storage';
import type { StreakState } from '@/types/streak';

export function emptyStreak(): StreakState {
  return {
    loginDays: [],
    todoDays: [],
    claimedMilestoneIds: [],
    loginStreak: 0,
    todoStreak: 0,
    bestLoginStreak: 0,
    bestTodoStreak: 0,
  };
}

/** Yesterday's local day key. */
export function previousDayKey(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return todayKey(dt);
}

export function computeStreak(days: string[], nowKey = todayKey()): number {
  const set = new Set(days);
  if (!set.has(nowKey) && !set.has(previousDayKey(nowKey))) return 0;
  let cursor = set.has(nowKey) ? nowKey : previousDayKey(nowKey);
  let count = 0;
  while (set.has(cursor)) {
    count += 1;
    cursor = previousDayKey(cursor);
  }
  return count;
}

export function withLoginToday(state: StreakState, day = todayKey()): StreakState {
  const loginDays = state.loginDays.includes(day)
    ? state.loginDays
    : [...state.loginDays, day].sort();
  const loginStreak = computeStreak(loginDays, day);
  return {
    ...state,
    loginDays,
    loginStreak,
    bestLoginStreak: Math.max(state.bestLoginStreak, loginStreak),
  };
}

export function withTodoDay(state: StreakState, day = todayKey()): StreakState {
  const todoDays = state.todoDays.includes(day)
    ? state.todoDays
    : [...state.todoDays, day].sort();
  const todoStreak = computeStreak(todoDays, day);
  return {
    ...state,
    todoDays,
    todoStreak,
    bestTodoStreak: Math.max(state.bestTodoStreak, todoStreak),
  };
}

/** Demo helper: backfill consecutive login days ending today. */
export function seedLoginStreak(days: number, now = new Date()): StreakState {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    keys.push(todayKey(d));
  }
  const loginStreak = computeStreak(keys, todayKey(now));
  return {
    ...emptyStreak(),
    loginDays: keys,
    loginStreak,
    bestLoginStreak: loginStreak,
  };
}

export function seedTodoStreak(days: number, now = new Date()): StreakState {
  const base = seedLoginStreak(0, now);
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    keys.push(todayKey(d));
  }
  const todoStreak = computeStreak(keys, todayKey(now));
  return {
    ...base,
    todoDays: keys,
    todoStreak,
    bestTodoStreak: todoStreak,
    loginDays: keys,
    loginStreak: todoStreak,
    bestLoginStreak: todoStreak,
  };
}
