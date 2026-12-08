import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';

import { PatternStrip } from '@/components/ui/PatternBackdrop';
import { useTheme } from '@/design/ThemeProvider';

type Props = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
  strong?: boolean;
};

export function Card({
  padded = true,
  elevated = true,
  strong = false,
  style,
  children,
  ...rest
}: Props) {
  const { theme } = useTheme();
  const footer = theme.patterns.cardFooter;
  const isGlass = theme.patterns.stageFrame === 'glass';
  const fill = strong ? theme.colors.glassStrong : theme.colors.glass;

  const frame = (
    <>
      <View style={padded ? { padding: theme.spacing.md } : undefined}>{children}</View>
      {footer !== 'none' ? <PatternStrip kind={footer} /> : null}
    </>
  );

  const shellStyle = [
    {
      borderRadius: theme.radii.lg,
      borderWidth: theme.glass.borderWidth,
      borderColor: isGlass ? theme.colors.glassBorder : theme.colors.border,
      overflow: 'hidden' as const,
      backgroundColor: isGlass ? fill : theme.colors.surface,
      ...(elevated ? theme.shadow.card : null),
      ...(Platform.OS === 'web' && isGlass
        ? ({
            backdropFilter: `blur(${theme.glass.blur}px)`,
            WebkitBackdropFilter: `blur(${theme.glass.blur}px)`,
          } as object)
        : null),
    },
    style,
  ];

  if (isGlass && Platform.OS !== 'web' && theme.glass.blur > 0) {
    return (
      <View {...rest} style={shellStyle}>
        <BlurView
          intensity={theme.glass.blur}
          tint={theme.id === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        {frame}
      </View>
    );
  }

  return (
    <View {...rest} style={shellStyle}>
      {frame}
    </View>
  );
}
