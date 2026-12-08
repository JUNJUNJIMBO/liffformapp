import type { MessageKey } from '@/i18n/locales/ja';

const SEED_KEYS = new Set<string>([
  'calendar.seed.stretch',
  'calendar.seed.focus',
  'calendar.seed.quiet',
]);

export function displayEventTitle(
  title: string,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (SEED_KEYS.has(title)) return t(title as MessageKey);
  return title;
}
