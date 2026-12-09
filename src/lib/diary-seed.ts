import { todayKey } from '@/lib/progress-storage';
import type { DiaryEntry, MoodId } from '@/types/diary';

/** Seed moods that correlate with the activity-history seed (walked days feel better). */
export function seedDiaryWeek(now = new Date()): DiaryEntry[] {
  const moods: MoodId[] = ['low', 'good', 'tired', 'great', 'ok', 'good', 'good'];
  const nowIso = now.toISOString();
  return moods.map((mood, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (moods.length - 1 - i));
    const dayKey = todayKey(d);
    return {
      id: `seed_${dayKey}`,
      dayKey,
      mood,
      note: i === moods.length - 1 ? undefined : undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  });
}
