import { View } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';

type Props = {
  value: number;
  max: number;
  accent?: boolean;
  height?: number;
};

export function ProgressBar({ value, max, accent = false, height }: Props) {
  const { theme } = useTheme();
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  const barHeight = height ?? (theme.id === 'pixel' ? 8 : 6);
  const fillColor = accent ? theme.colors.progressAccent : theme.colors.progressFill;

  return (
    <View
      style={{
        height: barHeight,
        borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.progressTrack,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: `${ratio * 100}%`,
          height: '100%',
          backgroundColor: fillColor,
          borderRadius: theme.radii.pill,
        }}
      />
    </View>
  );
}
