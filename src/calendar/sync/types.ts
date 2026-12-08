import type { CalendarEvent, CalendarEventSource } from '@/calendar/types';

export type ConflictPolicy = 'keep-local' | 'prefer-external' | 'prefer-newer' | 'duplicate';

export type SyncProvider = 'ics' | 'google' | 'apple';

export type SyncConnection = {
  id: string;
  provider: SyncProvider;
  label: string;
  selectedCalendarIds: string[];
  status: 'disconnected' | 'connected' | 'error';
  lastSyncAt?: string;
  lastError?: string;
};

export type CalendarSyncState = {
  connections: SyncConnection[];
  defaultConflictPolicy: ConflictPolicy;
  lastImportAt?: string;
};

export type ExternalEventDraft = {
  title: string;
  notes?: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  recurrence?: CalendarEvent['recurrence'];
  source: CalendarEventSource;
  /** Shown in preview when RRULE was expanded or partially supported. */
  warning?: string;
};

export type ImportRowKind = 'new' | 'update' | 'skip' | 'conflict';

export type ImportPreviewRow = {
  key: string;
  kind: ImportRowKind;
  draft: ExternalEventDraft;
  existingId?: string;
  selected: boolean;
};
