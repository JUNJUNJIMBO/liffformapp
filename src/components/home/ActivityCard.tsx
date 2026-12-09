import { View } from 'react-native';
import { Footprints, Star } from 'lucide-react-native';

import { CircularProgress } from '@/components/ui/CircularProgress';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  steps: number;
  stepGoal: number;
  missionsDone: number;
  missionsTotal: number;
};

/** Two floating translucent pills over the room (matches reference). */
export function ActivityCard({ steps, stepGoal, missionsDone, missionsTotal }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const fmt = (n: number) => n.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US');

  return (
    <View style={{ flexDirection: 'row', gap: 10 }}>
      <View
        style={{
          flex: 1.35,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          backgroundColor: 'rgba(255,255,255,0.92)',
          borderRadius: 22,
          paddingVertical: 10,
          paddingHorizontal: 12,
          ...theme.shadow.card,
        }}
      >
        <CircularProgress value={steps} max={stepGoal} size={40} />
        <View style={{ flex: 1, gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Footprints size={13} color={theme.colors.primaryDeep} strokeWidth={2.2} />
            <ThemedText typo="caption" color="secondary">
              steps
            </ThemedText>
          </View>
          <ThemedText typo="label" style={{ fontSize: 13 }}>
            {fmt(steps)} / {fmt(stepGoal)}
          </ThemedText>
        </View>
      </View>

      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          backgroundColor: 'rgba(255,255,255,0.92)',
          borderRadius: 22,
          paddingVertical: 10,
          paddingHorizontal: 12,
          ...theme.shadow.card,
        }}
      >
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 17,
            backgroundColor: theme.colors.accentSoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Star size={16} color={theme.colors.clay} strokeWidth={2.2} fill={theme.colors.clay} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText typo="caption" color="secondary">
            missions
          </ThemedText>
          <ThemedText typo="label" style={{ fontSize: 13 }}>
            {t('home.missionsValue', { done: missionsDone, total: missionsTotal }).replace(
              ' missions',
              '',
            )}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}
