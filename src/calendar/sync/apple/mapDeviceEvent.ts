import type { Event } from 'expo-calendar/legacy';

import type { ExternalEventDraft } from '@/calendar/sync/types';

function toIso(value: string | Date | undefined, fallbackMs: number): string {
  if (!value) return new Date(fallbackMs).toISOString();
  if (value instanceof Date) return value.toISOString();
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return new Date(fallbackMs).toISOString();
  return d.toISOString();
}

/** Map a device calendar event into an Orbit import draft (read-only path). */
export function mapDeviceEventToDraft(
  event: Event,
  calendarLabel: string,
): ExternalEventDraft | null {
  const title = (event.title ?? '').trim();
  if (!title) return null;

  const startAt = toIso(event.startDate, Date.now());
  const endFallback = new Date(startAt).getTime() + 60 * 60 * 1000;
  const endAt = toIso(event.endDate, endFallback);
  const allDay = Boolean(event.allDay);

  const notesParts: string[] = [];
  if (event.notes?.trim()) notesParts.push(event.notes.trim());
  if (event.location?.trim()) notesParts.push(`📍 ${event.location.trim()}`);

  const externalUpdatedAt =
    event.lastModifiedDate != null
      ? toIso(event.lastModifiedDate, Date.now())
      : undefined;

  return {
    title,
    notes: notesParts.length ? notesParts.join('\n') : undefined,
    startAt,
    endAt,
    allDay,
    source: {
      provider: 'apple',
      externalId: String(event.id),
      calendarId: event.calendarId ? String(event.calendarId) : undefined,
      calendarLabel,
      externalUpdatedAt,
    },
  };
}
