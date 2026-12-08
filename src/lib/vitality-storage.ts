import AsyncStorage from '@react-native-async-storage/async-storage';

import { clampScore, emptyVitality } from '@/lib/vitality';
import type { VitalityPersisted } from '@/types/vitality';

const KEY = '@liffform/vitality_v1';

function normalize(raw: Partial<VitalityPersisted> | null): VitalityPersisted {
  const base = emptyVitality();
  if (!raw) return base;
  return {
    energy: typeof raw.energy === 'number' ? clampScore(raw.energy) : base.energy,
    mood: typeof raw.mood === 'number' ? clampScore(raw.mood) : base.mood,
    dayKey: typeof raw.dayKey === 'string' ? raw.dayKey : base.dayKey,
    inactiveStreak:
      typeof raw.inactiveStreak === 'number' ? Math.max(0, Math.min(14, raw.inactiveStreak)) : 0,
    lateNightDayKey: typeof raw.lateNightDayKey === 'string' ? raw.lateNightDayKey : null,
    celebrateUntil: typeof raw.celebrateUntil === 'string' ? raw.celebrateUntil : null,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt,
  };
}

export async function loadVitality(): Promise<VitalityPersisted> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return emptyVitality();
    return normalize(JSON.parse(raw) as Partial<VitalityPersisted>);
  } catch {
    return emptyVitality();
  }
}

export async function saveVitality(state: VitalityPersisted): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
