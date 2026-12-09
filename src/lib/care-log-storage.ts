import AsyncStorage from '@react-native-async-storage/async-storage';

import { toDayKey } from '@/lib/recurring';
import type { CareLogState } from '@/types/care-log';

const KEY = 'little-orbit.care-log.v1';

export function emptyCareLog(dayKey = toDayKey()): CareLogState {
  return {
    today: { dayKey, meals: 0, water: 0 },
    mealGoal: 3,
    waterGoal: 8,
  };
}

export async function loadCareLog(): Promise<CareLogState> {
  const today = toDayKey();
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const initial = emptyCareLog(today);
      await AsyncStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as CareLogState;
    if (!parsed.today || parsed.today.dayKey !== today) {
      const rolled: CareLogState = {
        mealGoal: parsed.mealGoal || 3,
        waterGoal: parsed.waterGoal || 8,
        today: { dayKey: today, meals: 0, water: 0 },
      };
      await AsyncStorage.setItem(KEY, JSON.stringify(rolled));
      return rolled;
    }
    return parsed;
  } catch {
    return emptyCareLog(today);
  }
}

export async function saveCareLog(state: CareLogState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
