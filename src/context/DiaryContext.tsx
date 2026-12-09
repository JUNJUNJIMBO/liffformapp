import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { entryForDay, weeklyReportData, type WeeklyReportData } from '@/lib/diary';
import { loadDiary, saveDiary } from '@/lib/diary-storage';
import { todayKey } from '@/lib/progress-storage';
import type { DiaryEntry, MoodId } from '@/types/diary';

type DiaryContextValue = {
  ready: boolean;
  entries: DiaryEntry[];
  todayEntry: DiaryEntry | null;
  weekReport: WeeklyReportData;
  setTodayMood: (mood: MoodId, note?: string) => void;
};

const DiaryContext = createContext<DiaryContextValue | null>(null);

function makeId(): string {
  return `diary_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function DiaryProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadDiary();
      if (!cancelled) {
        setEntries(loaded.entries);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveDiary({ entries });
  }, [entries, ready]);

  const setTodayMood = useCallback((mood: MoodId, note?: string) => {
    const day = todayKey();
    const now = new Date().toISOString();
    const trimmed = note?.trim();
    setEntries((prev) => {
      const existing = prev.find((e) => e.dayKey === day);
      if (existing) {
        return prev.map((e) =>
          e.dayKey === day
            ? {
                ...e,
                mood,
                note: trimmed ? trimmed : undefined,
                updatedAt: now,
              }
            : e,
        );
      }
      const next: DiaryEntry = {
        id: makeId(),
        dayKey: day,
        mood,
        note: trimmed ? trimmed : undefined,
        createdAt: now,
        updatedAt: now,
      };
      return [next, ...prev];
    });
  }, []);

  const todayEntry = useMemo(() => entryForDay(entries, todayKey()) ?? null, [entries]);
  const weekReport = useMemo(() => weeklyReportData(entries), [entries]);

  const value = useMemo(
    () => ({
      ready,
      entries,
      todayEntry,
      weekReport,
      setTodayMood,
    }),
    [ready, entries, todayEntry, weekReport, setTodayMood],
  );

  return <DiaryContext.Provider value={value}>{children}</DiaryContext.Provider>;
}

export function useDiary(): DiaryContextValue {
  const ctx = useContext(DiaryContext);
  if (!ctx) throw new Error('useDiary must be used within DiaryProvider');
  return ctx;
}
