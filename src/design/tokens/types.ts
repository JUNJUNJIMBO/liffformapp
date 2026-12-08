export type ThemeId = 'default' | 'dark' | 'japanese' | 'pixel';

export type ColorTokens = {
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceMuted: string;
  ink: string;
  inkSecondary: string;
  inkTertiary: string;
  inkInverse: string;
  border: string;
  borderStrong: string;
  primary: string;
  primarySoft: string;
  primaryDeep: string;
  accent: string;
  accentSoft: string;
  dustyBlue: string;
  mauve: string;
  clay: string;
  sage: string;
  link: string;
  danger: string;
  success: string;
  stage: string;
  stageFloor: string;
  roomWall: string;
  roomFloor: string;
  roomAccent: string;
  shadow: string;
  tabInactive: string;
  tabActive: string;
  progressTrack: string;
  progressFill: string;
  progressAccent: string;
};

export type SpacingTokens = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};

export type RadiusTokens = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  pill: number;
};

export type ShadowTokens = {
  soft: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
  card: {
    shadowColor: string;
    shadowOffset: { width: number; height: number };
    shadowOpacity: number;
    shadowRadius: number;
    elevation: number;
  };
};

export type TypographyRole = {
  fontFamily?: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700';
  lineHeight?: number;
  letterSpacing?: number;
};

export type TypographyTokens = {
  brand: TypographyRole;
  greeting: TypographyRole;
  title: TypographyRole;
  subtitle: TypographyRole;
  body: TypographyRole;
  label: TypographyRole;
  caption: TypographyRole;
  button: TypographyRole;
  metric: TypographyRole;
  tab: TypographyRole;
};

export type MotionTokens = {
  fast: number;
  normal: number;
  slow: number;
  walkMult: number;
};

export type PatternTokens = {
  backdrop: 'none' | 'softWash' | 'washi' | 'pixelGrid';
  cardFooter: 'none' | 'seigaiha' | 'pixelStrip';
  stageFrame: 'soft' | 'double' | 'pixel';
};

export type SfxKeys = {
  tap: string;
  complete: string;
  celebrate: string;
  themeSwitch: string;
};

export type IconSetId = 'outline' | 'crest' | 'pixel';

export type ThemePack = {
  id: ThemeId;
  labelKey: 'theme.default' | 'theme.dark' | 'theme.japanese' | 'theme.pixel';
  incomplete?: boolean;
  colors: ColorTokens;
  spacing: SpacingTokens;
  radii: RadiusTokens;
  shadow: ShadowTokens;
  typography: TypographyTokens;
  motion: MotionTokens;
  patterns: PatternTokens;
  sfx: SfxKeys;
  iconSet: IconSetId;
  fonts: {
    regular: string;
    medium: string;
    bold: string;
  };
};
