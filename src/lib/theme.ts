import { defaultTheme } from '@/design/themes/default';

/** Legacy shim — prefer useTheme() tokens. */
export const colors = {
  bg: defaultTheme.colors.bg,
  surface: defaultTheme.colors.surface,
  ink: defaultTheme.colors.ink,
  inkSecondary: defaultTheme.colors.inkSecondary,
  inkTertiary: defaultTheme.colors.inkTertiary,
  border: defaultTheme.colors.border,
  borderStrong: defaultTheme.colors.borderStrong,
  accent: defaultTheme.colors.ink,
  accentSoft: defaultTheme.colors.primarySoft,
  link: defaultTheme.colors.link,
  danger: defaultTheme.colors.danger,
  stage: defaultTheme.colors.stage,
  white: defaultTheme.colors.surface,
  shadow: defaultTheme.colors.shadow,
  mint: defaultTheme.colors.primary,
  mintDeep: defaultTheme.colors.primaryDeep,
  mintSoft: defaultTheme.colors.primarySoft,
  coral: defaultTheme.colors.accent,
  cream: defaultTheme.colors.bg,
};

export const spacing = defaultTheme.spacing;
export const radii = defaultTheme.radii;

export const typography = {
  title: {
    fontSize: defaultTheme.typography.greeting.fontSize,
    fontWeight: defaultTheme.typography.greeting.fontWeight,
    letterSpacing: defaultTheme.typography.greeting.letterSpacing,
    color: colors.ink,
  },
  heading: {
    fontSize: defaultTheme.typography.title.fontSize,
    fontWeight: defaultTheme.typography.title.fontWeight,
    letterSpacing: defaultTheme.typography.title.letterSpacing,
    color: colors.ink,
  },
  body: {
    fontSize: defaultTheme.typography.body.fontSize,
    lineHeight: defaultTheme.typography.body.lineHeight,
    color: colors.inkSecondary,
  },
  caption: {
    fontSize: defaultTheme.typography.caption.fontSize,
    color: colors.inkSecondary,
  },
};
