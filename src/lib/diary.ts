import { todayKey } from '@/lib/progress-storage';
import type { DiaryEntry, MoodId } from '@/types/diary';

export const MOODS: { id: MoodId; label: string; mark: string }[] = [
  { id: 'great', label: '最高', mark: '◎' },
  { id: 'good', label: 'よい', mark: '○' },
  { id: 'ok', label: 'ふつう', mark: '−' },
  { id: 'low', label: 'すこし低調', mark: '△' },
  { id: 'tired', label: 'つかれた', mark: '×' },
];

export function moodLabel(id: MoodId): string {
  return MOODS.find((m) => m.id === id)?.label ?? id;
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
  // Last 7 days including today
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

export function weeklyReport(entries: DiaryEntry[], now = new Date()): string {
  const keys = weekDayKeys(now);
  const weekEntries = keys
    .map((k) => entryForDay(entries, k))
    .filter((e): e is DiaryEntry => !!e);

  if (weekEntries.length === 0) {
    return '今週はまだ気分の記録がないよ。1タップで教えてね。';
  }

  const avg =
    weekEntries.reduce((sum, e) => sum + moodScore(e.mood), 0) / weekEntries.length;
  const best = weekEntries.reduce((a, b) => (moodScore(a.mood) >= moodScore(b.mood) ? a : b));
  const notes = weekEntries.filter((e) => e.note?.trim()).length;

  let tone: string;
  if (avg >= 4.2) tone = '今週は全体的に明るめだったみたい。その調子！';
  else if (avg >= 3.2) tone = '今週はまずまず安定してるね。小さな達成も大事だよ。';
  else if (avg >= 2.2) tone = 'すこし低調な日が多め。無理せず ToDo を1つだけでも大丈夫。';
  else tone = 'お疲れ気味の週だったね。休むことも前進だよ。';

  return `${tone} 記録 ${weekEntries.length}/7 日 · いちばん調子がよさそうなのは「${moodLabel(best.mood)}」の日。${
    notes > 0 ? ` ひとことも ${notes} 件あるよ。` : ''
  }`;
}
