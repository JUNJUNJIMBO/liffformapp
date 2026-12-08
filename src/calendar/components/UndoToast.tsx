import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function UndoToast() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { canUndo, undo } = useCalendar();

  if (!canUndo) return null;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: theme.spacing.sm,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radii.md,
        backgroundColor: theme.colors.surfaceMuted,
        borderWidth: 1,
        borderColor: theme.colors.border,
      }}
    >
      <ThemedText typo="caption" color="secondary" style={{ flex: 1 }}>
        {t('calendar.undoHint')}
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('calendar.undo')}
        onPress={undo}
        style={{
          paddingHorizontal: theme.spacing.sm + 2,
          paddingVertical: 6,
          borderRadius: theme.radii.pill,
          backgroundColor: theme.colors.primarySoft,
        }}
      >
        <ThemedText typo="label">{t('calendar.undo')}</ThemedText>
      </Pressable>
    </View>
  );
}
