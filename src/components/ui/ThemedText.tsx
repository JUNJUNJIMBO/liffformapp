import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { TypographyTokens } from '@/design/tokens/types';

type Typo = keyof TypographyTokens;

type Props = Omit<TextProps, 'role'> & {
  typo?: Typo;
  color?: 'ink' | 'secondary' | 'tertiary' | 'inverse' | 'primary' | 'accent' | 'link';
};

function fontFor(
  weight: string,
  locale: string,
  themeFonts: { regular: string; medium: string; bold: string },
) {
  // Prefer theme pack fonts when they already cover JP (japanese pack) or EN (pixel Nunito).
  const themeOwnsJp = themeFonts.regular.includes('NotoSansJP');
  const useThemeFonts = locale !== 'ja' || themeOwnsJp;
  if (weight === '700' || weight === '600') {
    return useThemeFonts ? themeFonts.bold : 'NotoSansJP_700Bold';
  }
  if (weight === '500') {
    return useThemeFonts ? themeFonts.medium : 'NotoSansJP_500Medium';
  }
  return useThemeFonts ? themeFonts.regular : 'NotoSansJP_400Regular';
}

export function ThemedText({ typo = 'body', color = 'ink', style, ...rest }: Props) {
  const { theme } = useTheme();
  const { locale } = useI18n();
  const token = theme.typography[typo];
  const colorMap = {
    ink: theme.colors.ink,
    secondary: theme.colors.inkSecondary,
    tertiary: theme.colors.inkTertiary,
    inverse: theme.colors.inkInverse,
    primary: theme.colors.primaryDeep,
    accent: theme.colors.accent,
    link: theme.colors.link,
  } as const;

  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fontFor(token.fontWeight, locale, theme.fonts),
          fontSize: token.fontSize,
          fontWeight: token.fontWeight,
          lineHeight: token.lineHeight,
          letterSpacing: token.letterSpacing,
          color: colorMap[color],
        } satisfies TextStyle,
        style,
      ]}
    />
  );
}
