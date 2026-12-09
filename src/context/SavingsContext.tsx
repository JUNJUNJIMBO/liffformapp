import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loadSavings, saveSavings, savingsProgress } from '@/lib/savings-storage';
import type { SavingsMilestone, SavingsState } from '@/types/savings';

type SavingsContextValue = {
  ready: boolean;
  state: SavingsState | null;
  progress: number;
  addDeposit: (amount: number) => SavingsMilestone | null;
  claimable: SavingsMilestone[];
  lastReward: SavingsMilestone | null;
  clearLastReward: () => void;
};

const SavingsContext = createContext<SavingsContextValue | null>(null);

export function SavingsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<SavingsState | null>(null);
  const [lastReward, setLastReward] = useState<SavingsMilestone | null>(null);

  useEffect(() => {
    let alive = true;
    void loadSavings().then((next) => {
      if (!alive) return;
      setState(next);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: SavingsState) => {
    setState(next);
    void saveSavings(next);
  }, []);

  const addDeposit = useCallback(
    (amount: number) => {
      if (!state || amount <= 0) return null;
      const savedAmount = Math.min(state.goalAmount, state.savedAmount + amount);
      const nextProgress = state.goalAmount <= 0 ? 0 : savedAmount / state.goalAmount;
      let unlocked: SavingsMilestone | null = null;
      const milestones = state.milestones.map((m) => {
        if (!m.claimed && nextProgress + 1e-9 >= m.at) {
          unlocked = { ...m, claimed: true };
          return unlocked;
        }
        return m;
      });
      persist({ ...state, savedAmount, milestones });
      if (unlocked) setLastReward(unlocked);
      return unlocked;
    },
    [persist, state],
  );

  const claimable = useMemo(() => {
    if (!state) return [];
    const p = savingsProgress(state);
    return state.milestones.filter((m) => !m.claimed && p >= m.at);
  }, [state]);

  const value = useMemo<SavingsContextValue>(
    () => ({
      ready,
      state,
      progress: state ? savingsProgress(state) : 0,
      addDeposit,
      claimable,
      lastReward,
      clearLastReward: () => setLastReward(null),
    }),
    [ready, state, addDeposit, claimable, lastReward],
  );

  return <SavingsContext.Provider value={value}>{children}</SavingsContext.Provider>;
}

export function useSavings() {
  const ctx = useContext(SavingsContext);
  if (!ctx) throw new Error('useSavings must be used within SavingsProvider');
  return ctx;
}
