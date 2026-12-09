import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LibraryItem, LibraryState, ShoppingItem } from '@/types/library';

const KEY = 'little-orbit.library.v1';

export function seedLibrary(): LibraryState {
  const items: LibraryItem[] = [
    {
      id: 's1',
      title: 'Slow morning oats',
      category: 'Recipes',
      source: 'web',
      minutes: 3,
      readAt: null,
      ingredients: ['Rolled oats', 'Milk', 'Berries', 'Honey', 'Yogurt'],
    },
    {
      id: 's2',
      title: 'Kyoto side streets',
      category: 'Travel',
      source: 'instagram',
      minutes: 4,
      readAt: null,
    },
    {
      id: 's3',
      title: 'Quiet playlist',
      category: 'Watch',
      source: 'youtube',
      minutes: 12,
      readAt: new Date().toISOString(),
    },
    {
      id: 's4',
      title: 'Desk setup ideas',
      category: 'Inspiration',
      source: 'web',
      minutes: 5,
      readAt: null,
    },
    {
      id: 's5',
      title: 'Weeknight miso soup',
      category: 'Recipes',
      source: 'web',
      minutes: 2,
      readAt: null,
      ingredients: ['Miso paste', 'Tofu', 'Wakame', 'Green onion', 'Dashi'],
    },
  ];
  return { items, shopping: [] as ShoppingItem[], nearbyNotifyEnabled: false };
}

export async function loadLibrary(): Promise<LibraryState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seedLibrary();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as LibraryState;
    if (!Array.isArray(parsed.items)) return seedLibrary();
    return {
      items: parsed.items,
      shopping: Array.isArray(parsed.shopping) ? parsed.shopping : [],
      nearbyNotifyEnabled: !!parsed.nearbyNotifyEnabled,
    };
  } catch {
    return seedLibrary();
  }
}

export async function saveLibrary(state: LibraryState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

export function unreadItems(items: LibraryItem[]): LibraryItem[] {
  return items.filter((i) => !i.readAt);
}

export function pickDigestSuggestion(items: LibraryItem[]): LibraryItem | null {
  const unread = unreadItems(items);
  if (!unread.length) return null;
  return [...unread].sort((a, b) => a.minutes - b.minutes)[0] ?? null;
}
