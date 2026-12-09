import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavedItem } from '@/types/saved';

const SAVES_KEY = 'liffform.saves.v1';

export async function loadSaves(): Promise<SavedItem[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveSaves(items: SavedItem[]): Promise<void> {
  await AsyncStorage.setItem(SAVES_KEY, JSON.stringify(items));
}
