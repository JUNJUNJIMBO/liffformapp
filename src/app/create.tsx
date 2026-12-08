import * as ImagePicker from 'expo-image-picker';
import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useCharacterContext } from '@/context/CharacterContext';
import { generateCharacterFromImage, hasAiGenerationConfigured } from '@/lib/stylize';
import { colors, radii, spacing } from '@/lib/theme';
import type { CharacterProfile } from '@/types/character';

export default function CreateScreen() {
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
      Alert.alert('許可が必要です', 'キャラ作成には写真へのアクセス許可が必要です。');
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
      Alert.alert('画像を選んでね', '写真またはイラストを選んでから生成してください。');
      return;
    }

    setBusy(true);
    try {
      const generated = await generateCharacterFromImage(pickedUri);
      const profile: CharacterProfile = {
        id: `char_${Date.now()}`,
        name: name.trim() || 'マイキャラ',
        faceUri: generated.faceUri,
        generationMode: generated.mode,
        palette: generated.palette,
        createdAt: new Date().toISOString(),
        equippedOutfitId: 'outfit-tee',
        equippedAccessoryId: null,
      };
      await upsert(profile);
      router.replace('/');
    } catch (error) {
      Alert.alert('生成に失敗しました', error instanceof Error ? error.message : 'もう一度試してください。');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.lead}>
        {aiReady
          ? 'APIキー検出済み — 可能なら AI 生成を使います。失敗時はローカル stylize にフォールバック。'
          : 'APIキー未設定のため、ローカル stylize で Memoji 風アバター化します（製品感のあるMVP経路）。'}
      </Text>

      <View style={styles.preview}>
        {pickedUri ? (
          <Image source={{ uri: pickedUri }} style={styles.previewImage} contentFit="cover" />
        ) : (
          <Text style={styles.previewPlaceholder}>ここに選んだ写真が表示されます</Text>
        )}
      </View>

      <View style={styles.row}>
        <Pressable style={[styles.button, styles.secondary]} onPress={() => pick(false)}>
          <Text style={styles.secondaryLabel}>ライブラリから選ぶ</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.secondary]} onPress={() => pick(true)}>
          <Text style={styles.secondaryLabel}>カメラで撮る</Text>
        </Pressable>
      </View>
      <Pressable style={[styles.button, styles.sample]} onPress={useSampleImage}>
        <Text style={styles.sampleLabel}>サンプル画像で試す</Text>
      </Pressable>

      <Text style={styles.label}>なまえ</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="マイキャラ"
        placeholderTextColor={colors.inkMuted}
        style={styles.input}
        maxLength={20}
      />

      <Pressable
        style={[styles.button, styles.primary, busy && styles.disabled]}
        onPress={createCharacter}
        disabled={busy}
      >
        {busy ? (
          <View style={styles.busyRow}>
            <ActivityIndicator color={colors.white} />
            <Text style={styles.primaryLabel}>変身中…</Text>
          </View>
        ) : (
          <Text style={styles.primaryLabel}>キャラを生成する</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  lead: {
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  preview: {
    height: 260,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: 'rgba(62, 143, 116, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
    borderRadius: radii.pill,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: colors.coral,
    flex: undefined,
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: 'rgba(62, 143, 116, 0.3)',
  },
  primaryLabel: {
    fontFamily: 'Fredoka_600SemiBold',
    color: colors.white,
    fontSize: 16,
  },
  secondaryLabel: {
    fontFamily: 'Nunito_700Bold',
    color: colors.mintDeep,
    fontSize: 13,
  },
  sample: {
    backgroundColor: colors.mintSoft,
    borderWidth: 1.5,
    borderColor: colors.mint,
    flex: undefined,
  },
  sampleLabel: {
    fontFamily: 'Nunito_700Bold',
    color: colors.mintDeep,
    fontSize: 14,
  },
  label: {
    fontFamily: 'Fredoka_500Medium',
    color: colors.ink,
    fontSize: 16,
  },
  input: {
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: 'rgba(31, 42, 46, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontFamily: 'Nunito_500Medium',
    fontSize: 16,
    color: colors.ink,
  },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  disabled: {
    opacity: 0.7,
  },
});
