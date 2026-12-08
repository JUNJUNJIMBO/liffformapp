import { router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CharacterStage } from '@/components/CharacterStage';
import { WardrobeGrid } from '@/components/WardrobeGrid';
import { Button } from '@/components/ui/Button';
import { ACCESSORIES, OUTFITS } from '@/data/outfits';
import { useCharacterContext } from '@/context/CharacterContext';
import { useProgress } from '@/context/ProgressContext';
import { colors, spacing } from '@/lib/theme';

export default function DressUpScreen() {
  const { character, equip } = useCharacterContext();
  const { ready, isUnlocked } = useProgress();

  useEffect(() => {
    if (!ready || !character) return;
    const patch: {
      equippedOutfitId?: string | null;
      equippedAccessoryId?: string | null;
    } = {};
    if (character.equippedOutfitId && !isUnlocked(character.equippedOutfitId)) {
      patch.equippedOutfitId = null;
    }
    if (character.equippedAccessoryId && !isUnlocked(character.equippedAccessoryId)) {
      patch.equippedAccessoryId = null;
    }
    if (Object.keys(patch).length > 0) {
      void equip(patch);
    }
  }, [ready, character, isUnlocked, equip]);

  if (!character) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>先にキャラをつくってください</Text>
        <Button label="キャラをつくる" onPress={() => router.replace('/create')} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <CharacterStage character={character} caption="タップで着脱 · ロックはミッションで解除" compact />
      <WardrobeGrid
        title="服装"
        items={OUTFITS}
        selectedId={character.equippedOutfitId}
        isUnlocked={isUnlocked}
        onSelect={(id) => {
          void equip({ equippedOutfitId: id });
        }}
      />
      <WardrobeGrid
        title="アクセサリー"
        items={ACCESSORIES}
        selectedId={character.equippedAccessoryId}
        isUnlocked={isUnlocked}
        onSelect={(id) => {
          void equip({ equippedAccessoryId: id });
        }}
      />
      <Text style={styles.footer}>装備とアンロックは端末に自動保存されます</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.bg,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.ink,
  },
  footer: {
    fontSize: 12,
    color: colors.inkTertiary,
    textAlign: 'center',
  },
});
