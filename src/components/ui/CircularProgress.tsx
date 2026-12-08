import { View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Props = {
  value: number;
  max: number;
  size?: number;
  label?: string;
};

/** Lightweight ring approximation without SVG dependency. */
export function CircularProgress({ value, max, size = 64, label }: Props) {
  const { theme } = useTheme();
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  const thickness = theme.id === 'pixel' ? 6 : 5;
  const inner = size - thickness * 2;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: theme.radii.pill,
        borderWidth: thickness,
        borderColor: theme.colors.progressTrack,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: theme.radii.pill,
          borderWidth: thickness,
          borderColor: 'transparent',
          borderTopColor: theme.colors.progressFill,
          borderRightColor: ratio > 0.25 ? theme.colors.progressFill : 'transparent',
          borderBottomColor: ratio > 0.5 ? theme.colors.progressFill : 'transparent',
          borderLeftColor: ratio > 0.75 ? theme.colors.progressFill : 'transparent',
          transform: [{ rotate: `${ratio * 360}deg` }],
        }}
      />
      <View
        style={{
          width: inner,
          height: inner,
          borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ThemedText typo="label" color="primary">
          {label ?? String(value)}
        </ThemedText>
      </View>
    </View>
  );
}
