export function toDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDayKey(dayKey: string): Date {
  const [y, m, d] = dayKey.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addDays(dayKey: string, days: number): string {
  const dt = parseDayKey(dayKey);
  dt.setDate(dt.getDate() + days);
  return toDayKey(dt);
}

export function startOfWeek(dayKey: string): string {
  const dt = parseDayKey(dayKey);
  const dow = dt.getDay(); // 0 Sun
  dt.setDate(dt.getDate() - dow);
  return toDayKey(dt);
}

export function startOfMonth(dayKey: string): string {
  const dt = parseDayKey(dayKey);
  dt.setDate(1);
  return toDayKey(dt);
}

export function daysInMonth(dayKey: string): number {
  const dt = parseDayKey(dayKey);
  return new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
}

export function monthGridDayKeys(focusDayKey: string): string[] {
  const first = startOfMonth(focusDayKey);
  const gridStart = startOfWeek(first);
  const keys: string[] = [];
  for (let i = 0; i < 42; i += 1) keys.push(addDays(gridStart, i));
  return keys;
}

export function weekDayKeys(focusDayKey: string): string[] {
  const start = startOfWeek(focusDayKey);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function sameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7);
}

export function formatMonthLabel(dayKey: string, locale: string): string {
  const dt = parseDayKey(dayKey);
  return dt.toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US', {
    year: 'numeric',
    month: 'long',
  });
}

export function formatDayLabel(dayKey: string, locale: string): string {
  const dt = parseDayKey(dayKey);
  return dt.toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function combineDayAndTime(dayKey: string, hours: number, minutes = 0): string {
  const dt = parseDayKey(dayKey);
  dt.setHours(hours, minutes, 0, 0);
  return dt.toISOString();
}

export function shiftEventTimes(
  startAt: string,
  endAt: string,
  targetDayKey: string,
): { startAt: string; endAt: string } {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const duration = end.getTime() - start.getTime();
  const nextStart = parseDayKey(targetDayKey);
  nextStart.setHours(start.getHours(), start.getMinutes(), 0, 0);
  const nextEnd = new Date(nextStart.getTime() + Math.max(duration, 30 * 60 * 1000));
  return { startAt: nextStart.toISOString(), endAt: nextEnd.toISOString() };
}

export function dayKeyFromIso(iso: string): string {
  const d = new Date(iso);
  return toDayKey(d);
}

export function formatTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale === 'ja' ? 'ja-JP' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
