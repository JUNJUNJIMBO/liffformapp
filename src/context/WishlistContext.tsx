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
import { detectSource, normalizeUrl, sourceLabel, titleFromUrl } from '@/lib/url';
import type { PriceDropAlert, WishlistItem } from '@/types/wishlist';

type WishlistContextValue = {
  ready: boolean;
  items: WishlistItem[];
  alerts: PriceDropAlert[];
  lastDrops: PriceDropAlert[];
  addFromUrl: (urlInput: string, options?: { title?: string }) => Promise<WishlistItem | null>;
  removeItem: (id: string) => void;
  runPriceCheck: () => Promise<PriceDropAlert[]>;
  clearLastDrops: () => void;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

function uid() {
  return `wish_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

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
      const fromItems = w
        .filter((item) => item.previousPrice > item.price && item.price > 0)
        .map((item) => ({
          itemId: item.id,
          title: item.title,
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

  const persistItems = useCallback((next: WishlistItem[]) => {
    setItems(next);
    void saveWishlist(next);
  }, []);

  const addFromUrl = useCallback(
    async (urlInput: string, options?: { title?: string }) => {
      const url = normalizeUrl(urlInput);
      if (!url) return null;
      const existing = items.find((i) => i.url === url);
      if (existing) return existing;

      const host = (() => {
        try {
          return new URL(url).hostname.replace(/^www\./, '');
        } catch {
          return sourceLabel(detectSource(url));
        }
      })();

      const nextItem: WishlistItem = {
        id: uid(),
        title: options?.title?.trim() || titleFromUrl(url),
        storeLabel: host,
        currency: '¥',
        price: 0,
        previousPrice: 0,
        url,
        updatedAt: new Date().toISOString(),
      };
      persistItems([nextItem, ...items]);
      return nextItem;
    },
    [items, persistItems],
  );

  const removeItem = useCallback(
    (id: string) => {
      persistItems(items.filter((i) => i.id !== id));
    },
    [items, persistItems],
  );

  const runPriceCheck = useCallback(async () => {
    const priced = items.filter((i) => i.price > 0);
    if (!priced.length) {
      setLastDrops([]);
      return [];
    }
    const { items: checked, drops } = mockPriceCheck(priced);
    const byId = new Map(checked.map((i) => [i.id, i]));
    const next = items.map((i) => byId.get(i.id) ?? i);
    persistItems(next);
    if (drops.length) {
      const merged = [...drops, ...alerts];
      setAlerts(merged);
      void savePriceAlerts(merged);
      setLastDrops(drops);
    } else {
      setLastDrops([]);
    }
    return drops;
  }, [items, alerts, persistItems]);

  const value = useMemo(
    () => ({
      ready,
      items,
      alerts,
      lastDrops,
      addFromUrl,
      removeItem,
      runPriceCheck,
      clearLastDrops: () => setLastDrops([]),
    }),
    [ready, items, alerts, lastDrops, addFromUrl, removeItem, runPriceCheck],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
