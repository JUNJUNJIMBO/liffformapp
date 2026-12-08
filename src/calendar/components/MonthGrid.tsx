import { Pressable, View } from 'react-native';

import { EventChip } from '@/calendar/components/EventChip';
import { useCalendar } from '@/calendar/store/CalendarContext';
import type { CalendarOccurrence } from '@/calendar/types';
import { monthGridDayKeys, sameMonth, toDayKey } from '@/calendar/utils/dates';
import { expandOccurrences } from '@/calendar/utils/recurrence';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  onSelectDay: (dayKey: string) => void;
  onOpenOccurrence: (occ: CalendarOccurrence) => void;
  dayTint?: Record<string, string>;
  stamps?: Record<string, string[]>;
};

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;

export function MonthGrid({ onSelectDay, onOpenOccurrence, dayTint, stamps }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { events, focusDayKey, movingEventId, completeMoveToDay } = useCalendar();
  const keys = monthGridDayKeys(focusDayKey);
  const today = toDayKey();
  const occs = expandOccurrences(events, keys[0], keys[keys.length - 1]);

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <View style={{ flexDirection: 'row' }}>
        {WEEKDAYS.map((d) => (
          <View key={d} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <ThemedText typo="caption" color="tertiary">
              {t(`calendar.weekday.${d}`)}
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {keys.map((dayKey) => {
          const dayOccs = occs.filter((o) => o.occurrenceKey.endsWith(`_${dayKey}`));
          const inMonth = sameMonth(dayKey, focusDayKey);
          const isToday = dayKey === today;
          const tint = dayTint?.[dayKey];
          const dayStamps = stamps?.[dayKey] ?? [];
          return (
            <Pressable
              key={dayKey}
              onPress={() => {
                if (movingEventId) completeMoveToDay(dayKey);
                else onSelectDay(dayKey);
              }}
              style={{
                width: `${100 / 7}%`,
                minHeight: 72,
                padding: 3,
                borderWidth: 1,
                borderColor: theme.colors.border,
                backgroundColor: tint || (isToday ? theme.colors.primarySoft : theme.colors.surface),
                opacity: inMonth ? 1 : 0.45,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <ThemedText typo="caption" color={isToday ? 'primary' : 'secondary'}>
                  {dayKey.slice(-2)}
                </ThemedText>
                {dayStamps.length ? (
                  <ThemedText typo="caption" style={{ fontSize: 10 }}>
                    {dayStamps[0]}
                  </ThemedText>
                ) : null}
              </View>
              <View style={{ gap: 2, marginTop: 2 }}>
                {dayOccs.slice(0, 2).map((o) => (
                  <EventChip
                    key={o.occurrenceKey}
                    occurrence={o}
                    compact
                    onPress={() => onOpenOccurrence(o)}
                    onLongPress={() => onOpenOccurrence(o)}
                  />
                ))}
                {dayOccs.length > 2 ? (
                  <ThemedText typo="caption" color="tertiary" style={{ fontSize: 9 }}>
                    {t('calendar.more', { count: dayOccs.length - 2 })}
                  </ThemedText>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
