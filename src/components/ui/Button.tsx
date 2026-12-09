import { Pressable, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
};

export function Button({ label, variant = 'primary', disabled, style, ...rest }: Props) {
  const { theme } = useTheme();
  const bg =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'secondary'
        ? theme.colors.surfaceMuted
        : 'transparent';
  const border =
    variant === 'ghost' ? theme.colors.border : variant === 'secondary' ? theme.colors.border : 'transparent';
  const textColor = variant === 'primary' ? 'ink' : 'ink';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={typeof rest.accessibilityLabel === 'string' ? rest.accessibilityLabel : label}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: theme.radii.md,
          borderWidth: 1,
          borderColor: border,
          paddingVertical: theme.spacing.sm + 4,
          paddingHorizontal: theme.spacing.md,
          alignItems: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? undefined : style,
      ]}
      {...rest}
    >
      <ThemedText typo="button" color={textColor}>
        {label}
      </ThemedText>
    </Pressable>
  );
}
