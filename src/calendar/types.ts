/**
 * Calendar domain types (Phase 1 Step 1).
 *
 * Phase 2 extension points (design only — not implemented yet):
 * - kind?: 'event' | 'todo' | 'reminder'
 * - deadline?: boolean
 * - weather / holiday / iCal / share hooks
 */

export type CalendarViewMode = 'month' | 'week' | 'day';

export type RecurrenceRule = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type CalendarRecurrence = {
  rule: RecurrenceRule;
  /** ISO date (YYYY-MM-DD) inclusive end, optional. */
  until?: string;
};

export type CalendarEventSourceProvider = 'local' | 'ics' | 'google' | 'apple';

export type CalendarEventSource = {
  provider: CalendarEventSourceProvider;
  /** External stable id (ICS UID, Google event id, …). */
  externalId: string;
  calendarId?: string;
  externalUpdatedAt?: string;
  calendarLabel?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  notes?: string;
  /** ISO datetime */
  startAt: string;
  /** ISO datetime */
  endAt: string;
  allDay: boolean;
  recurrence?: CalendarRecurrence;
  /** Reserved for later dress-up; unused in Step 1. */
  colorDayOverride?: string;
  /** Reserved for attachments phase. */
  attachmentIds: string[];
  /** Optional external sync metadata (Phase A+: ICS / Google / Apple). */
  source?: CalendarEventSource;
  createdAt: string;
  updatedAt: string;
};

/** Expanded occurrence for rendering (may share series id). */
export type CalendarOccurrence = {
  eventId: string;
  occurrenceKey: string;
  title: string;
  notes?: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  isRecurring: boolean;
};

export type CalendarUndoAction =
  | { type: 'create'; event: CalendarEvent }
  | { type: 'update'; before: CalendarEvent; after: CalendarEvent }
  | { type: 'delete'; event: CalendarEvent }
  | { type: 'move'; before: CalendarEvent; after: CalendarEvent };

export type CalendarState = {
  events: CalendarEvent[];
  viewMode: CalendarViewMode;
  /** Anchor date YYYY-MM-DD for the visible range. */
  focusDayKey: string;
  clipboardEventId: string | null;
  /** When set, next day/slot tap moves this event (long-press move UX). */
  movingEventId: string | null;
  undoStack: CalendarUndoAction[];
};

export type CalendarDayStyle = {
  dateKey: string;
  /** Theme token name preferred over raw hex. */
  backgroundToken?: 'primarySoft' | 'accentSoft' | 'surfaceMuted';
  stampIds: string[];
};

export type CalendarStamp = {
  id: string;
  glyph: string;
  unlock: 'free' | 'mission';
};

export type CalendarAttachment = {
  id: string;
  kind: 'url' | 'note' | 'image';
  label: string;
  value: string;
};
