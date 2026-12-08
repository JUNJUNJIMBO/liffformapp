import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarAttachment } from '@/calendar/types';

const KEY = 'little-orbit.calendar.attachments.v1';

/** Map eventId → attachments */
export type AttachmentMap = Record<string, CalendarAttachment[]>;

export async function loadAttachments(): Promise<AttachmentMap> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return {};
    return JSON.parse(raw) as AttachmentMap;
  } catch {
    return {};
  }
}

export async function saveAttachments(map: AttachmentMap): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(map));
}
