import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  DEFAULT_ROOM_DECOR,
  type FurnitureId,
  type RoomDecorState,
  type WallId,
  WALL_PRESETS,
  FURNITURE_CATALOG,
} from '@/data/furniture';

const KEY = 'little-orbit.room-decor.v1';

const FURNITURE_IDS = new Set(FURNITURE_CATALOG.map((f) => f.id));
const WALL_IDS = new Set(WALL_PRESETS.map((w) => w.id));

export async function loadRoomDecor(): Promise<RoomDecorState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_ROOM_DECOR;
    const parsed = JSON.parse(raw) as Partial<RoomDecorState>;
    if (!Array.isArray(parsed.placed)) return DEFAULT_ROOM_DECOR;
    const placed = parsed.placed.filter((id): id is FurnitureId =>
      FURNITURE_IDS.has(id as FurnitureId),
    );
    const wallId =
      parsed.wallId && WALL_IDS.has(parsed.wallId) ? parsed.wallId : DEFAULT_ROOM_DECOR.wallId;
    return { placed, wallId };
  } catch {
    return DEFAULT_ROOM_DECOR;
  }
}

export async function saveRoomDecor(state: RoomDecorState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
