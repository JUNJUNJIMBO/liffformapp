import { Pressable, View } from 'react-native';

import { displayEventTitle } from '@/calendar/utils/display';
import { formatTime } from '@/calendar/utils/dates';
import type { CalendarOccurrence } from '@/calendar/types';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  occurrence: CalendarOccurrence;
  compact?: boolean;
  selected?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
};

export function EventChip({ occurrence, compact, selected, onPress, onLongPress }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const title = displayEventTitle(occurrence.title, t);
  const time = occurrence.allDay
    ? t('calendar.allDay')
    : formatTime(occurrence.startAt, locale);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={{
        paddingVertical: compact ? 4 : 6,
        paddingHorizontal: compact ? 6 : 8,
        borderRadius: theme.radii.sm,
        backgroundColor: selected ? theme.colors.primary : theme.colors.primarySoft,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primaryDeep : theme.colors.border,
        gap: 2,
      }}
    >
      <ThemedText
        typo="caption"
        numberOfLines={1}
        style={{ color: selected ? theme.colors.inkInverse : theme.colors.ink, fontSize: compact ? 10 : 12 }}
      >
        {title}
      </ThemedText>
      {!compact ? (
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <ThemedText typo="caption" color={selected ? 'inverse' : 'tertiary'} style={{ fontSize: 10 }}>
            {time}
          </ThemedText>
          {occurrence.isRecurring ? (
            <ThemedText typo="caption" color={selected ? 'inverse' : 'tertiary'} style={{ fontSize: 10 }}>
              ↻
            </ThemedText>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
