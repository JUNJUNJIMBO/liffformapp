import { Pressable, View } from 'react-native';

import { useCalendar } from '@/calendar/store/CalendarContext';
import { useCalendarDecor } from '@/calendar/store/CalendarDecorContext';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

const TOKENS = ['primarySoft', 'accentSoft', 'surfaceMuted'] as const;

export function DecorPanel() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { focusDayKey } = useCalendar();
  const { stampsCatalog, setDayTint, toggleStamp, dayStyles } = useCalendarDecor();
  const current = dayStyles.find((d) => d.dateKey === focusDayKey);

  return (
    <View
      style={{
        gap: theme.spacing.sm,
        padding: theme.spacing.sm,
        borderRadius: theme.radii.md,
        backgroundColor: theme.colors.surfaceMuted,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <ThemedText typo="label">{t('calendar.decorTitle')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t('calendar.decorSubtitle', { day: focusDayKey })}
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {TOKENS.map((token) => (
          <Pressable
            key={token}
            onPress={() => setDayTint(focusDayKey, token)}
            style={{
              width: 36,
              height: 28,
              borderRadius: 8,
              backgroundColor: theme.colors[token],
              borderWidth: 2,
              borderColor:
                current?.backgroundToken === token ? theme.colors.primaryDeep : theme.colors.border,
            }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {stampsCatalog
          .filter((s) => s.unlock === 'free')
          .map((s) => {
            const on = current?.stampIds.includes(s.id);
            return (
              <Pressable
                key={s.id}
                onPress={() => toggleStamp(focusDayKey, s.id)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: theme.radii.pill,
                  backgroundColor: on ? theme.colors.primarySoft : theme.colors.surface,
                  borderWidth: 1,
                  borderColor: on ? theme.colors.primary : theme.colors.border,
                }}
              >
                <ThemedText typo="caption">
                  {s.glyph} {on ? t('calendar.stampOn') : t('calendar.stampOff')}
                </ThemedText>
              </Pressable>
            );
          })}
      </View>
    </View>
  );
}
