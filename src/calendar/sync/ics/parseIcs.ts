import type { CalendarRecurrence, RecurrenceRule } from '@/calendar/types';
import type { ExternalEventDraft } from '@/calendar/sync/types';
import { addDays, toDayKey } from '@/calendar/utils/dates';

function unfold(raw: string): string {
  return raw.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
}

function splitProps(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.split('\n')) {
    if (!line || line.startsWith('BEGIN:') || line.startsWith('END:')) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const left = line.slice(0, idx);
    const value = line.slice(idx + 1);
    const name = left.split(';')[0].toUpperCase();
    // Keep first occurrence (UID etc.); DESCRIPTION may wrap already unfolded.
    if (!(name in out)) out[name] = value;
    else if (name === 'DESCRIPTION' || name === 'SUMMARY') out[name] = `${out[name]}\n${value}`;
    // RRULE / EXDATE: keep first for simplicity
  }
  // Re-parse with params for DTSTART/DTEND
  for (const line of block.split('\n')) {
    if (!line.startsWith('DTSTART') && !line.startsWith('DTEND') && !line.startsWith('RRULE')) continue;
    const idx = line.indexOf(':');
    if (idx < 0) continue;
    const left = line.slice(0, idx);
    const value = line.slice(idx + 1);
    const name = left.split(';')[0].toUpperCase();
    out[name] = value;
    out[`${name}_PARAMS`] = left.includes(';') ? left.slice(left.indexOf(';') + 1) : '';
  }
  return out;
}

function unescapeText(value: string): string {
  return value
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\');
}

function parseIcsDate(
  value: string,
  params: string,
): { iso: string; allDay: boolean } | null {
  const allDay = /VALUE=DATE/i.test(params) || (/^\d{8}$/.test(value) && !value.includes('T'));
  if (allDay) {
    const y = Number(value.slice(0, 4));
    const m = Number(value.slice(4, 6));
    const d = Number(value.slice(6, 8));
    if (!y || !m || !d) return null;
    const dt = new Date(y, m - 1, d, 0, 0, 0, 0);
    return { iso: dt.toISOString(), allDay: true };
  }
  // 20240101T100000Z or 20240101T100000
  const m = value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
  if (!m) return null;
  const [, yy, mm, dd, hh, mi, ss, z] = m;
  if (z) {
    return {
      iso: new Date(Date.UTC(+yy, +mm - 1, +dd, +hh, +mi, +ss)).toISOString(),
      allDay: false,
    };
  }
  return {
    iso: new Date(+yy, +mm - 1, +dd, +hh, +mi, +ss).toISOString(),
    allDay: false,
  };
}

function parseRrule(raw?: string): {
  simple?: CalendarRecurrence;
  complex: boolean;
  freq?: RecurrenceRule;
  until?: string;
  count?: number;
  interval: number;
  byDay?: string[];
} {
  if (!raw) return { complex: false, interval: 1 };
  const parts = Object.fromEntries(
    raw.split(';').map((p) => {
      const [k, v] = p.split('=');
      return [k.toUpperCase(), v];
    }),
  );
  const freqMap: Record<string, RecurrenceRule> = {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    YEARLY: 'yearly',
  };
  const freq = freqMap[parts.FREQ ?? ''];
  const interval = Math.max(1, Number(parts.INTERVAL ?? '1') || 1);
  const byDay = parts.BYDAY ? parts.BYDAY.split(',') : undefined;
  let until: string | undefined;
  if (parts.UNTIL) {
    const parsed = parseIcsDate(parts.UNTIL, parts.UNTIL.length === 8 ? 'VALUE=DATE' : '');
    if (parsed) until = toDayKey(new Date(parsed.iso));
  }
  const count = parts.COUNT ? Number(parts.COUNT) : undefined;
  const hasExtra =
    interval > 1 ||
    !!byDay ||
    !!parts.BYMONTHDAY ||
    !!parts.BYMONTH ||
    !!parts.WKST ||
    !!parts.BYSETPOS;
  if (freq && !hasExtra) {
    return {
      simple: { rule: freq, until },
      complex: false,
      freq,
      until,
      count,
      interval,
      byDay,
    };
  }
  return { complex: true, freq, until, count, interval, byDay };
}

const DOW: Record<string, number> = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function advanceDate(dt: Date, freq: RecurrenceRule, interval: number): Date {
  const next = new Date(dt.getTime());
  if (freq === 'daily') next.setDate(next.getDate() + interval);
  else if (freq === 'weekly') next.setDate(next.getDate() + 7 * interval);
  else if (freq === 'monthly') next.setMonth(next.getMonth() + interval);
  else next.setFullYear(next.getFullYear() + interval);
  return next;
}

function expandWindow(
  startIso: string,
  endIso: string,
  allDay: boolean,
  rrule: ReturnType<typeof parseRrule>,
  uid: string,
  base: Omit<ExternalEventDraft, 'source' | 'warning'> & { sourceBase: string },
): ExternalEventDraft[] {
  if (!rrule.freq) {
    return [
      {
        ...base,
        source: {
          provider: 'ics',
          externalId: uid,
          calendarId: base.sourceBase,
          calendarLabel: 'ICS',
        },
        warning: 'rrule-unsupported',
      },
    ];
  }

  const windowStart = new Date();
  windowStart.setMonth(windowStart.getMonth() - 6);
  const windowEnd = new Date();
  windowEnd.setMonth(windowEnd.getMonth() + 6);

  const duration = Math.max(new Date(endIso).getTime() - new Date(startIso).getTime(), 30 * 60 * 1000);
  const origin = new Date(startIso);
  const out: ExternalEventDraft[] = [];
  let cursor = new Date(origin.getTime());
  let guard = 0;
  const untilMs = rrule.until ? new Date(`${rrule.until}T23:59:59`).getTime() : windowEnd.getTime();
  const maxCount = rrule.count ?? 400;

  while (guard < 500 && out.length < maxCount) {
    if (cursor.getTime() > untilMs || cursor.getTime() > windowEnd.getTime()) break;
    if (cursor.getTime() >= windowStart.getTime()) {
      const dowOk =
        !rrule.byDay ||
        rrule.byDay.some((d) => DOW[d.replace(/[^A-Z]/g, '')] === cursor.getDay());
      if (dowOk) {
        const s = new Date(cursor.getTime());
        const e = allDay
          ? (() => {
              const x = new Date(s.getTime());
              x.setHours(23, 59, 59, 999);
              return x;
            })()
          : new Date(s.getTime() + duration);
        const dayKey = toDayKey(s);
        out.push({
          title: base.title,
          notes: base.notes,
          startAt: s.toISOString(),
          endAt: e.toISOString(),
          allDay,
          source: {
            provider: 'ics',
            externalId: `${uid}#${dayKey}`,
            calendarId: base.sourceBase,
            calendarLabel: 'ICS',
          },
          warning: 'rrule-expanded',
        });
      }
    }
    cursor = advanceDate(cursor, rrule.freq, rrule.interval);
    guard += 1;
  }
  return out;
}

export type ParseIcsResult = {
  drafts: ExternalEventDraft[];
  fingerprint: string;
};

/** Minimal ICS → ExternalEventDraft[] (VEVENT only). */
export function parseIcs(raw: string, calendarLabel = 'ICS'): ParseIcsResult {
  const text = unfold(raw);
  const fingerprint = `ics_${Math.abs(hashString(text)).toString(36)}`;
  const blocks = text.split(/BEGIN:VEVENT/i).slice(1);
  const drafts: ExternalEventDraft[] = [];

  for (const chunk of blocks) {
    const body = chunk.split(/END:VEVENT/i)[0] ?? '';
    const props = splitProps(body);
    const uid = props.UID?.trim() || `anon_${drafts.length}_${fingerprint}`;
    const summary = unescapeText(props.SUMMARY ?? '').trim() || '(untitled)';
    let notes = unescapeText(props.DESCRIPTION ?? '').trim() || undefined;
    const location = unescapeText(props.LOCATION ?? '').trim();
    if (location) notes = notes ? `${notes}\n📍 ${location}` : `📍 ${location}`;

    const start = parseIcsDate(props.DTSTART ?? '', props.DTSTART_PARAMS ?? '');
    if (!start) continue;
    let end = parseIcsDate(props.DTEND ?? '', props.DTEND_PARAMS ?? '');
    if (!end) {
      if (start.allDay) {
        const next = addDays(toDayKey(new Date(start.iso)), 1);
        const [y, m, d] = next.split('-').map(Number);
        end = { iso: new Date(y, m - 1, d, 0, 0, 0, 0).toISOString(), allDay: true };
      } else {
        end = { iso: new Date(new Date(start.iso).getTime() + 60 * 60 * 1000).toISOString(), allDay: false };
      }
    }

    const rrule = parseRrule(props.RRULE);
    const base = {
      title: summary,
      notes,
      startAt: start.iso,
      endAt: end.iso,
      allDay: start.allDay,
      sourceBase: fingerprint,
    };

    if (props.RRULE && rrule.complex) {
      drafts.push(
        ...expandWindow(start.iso, end.iso, start.allDay, rrule, uid, base),
      );
      continue;
    }

    drafts.push({
      title: summary,
      notes,
      startAt: start.iso,
      endAt: end.iso,
      allDay: start.allDay,
      recurrence: rrule.simple,
      source: {
        provider: 'ics',
        externalId: uid,
        calendarId: fingerprint,
        calendarLabel,
        externalUpdatedAt: props.LAST_MODIFIED
          ? parseIcsDate(props.LAST_MODIFIED, '')?.iso
          : undefined,
      },
    });
  }

  return { drafts, fingerprint };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return h;
}
