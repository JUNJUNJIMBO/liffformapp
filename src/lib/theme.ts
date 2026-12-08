/**
 * Legacy static theme bridge (glass default).
 * Prefer `useTheme()` from `@/design/ThemeProvider` in UI.
 */
import { defaultTheme } from '@/design/themes/default';

export const colors = {
  bg: defaultTheme.colors.bg,
  surface: defaultTheme.colors.glassStrong,
  ink: defaultTheme.colors.ink,
  inkSecondary: defaultTheme.colors.inkSecondary,
  inkTertiary: defaultTheme.colors.inkTertiary,
  border: defaultTheme.colors.glassBorder,
  borderStrong: defaultTheme.colors.glassHighlight,
  accent: defaultTheme.colors.ink,
  accentSoft: defaultTheme.colors.primarySoft,
  link: defaultTheme.colors.link,
  danger: defaultTheme.colors.danger,
  stage: defaultTheme.colors.stage,
  white: '#FFFFFF',
  shadow: defaultTheme.colors.shadow,
  mint: defaultTheme.colors.primary,
  mintDeep: defaultTheme.colors.primaryDeep,
  mintSoft: defaultTheme.colors.primarySoft,
  coral: defaultTheme.colors.accent,
  cream: defaultTheme.colors.gradientTo,
};

export const spacing = defaultTheme.spacing;

export const radii = {
  sm: defaultTheme.radii.sm,
  md: defaultTheme.radii.md,
  lg: defaultTheme.radii.lg,
  pill: defaultTheme.radii.pill,
};

export const typography = {
  brand: {
    fontSize: defaultTheme.typography.brand.fontSize,
    fontWeight: defaultTheme.typography.brand.fontWeight,
    letterSpacing: defaultTheme.typography.brand.letterSpacing,
    color: colors.ink,
  },
  title: {
    fontSize: defaultTheme.typography.title.fontSize,
    fontWeight: defaultTheme.typography.title.fontWeight,
    letterSpacing: defaultTheme.typography.title.letterSpacing,
    color: colors.ink,
  },
  body: {
    fontSize: defaultTheme.typography.body.fontSize,
    fontWeight: defaultTheme.typography.body.fontWeight,
    lineHeight: defaultTheme.typography.body.lineHeight,
    color: colors.inkSecondary,
  },
  label: {
    fontSize: defaultTheme.typography.label.fontSize,
    fontWeight: defaultTheme.typography.label.fontWeight,
    color: colors.inkSecondary,
  },
  button: {
    fontSize: defaultTheme.typography.button.fontSize,
    fontWeight: defaultTheme.typography.button.fontWeight,
  },
};
