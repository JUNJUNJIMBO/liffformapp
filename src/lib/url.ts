import type { SavedSource } from '@/types/saved';

export function normalizeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export function detectSource(url: string): SavedSource {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    if (host.includes('instagram.com') || host === 'instagr.am') return 'instagram';
    if (
      host === 'x.com' ||
      host === 'twitter.com' ||
      host.endsWith('.x.com') ||
      host.endsWith('.twitter.com')
    ) {
      return 'x';
    }
  } catch {
    // fall through
  }
  return 'web';
}

export function sourceLabel(source: SavedSource): string {
  switch (source) {
    case 'instagram':
      return 'Instagram';
    case 'x':
      return 'X';
    default:
      return 'Web';
  }
}

export function titleFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/+$/, '');
    if (!path || path === '/') return parsed.hostname.replace(/^www\./, '');
    const last = path.split('/').filter(Boolean).pop() ?? parsed.hostname;
    return decodeURIComponent(last).slice(0, 48);
  } catch {
    return url.slice(0, 48);
  }
}
