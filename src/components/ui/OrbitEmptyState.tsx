import { View, type ViewProps } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Props = ViewProps & {
  title: string;
  body: string;
  hint?: string;
};

/** Calm empty panel — soft Orbit surface, no childish emoji clusters. */
export function OrbitEmptyState({ title, body, hint, style, ...rest }: Props) {
  const { theme } = useTheme();

  return (
    <View
      {...rest}
      style={[
        {
          gap: theme.spacing.sm,
          padding: theme.spacing.md,
          borderRadius: theme.radii.lg,
          backgroundColor: theme.colors.surface,
          borderWidth: 1,
          borderColor: theme.colors.border,
          ...theme.shadow.soft,
        },
        style,
      ]}
    >
      <View
        style={{
          height: 4,
          width: 40,
          borderRadius: 99,
          backgroundColor: theme.colors.primary,
          opacity: 0.85,
        }}
      />
      <ThemedText typo="title">{title}</ThemedText>
      <ThemedText typo="body" color="secondary">
        {body}
      </ThemedText>
      {hint ? (
        <ThemedText typo="caption" color="tertiary">
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}
