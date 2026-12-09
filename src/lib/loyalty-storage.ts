import AsyncStorage from '@react-native-async-storage/async-storage';

import type { LoyaltyCard, LoyaltyState } from '@/types/loyalty';

const KEY = 'little-orbit.loyalty-cards.v1';

function seed(): LoyaltyState {
  const now = new Date().toISOString();
  const cards: LoyaltyCard[] = [
    {
      id: 'card-cafe',
      storeName: 'Orbit Cafe',
      code: '4901234567890',
      note: 'Stamp card',
      createdAt: now,
    },
    {
      id: 'card-books',
      storeName: 'Quiet Books',
      code: 'ORBIT-MEMBER-2048',
      note: 'Member ID',
      createdAt: now,
    },
  ];
  return { cards };
}

export async function loadLoyalty(): Promise<LoyaltyState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seed();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as LoyaltyState;
    if (!Array.isArray(parsed.cards)) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export async function saveLoyalty(state: LoyaltyState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
