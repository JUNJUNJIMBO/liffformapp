import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loadLibrary, pickDigestSuggestion, saveLibrary, unreadItems } from '@/lib/library-storage';
import type { LibraryItem, ShoppingItem, ShoppingKind } from '@/types/library';

type LibraryContextValue = {
  ready: boolean;
  items: LibraryItem[];
  shopping: ShoppingItem[];
  unread: LibraryItem[];
  digest: LibraryItem | null;
  nearbyNotifyEnabled: boolean;
  markRead: (id: string) => void;
  markUnread: (id: string) => void;
  addIngredientsToShopping: (itemId: string) => number;
  addShoppingItem: (name: string, kind?: ShoppingKind) => ShoppingItem | null;
  toggleShopping: (id: string) => void;
  removeShopping: (id: string) => void;
  clearDoneShopping: () => void;
  setNearbyNotifyEnabled: (on: boolean) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [shopping, setShopping] = useState<ShoppingItem[]>([]);
  const [nearbyNotifyEnabled, setNearby] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadLibrary().then((state) => {
      if (!alive) return;
      setItems(state.items);
      setShopping(state.shopping);
      setNearby(state.nearbyNotifyEnabled);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback(
    (next: { items?: LibraryItem[]; shopping?: ShoppingItem[]; nearbyNotifyEnabled?: boolean }) => {
      const itemsNext = next.items ?? items;
      const shoppingNext = next.shopping ?? shopping;
      const nearbyNext = next.nearbyNotifyEnabled ?? nearbyNotifyEnabled;
      setItems(itemsNext);
      setShopping(shoppingNext);
      setNearby(nearbyNext);
      void saveLibrary({
        items: itemsNext,
        shopping: shoppingNext,
        nearbyNotifyEnabled: nearbyNext,
      });
    },
    [items, shopping, nearbyNotifyEnabled],
  );

  const markRead = useCallback(
    (id: string) => {
      persist({
        items: items.map((i) =>
          i.id === id ? { ...i, readAt: i.readAt ?? new Date().toISOString() } : i,
        ),
      });
    },
    [items, persist],
  );

  const markUnread = useCallback(
    (id: string) => {
      persist({
        items: items.map((i) => (i.id === id ? { ...i, readAt: null } : i)),
      });
    },
    [items, persist],
  );

  const addIngredientsToShopping = useCallback(
    (itemId: string) => {
      const recipe = items.find((i) => i.id === itemId);
      if (!recipe?.ingredients?.length) return 0;
      const existing = new Set(shopping.map((s) => s.name.toLowerCase()));
      const added: ShoppingItem[] = [];
      for (const name of recipe.ingredients) {
        if (existing.has(name.toLowerCase())) continue;
        added.push({
          id: uid('shop'),
          name,
          done: false,
          kind: 'recipe',
          fromRecipeId: recipe.id,
          fromRecipeTitle: recipe.title,
          createdAt: new Date().toISOString(),
        });
        existing.add(name.toLowerCase());
      }
      persist({
        shopping: added.length ? [...added, ...shopping] : shopping,
        items: items.map((i) =>
          i.id === itemId ? { ...i, readAt: i.readAt ?? new Date().toISOString() } : i,
        ),
      });
      return added.length;
    },
    [items, persist, shopping],
  );

  const addShoppingItem = useCallback(
    (name: string, kind: ShoppingKind = 'manual') => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const exists = shopping.some((s) => s.name.toLowerCase() === trimmed.toLowerCase() && !s.done);
      if (exists) return null;
      const next: ShoppingItem = {
        id: uid('shop'),
        name: trimmed,
        done: false,
        kind,
        createdAt: new Date().toISOString(),
      };
      persist({ shopping: [next, ...shopping] });
      return next;
    },
    [persist, shopping],
  );

  const toggleShopping = useCallback(
    (id: string) => {
      persist({
        shopping: shopping.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
      });
    },
    [persist, shopping],
  );

  const removeShopping = useCallback(
    (id: string) => {
      persist({ shopping: shopping.filter((s) => s.id !== id) });
    },
    [persist, shopping],
  );

  const clearDoneShopping = useCallback(() => {
    persist({ shopping: shopping.filter((s) => !s.done) });
  }, [persist, shopping]);

  const setNearbyNotifyEnabled = useCallback(
    (on: boolean) => {
      persist({ nearbyNotifyEnabled: on });
    },
    [persist],
  );

  const unread = useMemo(() => unreadItems(items), [items]);
  const digest = useMemo(() => pickDigestSuggestion(items), [items]);

  const value = useMemo(
    () => ({
      ready,
      items,
      shopping,
      unread,
      digest,
      nearbyNotifyEnabled,
      markRead,
      markUnread,
      addIngredientsToShopping,
      addShoppingItem,
      toggleShopping,
      removeShopping,
      clearDoneShopping,
      setNearbyNotifyEnabled,
    }),
    [
      ready,
      items,
      shopping,
      unread,
      digest,
      nearbyNotifyEnabled,
      markRead,
      markUnread,
      addIngredientsToShopping,
      addShoppingItem,
      toggleShopping,
      removeShopping,
      clearDoneShopping,
      setNearbyNotifyEnabled,
    ],
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
