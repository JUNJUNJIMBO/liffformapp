import AsyncStorage from '@react-native-async-storage/async-storage';

import { STARTER_UNLOCKED_IDS } from '@/data/outfits';
import type { ProgressState } from '@/types/progress';

const KEY = '@liffform/progress_v1';

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function emptyProgress(): ProgressState {
  return {
    todos: [],
    unlockedItemIds: [...STARTER_UNLOCKED_IDS],
    claimedMissionIds: [],
    stepsToday: 0,
    stepsDayKey: todayKey(),
  };
}

function normalize(raw: Partial<ProgressState> | null): ProgressState {
  const base = emptyProgress();
  if (!raw) return base;

  const day = todayKey();
  const sameDay = raw.stepsDayKey === day;

  const unlocked = Array.isArray(raw.unlockedItemIds)
    ? Array.from(new Set([...STARTER_UNLOCKED_IDS, ...raw.unlockedItemIds]))
    : [...STARTER_UNLOCKED_IDS];

  return {
    todos: Array.isArray(raw.todos) ? raw.todos : [],
    unlockedItemIds: unlocked,
    claimedMissionIds: Array.isArray(raw.claimedMissionIds) ? raw.claimedMissionIds : [],
    stepsToday: sameDay && typeof raw.stepsToday === 'number' ? raw.stepsToday : 0,
    stepsDayKey: day,
  };
}

export async function loadProgress(): Promise<ProgressState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    return normalize(JSON.parse(raw) as Partial<ProgressState>);
  } catch {
    return emptyProgress();
  }
}

export async function saveProgress(state: ProgressState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
