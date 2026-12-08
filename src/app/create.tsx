import * as ImagePicker from 'expo-image-picker';
import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useCharacterContext } from '@/context/CharacterContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { generateCharacterFromImage, hasAiGenerationConfigured } from '@/lib/stylize';
import type { CharacterProfile } from '@/types/character';

/** LITTLE ORBIT continuity: beige hoodie + headphones from day one. */
const DEFAULT_OUTFIT_ID = 'outfit-hoodie';
const DEFAULT_ACCESSORY_ID = 'acc-headphones';

export default function CreateScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { upsert } = useCharacterContext();
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [name, setName] = useState('マイキャラ');
  const [busy, setBusy] = useState(false);
  const aiReady = hasAiGenerationConfigured();

  async function useSampleImage() {
    const asset = Asset.fromModule(require('../../assets/sample-face.png'));
    await asset.downloadAsync();
    if (asset.localUri || asset.uri) {
      setPickedUri(asset.localUri ?? asset.uri);
    }
  }

  async function pick(fromCamera: boolean) {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(t('create.permissionTitle'), t('create.permissionBody'));
      return;
    }

    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.85,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.85,
        });

    if (!result.canceled && result.assets[0]?.uri) {
      setPickedUri(result.assets[0].uri);
    }
  }

  async function createCharacter() {
    if (!pickedUri) {
      Alert.alert(t('create.needImageTitle'), t('create.needImageBody'));
      return;
    }

    setBusy(true);
    try {
      const generated = await generateCharacterFromImage(pickedUri);
      const profile: CharacterProfile = {
        id: `char_${Date.now()}`,
        name: name.trim() || t('create.defaultName'),
        faceUri: generated.faceUri,
        generationMode: generated.mode,
        palette: generated.palette,
        createdAt: new Date().toISOString(),
        equippedOutfitId: DEFAULT_OUTFIT_ID,
        equippedAccessoryId: DEFAULT_ACCESSORY_ID,
      };
      await upsert(profile);
      router.replace('/');
    } catch (error) {
      Alert.alert(
        t('create.failTitle'),
        error instanceof Error ? error.message : t('create.failBody'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="brand" color="secondary">
              LITTLE ORBIT
            </ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {aiReady ? t('create.leadAi') : t('create.leadPlaceholder')}
            </ThemedText>
          </View>

          <View
            style={{
              height: 300,
              borderRadius: theme.radii.xl,
              backgroundColor: theme.colors.stage,
              borderWidth: 1,
              borderColor: theme.colors.border,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              ...theme.shadow.soft,
            }}
          >
            {pickedUri ? (
              <Image source={{ uri: pickedUri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            ) : (
              <View style={{ alignItems: 'center', gap: 8, paddingHorizontal: theme.spacing.lg }}>
                <ThemedText typo="title">{t('create.previewEmpty')}</ThemedText>
                <ThemedText typo="caption" color="tertiary" style={{ textAlign: 'center' }}>
                  {t('create.previewHint')}
                </ThemedText>
              </View>
            )}
          </View>

          <ThemedText typo="caption" color="secondary">
            {t('create.lookNote')}
          </ThemedText>

          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            <Button
              label={t('create.library')}
              variant="secondary"
              onPress={() => void pick(false)}
              style={{ flex: 1 }}
            />
            <Button
              label={t('create.camera')}
              variant="secondary"
              onPress={() => void pick(true)}
              style={{ flex: 1 }}
            />
          </View>
          <Button label={t('create.sample')} variant="ghost" onPress={() => void useSampleImage()} />

          <ThemedText typo="label" color="tertiary">
            {t('create.nameLabel')}
          </ThemedText>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('create.defaultName')}
            placeholderTextColor={theme.colors.inkTertiary}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radii.md,
              borderWidth: 1,
              borderColor: theme.colors.borderStrong,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: 14,
              fontSize: theme.typography.body.fontSize,
              color: theme.colors.ink,
              fontFamily: theme.fonts.regular,
            }}
            maxLength={20}
          />

          {busy ? (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: theme.spacing.sm,
                paddingVertical: 14,
              }}
            >
              <ActivityIndicator color={theme.colors.primaryDeep} />
              <ThemedText typo="label">{t('create.busy')}</ThemedText>
            </View>
          ) : (
            <Button label={t('create.generate')} onPress={() => void createCharacter()} />
          )}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
