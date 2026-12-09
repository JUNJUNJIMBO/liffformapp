import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { useProgress } from '@/context/ProgressContext';
import {
  applyVitalitySignals,
  clampScore,
  emptyVitality,
  toVitalityView,
} from '@/lib/vitality';
import { loadVitality, saveVitality } from '@/lib/vitality-storage';
import type { VitalityPersisted, VitalityView } from '@/types/vitality';

type VitalityContextValue = {
  ready: boolean;
  vitality: VitalityView;
  /** Force a tired / low-activity preview (demo). */
  demoFatigue: () => void;
  /** Force late-night penalty (demo). */
  demoLateNight: () => void;
  /** Restore bright mood (demo). */
  demoRecover: () => void;
};

const VitalityContext = createContext<VitalityContextValue | null>(null);

export function VitalityProvider({ children }: { children: ReactNode }) {
  const { ready: progressReady, stepsToday, todos } = useProgress();
  const [persisted, setPersisted] = useState<VitalityPersisted>(emptyVitality);
  const [ready, setReady] = useState(false);
  const [celebrateToken, setCelebrateToken] = useState(0);
  const prevDoneIds = useRef<Set<string>>(new Set());
  const bootstrapped = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const loaded = await loadVitality();
      if (!cancelled) {
        setPersisted(loaded);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveVitality(persisted);
  }, [persisted, ready]);

  // Sync signals from progress (steps + newly completed todos).
  useEffect(() => {
    if (!ready || !progressReady) return;

    const doneIds = new Set(todos.filter((t) => t.done).map((t) => t.id));
    let todoCompletes = 0;
    if (bootstrapped.current) {
      for (const id of doneIds) {
        if (!prevDoneIds.current.has(id)) todoCompletes += 1;
      }
    } else {
      bootstrapped.current = true;
    }
    prevDoneIds.current = doneIds;

    setPersisted((prev) => {
      const next = applyVitalitySignals(prev, {
        stepsToday,
        todoCompletes,
      });
      return next;
    });

    if (todoCompletes > 0) {
      setCelebrateToken((n) => n + 1);
    }
  }, [ready, progressReady, stepsToday, todos]);

  // Clear celebrate flag when timer ends.
  useEffect(() => {
    if (!persisted.celebrateUntil) return;
    const ms = new Date(persisted.celebrateUntil).getTime() - Date.now();
    if (ms <= 0) {
      setPersisted((prev) => ({ ...prev, celebrateUntil: null }));
      return;
    }
    const t = setTimeout(() => {
      setPersisted((prev) => ({ ...prev, celebrateUntil: null }));
    }, ms + 50);
    return () => clearTimeout(t);
  }, [persisted.celebrateUntil]);

  const demoFatigue = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      energy: 22,
      mood: 28,
      inactiveStreak: Math.max(2, prev.inactiveStreak),
      celebrateUntil: null,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const demoLateNight = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      energy: clampScore(prev.energy - 12),
      mood: clampScore(Math.min(prev.mood, 34) - 8),
      lateNightDayKey: prev.dayKey,
      celebrateUntil: null,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const demoRecover = useCallback(() => {
    const until = new Date(Date.now() + 12_000).toISOString();
    setPersisted((prev) => ({
      ...prev,
      energy: 88,
      mood: 90,
      inactiveStreak: 0,
      celebrateUntil: until,
      updatedAt: new Date().toISOString(),
    }));
    setCelebrateToken((n) => n + 1);
  }, []);

  const vitality = useMemo(
    () => toVitalityView(persisted, stepsToday, celebrateToken),
    [persisted, stepsToday, celebrateToken],
  );

  const value = useMemo(
    () => ({
      ready,
      vitality,
      demoFatigue,
      demoLateNight,
      demoRecover,
    }),
    [ready, vitality, demoFatigue, demoLateNight, demoRecover],
  );

  return <VitalityContext.Provider value={value}>{children}</VitalityContext.Provider>;
}

export function useVitality(): VitalityContextValue {
  const ctx = useContext(VitalityContext);
  if (!ctx) {
    throw new Error('useVitality must be used within VitalityProvider');
  }
  return ctx;
}
