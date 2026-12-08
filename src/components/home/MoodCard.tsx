import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';

export type HomeMood = 'great' | 'good' | 'okay' | 'tired';

const MOODS: { id: HomeMood; mark: string; key: MessageKey }[] = [
  { id: 'great', mark: '◎', key: 'mood.great' },
  { id: 'good', mark: '○', key: 'mood.good' },
  { id: 'okay', mark: '−', key: 'mood.ok' },
  { id: 'tired', mark: '×', key: 'mood.tired' },
];

type Props = {
  value: HomeMood;
  onChange: (mood: HomeMood) => void;
};

export function MoodCard({ value, onChange }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const current = MOODS.find((m) => m.id === value) ?? MOODS[0];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: theme.radii.xl,
        padding: theme.spacing.md,
        borderWidth: 1,
        borderColor: theme.colors.border,
        gap: theme.spacing.sm,
        ...theme.shadow.card,
      }}
    >
      <ThemedText typo="title">{t('home.moodTitle')}</ThemedText>
      <ThemedText typo="subtitle" color="secondary">
        {t('home.moodCurrent', { mood: t(current.key) })}
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
        {MOODS.map((m) => {
          const selected = m.id === value;
          return (
            <Pressable
              key={m.id}
              onPress={() => onChange(m.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                minWidth: '45%',
                flexGrow: 1,
                alignItems: 'center',
                paddingVertical: theme.spacing.sm,
                borderRadius: theme.radii.md,
                backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                borderWidth: 1,
                borderColor: selected ? theme.colors.primary : theme.colors.border,
              }}
            >
              <ThemedText typo="label">{m.mark}</ThemedText>
              <ThemedText typo="caption" color={selected ? 'ink' : 'secondary'}>
                {t(m.key)}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
