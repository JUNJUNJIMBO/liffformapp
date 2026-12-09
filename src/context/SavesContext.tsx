import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { loadSaves, saveSaves } from '@/lib/saves-storage';
import { detectSource, normalizeUrl, titleFromUrl } from '@/lib/url';
import type { SavedItem, SavedVia } from '@/types/saved';

type AddOptions = {
  note?: string;
  via?: SavedVia;
  title?: string;
};

type SavesContextValue = {
  items: SavedItem[];
  loading: boolean;
  addFromUrl: (urlInput: string, options?: AddOptions) => Promise<SavedItem>;
  remove: (id: string) => Promise<void>;
};

const SavesContext = createContext<SavesContextValue | null>(null);

function migrateItem(raw: SavedItem): SavedItem {
  return {
    ...raw,
    via: raw.via ?? 'manual',
  };
}

export function SavesProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await loadSaves();
      if (mounted) {
        setItems(stored.map(migrateItem));
        setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (next: SavedItem[]) => {
    setItems(next);
    await saveSaves(next);
  }, []);

  const addFromUrl = useCallback(
    async (urlInput: string, options: AddOptions = {}) => {
      const url = normalizeUrl(urlInput);
      if (!url) {
        throw new Error('有効な URL を入力してください');
      }
      const item: SavedItem = {
        id: `save_${Date.now()}`,
        url,
        title: options.title?.trim() || titleFromUrl(url),
        source: detectSource(url),
        via: options.via ?? 'manual',
        note: options.note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      const next = [item, ...items.filter((existing) => existing.url !== url)];
      await persist(next);
      return item;
    },
    [items, persist],
  );

  const remove = useCallback(
    async (id: string) => {
      await persist(items.filter((item) => item.id !== id));
    },
    [items, persist],
  );

  return (
    <SavesContext.Provider value={{ items, loading, addFromUrl, remove }}>
      {children}
    </SavesContext.Provider>
  );
}

export function useSaves() {
  const ctx = useContext(SavesContext);
  if (!ctx) throw new Error('useSaves must be used within SavesProvider');
  return ctx;
}
