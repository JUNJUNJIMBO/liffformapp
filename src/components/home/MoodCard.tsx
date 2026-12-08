import { Pressable, View } from 'react-native';
import { BarChart3, Smile } from 'lucide-react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';

export type HomeMood = 'great' | 'good' | 'okay' | 'tired';

const ORDER: HomeMood[] = ['great', 'good', 'okay', 'tired'];
const KEYS: Record<HomeMood, MessageKey> = {
  great: 'mood.great',
  good: 'mood.good',
  okay: 'mood.ok',
  tired: 'mood.tired',
};

type Props = {
  value: HomeMood;
  onChange: (mood: HomeMood) => void;
};

/** Compact mood card matching reference: current mood + mini chart, tap to cycle. */
export function MoodCard({ value, onChange }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  const cycle = () => {
    const idx = ORDER.indexOf(value);
    onChange(ORDER[(idx + 1) % ORDER.length]);
  };

  return (
    <Pressable
      onPress={cycle}
      accessibilityRole="button"
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 14,
        gap: 12,
        justifyContent: 'space-between',
        ...theme.shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: theme.colors.accentSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Smile size={14} color={theme.colors.clay} strokeWidth={2.2} />
          </View>
          <ThemedText typo="label" style={{ fontSize: 14 }}>
            {t('home.moodTitle')}
          </ThemedText>
        </View>
        <BarChart3 size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="metric" style={{ fontSize: 22 }}>
          {t(KEYS[value])}
        </ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 28 }}>
          {[0.35, 0.55, 0.8, 0.45, 0.7, 0.9, 0.6].map((h, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 28 * h,
                borderRadius: 3,
                backgroundColor: i === 6 ? theme.colors.primary : theme.colors.primarySoft,
              }}
            />
          ))}
        </View>
      </View>
    </Pressable>
  );
}
