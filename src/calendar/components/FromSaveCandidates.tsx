import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { extractEventCandidates } from '@/calendar/ai/extractEventCandidates';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { useLibrary } from '@/context/LibraryContext';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function FromSaveCandidates() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { addEvent } = useCalendar();
  const { items } = useLibrary();
  const [accepted, setAccepted] = useState<string[]>([]);

  const candidates = useMemo(() => {
    const texts = items.slice(0, 12).map((i) => {
      const extra = [i.category, ...(i.ingredients ?? [])].filter(Boolean).join(' ');
      return `${i.title} ${extra}`;
    });
    // Demo line so heuristic always surfaces at least one confirmable candidate.
    texts.push('明日 14:00 カフェ面談 meeting');
    return extractEventCandidates({ texts });
  }, [items]);

  if (!candidates.length) {
    return (
      <ThemedText typo="caption" color="tertiary">
        {t('calendar.aiEmpty')}
      </ThemedText>
    );
  }

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <ThemedText typo="label">{t('calendar.aiTitle')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t('calendar.aiSubtitle')}
      </ThemedText>
      {candidates.map((c, idx) => {
        const key = `${c.title}_${idx}`;
        const done = accepted.includes(key);
        return (
          <View
            key={key}
            style={{
              padding: theme.spacing.sm,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.surfaceMuted,
              gap: 6,
            }}
          >
            <ThemedText typo="body">{c.title}</ThemedText>
            <ThemedText typo="caption" color="tertiary" numberOfLines={2}>
              {c.sourceText}
            </ThemedText>
            <Pressable
              disabled={done}
              onPress={() => {
                if (!c.startAt || !c.endAt) return;
                addEvent({
                  title: c.title,
                  startAt: c.startAt,
                  endAt: c.endAt,
                  allDay: false,
                  recurrenceRule: 'none',
                });
                setAccepted((prev) => [...prev, key]);
              }}
            >
              <ThemedText typo="label" color={done ? 'tertiary' : 'primary'}>
                {done ? t('calendar.aiAdded') : t('calendar.aiAdd')}
              </ThemedText>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
