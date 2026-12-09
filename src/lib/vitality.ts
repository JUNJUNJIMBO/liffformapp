import { todayKey } from '@/lib/progress-storage';
import type { VitalityBand, VitalityPersisted, VitalityView } from '@/types/vitality';

export const ENERGY_MIN = 0;
export const ENERGY_MAX = 100;
export const STEPS_ACTIVE_THRESHOLD = 800;
export const LATE_NIGHT_START = 23; // 23:00–
export const LATE_NIGHT_END = 5; // –05:00
export const CELEBRATE_MS = 12_000;

export function clampScore(n: number): number {
  return Math.max(ENERGY_MIN, Math.min(ENERGY_MAX, Math.round(n)));
}

export function emptyVitality(now = new Date()): VitalityPersisted {
  return {
    energy: 72,
    mood: 68,
    dayKey: todayKey(now),
    inactiveStreak: 0,
    lateNightDayKey: null,
    celebrateUntil: null,
    updatedAt: now.toISOString(),
  };
}

export function isLateNightHour(now = new Date()): boolean {
  const h = now.getHours();
  return h >= LATE_NIGHT_START || h < LATE_NIGHT_END;
}

export function bandFromScores(energy: number, mood: number, celebrating: boolean): VitalityBand {
  if (celebrating || (mood >= 78 && energy >= 55)) return 'joyful';
  if (energy < 35 || mood < 35) return 'tired';
  if (energy >= 70 && mood >= 60) return 'bright';
  return 'calm';
}

export function labelForBand(band: VitalityBand): string {
  switch (band) {
    case 'tired':
      return 'ちょっとお疲れ';
    case 'calm':
      return 'ふつう';
    case 'bright':
      return 'げんき';
    case 'joyful':
      return 'うれしい';
  }
}

export function hintFor(
  view: Pick<VitalityView, 'lateNight' | 'lowActivity' | 'celebrating' | 'band'>,
): string {
  if (view.celebrating) return 'ToDo クリア！キャラがよろこんでいます';
  if (view.lateNight) return '夜更かし気味 — 早めに休むと元気が戻ります';
  if (view.lowActivity) return '今日はまだ歩いていないみたい';
  if (view.band === 'tired') return '休みか、少し歩くと元気が戻りやすいです';
  if (view.band === 'bright' || view.band === 'joyful') return '調子よさそう。このまま続けよう';
  return '生活リズムがキャラの様子に反映されます';
}

export type VitalitySignals = {
  stepsToday: number;
  /** Number of todos newly marked done in this update (usually 0 or 1). */
  todoCompletes: number;
  now?: Date;
};

/**
 * Merge lifestyle signals into persisted vitality.
 * Step / late-night effects are largely idempotent per day; todo boosts are additive.
 */
export function applyVitalitySignals(
  prev: VitalityPersisted,
  signals: VitalitySignals,
): VitalityPersisted {
  const now = signals.now ?? new Date();
  const day = todayKey(now);
  let energy = prev.energy;
  let mood = prev.mood;
  let inactiveStreak = prev.inactiveStreak;
  let lateNightDayKey = prev.lateNightDayKey;
  let celebrateUntil = prev.celebrateUntil;

  if (prev.dayKey !== day) {
    if (prev.energy < 50) {
      inactiveStreak = Math.min(7, inactiveStreak + 1);
    } else {
      inactiveStreak = Math.max(0, inactiveStreak - 1);
    }
    // Soft daily reset toward a neutral band, then lifestyle overlays apply below.
    energy = clampScore(64 - inactiveStreak * 8);
    mood = clampScore(60 - inactiveStreak * 5);
    lateNightDayKey = null;
  }

  const celebratingNow =
    !!celebrateUntil && new Date(celebrateUntil).getTime() > now.getTime();
  const lowActivity = signals.stepsToday < STEPS_ACTIVE_THRESHOLD;
  if (lowActivity) {
    // Don't crush an active celebrate / demo recover burst.
    if (!celebratingNow) {
      const inactiveFloor = clampScore(42 - inactiveStreak * 6);
      energy = Math.min(energy, inactiveFloor);
      mood = Math.min(mood, clampScore(48 - inactiveStreak * 4));
    }
  } else {
    const fromSteps = clampScore(52 + Math.min(30, Math.floor(signals.stepsToday / 400) * 4));
    energy = Math.max(energy, fromSteps);
    mood = Math.max(mood, clampScore(55 + Math.min(20, Math.floor(signals.stepsToday / 800) * 4)));
    inactiveStreak = 0;
  }

  if (isLateNightHour(now) && lateNightDayKey !== day) {
    energy = clampScore(energy - 10);
    mood = clampScore(mood - 14);
    lateNightDayKey = day;
  }

  if (signals.todoCompletes > 0) {
    energy = clampScore(energy + 6 * signals.todoCompletes);
    mood = clampScore(mood + 14 * signals.todoCompletes);
    celebrateUntil = new Date(now.getTime() + CELEBRATE_MS).toISOString();
  }

  if (celebrateUntil && new Date(celebrateUntil).getTime() <= now.getTime()) {
    celebrateUntil = null;
  }

  return {
    energy: clampScore(energy),
    mood: clampScore(mood),
    dayKey: day,
    inactiveStreak,
    lateNightDayKey,
    celebrateUntil,
    updatedAt: now.toISOString(),
  };
}

export function toVitalityView(
  persisted: VitalityPersisted,
  stepsToday: number,
  celebrateToken: number,
  now = new Date(),
): VitalityView {
  const celebrating =
    !!persisted.celebrateUntil && new Date(persisted.celebrateUntil).getTime() > now.getTime();
  const lateNight = isLateNightHour(now);
  const lowActivity = stepsToday < STEPS_ACTIVE_THRESHOLD;
  const band = bandFromScores(persisted.energy, persisted.mood, celebrating);
  const base = {
    lateNight,
    lowActivity,
    celebrating,
    band,
  };
  return {
    energy: persisted.energy,
    mood: persisted.mood,
    band,
    label: labelForBand(band),
    hint: hintFor(base),
    lateNight,
    lowActivity,
    celebrating,
    celebrateToken,
  };
}
