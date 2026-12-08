import { darkTheme } from '@/design/themes/dark';
import { defaultTheme } from '@/design/themes/default';
import { japaneseTheme } from '@/design/themes/japanese';
import { pixelTheme } from '@/design/themes/pixel';
import type { ThemeId, ThemePack } from '@/design/tokens/types';

const registry: Record<ThemeId, ThemePack> = {
  default: defaultTheme,
  dark: darkTheme,
  japanese: japaneseTheme,
  pixel: pixelTheme,
};

export const THEME_IDS: ThemeId[] = ['default', 'dark', 'japanese', 'pixel'];

export function getTheme(id: ThemeId): ThemePack {
  return registry[id] ?? defaultTheme;
}

export function listThemes(): ThemePack[] {
  return THEME_IDS.map((id) => registry[id]);
}

/** Register or replace a theme pack at runtime (future packs). */
export function registerTheme(pack: ThemePack): void {
  registry[pack.id] = pack;
}
