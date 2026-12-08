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
  loadPriceAlerts,
  loadWishlist,
  mockPriceCheck,
  savePriceAlerts,
  saveWishlist,
} from '@/lib/wishlist-storage';
import type { PriceDropAlert, WishlistItem } from '@/types/wishlist';

type WishlistContextValue = {
  ready: boolean;
  items: WishlistItem[];
  alerts: PriceDropAlert[];
  lastDrops: PriceDropAlert[];
  runPriceCheck: () => Promise<PriceDropAlert[]>;
  clearLastDrops: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [alerts, setAlerts] = useState<PriceDropAlert[]>([]);
  const [lastDrops, setLastDrops] = useState<PriceDropAlert[]>([]);

  useEffect(() => {
    let alive = true;
    void Promise.all([loadWishlist(), loadPriceAlerts()]).then(([w, a]) => {
      if (!alive) return;
      setItems(w);
      setAlerts(a);
      // Restore tip-ready drops after remount (AsyncStorage survives; in-memory lastDrops does not).
      const fromItems = w
        .filter((item) => item.previousPrice > item.price)
        .map((item) => ({
          itemId: item.id,
          titleKey: item.titleKey,
          from: item.previousPrice,
          to: item.price,
          at: item.updatedAt,
        }));
      setLastDrops(fromItems.length ? fromItems : a.slice(0, 3));
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const runPriceCheck = useCallback(async () => {
    const { items: next, drops } = mockPriceCheck(items);
    setItems(next);
    void saveWishlist(next);
    if (drops.length) {
      const merged = [...drops, ...alerts];
      setAlerts(merged);
      void savePriceAlerts(merged);
      setLastDrops(drops);
    } else {
      setLastDrops([]);
    }
    return drops;
  }, [items, alerts]);

  const value = useMemo(
    () => ({
      ready,
      items,
      alerts,
      lastDrops,
      runPriceCheck,
      clearLastDrops: () => setLastDrops([]),
    }),
    [ready, items, alerts, lastDrops, runPriceCheck],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
