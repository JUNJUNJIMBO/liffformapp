import { defaultTheme } from '@/design/themes/default';
import { radii } from '@/design/tokens/spacing';
import type { ThemePack } from '@/design/tokens/types';

/** Pixel stub — keep lifestyle palette, sharper radii later. */
export const pixelTheme: ThemePack = {
  ...defaultTheme,
  id: 'pixel',
  labelKey: 'theme.pixel',
  incomplete: true,
  radii: { ...radii, lg: 8, xl: 10, md: 6 },
  patterns: {
    backdrop: 'pixelGrid',
    cardFooter: 'pixelStrip',
    stageFrame: 'pixel',
  },
  iconSet: 'pixel',
};
