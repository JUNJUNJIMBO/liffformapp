/** Character life-linked vitality / mood (0–100). */
export type VitalityBand = 'tired' | 'calm' | 'bright' | 'joyful';

export type VitalityPersisted = {
  energy: number;
  mood: number;
  /** Local calendar day of last successful sync. */
  dayKey: string;
  /** Consecutive days with almost no steps / activity. */
  inactiveStreak: number;
  /** Day key when late-night penalty was already applied. */
  lateNightDayKey: string | null;
  /** ISO timestamp until which the character stays in joyful celebrate mode. */
  celebrateUntil: string | null;
  /** Last time vitality was recomputed (ISO). */
  updatedAt: string;
};

export type VitalityView = {
  energy: number;
  mood: number;
  band: VitalityBand;
  label: string;
  hint: string;
  lateNight: boolean;
  lowActivity: boolean;
  celebrating: boolean;
  /** Bumps when a ToDo completion triggers a happy reaction. */
  celebrateToken: number;
};
