import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { completeRecurring, sortByDue, toDayKey, addDays } from '@/lib/recurring';
import { loadRecurring, saveRecurring } from '@/lib/recurring-storage';
import type { RecurringKind, RecurringTask } from '@/types/recurring';

type RecurringContextValue = {
  ready: boolean;
  tasks: RecurringTask[];
  markDone: (id: string) => void;
  addTask: (input: { title: string; kind: RecurringKind; intervalDays: number }) => void;
  removeTask: (id: string) => void;
};

const RecurringContext = createContext<RecurringContextValue | null>(null);

function uid() {
  return `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function RecurringProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [tasks, setTasks] = useState<RecurringTask[]>([]);

  useEffect(() => {
    let alive = true;
    void loadRecurring().then((state) => {
      if (!alive) return;
      setTasks(sortByDue(state.tasks));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: RecurringTask[]) => {
    const sorted = sortByDue(next);
    setTasks(sorted);
    void saveRecurring({ tasks: sorted });
  }, []);

  const markDone = useCallback(
    (id: string) => {
      persist(tasks.map((t) => (t.id === id ? completeRecurring(t) : t)));
    },
    [persist, tasks],
  );

  const addTask = useCallback(
    (input: { title: string; kind: RecurringKind; intervalDays: number }) => {
      const title = input.title.trim();
      if (!title || input.intervalDays < 1) return;
      const today = toDayKey();
      const now = new Date().toISOString();
      persist([
        {
          id: uid(),
          title,
          kind: input.kind,
          intervalDays: input.intervalDays,
          lastDoneAt: null,
          nextDueAt: addDays(today, input.intervalDays),
          createdAt: now,
        },
        ...tasks,
      ]);
    },
    [persist, tasks],
  );

  const removeTask = useCallback(
    (id: string) => {
      persist(tasks.filter((t) => t.id !== id));
    },
    [persist, tasks],
  );

  const value = useMemo(
    () => ({ ready, tasks, markDone, addTask, removeTask }),
    [ready, tasks, markDone, addTask, removeTask],
  );

  return <RecurringContext.Provider value={value}>{children}</RecurringContext.Provider>;
}

export function useRecurring() {
  const ctx = useContext(RecurringContext);
  if (!ctx) throw new Error('useRecurring must be used within RecurringProvider');
  return ctx;
}
