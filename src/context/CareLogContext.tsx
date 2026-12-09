import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loadCareLog, saveCareLog } from '@/lib/care-log-storage';
import type { CareLogState } from '@/types/care-log';

type CareLogContextValue = {
  ready: boolean;
  meals: number;
  water: number;
  mealGoal: number;
  waterGoal: number;
  feedMeal: () => void;
  feedWater: () => void;
};

const CareLogContext = createContext<CareLogContextValue | null>(null);

export function CareLogProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<CareLogState | null>(null);

  useEffect(() => {
    let alive = true;
    void loadCareLog().then((next) => {
      if (!alive) return;
      setState(next);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: CareLogState) => {
    setState(next);
    void saveCareLog(next);
  }, []);

  const feedMeal = useCallback(() => {
    if (!state) return;
    persist({
      ...state,
      today: { ...state.today, meals: Math.min(state.mealGoal + 2, state.today.meals + 1) },
    });
  }, [persist, state]);

  const feedWater = useCallback(() => {
    if (!state) return;
    persist({
      ...state,
      today: { ...state.today, water: Math.min(state.waterGoal + 4, state.today.water + 1) },
    });
  }, [persist, state]);

  const value = useMemo<CareLogContextValue>(
    () => ({
      ready,
      meals: state?.today.meals ?? 0,
      water: state?.today.water ?? 0,
      mealGoal: state?.mealGoal ?? 3,
      waterGoal: state?.waterGoal ?? 8,
      feedMeal,
      feedWater,
    }),
    [ready, state, feedMeal, feedWater],
  );

  return <CareLogContext.Provider value={value}>{children}</CareLogContext.Provider>;
}

export function useCareLog() {
  const ctx = useContext(CareLogContext);
  if (!ctx) throw new Error('useCareLog must be used within CareLogProvider');
  return ctx;
}
