import { Text, type TextProps, type TextStyle } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';
import type { TypographyTokens } from '@/design/tokens/types';

type Typo = keyof TypographyTokens;

type Props = Omit<TextProps, 'role'> & {
  typo?: Typo;
  color?: 'ink' | 'secondary' | 'tertiary' | 'inverse' | 'primary' | 'accent' | 'link';
};

export function ThemedText({ typo = 'body', color = 'ink', style, ...rest }: Props) {
  const { theme } = useTheme();
  const token = theme.typography[typo];
  const colorMap = {
    ink: theme.colors.ink,
    secondary: theme.colors.inkSecondary,
    tertiary: theme.colors.inkTertiary,
    inverse: theme.colors.inkInverse,
    primary: theme.colors.primary,
    accent: theme.colors.accent,
    link: theme.colors.link,
  } as const;

  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: token.fontFamily,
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
