import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_ROOM_DECOR, type FurnitureId, type RoomDecorState } from '@/data/furniture';

const KEY = 'little-orbit.room-decor.v1';

export async function loadRoomDecor(): Promise<RoomDecorState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_ROOM_DECOR;
    const parsed = JSON.parse(raw) as RoomDecorState;
    if (!Array.isArray(parsed.placed)) return DEFAULT_ROOM_DECOR;
    return { placed: parsed.placed as FurnitureId[] };
  } catch {
    return DEFAULT_ROOM_DECOR;
  }
}

export async function saveRoomDecor(state: RoomDecorState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
