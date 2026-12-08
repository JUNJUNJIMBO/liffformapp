import { entryForDay, moodScore, weekDayKeys } from '@/lib/diary';
import type { ActivityDay } from '@/types/activity';
import type { DiaryEntry, MoodId } from '@/types/diary';

export type MoodInsightKind = 'walkedBetter' | 'restBetter' | 'mixed' | 'needMore';

export type MoodInsightDay = {
  dayKey: string;
  mood: MoodId | null;
  steps: number;
  walked: boolean;
};

export type MoodInsightReport = {
  kind: MoodInsightKind;
  /** Weekend-style headline key suffix after insights. */
  days: MoodInsightDay[];
  walkedCount: number;
  restCount: number;
  walkedAvg: number | null;
  restAvg: number | null;
  /** Absolute mood-score delta walked − rest (null if insufficient). */
  delta: number | null;
  pairedCount: number;
  walkThreshold: number;
};

function avg(scores: number[]): number | null {
  if (!scores.length) return null;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

export function buildMoodInsightReport(
  entries: DiaryEntry[],
  activityDays: ActivityDay[],
  walkThreshold = 6000,
  now = new Date(),
): MoodInsightReport {
  const keys = weekDayKeys(now);
  const byDay = new Map(activityDays.map((d) => [d.dayKey, d.steps]));

  const days: MoodInsightDay[] = keys.map((dayKey) => {
    const entry = entryForDay(entries, dayKey);
    const steps = byDay.get(dayKey) ?? 0;
    return {
      dayKey,
      mood: entry?.mood ?? null,
      steps,
      walked: steps >= walkThreshold,
    };
  });

  const paired = days.filter((d) => d.mood);
  const walkedScores = paired.filter((d) => d.walked).map((d) => moodScore(d.mood!));
  const restScores = paired.filter((d) => !d.walked).map((d) => moodScore(d.mood!));
  const walkedAvg = avg(walkedScores);
  const restAvg = avg(restScores);
  const pairedCount = paired.length;

  let kind: MoodInsightKind = 'needMore';
  let delta: number | null = null;

  if (pairedCount >= 3 && walkedScores.length >= 1 && restScores.length >= 1 && walkedAvg != null && restAvg != null) {
    delta = walkedAvg - restAvg;
    if (delta >= 0.45) kind = 'walkedBetter';
    else if (delta <= -0.45) kind = 'restBetter';
    else kind = 'mixed';
  }

  return {
    kind,
    days,
    walkedCount: walkedScores.length,
    restCount: restScores.length,
    walkedAvg,
    restAvg,
    delta,
    pairedCount,
    walkThreshold,
  };
}
