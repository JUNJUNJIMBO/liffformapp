import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SavingsState } from '@/types/savings';

const KEY = 'little-orbit.savings.v1';

export function seedSavings(): SavingsState {
  return {
    goalLabel: 'Weekend trip',
    goalAmount: 30000,
    savedAmount: 12000,
    currency: '¥',
    milestones: [
      { id: 'm25', at: 0.25, rewardName: 'Coin sticker', claimed: true },
      { id: 'm50', at: 0.5, rewardName: 'Piggy bow', claimed: false },
      { id: 'm75', at: 0.75, rewardName: 'Gold badge', claimed: false },
      { id: 'm100', at: 1, rewardName: 'Sparkle bank', claimed: false },
    ],
  };
}

export async function loadSavings(): Promise<SavingsState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = seedSavings();
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as SavingsState;
    if (typeof parsed.goalAmount !== 'number') return seedSavings();
    return parsed;
  } catch {
    return seedSavings();
  }
}

export async function saveSavings(state: SavingsState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

export function savingsProgress(state: SavingsState): number {
  if (state.goalAmount <= 0) return 0;
  return Math.min(1, state.savedAmount / state.goalAmount);
}
