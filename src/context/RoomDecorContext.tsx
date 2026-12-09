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
  DEFAULT_ROOM_DECOR,
  FURNITURE_CATALOG,
  WALL_PRESETS,
  getWallPreset,
  type FurnitureId,
  type FurnitureItem,
  type RoomDecorState,
  type WallId,
  type WallPreset,
} from '@/data/furniture';
import { useProgress } from '@/context/ProgressContext';
import { useStreak } from '@/context/StreakContext';
import { loadRoomDecor, saveRoomDecor } from '@/lib/room-storage';

type RoomDecorContextValue = {
  ready: boolean;
  placed: FurnitureId[];
  wallId: WallId;
  wall: WallPreset;
  toggle: (id: FurnitureId) => void;
  setWall: (id: WallId) => void;
  isPlaced: (id: FurnitureId) => boolean;
  isFurnitureUnlocked: (item: FurnitureItem) => boolean;
  isWallUnlocked: (wall: WallPreset) => boolean;
};

const RoomDecorContext = createContext<RoomDecorContextValue | null>(null);

export function RoomDecorProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<RoomDecorState>(DEFAULT_ROOM_DECOR);
  const { claimedMissionIds } = useProgress();
  const { milestones } = useStreak();
  const claimedMilestoneIds = useMemo(
    () => milestones.filter((m) => m.claimed).map((m) => m.id),
    [milestones],
  );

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

  const isFurnitureUnlocked = useCallback(
    (item: FurnitureItem) => {
      if (item.unlockedByDefault) return true;
      if (item.unlockMissionId && claimedMissionIds.includes(item.unlockMissionId)) return true;
      if (item.unlockMilestoneId && claimedMilestoneIds.includes(item.unlockMilestoneId)) {
        return true;
      }
      return false;
    },
    [claimedMissionIds, claimedMilestoneIds],
  );

  const isWallUnlocked = useCallback(
    (wall: WallPreset) => {
      if (wall.unlockedByDefault) return true;
      if (wall.unlockMissionId && claimedMissionIds.includes(wall.unlockMissionId)) return true;
      if (wall.unlockMilestoneId && claimedMilestoneIds.includes(wall.unlockMilestoneId)) {
        return true;
      }
      return false;
    },
    [claimedMissionIds, claimedMilestoneIds],
  );

  const toggle = useCallback(
    (id: FurnitureId) => {
      const item = FURNITURE_CATALOG.find((f) => f.id === id);
      if (item && !isFurnitureUnlocked(item)) return;
      persist({
        ...state,
        placed: state.placed.includes(id)
          ? state.placed.filter((x) => x !== id)
          : [...state.placed, id],
      });
    },
    [persist, state, isFurnitureUnlocked],
  );

  const setWall = useCallback(
    (id: WallId) => {
      const wall = WALL_PRESETS.find((w) => w.id === id);
      if (wall && !isWallUnlocked(wall)) return;
      persist({ ...state, wallId: id });
    },
    [persist, state, isWallUnlocked],
  );

  const value = useMemo<RoomDecorContextValue>(
    () => ({
      ready,
      placed: state.placed,
      wallId: state.wallId,
      wall: getWallPreset(state.wallId),
      toggle,
      setWall,
      isPlaced: (id) => state.placed.includes(id),
      isFurnitureUnlocked,
      isWallUnlocked,
    }),
    [ready, state.placed, state.wallId, toggle, setWall, isFurnitureUnlocked, isWallUnlocked],
  );

  return <RoomDecorContext.Provider value={value}>{children}</RoomDecorContext.Provider>;
}

export function useRoomDecor() {
  const ctx = useContext(RoomDecorContext);
  if (!ctx) throw new Error('useRoomDecor must be used within RoomDecorProvider');
  return ctx;
}
