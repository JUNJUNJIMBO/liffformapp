/** Calm Apple / Instagram–inspired neutrals. No playful candy colors. */
export const colors = {
  bg: '#FAFAFA',
  surface: '#FFFFFF',
  ink: '#0A0A0A',
  inkSecondary: '#737373',
  inkTertiary: '#A3A3A3',
  border: '#EFEFEF',
  borderStrong: '#DBDBDB',
  accent: '#0A0A0A',
  accentSoft: '#F5F5F5',
  link: '#0095F6',
  danger: '#ED4956',
  stage: '#F5F5F5',
  white: '#FFFFFF',
  shadow: 'rgba(0, 0, 0, 0.06)',
  // Kept for character palette fallbacks / soft stage accents only
  mint: '#8E8E8E',
  mintDeep: '#0A0A0A',
  mintSoft: '#FAFAFA',
  coral: '#0A0A0A',
  cream: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const typography = {
  brand: {
    fontSize: 28,
    fontWeight: '600' as const,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  title: {
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: colors.inkSecondary,
  },
  label: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: colors.inkSecondary,
  },
  button: {
    fontSize: 15,
    fontWeight: '600' as const,
  },
};
