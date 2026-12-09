import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useDiary } from '@/context/DiaryContext';
import { useProgress } from '@/context/ProgressContext';
import {
  loadActivityHistory,
  saveActivityHistory,
  upsertActivityDay,
} from '@/lib/activity-history-storage';
import { buildMoodInsightReport, type MoodInsightReport } from '@/lib/mood-insights';
import { todayKey } from '@/lib/progress-storage';
import type { ActivityHistoryState } from '@/types/activity';

type ActivityHistoryContextValue = {
  ready: boolean;
  state: ActivityHistoryState | null;
  insight: MoodInsightReport | null;
};

const ActivityHistoryContext = createContext<ActivityHistoryContextValue | null>(null);

export function ActivityHistoryProvider({ children }: { children: ReactNode }) {
  const { ready: diaryReady, entries } = useDiary();
  const { ready: progressReady, stepsToday } = useProgress();
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<ActivityHistoryState | null>(null);

  useEffect(() => {
    let alive = true;
    void loadActivityHistory().then((next) => {
      if (!alive) return;
      setState(next);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Mirror today’s steps into the local history used by mood insights.
  useEffect(() => {
    if (!ready || !progressReady) return;
    const day = todayKey();
    setState((prev) => {
      if (!prev) return prev;
      const existing = prev.days.find((d) => d.dayKey === day);
      if (existing && existing.steps >= stepsToday) return prev;
      const next = upsertActivityDay(prev, day, stepsToday);
      void saveActivityHistory(next);
      return next;
    });
  }, [ready, progressReady, stepsToday]);

  const insight = useMemo(() => {
    if (!ready || !diaryReady || !state) return null;
    return buildMoodInsightReport(entries, state.days, state.walkThreshold);
  }, [ready, diaryReady, state, entries]);

  const value = useMemo(
    () => ({ ready, state, insight }),
    [ready, state, insight],
  );

  return (
    <ActivityHistoryContext.Provider value={value}>{children}</ActivityHistoryContext.Provider>
  );
}

export function useActivityHistory() {
  const ctx = useContext(ActivityHistoryContext);
  if (!ctx) throw new Error('useActivityHistory must be used within ActivityHistoryProvider');
  return ctx;
}
