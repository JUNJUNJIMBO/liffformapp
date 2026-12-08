import { router } from 'expo-router';
import { useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CharacterStage } from '@/components/CharacterStage';
import { WardrobeGrid } from '@/components/WardrobeGrid';
import { Button } from '@/components/ui/Button';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { ACCESSORIES, OUTFITS } from '@/data/outfits';
import { useCharacterContext } from '@/context/CharacterContext';
import { useProgress } from '@/context/ProgressContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function DressUpScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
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
      <PatternBackdrop>
        <SafeAreaView
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: theme.spacing.md }}
          edges={['bottom']}
        >
          <ThemedText typo="title">{t('dressup.needCharacter')}</ThemedText>
          <Button label={t('create.title')} onPress={() => router.replace('/create')} />
        </SafeAreaView>
      </PatternBackdrop>
    );
  }

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            gap: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="brand" color="secondary">
              {t('app.name')}
            </ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('dressup.subtitle')}
            </ThemedText>
          </View>

          <CharacterStage character={character} caption={t('dressup.caption')} compact />

          <WardrobeGrid
            title={t('dressup.outfit')}
            items={OUTFITS}
            selectedId={character.equippedOutfitId}
            isUnlocked={isUnlocked}
            onSelect={(id) => {
              void equip({ equippedOutfitId: id });
            }}
          />
          <WardrobeGrid
            title={t('dressup.accessory')}
            items={ACCESSORIES}
            selectedId={character.equippedAccessoryId}
            isUnlocked={isUnlocked}
            onSelect={(id) => {
              void equip({ equippedAccessoryId: id });
            }}
          />
          <ThemedText typo="caption" color="tertiary" style={{ textAlign: 'center' }}>
            {t('dressup.footer')}
          </ThemedText>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
