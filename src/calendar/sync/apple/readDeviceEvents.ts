import { Platform } from 'react-native';
import * as Calendar from 'expo-calendar/legacy';

import { mapDeviceEventToDraft } from '@/calendar/sync/apple/mapDeviceEvent';
import type { ExternalEventDraft } from '@/calendar/sync/types';

export type DeviceCalendarInfo = {
  id: string;
  title: string;
  color?: string;
  sourceName?: string;
  allowsModifications: boolean;
};

const MAX_EVENTS = 500;

function shiftDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

export function isDeviceCalendarSupported(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function listDeviceCalendars(): Promise<DeviceCalendarInfo[]> {
  if (!isDeviceCalendarSupported()) return [];
  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  return calendars.map((c) => ({
    id: c.id,
    title: c.title,
    color: c.color,
    sourceName: c.source?.name,
    allowsModifications: c.allowsModifications,
  }));
}

/**
 * Read events from selected device calendars in a window around today.
 * No writeback — import drafts only.
 */
export async function readDeviceEvents(options: {
  calendarIds: string[];
  calendarLabels?: Record<string, string>;
  pastDays?: number;
  futureDays?: number;
}): Promise<ExternalEventDraft[]> {
  if (!isDeviceCalendarSupported() || !options.calendarIds.length) return [];

  const pastDays = options.pastDays ?? 30;
  const futureDays = options.futureDays ?? 180;
  const now = new Date();
  const start = shiftDays(now, -pastDays);
  const end = shiftDays(now, futureDays);

  const events = await Calendar.getEventsAsync(options.calendarIds, start, end);
  const drafts: ExternalEventDraft[] = [];
  for (const event of events.slice(0, MAX_EVENTS)) {
    const label =
      options.calendarLabels?.[event.calendarId] ??
      event.calendarId ??
      'Device calendar';
    const draft = mapDeviceEventToDraft(event, label);
    if (draft) drafts.push(draft);
  }
  return drafts;
}
