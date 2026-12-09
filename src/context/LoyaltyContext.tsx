import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loadLoyalty, saveLoyalty } from '@/lib/loyalty-storage';
import type { LoyaltyCard } from '@/types/loyalty';

type LoyaltyContextValue = {
  ready: boolean;
  cards: LoyaltyCard[];
  addCard: (input: { storeName: string; code: string; note?: string }) => void;
  removeCard: (id: string) => void;
};

const LoyaltyContext = createContext<LoyaltyContextValue | null>(null);

function uid() {
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cards, setCards] = useState<LoyaltyCard[]>([]);

  useEffect(() => {
    let alive = true;
    void loadLoyalty().then((state) => {
      if (!alive) return;
      setCards(state.cards);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: LoyaltyCard[]) => {
    setCards(next);
    void saveLoyalty({ cards: next });
  }, []);

  const addCard = useCallback(
    (input: { storeName: string; code: string; note?: string }) => {
      const storeName = input.storeName.trim();
      const code = input.code.trim();
      if (!storeName || !code) return;
      persist([
        {
          id: uid(),
          storeName,
          code,
          note: input.note?.trim() || undefined,
          createdAt: new Date().toISOString(),
        },
        ...cards,
      ]);
    },
    [cards, persist],
  );

  const removeCard = useCallback(
    (id: string) => {
      persist(cards.filter((c) => c.id !== id));
    },
    [cards, persist],
  );

  const value = useMemo(
    () => ({ ready, cards, addCard, removeCard }),
    [ready, cards, addCard, removeCard],
  );

  return <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>;
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext);
  if (!ctx) throw new Error('useLoyalty must be used within LoyaltyProvider');
  return ctx;
}
