import type { CalendarEvent } from '@/calendar/types';
import type {
  ConflictPolicy,
  ExternalEventDraft,
  ImportPreviewRow,
  ImportRowKind,
} from '@/calendar/sync/types';

function sameHeuristic(a: ExternalEventDraft, b: CalendarEvent): boolean {
  if (a.title.trim() !== b.title.trim()) return false;
  const aStart = new Date(a.startAt).getTime();
  const bStart = new Date(b.startAt).getTime();
  if (Number.isNaN(aStart) || Number.isNaN(bStart)) return false;
  return Math.abs(aStart - bStart) <= 15 * 60 * 1000;
}

function findMatch(
  draft: ExternalEventDraft,
  existing: CalendarEvent[],
): CalendarEvent | undefined {
  const byExternal = existing.find(
    (e) =>
      e.source?.provider === draft.source.provider &&
      e.source?.externalId === draft.source.externalId,
  );
  if (byExternal) return byExternal;
  return existing.find((e) => sameHeuristic(draft, e));
}

function classify(
  draft: ExternalEventDraft,
  match: CalendarEvent | undefined,
  policy: ConflictPolicy,
): ImportRowKind {
  if (!match) return 'new';
  if (policy === 'duplicate') return 'new';

  const sameSource =
    match.source?.provider === draft.source.provider &&
    match.source?.externalId === draft.source.externalId;

  if (sameSource) {
    // Re-import of known external id → update candidate (or skip if identical).
    const identical =
      match.title === draft.title &&
      match.startAt === draft.startAt &&
      match.endAt === draft.endAt &&
      match.allDay === draft.allDay &&
      (match.notes ?? '') === (draft.notes ?? '');
    return identical ? 'skip' : 'update';
  }

  // Heuristic clash with a local (or other) event.
  if (policy === 'keep-local') return 'conflict';
  if (policy === 'prefer-external') return 'update';
  if (policy === 'prefer-newer') {
    const ext = draft.source.externalUpdatedAt
      ? new Date(draft.source.externalUpdatedAt).getTime()
      : 0;
    const loc = new Date(match.updatedAt).getTime();
    return ext >= loc ? 'update' : 'conflict';
  }
  return 'conflict';
}

export function buildImportPreview(
  drafts: ExternalEventDraft[],
  existing: CalendarEvent[],
  policy: ConflictPolicy = 'keep-local',
): ImportPreviewRow[] {
  return drafts.map((draft, index) => {
    const match = findMatch(draft, existing);
    const kind = classify(draft, match, policy);
    const selected = kind === 'new' || kind === 'update';
    return {
      key: `${draft.source.externalId}_${index}`,
      kind,
      draft,
      existingId: match?.id,
      selected,
    };
  });
}

export function applyConflictSelection(
  rows: ImportPreviewRow[],
): { toCreate: ExternalEventDraft[]; toUpdate: { id: string; draft: ExternalEventDraft }[] } {
  const toCreate: ExternalEventDraft[] = [];
  const toUpdate: { id: string; draft: ExternalEventDraft }[] = [];
  for (const row of rows) {
    if (!row.selected) continue;
    if (row.kind === 'new' || (row.kind === 'conflict' && !row.existingId)) {
      toCreate.push(row.draft);
      continue;
    }
    if ((row.kind === 'update' || row.kind === 'conflict') && row.existingId) {
      // keep-local: conflict rows default unselected; if user forces select, treat as update.
      toUpdate.push({ id: row.existingId, draft: row.draft });
    }
  }
  return { toCreate, toUpdate };
}
