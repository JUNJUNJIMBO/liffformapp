import { Pressable, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Variant = 'primary' | 'secondary' | 'ghost' | 'glass';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
};

export function Button({ label, variant = 'primary', disabled, style, ...rest }: Props) {
  const { theme } = useTheme();
  const c = theme.colors;
  const isGlass = variant === 'glass' || (variant === 'secondary' && theme.patterns.stageFrame === 'glass');

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        {
          borderRadius: theme.radii.pill,
          paddingVertical: theme.spacing.md - 2,
          paddingHorizontal: theme.spacing.lg,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor:
            variant === 'primary'
              ? c.primary
              : isGlass
                ? c.glassStrong
                : variant === 'ghost'
                  ? 'transparent'
                  : c.surface,
          borderWidth: variant === 'ghost' ? 0 : theme.glass.borderWidth,
          borderColor: isGlass || variant === 'secondary' ? c.glassBorder : c.borderStrong,
          opacity: pressed || disabled ? 0.72 : 1,
          ...(isGlass || variant === 'primary' ? theme.shadow.soft : null),
        },
        typeof style === 'function' ? undefined : style,
      ]}
      {...rest}
    >
      <ThemedText
        typo="button"
        color={variant === 'primary' ? 'inverse' : variant === 'ghost' ? 'link' : 'ink'}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}
