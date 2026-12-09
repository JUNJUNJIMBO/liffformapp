import AsyncStorage from '@react-native-async-storage/async-storage';

import { computeStreak, emptyStreak } from '@/lib/streak';
import { todayKey } from '@/lib/progress-storage';
import type { StreakState } from '@/types/streak';

const KEY = '@liffform/streak_v1';

function normalize(raw: Partial<StreakState> | null): StreakState {
  const base = emptyStreak();
  if (!raw) return base;
  const loginDays = Array.isArray(raw.loginDays) ? raw.loginDays.filter(Boolean) : [];
  const todoDays = Array.isArray(raw.todoDays) ? raw.todoDays.filter(Boolean) : [];
  const day = todayKey();
  const loginStreak = computeStreak(loginDays, day);
  const todoStreak = computeStreak(todoDays, day);
  return {
    loginDays,
    todoDays,
    claimedMilestoneIds: Array.isArray(raw.claimedMilestoneIds) ? raw.claimedMilestoneIds : [],
    loginStreak,
    todoStreak,
    bestLoginStreak: Math.max(
      typeof raw.bestLoginStreak === 'number' ? raw.bestLoginStreak : 0,
      loginStreak,
    ),
    bestTodoStreak: Math.max(
      typeof raw.bestTodoStreak === 'number' ? raw.bestTodoStreak : 0,
      todoStreak,
    ),
  };
}

export async function loadStreak(): Promise<StreakState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyStreak();
    return normalize(JSON.parse(raw) as Partial<StreakState>);
  } catch {
    return emptyStreak();
  }
}

export async function saveStreak(state: StreakState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
