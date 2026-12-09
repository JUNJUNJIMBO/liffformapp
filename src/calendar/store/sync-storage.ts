import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarSyncState, ConflictPolicy } from '@/calendar/sync/types';

export const CALENDAR_SYNC_KEY = 'little-orbit.calendar.sync.v1';

const DEFAULT_STATE: CalendarSyncState = {
  connections: [],
  defaultConflictPolicy: 'keep-local',
};

export async function loadCalendarSyncState(): Promise<CalendarSyncState> {
  try {
    const raw = await AsyncStorage.getItem(CALENDAR_SYNC_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as CalendarSyncState;
    return {
      connections: Array.isArray(parsed.connections) ? parsed.connections : [],
      defaultConflictPolicy: (parsed.defaultConflictPolicy as ConflictPolicy) || 'keep-local',
      lastImportAt: parsed.lastImportAt,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export async function saveCalendarSyncState(state: CalendarSyncState): Promise<void> {
  await AsyncStorage.setItem(CALENDAR_SYNC_KEY, JSON.stringify(state));
}
