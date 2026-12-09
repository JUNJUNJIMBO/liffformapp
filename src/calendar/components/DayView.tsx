import { View } from 'react-native';

import { EventChip } from '@/calendar/components/EventChip';
import { useCalendar } from '@/calendar/store/CalendarContext';
import type { CalendarOccurrence } from '@/calendar/types';
import { formatDayLabel } from '@/calendar/utils/dates';
import { occurrencesForDay } from '@/calendar/utils/recurrence';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  onOpenOccurrence: (occ: CalendarOccurrence) => void;
};

export function DayView({ onOpenOccurrence }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const { events, focusDayKey, beginMove } = useCalendar();
  const occs = occurrencesForDay(events, focusDayKey);

  return (
    <View
      style={{
        gap: theme.spacing.sm,
        padding: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <ThemedText typo="title">{formatDayLabel(focusDayKey, locale)}</ThemedText>
      {occs.length === 0 ? (
        <ThemedText typo="body" color="secondary">
          {t('calendar.emptyDay')}
        </ThemedText>
      ) : (
        occs.map((o) => (
          <EventChip
            key={o.occurrenceKey}
            occurrence={o}
            onPress={() => onOpenOccurrence(o)}
            onLongPress={() => beginMove(o.eventId)}
          />
        ))
      )}
      <ThemedText typo="caption" color="tertiary">
        {t('calendar.moveHint')}
      </ThemedText>
    </View>
  );
}
