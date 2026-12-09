import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CalendarEvent } from '@/calendar/types';
import { addDays, combineDayAndTime, toDayKey } from '@/calendar/utils/dates';

const KEY = 'little-orbit.calendar.events.v1';

function makeId(): string {
  return `cal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function seedCalendarEvents(now = new Date()): CalendarEvent[] {
  const today = toDayKey(now);
  const iso = now.toISOString();
  return [
    {
      id: makeId(),
      // Titles are i18n keys resolved at display time via displayEventTitle().
      title: 'calendar.seed.stretch',
      notes: '',
      startAt: combineDayAndTime(today, 8, 0),
      endAt: combineDayAndTime(today, 8, 30),
      allDay: false,
      attachmentIds: [],
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: makeId(),
      title: 'calendar.seed.focus',
      startAt: combineDayAndTime(addDays(today, 1), 10, 0),
      endAt: combineDayAndTime(addDays(today, 1), 11, 30),
      allDay: false,
      recurrence: { rule: 'weekly' },
      attachmentIds: [],
      createdAt: iso,
      updatedAt: iso,
    },
    {
      id: makeId(),
      title: 'calendar.seed.quiet',
      startAt: combineDayAndTime(addDays(today, 2), 0, 0),
      endAt: combineDayAndTime(addDays(today, 2), 23, 59),
      allDay: true,
      attachmentIds: [],
      createdAt: iso,
      updatedAt: iso,
    },
  ];
}

export async function loadCalendarEvents(): Promise<CalendarEvent[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedCalendarEvents();
      await AsyncStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as CalendarEvent[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = seedCalendarEvents();
      await AsyncStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed.filter((e) => e && typeof e.id === 'string' && typeof e.title === 'string');
  } catch {
    return seedCalendarEvents();
  }
}

export async function saveCalendarEvents(events: CalendarEvent[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(events));
}
