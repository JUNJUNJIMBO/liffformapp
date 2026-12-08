import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { DEFAULT_ROOM_DECOR, type FurnitureId, type RoomDecorState } from '@/data/furniture';
import { loadRoomDecor, saveRoomDecor } from '@/lib/room-storage';

type RoomDecorContextValue = {
  ready: boolean;
  placed: FurnitureId[];
  toggle: (id: FurnitureId) => void;
  isPlaced: (id: FurnitureId) => boolean;
};

const RoomDecorContext = createContext<RoomDecorContextValue | null>(null);

export function RoomDecorProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<RoomDecorState>(DEFAULT_ROOM_DECOR);

  useEffect(() => {
    let alive = true;
    void loadRoomDecor().then((next) => {
      if (!alive) return;
      setState(next);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const persist = useCallback((next: RoomDecorState) => {
    setState(next);
    void saveRoomDecor(next);
  }, []);

  const toggle = useCallback(
    (id: FurnitureId) => {
      persist({
        placed: state.placed.includes(id)
          ? state.placed.filter((x) => x !== id)
          : [...state.placed, id],
      });
    },
    [persist, state.placed],
  );

  const value = useMemo<RoomDecorContextValue>(
    () => ({
      ready,
      placed: state.placed,
      toggle,
      isPlaced: (id) => state.placed.includes(id),
    }),
    [ready, state.placed, toggle],
  );

  return <RoomDecorContext.Provider value={value}>{children}</RoomDecorContext.Provider>;
}

export function useRoomDecor() {
  const ctx = useContext(RoomDecorContext);
  if (!ctx) throw new Error('useRoomDecor must be used within RoomDecorProvider');
  return ctx;
}
