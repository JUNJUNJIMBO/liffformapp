import * as ImagePicker from 'expo-image-picker';
import { Asset } from 'expo-asset';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/Button';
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
      Alert.alert('画像を選んでください', '写真またはイラストを選んでから生成してください。');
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
          ? 'APIキー検出済み — 可能なら AI 生成を使います。'
          : '当面のプレースホルダ生成です。リアルな 3D CG 化は後続です。'}
      </Text>

      <View style={styles.preview}>
        {pickedUri ? (
          <Image source={{ uri: pickedUri }} style={styles.previewImage} contentFit="cover" />
        ) : (
          <Text style={styles.previewPlaceholder}>画像プレビュー</Text>
        )}
      </View>

      <View style={styles.row}>
        <Button label="ライブラリ" variant="secondary" onPress={() => pick(false)} style={styles.flex} />
        <Button label="カメラ" variant="secondary" onPress={() => pick(true)} style={styles.flex} />
      </View>
      <Button label="サンプル画像" variant="ghost" onPress={useSampleImage} />

      <Text style={styles.label}>名前</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="マイキャラ"
        placeholderTextColor={colors.inkTertiary}
        style={styles.input}
        maxLength={20}
      />

      {busy ? (
        <View style={styles.busy}>
          <ActivityIndicator color={colors.ink} />
          <Text style={styles.busyText}>生成中…</Text>
        </View>
      ) : (
        <Button label="キャラを生成" onPress={createCharacter} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  lead: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSecondary,
  },
  preview: {
    height: 280,
    borderRadius: radii.lg,
    backgroundColor: colors.stage,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    color: colors.inkTertiary,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: { flex: 1 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.ink,
  },
  busy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 14,
  },
  busyText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
});
