import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PreviewModal } from '@/components/PreviewModal';
import { Button } from '@/components/ui/Button';
import { useSaves } from '@/context/SavesContext';
import { colors, radii, spacing } from '@/lib/theme';
import { sourceLabel } from '@/lib/url';
import type { SavedItem } from '@/types/saved';

export default function SavesScreen() {
  const { items, loading, addFromUrl, remove } = useSaves();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<SavedItem | null>(null);

  async function onSave() {
    setBusy(true);
    try {
      await addFromUrl(url, { via: 'manual' });
      setUrl('');
    } catch (error) {
      Alert.alert('保存できません', error instanceof Error ? error.message : 'URL を確認してください');
    } finally {
      setBusy(false);
    }
  }

  async function onPaste() {
    const text = await Clipboard.getStringAsync();
    if (text) setUrl(text.trim());
  }

  function simulateShare() {
    const sample = 'https://www.instagram.com/p/liffform-share-demo/';
    router.push({ pathname: '/shareintent', params: { url: sample } });
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>保存</Text>
        <Text style={styles.subtitle}>
          手入力のほか、Instagram / X / Safari の「共有」から Liffform を選んでも追加できます
        </Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>共有で保存（MVP）</Text>
        <Text style={styles.noticeBody}>
          Instagram の「保存済み」コレクションを非公式スクレイピング／完全自動同期はしません。共有ボタン経由が製品方針です。
        </Text>
      </View>

      <View style={styles.composer}>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder="https://…"
          placeholderTextColor={colors.inkTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.input}
        />
        <View style={styles.composerActions}>
          <Button label="ペースト" variant="secondary" onPress={onPaste} style={styles.flex} />
          <Button
            label={busy ? '保存中…' : '保存'}
            onPress={onSave}
            disabled={busy || !url.trim()}
            style={styles.flex}
          />
        </View>
        <Button label="共有受信をシミュレート" variant="ghost" onPress={simulateShare} />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.ink} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>まだ保存がありません</Text>
              <Text style={styles.emptyBody}>
                URL を貼るか、他アプリの共有シートから Liffform を選んでください。
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={styles.row}
              onPress={() => setPreview(item)}
              accessibilityRole="button"
            >
              <View style={styles.rowText}>
                <Text style={styles.source}>
                  {sourceLabel(item.source)}
                  {item.via === 'share' ? ' · 共有' : ''}
                </Text>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.rowUrl} numberOfLines={1}>
                  {item.url}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  Alert.alert('削除しますか？', item.title, [
                    { text: 'キャンセル', style: 'cancel' },
                    {
                      text: '削除',
                      style: 'destructive',
                      onPress: () => {
                        void remove(item.id);
                      },
                    },
                  ]);
                }}
                hitSlop={10}
              >
                <Text style={styles.delete}>削除</Text>
              </Pressable>
            </Pressable>
          )}
        />
      )}

      <PreviewModal item={preview} onClose={() => setPreview(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    color: colors.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSecondary,
  },
  notice: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.accentSoft,
    gap: 4,
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  noticeBody: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.inkSecondary,
  },
  composer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.ink,
  },
  composerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: { flex: 1 },
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
    flexGrow: 1,
  },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  source: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  rowUrl: {
    fontSize: 12,
    color: colors.inkSecondary,
  },
  delete: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSecondary,
  },
});
