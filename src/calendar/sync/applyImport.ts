import type { CalendarEvent } from '@/calendar/types';
import type { ExternalEventDraft } from '@/calendar/sync/types';

function makeId(): string {
  return `cal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function draftToNewEvent(draft: ExternalEventDraft): CalendarEvent {
  const now = new Date().toISOString();
  return {
    id: makeId(),
    title: draft.title,
    notes: draft.notes,
    startAt: draft.startAt,
    endAt: draft.endAt,
    allDay: draft.allDay,
    recurrence: draft.recurrence,
    attachmentIds: [],
    source: draft.source,
    createdAt: now,
    updatedAt: now,
  };
}

export function draftOntoExisting(existing: CalendarEvent, draft: ExternalEventDraft): CalendarEvent {
  return {
    ...existing,
    title: draft.title,
    notes: draft.notes,
    startAt: draft.startAt,
    endAt: draft.endAt,
    allDay: draft.allDay,
    recurrence: draft.recurrence,
    source: draft.source,
    updatedAt: new Date().toISOString(),
  };
}
