import { Pressable, View } from 'react-native';

import type { CalendarViewMode } from '@/calendar/types';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

const MODES: CalendarViewMode[] = ['month', 'week', 'day'];

type Props = {
  mode: CalendarViewMode;
  onChange: (mode: CalendarViewMode) => void;
};

export function ViewSwitcher({ mode, onChange }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.colors.surfaceMuted,
        borderRadius: theme.radii.pill,
        padding: 3,
        gap: 2,
      }}
    >
      {MODES.map((m) => {
        const active = mode === m;
        return (
          <Pressable
            key={m}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(m)}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 8,
              borderRadius: theme.radii.pill,
              backgroundColor: active ? theme.colors.surface : 'transparent',
            }}
          >
            <ThemedText typo="label" color={active ? 'ink' : 'secondary'}>
              {t(`calendar.view.${m}`)}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
