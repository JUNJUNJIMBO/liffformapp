import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getMilestoneById, STREAK_MILESTONES } from '@/data/streak-rewards';
import { getWardrobeItem } from '@/data/outfits';
import { useProgress } from '@/context/ProgressContext';
import { todayKey } from '@/lib/progress-storage';
import {
  emptyStreak,
  seedLoginStreak,
  seedTodoStreak,
  withLoginToday,
  withTodoDay,
} from '@/lib/streak';
import { loadStreak, saveStreak } from '@/lib/streak-storage';
import type { StreakClaimError, StreakMilestone, StreakState } from '@/types/streak';

type MilestoneView = StreakMilestone & {
  progress: number;
  complete: boolean;
  claimed: boolean;
  rewardName: string;
};

type StreakContextValue = {
  ready: boolean;
  loginStreak: number;
  todoStreak: number;
  bestLoginStreak: number;
  bestTodoStreak: number;
  loggedInToday: boolean;
  todoDoneToday: boolean;
  milestones: MilestoneView[];
  checkInLogin: () => void;
  claimMilestone: (id: string) => {
    ok: boolean;
    rewardName?: string;
    error?: StreakClaimError;
  };
  /** Demo: set login streak length ending today. */
  demoSetLoginStreak: (days: number) => void;
  demoSetTodoStreak: (days: number) => void;
};

const StreakContext = createContext<StreakContextValue | null>(null);

export function StreakProvider({ children }: { children: ReactNode }) {
  const { ready: progressReady, todos, unlockItem } = useProgress();
  const [state, setState] = useState<StreakState>(emptyStreak);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadStreak();
      if (!cancelled) {
        // Always count today as a login when the app opens.
        setState(withLoginToday(loaded));
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveStreak(state);
  }, [state, ready]);

  // Mark todo-day when any todo is completed today.
  useEffect(() => {
    if (!ready || !progressReady) return;
    const day = todayKey();
    const hasDoneToday = todos.some((t) => {
      if (!t.done) return false;
      if (!t.completedAt) return true;
      return todayKey(new Date(t.completedAt)) === day;
    });
    if (hasDoneToday) {
      setState((prev) => withTodoDay(prev, day));
    }
  }, [ready, progressReady, todos]);

  const checkInLogin = useCallback(() => {
    setState((prev) => withLoginToday(prev));
  }, []);

  const claimMilestone = useCallback(
    (id: string): { ok: boolean; rewardName?: string; error?: StreakClaimError } => {
      const milestone = getMilestoneById(id);
      if (!milestone) return { ok: false, error: 'not_found' };
      const streak = milestone.kind === 'login' ? state.loginStreak : state.todoStreak;
      if (state.claimedMilestoneIds.includes(id)) {
        return { ok: false, error: 'already_claimed' };
      }
      if (streak < milestone.days) {
        return { ok: false, error: 'not_complete' };
      }
      const reward = getWardrobeItem(milestone.rewardItemId);
      setState((prev) => ({
        ...prev,
        claimedMilestoneIds: [...prev.claimedMilestoneIds, id],
      }));
      unlockItem(milestone.rewardItemId);
      return { ok: true, rewardName: reward?.name ?? milestone.rewardItemId };
    },
    [state.loginStreak, state.todoStreak, state.claimedMilestoneIds, unlockItem],
  );

  const demoSetLoginStreak = useCallback((days: number) => {
    setState((prev) => ({
      ...seedLoginStreak(Math.max(0, days)),
      claimedMilestoneIds: prev.claimedMilestoneIds,
      todoDays: prev.todoDays,
      todoStreak: prev.todoStreak,
      bestTodoStreak: prev.bestTodoStreak,
    }));
  }, []);

  const demoSetTodoStreak = useCallback((days: number) => {
    setState((prev) => {
      const seeded = seedTodoStreak(Math.max(0, days));
      return {
        ...seeded,
        claimedMilestoneIds: prev.claimedMilestoneIds,
        loginDays: Array.from(new Set([...prev.loginDays, ...seeded.loginDays])).sort(),
        loginStreak: Math.max(prev.loginStreak, seeded.loginStreak),
        bestLoginStreak: Math.max(prev.bestLoginStreak, seeded.bestLoginStreak),
      };
    });
  }, []);

  const day = todayKey();
  const milestones: MilestoneView[] = useMemo(
    () =>
      STREAK_MILESTONES.map((m) => {
        const progress = m.kind === 'login' ? state.loginStreak : state.todoStreak;
        return {
          ...m,
          progress: Math.min(progress, m.days),
          complete: progress >= m.days,
          claimed: state.claimedMilestoneIds.includes(m.id),
          rewardName: getWardrobeItem(m.rewardItemId)?.name ?? m.rewardItemId,
        };
      }),
    [state],
  );

  const value = useMemo<StreakContextValue>(
    () => ({
      ready,
      loginStreak: state.loginStreak,
      todoStreak: state.todoStreak,
      bestLoginStreak: state.bestLoginStreak,
      bestTodoStreak: state.bestTodoStreak,
      loggedInToday: state.loginDays.includes(day),
      todoDoneToday: state.todoDays.includes(day),
      milestones,
      checkInLogin,
      claimMilestone,
      demoSetLoginStreak,
      demoSetTodoStreak,
    }),
    [
      ready,
      state,
      day,
      milestones,
      checkInLogin,
      claimMilestone,
      demoSetLoginStreak,
      demoSetTodoStreak,
    ],
  );

  return <StreakContext.Provider value={value}>{children}</StreakContext.Provider>;
}

export function useStreak(): StreakContextValue {
  const ctx = useContext(StreakContext);
  if (!ctx) throw new Error('useStreak must be used within StreakProvider');
  return ctx;
}
