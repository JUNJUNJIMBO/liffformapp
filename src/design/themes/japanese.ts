import { defaultTheme } from '@/design/themes/default';
import type { ThemePack } from '@/design/tokens/types';

/** Soft washi-leaning stub — structure ready for later art. */
export const japaneseTheme: ThemePack = {
  ...defaultTheme,
  id: 'japanese',
  labelKey: 'theme.japanese',
  incomplete: true,
  colors: {
    ...defaultTheme.colors,
    bg: '#F3EFE6',
    primary: '#8FA086',
    accent: '#C9A090',
    roomWall: '#E8E0D4',
  },
  patterns: {
    backdrop: 'washi',
    cardFooter: 'seigaiha',
    stageFrame: 'soft',
  },
};
