import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform } from 'react-native';
import { Pedometer } from 'expo-sensors';

import { getMissionById, MISSIONS } from '@/data/missions';
import { getWardrobeItem } from '@/data/outfits';
import { emptyProgress, loadProgress, saveProgress, todayKey } from '@/lib/progress-storage';
import type { MissionDef, ProgressState, TodoItem } from '@/types/progress';

type MissionView = MissionDef & {
  progress: number;
  complete: boolean;
  claimed: boolean;
  rewardName: string;
};

type ProgressContextValue = {
  ready: boolean;
  todos: TodoItem[];
  stepsToday: number;
  stepsSource: 'sensor' | 'mock';
  unlockedItemIds: string[];
  claimedMissionIds: string[];
  missions: MissionView[];
  completedTodoCount: number;
  isUnlocked: (itemId: string) => boolean;
  unlockItem: (itemId: string) => void;
  addTodo: (title: string) => void;
  toggleTodo: (id: string) => void;
  removeTodo: (id: string) => void;
  claimMission: (missionId: string) => { ok: boolean; rewardName?: string; error?: string };
  addMockSteps: (amount: number) => void;
  refreshStepsFromSensor: () => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function completedCount(todos: TodoItem[]): number {
  return todos.filter((t) => t.done).length;
}

function missionProgress(mission: MissionDef, state: ProgressState): number {
  if (mission.kind === 'todos_completed') {
    return completedCount(state.todos);
  }
  return state.stepsToday;
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  const [stepsSource, setStepsSource] = useState<'sensor' | 'mock'>('mock');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadProgress();
      if (!cancelled) {
        setState(loaded);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveProgress(state);
  }, [state, ready]);

  const refreshStepsFromSensor = useCallback(async () => {
    if (Platform.OS === 'web') {
      setStepsSource('mock');
      return;
    }
    try {
      const available = await Pedometer.isAvailableAsync();
      if (!available) {
        setStepsSource('mock');
        return;
      }
      const end = new Date();
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const result = await Pedometer.getStepCountAsync(start, end);
      const sensorSteps = result?.steps ?? 0;
      setStepsSource('sensor');
      setState((prev) => {
        const day = todayKey();
        const base = prev.stepsDayKey === day ? prev.stepsToday : 0;
        // Keep the higher of sensor vs mock so demo taps still help on devices with low real steps.
        const nextSteps = Math.max(base, sensorSteps);
        return {
          ...prev,
          stepsToday: nextSteps,
          stepsDayKey: day,
        };
      });
    } catch {
      setStepsSource('mock');
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    void refreshStepsFromSensor();
  }, [ready, refreshStepsFromSensor]);

  const addTodo = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const item: TodoItem = {
      id: makeId('todo'),
      title: trimmed,
      done: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, todos: [item, ...prev.todos] }));
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.map((t) => {
        if (t.id !== id) return t;
        const done = !t.done;
        return {
          ...t,
          done,
          completedAt: done ? new Date().toISOString() : undefined,
        };
      }),
    }));
  }, []);

  const removeTodo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.filter((t) => t.id !== id),
    }));
  }, []);

  const addMockSteps = useCallback((amount: number) => {
    setState((prev) => {
      const day = todayKey();
      const base = prev.stepsDayKey === day ? prev.stepsToday : 0;
      return {
        ...prev,
        stepsToday: base + amount,
        stepsDayKey: day,
      };
    });
    setStepsSource((src) => (src === 'sensor' ? 'sensor' : 'mock'));
  }, []);

  const claimMission = useCallback(
    (missionId: string): { ok: boolean; rewardName?: string; error?: string } => {
      const mission = getMissionById(missionId);
      if (!mission) return { ok: false, error: 'ミッションが見つかりません' };

      const snapshot = state;
      if (snapshot.claimedMissionIds.includes(missionId)) {
        return { ok: false, error: 'すでに受け取り済みです' };
      }
      const progress = missionProgress(mission, snapshot);
      if (progress < mission.target) {
        return { ok: false, error: 'まだ達成していません' };
      }

      const reward = getWardrobeItem(mission.rewardItemId);
      setState((prev) => {
        if (prev.claimedMissionIds.includes(missionId)) return prev;
        if (missionProgress(mission, prev) < mission.target) return prev;
        return {
          ...prev,
          claimedMissionIds: [...prev.claimedMissionIds, missionId],
          unlockedItemIds: Array.from(
            new Set([...prev.unlockedItemIds, mission.rewardItemId]),
          ),
        };
      });

      return { ok: true, rewardName: reward?.name ?? mission.rewardItemId };
    },
    [state],
  );

  const isUnlocked = useCallback(
    (itemId: string) => state.unlockedItemIds.includes(itemId),
    [state.unlockedItemIds],
  );

  const unlockItem = useCallback((itemId: string) => {
    if (!itemId) return;
    setState((prev) => {
      if (prev.unlockedItemIds.includes(itemId)) return prev;
      return {
        ...prev,
        unlockedItemIds: [...prev.unlockedItemIds, itemId],
      };
    });
  }, []);

  const missions: MissionView[] = useMemo(
    () =>
      MISSIONS.map((m) => {
        const progress = missionProgress(m, state);
        const claimed = state.claimedMissionIds.includes(m.id);
        return {
          ...m,
          progress: Math.min(progress, m.target),
          complete: progress >= m.target,
          claimed,
          rewardName: getWardrobeItem(m.rewardItemId)?.name ?? m.rewardItemId,
        };
      }),
    [state],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      ready,
      todos: state.todos,
      stepsToday: state.stepsToday,
      stepsSource,
      unlockedItemIds: state.unlockedItemIds,
      claimedMissionIds: state.claimedMissionIds,
      missions,
      completedTodoCount: completedCount(state.todos),
      isUnlocked,
      unlockItem,
      addTodo,
      toggleTodo,
      removeTodo,
      claimMission,
      addMockSteps,
      refreshStepsFromSensor,
    }),
    [
      ready,
      state.todos,
      state.stepsToday,
      state.unlockedItemIds,
      state.claimedMissionIds,
      stepsSource,
      missions,
      isUnlocked,
      unlockItem,
      addTodo,
      toggleTodo,
      removeTodo,
      claimMission,
      addMockSteps,
      refreshStepsFromSensor,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within ProgressProvider');
  }
  return ctx;
}
