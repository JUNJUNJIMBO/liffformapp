import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { loadVault, saveVault } from '@/lib/vault-storage';
import type { VaultCategory, VaultNote } from '@/types/vault';

type VaultContextValue = {
  ready: boolean;
  notes: VaultNote[];
  addNote: (input: { title: string; body: string; category: VaultCategory }) => void;
  removeNote: (id: string) => void;
};

const VaultContext = createContext<VaultContextValue | null>(null);

function uid() {
  return `vault-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function VaultProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [notes, setNotes] = useState<VaultNote[]>([]);

  useEffect(() => {
    let alive = true;
    void loadVault().then((state) => {
      if (!alive) return;
      setNotes(state.notes);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: VaultNote[]) => {
    setNotes(next);
    void saveVault({ notes: next });
  }, []);

  const addNote = useCallback(
    (input: { title: string; body: string; category: VaultCategory }) => {
      const title = input.title.trim();
      const body = input.body.trim();
      if (!title || !body) return;
      const now = new Date().toISOString();
      persist([
        {
          id: uid(),
          title,
          body,
          category: input.category,
          createdAt: now,
          updatedAt: now,
        },
        ...notes,
      ]);
    },
    [notes, persist],
  );

  const removeNote = useCallback(
    (id: string) => {
      persist(notes.filter((n) => n.id !== id));
    },
    [notes, persist],
  );

  const value = useMemo(
    () => ({ ready, notes, addNote, removeNote }),
    [ready, notes, addNote, removeNote],
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault() {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVault must be used within VaultProvider');
  return ctx;
}
