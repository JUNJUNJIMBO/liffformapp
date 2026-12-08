import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WardrobeItem } from '@/types/character';
import { colors, radii, spacing } from '@/lib/theme';

type Props = {
  title: string;
  items: WardrobeItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** When provided, locked items cannot be equipped. */
  isUnlocked?: (id: string) => boolean;
};

export function WardrobeGrid({ title, items, selectedId, onSelect, isUnlocked }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.grid}>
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
              style={[
                styles.item,
                selected && styles.itemSelected,
                !unlocked && styles.itemLocked,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected, disabled: !unlocked }}
            >
              <View style={[styles.swatch, { backgroundColor: item.fill }]} />
              <Text style={styles.label}>{item.name}</Text>
              <Text style={styles.hint}>
                {!unlocked ? 'ロック中' : selected ? '装備中' : '装備する'}
              </Text>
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
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  item: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: 6,
  },
  itemSelected: {
    borderColor: colors.ink,
    borderWidth: 1.5,
  },
  itemLocked: {
    opacity: 0.45,
  },
  swatch: {
    height: 44,
    borderRadius: radii.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  hint: {
    fontSize: 12,
    color: colors.inkTertiary,
  },
});
