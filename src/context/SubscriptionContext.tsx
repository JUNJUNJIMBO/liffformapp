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
  advanceSubscription,
  nextBillingDate,
  sortSubscriptions,
  subscriptionsDueSoon,
} from '@/lib/subscription';
import { loadSubscriptions, saveSubscriptions } from '@/lib/subscription-storage';
import type { Subscription } from '@/types/subscription';

type SubscriptionContextValue = {
  ready: boolean;
  subscriptions: Subscription[];
  dueTomorrow: Subscription[];
  dueToday: Subscription[];
  addSubscription: (input: { name: string; amountLabel: string; billingDay: number }) => void;
  markPaid: (id: string) => void;
  removeSubscription: (id: string) => void;
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

function uid() {
  return `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  useEffect(() => {
    let alive = true;
    void loadSubscriptions().then((state) => {
      if (!alive) return;
      setSubscriptions(state.subscriptions);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: Subscription[]) => {
    const sorted = sortSubscriptions(next);
    setSubscriptions(sorted);
    void saveSubscriptions({ subscriptions: sorted });
  }, []);

  const addSubscription = useCallback(
    (input: { name: string; amountLabel: string; billingDay: number }) => {
      const name = input.name.trim();
      if (!name) return;
      const billingDay = Math.min(28, Math.max(1, Math.floor(input.billingDay) || 1));
      persist([
        {
          id: uid(),
          name,
          amountLabel: input.amountLabel.trim(),
          billingDay,
          nextDueAt: nextBillingDate(billingDay),
          createdAt: new Date().toISOString(),
        },
        ...subscriptions,
      ]);
    },
    [persist, subscriptions],
  );

  const markPaid = useCallback(
    (id: string) => {
      persist(subscriptions.map((s) => (s.id === id ? advanceSubscription(s) : s)));
    },
    [persist, subscriptions],
  );

  const removeSubscription = useCallback(
    (id: string) => {
      persist(subscriptions.filter((s) => s.id !== id));
    },
    [persist, subscriptions],
  );

  const value = useMemo<SubscriptionContextValue>(() => {
    const dueToday = subscriptionsDueSoon(subscriptions, 0);
    const dueTomorrow = subscriptionsDueSoon(subscriptions, 1).filter(
      (s) => !dueToday.some((t) => t.id === s.id),
    );
    return {
      ready,
      subscriptions,
      dueToday,
      dueTomorrow,
      addSubscription,
      markPaid,
      removeSubscription,
    };
  }, [ready, subscriptions, addSubscription, markPaid, removeSubscription]);

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscriptions() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscriptions must be used within SubscriptionProvider');
  return ctx;
}
