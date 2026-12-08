import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';

type Props = ViewProps & {
  padded?: boolean;
  elevated?: boolean;
  muted?: boolean;
};

export function Card({
  padded = true,
  elevated = true,
  muted = false,
  style,
  children,
  ...rest
}: Props) {
  const { theme } = useTheme();

  return (
    <View
      {...rest}
      style={[
        {
          borderRadius: theme.radii.xl,
          backgroundColor: muted ? theme.colors.surfaceMuted : theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          overflow: 'hidden',
          ...(elevated ? theme.shadow.card : null),
        },
        padded ? { padding: theme.spacing.md } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}
