import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CharacterStage } from '@/components/CharacterStage';
import { WardrobeGrid } from '@/components/WardrobeGrid';
import { ACCESSORIES, OUTFITS } from '@/data/outfits';
import { useCharacterContext } from '@/context/CharacterContext';
import { colors, radii, spacing } from '@/lib/theme';

export default function DressUpScreen() {
  const { character, equip } = useCharacterContext();

  if (!character) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>先にキャラをつくってね</Text>
        <Pressable style={styles.button} onPress={() => router.replace('/create')}>
          <Text style={styles.buttonLabel}>キャラをつくる</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <CharacterStage character={character} caption="タップで着脱できるよ" compact />
      <WardrobeGrid
        title="服装"
        items={OUTFITS}
        selectedId={character.equippedOutfitId}
        onSelect={(id) => {
          void equip({ equippedOutfitId: id });
        }}
      />
      <WardrobeGrid
        title="アクセサリー"
        items={ACCESSORIES}
        selectedId={character.equippedAccessoryId}
        onSelect={(id) => {
          void equip({ equippedAccessoryId: id });
        }}
      />
      <Text style={styles.footer}>装備は端末に自動保存されます。</Text>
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
  },
  emptyTitle: {
    fontFamily: 'Fredoka_600SemiBold',
    fontSize: 20,
    color: colors.ink,
  },
  button: {
    backgroundColor: colors.mintDeep,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
  },
  buttonLabel: {
    fontFamily: 'Fredoka_600SemiBold',
    color: colors.white,
  },
  footer: {
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 13,
    textAlign: 'center',
  },
});
