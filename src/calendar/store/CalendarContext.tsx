import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { draftOntoExisting } from '@/calendar/sync/applyImport';
import type { ExternalEventDraft } from '@/calendar/sync/types';
import { loadCalendarEvents, saveCalendarEvents } from '@/calendar/store/storage';
import type {
  CalendarEvent,
  CalendarState,
  CalendarUndoAction,
  CalendarViewMode,
  RecurrenceRule,
} from '@/calendar/types';
import { shiftEventTimes, toDayKey } from '@/calendar/utils/dates';

type DraftInput = {
  title: string;
  notes?: string;
  startAt: string;
  endAt: string;
  allDay: boolean;
  recurrenceRule?: RecurrenceRule | 'none';
  recurrenceUntil?: string;
};

type CalendarContextValue = {
  ready: boolean;
  events: CalendarEvent[];
  viewMode: CalendarViewMode;
  focusDayKey: string;
  clipboardEventId: string | null;
  movingEventId: string | null;
  canUndo: boolean;
  setViewMode: (mode: CalendarViewMode) => void;
  setFocusDayKey: (dayKey: string) => void;
  addEvent: (draft: DraftInput) => CalendarEvent;
  updateEvent: (id: string, draft: DraftInput) => void;
  deleteEvent: (id: string) => void;
  beginMove: (id: string) => void;
  cancelMove: () => void;
  completeMoveToDay: (dayKey: string) => void;
  copyEvent: (id: string) => void;
  pasteEvent: (dayKey: string) => void;
  undo: () => void;
  /** Bulk apply ICS/external import (create + update). */
  applyImportedEvents: (
    create: CalendarEvent[],
    updates: { id: string; draft: ExternalEventDraft }[],
  ) => void;
  /** Append a note line to an event (maps share, etc.). */
  appendEventNote: (id: string, noteLine: string) => void;
};

const CalendarContext = createContext<CalendarContextValue | null>(null);

function makeId(): string {
  return `cal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function toEventFields(draft: DraftInput): Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt' | 'attachmentIds'> {
  const recurrence =
    draft.recurrenceRule && draft.recurrenceRule !== 'none'
      ? { rule: draft.recurrenceRule, until: draft.recurrenceUntil }
      : undefined;
  return {
    title: draft.title.trim() || 'calendar.untitled',
    notes: draft.notes?.trim() || undefined,
    startAt: draft.startAt,
    endAt: draft.endAt,
    allDay: draft.allDay,
    recurrence,
  };
}

export function CalendarProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [focusDayKey, setFocusDayKey] = useState(toDayKey());
  const [clipboardEventId, setClipboardEventId] = useState<string | null>(null);
  const [movingEventId, setMovingEventId] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<CalendarUndoAction[]>([]);

  useEffect(() => {
    let alive = true;
    void loadCalendarEvents().then((loaded) => {
      if (!alive) return;
      setEvents(loaded);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveCalendarEvents(events);
  }, [events, ready]);

  const pushUndo = useCallback((action: CalendarUndoAction) => {
    setUndoStack((prev) => [...prev.slice(-19), action]);
  }, []);

  const addEvent = useCallback(
    (draft: DraftInput) => {
      const now = new Date().toISOString();
      const event: CalendarEvent = {
        id: makeId(),
        ...toEventFields(draft),
        attachmentIds: [],
        createdAt: now,
        updatedAt: now,
      };
      setEvents((prev) => [event, ...prev]);
      pushUndo({ type: 'create', event });
      return event;
    },
    [pushUndo],
  );

  const updateEvent = useCallback(
    (id: string, draft: DraftInput) => {
      setEvents((prev) => {
        const before = prev.find((e) => e.id === id);
        if (!before) return prev;
        const after: CalendarEvent = {
          ...before,
          ...toEventFields(draft),
          updatedAt: new Date().toISOString(),
        };
        pushUndo({ type: 'update', before, after });
        return prev.map((e) => (e.id === id ? after : e));
      });
    },
    [pushUndo],
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setEvents((prev) => {
        const before = prev.find((e) => e.id === id);
        if (!before) return prev;
        pushUndo({ type: 'delete', event: before });
        return prev.filter((e) => e.id !== id);
      });
      if (clipboardEventId === id) setClipboardEventId(null);
      if (movingEventId === id) setMovingEventId(null);
    },
    [clipboardEventId, movingEventId, pushUndo],
  );

  const beginMove = useCallback((id: string) => {
    setMovingEventId(id);
  }, []);

  const cancelMove = useCallback(() => setMovingEventId(null), []);

  const completeMoveToDay = useCallback(
    (dayKey: string) => {
      if (!movingEventId) return;
      setEvents((prev) => {
        const before = prev.find((e) => e.id === movingEventId);
        if (!before) return prev;
        const shifted = shiftEventTimes(before.startAt, before.endAt, dayKey);
        const after: CalendarEvent = {
          ...before,
          ...shifted,
          updatedAt: new Date().toISOString(),
        };
        pushUndo({ type: 'move', before, after });
        return prev.map((e) => (e.id === movingEventId ? after : e));
      });
      setMovingEventId(null);
    },
    [movingEventId, pushUndo],
  );

  const copyEvent = useCallback((id: string) => {
    setClipboardEventId(id);
  }, []);

  const pasteEvent = useCallback(
    (dayKey: string) => {
      if (!clipboardEventId) return;
      setEvents((prev) => {
        const source = prev.find((e) => e.id === clipboardEventId);
        if (!source) return prev;
        const shifted = shiftEventTimes(source.startAt, source.endAt, dayKey);
        const now = new Date().toISOString();
        const event: CalendarEvent = {
          ...source,
          id: makeId(),
          ...shifted,
          createdAt: now,
          updatedAt: now,
        };
        pushUndo({ type: 'create', event });
        return [event, ...prev];
      });
    },
    [clipboardEventId, pushUndo],
  );

  const undo = useCallback(() => {
    setUndoStack((stack) => {
      if (!stack.length) return stack;
      const last = stack[stack.length - 1];
      setEvents((prev) => {
        if (last.type === 'create') return prev.filter((e) => e.id !== last.event.id);
        if (last.type === 'delete') return [last.event, ...prev];
        if (last.type === 'update' || last.type === 'move') {
          return prev.map((e) => (e.id === last.before.id ? last.before : e));
        }
        return prev;
      });
      return stack.slice(0, -1);
    });
  }, []);

  const applyImportedEvents = useCallback(
    (create: CalendarEvent[], updates: { id: string; draft: ExternalEventDraft }[]) => {
      setEvents((prev) => {
        let next = [...prev];
        for (const item of updates) {
          const before = next.find((e) => e.id === item.id);
          if (!before) continue;
          const after = draftOntoExisting(before, item.draft);
          pushUndo({ type: 'update', before, after });
          next = next.map((e) => (e.id === item.id ? after : e));
        }
        for (const event of create) {
          pushUndo({ type: 'create', event });
          next = [event, ...next];
        }
        return next;
      });
    },
    [pushUndo],
  );

  const appendEventNote = useCallback(
    (id: string, noteLine: string) => {
      const line = noteLine.trim();
      if (!line) return;
      setEvents((prev) => {
        const before = prev.find((e) => e.id === id);
        if (!before) return prev;
        const notes = before.notes?.includes(line)
          ? before.notes
          : before.notes
            ? `${before.notes}\n${line}`
            : line;
        const after: CalendarEvent = {
          ...before,
          notes,
          updatedAt: new Date().toISOString(),
        };
        pushUndo({ type: 'update', before, after });
        return prev.map((e) => (e.id === id ? after : e));
      });
    },
    [pushUndo],
  );

  const value = useMemo<CalendarContextValue>(
    () => ({
      ready,
      events,
      viewMode,
      focusDayKey,
      clipboardEventId,
      movingEventId,
      canUndo: undoStack.length > 0,
      setViewMode,
      setFocusDayKey,
      addEvent,
      updateEvent,
      deleteEvent,
      beginMove,
      cancelMove,
      completeMoveToDay,
      copyEvent,
      pasteEvent,
      undo,
      applyImportedEvents,
      appendEventNote,
    }),
    [
      ready,
      events,
      viewMode,
      focusDayKey,
      clipboardEventId,
      movingEventId,
      undoStack.length,
      addEvent,
      updateEvent,
      deleteEvent,
      beginMove,
      cancelMove,
      completeMoveToDay,
      copyEvent,
      pasteEvent,
      undo,
      applyImportedEvents,
      appendEventNote,
    ],
  );

  return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>;
}

export function useCalendar() {
  const ctx = useContext(CalendarContext);
  if (!ctx) throw new Error('useCalendar must be used within CalendarProvider');
  return ctx;
}

// Satisfy plan naming without exporting unused CalendarState shape elsewhere.
export type { CalendarState };
