import { Pressable, View } from 'react-native';

import { EventChip } from '@/calendar/components/EventChip';
import { useCalendar } from '@/calendar/store/CalendarContext';
import type { CalendarOccurrence } from '@/calendar/types';
import { formatDayLabel, toDayKey, weekDayKeys } from '@/calendar/utils/dates';
import { expandOccurrences } from '@/calendar/utils/recurrence';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  onSelectDay: (dayKey: string) => void;
  onOpenOccurrence: (occ: CalendarOccurrence) => void;
};

export function WeekView({ onSelectDay, onOpenOccurrence }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const { events, focusDayKey, movingEventId, completeMoveToDay, beginMove } = useCalendar();
  const keys = weekDayKeys(focusDayKey);
  const today = toDayKey();
  const occs = expandOccurrences(events, keys[0], keys[6]);

  return (
    <View style={{ gap: theme.spacing.sm }}>
      {keys.map((dayKey) => {
        const dayOccs = occs.filter((o) => o.occurrenceKey.endsWith(`_${dayKey}`));
        return (
          <Pressable
            key={dayKey}
            onPress={() => {
              if (movingEventId) completeMoveToDay(dayKey);
              else onSelectDay(dayKey);
            }}
            style={{
              padding: theme.spacing.sm,
              borderRadius: theme.radii.md,
              backgroundColor: dayKey === today ? theme.colors.primarySoft : theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: 6,
            }}
          >
            <ThemedText typo="label">{formatDayLabel(dayKey, locale)}</ThemedText>
            {dayOccs.length === 0 ? (
              <ThemedText typo="caption" color="tertiary">
                {t('calendar.emptyDay')}
              </ThemedText>
            ) : (
              dayOccs.map((o) => (
                <EventChip
                  key={o.occurrenceKey}
                  occurrence={o}
                  onPress={() => onOpenOccurrence(o)}
                  onLongPress={() => beginMove(o.eventId)}
                />
              ))
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
