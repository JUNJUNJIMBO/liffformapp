import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DiaryEntry, DiaryState } from '@/types/diary';

const KEY = '@liffform/diary_v1';

function normalize(raw: Partial<DiaryState> | null): DiaryState {
  if (!raw || !Array.isArray(raw.entries)) return { entries: [] };
  const entries = raw.entries.filter(
    (e): e is DiaryEntry =>
      !!e &&
      typeof e.id === 'string' &&
      typeof e.dayKey === 'string' &&
      typeof e.mood === 'string',
  );
  return { entries };
}

export async function loadDiary(): Promise<DiaryState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return { entries: [] };
    return normalize(JSON.parse(raw) as Partial<DiaryState>);
  } catch {
    return { entries: [] };
  }
}

export async function saveDiary(state: DiaryState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
