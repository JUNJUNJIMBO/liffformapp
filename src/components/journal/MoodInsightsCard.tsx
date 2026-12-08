import { View } from 'react-native';
import { Footprints, Sparkles } from 'lucide-react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useActivityHistory } from '@/context/ActivityHistoryContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { moodMark } from '@/lib/diary';

type Props = {
  compact?: boolean;
};

export function MoodInsightsCard({ compact = false }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { ready, insight } = useActivityHistory();

  if (!ready || !insight) return null;

  const headlineKey =
    insight.kind === 'walkedBetter'
      ? 'insights.walkedBetter'
      : insight.kind === 'restBetter'
        ? 'insights.restBetter'
        : insight.kind === 'mixed'
          ? 'insights.mixed'
          : 'insights.needMore';

  const walkedLabel =
    insight.walkedAvg == null ? '—' : insight.walkedAvg.toFixed(1);
  const restLabel = insight.restAvg == null ? '—' : insight.restAvg.toFixed(1);

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Sparkles size={16} color={theme.colors.primaryDeep} strokeWidth={1.8} />
        <ThemedText typo="label">{t('insights.title')}</ThemedText>
      </View>

      <ThemedText typo="caption" color="secondary">
        {t('insights.subtitle')}
      </ThemedText>

      <View
        style={{
          padding: 12,
          borderRadius: 16,
          backgroundColor: theme.colors.primarySoft,
          gap: 6,
        }}
      >
        <ThemedText typo="body" style={{ fontSize: 15 }}>
          {t(headlineKey)}
        </ThemedText>
        {insight.kind !== 'needMore' ? (
          <ThemedText typo="caption" color="secondary">
            {t('insights.detail', {
              walked: walkedLabel,
              rest: restLabel,
              threshold: insight.walkThreshold.toLocaleString(),
            })}
          </ThemedText>
        ) : null}
      </View>

      {!compact ? (
        <View style={{ gap: 8 }}>
          <ThemedText typo="caption" color="tertiary">
            {t('insights.weekStrip')}
          </ThemedText>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 4 }}>
            {insight.days.map((d) => {
              const maxSteps = Math.max(...insight.days.map((x) => x.steps), 1);
              const h = Math.max(8, Math.round((d.steps / maxSteps) * 48));
              return (
                <View key={d.dayKey} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                  <ThemedText typo="caption" style={{ fontSize: 11 }}>
                    {d.mood ? moodMark(d.mood) : '·'}
                  </ThemedText>
                  <View
                    style={{
                      width: '70%',
                      height: 52,
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: '100%',
                        height: h,
                        borderRadius: 6,
                        backgroundColor: d.walked
                          ? theme.colors.primary
                          : theme.colors.surfaceMuted,
                        borderWidth: d.walked ? 0 : 1,
                        borderColor: theme.colors.border,
                      }}
                    />
                  </View>
                  <ThemedText typo="caption" color="tertiary" style={{ fontSize: 9 }}>
                    {d.dayKey.slice(-2)}
                  </ThemedText>
                </View>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Footprints size={13} color={theme.colors.inkTertiary} strokeWidth={1.8} />
            <ThemedText typo="caption" color="tertiary">
              {t('insights.legend', {
                walked: insight.walkedCount,
                rest: insight.restCount,
              })}
            </ThemedText>
          </View>
        </View>
      ) : (
        <ThemedText typo="caption" color="tertiary">
          {t('insights.legend', {
            walked: insight.walkedCount,
            rest: insight.restCount,
          })}
        </ThemedText>
      )}
    </View>
  );
}
