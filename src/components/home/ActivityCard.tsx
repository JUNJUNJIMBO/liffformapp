import { View } from 'react-native';
import { Footprints, Sparkles } from 'lucide-react-native';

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

export function ActivityCard({ steps, stepGoal, missionsDone, missionsTotal }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const fmt = (n: number) => n.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US');

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radii.xl,
        paddingVertical: theme.spacing.sm + 4,
        paddingHorizontal: theme.spacing.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <CircularProgress value={steps} max={stepGoal} size={42} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Footprints size={14} color={theme.colors.primaryDeep} strokeWidth={2} />
          <ThemedText typo="label">
            {t('home.stepsValue', { current: fmt(steps), goal: fmt(stepGoal) })}
          </ThemedText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Sparkles size={14} color={theme.colors.clay} strokeWidth={2} />
          <ThemedText typo="caption" color="secondary">
            {t('home.missionsValue', { done: missionsDone, total: missionsTotal })}
          </ThemedText>
        </View>
      </View>
    </View>
  );
}
