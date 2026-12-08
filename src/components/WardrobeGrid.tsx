import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WardrobeItem } from '@/types/character';
import { colors, radii, spacing } from '@/lib/theme';

type Props = {
  title: string;
  items: WardrobeItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function WardrobeGrid({ title, items, selectedId, onSelect }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.grid}>
        {items.map((item) => {
          const selected = selectedId === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => onSelect(selected ? null : item.id)}
              style={[styles.item, selected && styles.itemSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <View style={[styles.swatch, { backgroundColor: item.fill, borderColor: item.accent }]}>
                <Text style={styles.emoji}>{item.emoji}</Text>
              </View>
              <Text style={styles.label}>{item.name}</Text>
              <Text style={styles.hint}>{selected ? '装備中 · タップで外す' : 'タップで装備'}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  title: {
    fontFamily: 'Fredoka_500Medium',
    fontSize: 18,
    color: colors.ink,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  item: {
    width: '47%',
    backgroundColor: colors.white,
    borderRadius: radii.md,
    padding: spacing.sm,
    borderWidth: 1.5,
    borderColor: 'rgba(31, 42, 46, 0.08)',
    gap: 4,
  },
  itemSelected: {
    borderColor: colors.mintDeep,
    backgroundColor: colors.mintSoft,
  },
  swatch: {
    height: 54,
    borderRadius: radii.sm,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 26,
  },
  label: {
    fontFamily: 'Nunito_700Bold',
    color: colors.ink,
    fontSize: 14,
  },
  hint: {
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 11,
  },
});
