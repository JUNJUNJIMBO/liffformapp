import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  completeOnboarding as persistComplete,
  loadOnboarding,
  resetOnboarding as persistReset,
} from '@/lib/onboarding-storage';

type OnboardingContextValue = {
  ready: boolean;
  completed: boolean;
  complete: () => Promise<void>;
  reset: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadOnboarding().then((state) => {
      if (!alive) return;
      setCompleted(state.completed);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const complete = useCallback(async () => {
    await persistComplete();
    setCompleted(true);
  }, []);

  const reset = useCallback(async () => {
    await persistReset();
    setCompleted(false);
  }, []);

  const value = useMemo(
    () => ({ ready, completed, complete, reset }),
    [ready, completed, complete, reset],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
  return ctx;
}
