import type { RecurringTask } from '@/types/recurring';

export function toDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dayKey: string, days: number): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return toDayKey(dt);
}

export function daysUntil(nextDueAt: string, today = toDayKey()): number {
  const [y1, m1, d1] = today.split('-').map(Number);
  const [y2, m2, d2] = nextDueAt.slice(0, 10).split('-').map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((b - a) / 86400000);
}

export function completeRecurring(task: RecurringTask, today = toDayKey()): RecurringTask {
  return {
    ...task,
    lastDoneAt: today,
    nextDueAt: addDays(today, task.intervalDays),
  };
}

export function sortByDue(tasks: RecurringTask[]): RecurringTask[] {
  return [...tasks].sort((a, b) => a.nextDueAt.localeCompare(b.nextDueAt));
}
