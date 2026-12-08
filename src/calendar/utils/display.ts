import type { MessageKey } from '@/i18n/locales/ja';

const I18N_TITLE_KEYS = new Set<string>([
  'calendar.seed.stretch',
  'calendar.seed.focus',
  'calendar.seed.quiet',
  'calendar.untitled',
]);

export function displayEventTitle(
  title: string,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (I18N_TITLE_KEYS.has(title)) return t(title as MessageKey);
  return title;
}
