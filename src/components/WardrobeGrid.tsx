import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { WardrobeItem } from '@/types/character';

type Props = {
  title: string;
  items: WardrobeItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** When provided, locked items cannot be equipped. */
  isUnlocked?: (id: string) => boolean;
};

export function WardrobeGrid({ title, items, selectedId, onSelect, isUnlocked }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <ThemedText typo="label" color="tertiary">
        {title}
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
        {items.map((item) => {
          const unlocked = isUnlocked ? isUnlocked(item.id) : true;
          const selected = selectedId === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                if (!unlocked) return;
                onSelect(selected ? null : item.id);
              }}
              style={{
                width: '48%',
                backgroundColor: selected ? theme.colors.primarySoft : theme.colors.surface,
                borderRadius: theme.radii.lg,
                padding: theme.spacing.md,
                borderWidth: selected ? 1.5 : 1,
                borderColor: selected ? theme.colors.primaryDeep : theme.colors.border,
                gap: 6,
                opacity: unlocked ? 1 : 0.45,
                ...theme.shadow.soft,
              }}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !unlocked }}
            >
              <View
                style={{
                  height: 48,
                  borderRadius: theme.radii.md,
                  backgroundColor: item.fill,
                  borderWidth: 1,
                  borderColor: item.accent,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ThemedText typo="title">{item.emoji}</ThemedText>
              </View>
              <ThemedText typo="label">{item.name}</ThemedText>
              <ThemedText typo="caption" color="tertiary">
                {!unlocked
                  ? t('dressup.locked')
                  : selected
                    ? t('dressup.equipped')
                    : t('dressup.equip')}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
