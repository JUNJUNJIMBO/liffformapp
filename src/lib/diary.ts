import { todayKey } from '@/lib/progress-storage';
import type { DiaryEntry, MoodId } from '@/types/diary';

export const MOODS: { id: MoodId; mark: string; labelKey: `mood.${MoodId}` }[] = [
  { id: 'great', mark: '◎', labelKey: 'mood.great' },
  { id: 'good', mark: '○', labelKey: 'mood.good' },
  { id: 'ok', mark: '−', labelKey: 'mood.ok' },
  { id: 'low', mark: '△', labelKey: 'mood.low' },
  { id: 'tired', mark: '×', labelKey: 'mood.tired' },
];

export function moodLabelKey(id: MoodId): `mood.${MoodId}` {
  return MOODS.find((m) => m.id === id)?.labelKey ?? 'mood.ok';
}

export function moodMark(id: MoodId): string {
  return MOODS.find((m) => m.id === id)?.mark ?? '·';
}

export function moodScore(id: MoodId): number {
  switch (id) {
    case 'great':
      return 5;
    case 'good':
      return 4;
    case 'ok':
      return 3;
    case 'low':
      return 2;
    case 'tired':
      return 1;
  }
}

export function weekDayKeys(now = new Date()): string[] {
  const keys: string[] = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    keys.push(todayKey(d));
  }
  return keys;
}

export function entryForDay(entries: DiaryEntry[], day: string): DiaryEntry | undefined {
  return entries.find((e) => e.dayKey === day);
}

export type WeeklyReportTone = 'bright' | 'stable' | 'soft' | 'tired' | 'empty';

export type WeeklyReportData = {
  tone: WeeklyReportTone;
  count: number;
  bestMood: MoodId | null;
  notes: number;
};

export function weeklyReportData(entries: DiaryEntry[], now = new Date()): WeeklyReportData {
  const keys = weekDayKeys(now);
  const weekEntries = keys
    .map((k) => entryForDay(entries, k))
    .filter((e): e is DiaryEntry => !!e);

  if (weekEntries.length === 0) {
    return { tone: 'empty', count: 0, bestMood: null, notes: 0 };
  }

  const avg =
    weekEntries.reduce((sum, e) => sum + moodScore(e.mood), 0) / weekEntries.length;
  const best = weekEntries.reduce((a, b) => (moodScore(a.mood) >= moodScore(b.mood) ? a : b));
  const notes = weekEntries.filter((e) => e.note?.trim()).length;

  let tone: WeeklyReportTone;
  if (avg >= 4.2) tone = 'bright';
  else if (avg >= 3.2) tone = 'stable';
  else if (avg >= 2.2) tone = 'soft';
  else tone = 'tired';

  return {
    tone,
    count: weekEntries.length,
    bestMood: best.mood,
    notes,
  };
}
