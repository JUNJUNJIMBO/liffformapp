import type { CalendarEvent, CalendarOccurrence, CalendarRecurrence } from '@/calendar/types';
import { addDays, dayKeyFromIso, parseDayKey, toDayKey } from '@/calendar/utils/dates';

function advance(dayKey: string, rule: CalendarRecurrence['rule']): string {
  const dt = parseDayKey(dayKey);
  if (rule === 'daily') dt.setDate(dt.getDate() + 1);
  else if (rule === 'weekly') dt.setDate(dt.getDate() + 7);
  else if (rule === 'monthly') dt.setMonth(dt.getMonth() + 1);
  else dt.setFullYear(dt.getFullYear() + 1);
  return toDayKey(dt);
}

function occurrenceOnDay(event: CalendarEvent, dayKey: string): CalendarOccurrence {
  const start = new Date(event.startAt);
  const end = new Date(event.endAt);
  const duration = Math.max(end.getTime() - start.getTime(), 30 * 60 * 1000);
  const day = parseDayKey(dayKey);
  if (event.allDay) {
    const s = parseDayKey(dayKey);
    const e = parseDayKey(dayKey);
    e.setHours(23, 59, 59, 999);
    return {
      eventId: event.id,
      occurrenceKey: `${event.id}_${dayKey}`,
      title: event.title,
      notes: event.notes,
      startAt: s.toISOString(),
      endAt: e.toISOString(),
      allDay: true,
      isRecurring: !!event.recurrence,
    };
  }
  day.setHours(start.getHours(), start.getMinutes(), 0, 0);
  const endAt = new Date(day.getTime() + duration);
  return {
    eventId: event.id,
    occurrenceKey: `${event.id}_${dayKey}`,
    title: event.title,
    notes: event.notes,
    startAt: day.toISOString(),
    endAt: endAt.toISOString(),
    allDay: false,
    isRecurring: !!event.recurrence,
  };
}

/** Expand events into occurrences overlapping [rangeStart, rangeEnd] day keys inclusive. */
export function expandOccurrences(
  events: CalendarEvent[],
  rangeStart: string,
  rangeEnd: string,
): CalendarOccurrence[] {
  const out: CalendarOccurrence[] = [];

  for (const event of events) {
    const originDay = dayKeyFromIso(event.startAt);
    if (!event.recurrence) {
      if (originDay >= rangeStart && originDay <= rangeEnd) {
        out.push(occurrenceOnDay(event, originDay));
      }
      continue;
    }

    const until = event.recurrence.until ?? '9999-12-31';
    let cursor = originDay;
    let guard = 0;
    while (cursor <= rangeEnd && cursor <= until && guard < 400) {
      if (cursor >= rangeStart) out.push(occurrenceOnDay(event, cursor));
      cursor = advance(cursor, event.recurrence.rule);
      guard += 1;
    }
  }

  return out.sort((a, b) => a.startAt.localeCompare(b.startAt));
}

export function occurrencesForDay(
  events: CalendarEvent[],
  dayKey: string,
): CalendarOccurrence[] {
  return expandOccurrences(events, dayKey, dayKey);
}
