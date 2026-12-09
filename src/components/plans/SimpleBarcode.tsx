import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Props = {
  value: string;
  height?: number;
};

/**
 * Lightweight barcode-like bars for store-scan MVP (visual only).
 * Encodes each character as a short binary pattern — not a certified symbology.
 */
export function SimpleBarcode({ value, height = 96 }: Props) {
  const { theme } = useTheme();
  const cleaned = value.trim() || '0';
  const bits: number[] = [1, 0, 1]; // quiet start
  for (const ch of cleaned) {
    const code = ch.charCodeAt(0);
    for (let i = 0; i < 7; i++) {
      bits.push((code >> (i % 7)) & 1 ? 1 : 0);
      bits.push(0);
    }
    bits.push(1, 0);
  }
  bits.push(1, 0, 1);

  const barWidth = 2;
  const width = bits.length * barWidth;

  return (
    <View style={{ alignItems: 'center', gap: 10, width: '100%' }}>
      <View
        style={{
          backgroundColor: '#FFFFFF',
          paddingVertical: 14,
          paddingHorizontal: 12,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.colors.border,
          width: '100%',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          {bits.map((bit, i) =>
            bit ? (
              <Rect
                key={i}
                x={i * barWidth}
                y={0}
                width={barWidth}
                height={height}
                fill="#111111"
              />
            ) : null,
          )}
        </Svg>
      </View>
      <ThemedText
        typo="metric"
        style={{ fontSize: 22, letterSpacing: 1.5, textAlign: 'center' }}
      >
        {cleaned}
      </ThemedText>
    </View>
  );
}
