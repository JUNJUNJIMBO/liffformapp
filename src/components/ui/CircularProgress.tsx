import { View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Props = {
  value: number;
  max: number;
  size?: number;
  label?: string;
};

/** Soft ring approximation without extra native deps. */
export function CircularProgress({ value, max, size = 44, label }: Props) {
  const { theme } = useTheme();
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  const stroke = 4;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: theme.colors.progressTrack,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderTopColor: theme.colors.progressFill,
          borderRightColor: ratio > 0.25 ? theme.colors.progressFill : 'transparent',
          borderBottomColor: ratio > 0.5 ? theme.colors.progressFill : 'transparent',
          borderLeftColor: ratio > 0.75 ? theme.colors.progressFill : 'transparent',
          transform: [{ rotate: '-45deg' }],
        }}
      />
      {label ? (
        <ThemedText typo="caption" color="ink">
          {label}
        </ThemedText>
      ) : null}
    </View>
  );
}
