import { View } from 'react-native';

import { useCalendar } from '@/calendar/store/CalendarContext';
import { busyStateFromEventCount } from '@/calendar/utils/busyState';
import { occurrencesForDay } from '@/calendar/utils/recurrence';
import { toDayKey } from '@/calendar/utils/dates';
import { displayEventTitle } from '@/calendar/utils/display';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  size?: 'small' | 'medium';
  opacity?: number;
};

/**
 * Best-effort Expo widget preview (in-app). Native home-screen widgets need
 * a dedicated Expo widget config / rebuild — this ships the UI + opacity control.
 */
export function OrbitWidgetPreview({ size = 'small', opacity = 0.92 }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { events, ready } = useCalendar();
  const today = toDayKey();
  const occs = ready ? occurrencesForDay(events, today) : [];
  const busy = busyStateFromEventCount(occs.length);

  return (
    <View
      style={{
        opacity,
        padding: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.xs,
        minHeight: size === 'medium' ? 140 : 88,
        ...theme.shadow.soft,
      }}
    >
      <ThemedText typo="label">{t('widget.title')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t(`widget.busy.${busy}`)} · {t('widget.todayCount', { count: occs.length })}
      </ThemedText>
      {size === 'medium' ? (
        <View style={{ gap: 4, marginTop: 4 }}>
          {occs.slice(0, 3).map((o) => (
            <ThemedText key={o.occurrenceKey} typo="caption" numberOfLines={1}>
              · {displayEventTitle(o.title, t)}
            </ThemedText>
          ))}
          {!occs.length ? (
            <ThemedText typo="caption" color="tertiary">
              {t('calendar.emptyDay')}
            </ThemedText>
          ) : null}
        </View>
      ) : null}
      <ThemedText typo="caption" color="tertiary">
        {t('widget.expoNote')}
      </ThemedText>
    </View>
  );
}
