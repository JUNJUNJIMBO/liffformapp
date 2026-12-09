import { router, useLocalSearchParams } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useSaves } from '@/context/SavesContext';
import { normalizeUrl } from '@/lib/url';
import { colors, spacing } from '@/lib/theme';

/**
 * Landing screen for share-extension / share-intent payloads.
 * Also accepts `?url=` for simulator / web demos of the intake path.
 */
export default function ShareIntentScreen() {
  const { hasShareIntent, shareIntent, resetShareIntent, error } = useShareIntentContext();
  const { addFromUrl } = useSaves();
  const params = useLocalSearchParams<{ url?: string }>();
  const [status, setStatus] = useState('共有を処理しています…');
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;

    const candidate =
      shareIntent?.webUrl ||
      (typeof params.url === 'string' ? params.url : null) ||
      (shareIntent?.text ? normalizeUrl(shareIntent.text) : null);

    if (!candidate && !hasShareIntent && !params.url) {
      // Wait briefly for native module on cold start
      const t = setTimeout(() => {
        if (!handled.current) {
          setStatus('共有データが見つかりませんでした');
          router.replace('/saves');
        }
      }, 1200);
      return () => clearTimeout(t);
    }

    if (!candidate) return;

    handled.current = true;
    (async () => {
      try {
        setStatus('保存一覧に追加しています…');
        await addFromUrl(candidate, {
          via: 'share',
          title: shareIntent?.meta?.title,
          note: '共有から保存',
        });
        resetShareIntent();
        router.replace('/saves');
      } catch (err) {
        setStatus(err instanceof Error ? err.message : '保存に失敗しました');
        resetShareIntent();
        setTimeout(() => router.replace('/saves'), 1500);
      }
    })();
  }, [addFromUrl, hasShareIntent, params.url, resetShareIntent, shareIntent]);

  return (
    <View style={styles.wrap}>
      <ActivityIndicator color={colors.ink} />
      <Text style={styles.status}>{status}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Text style={styles.hint}>Instagram / X / Safari などからの共有を受け取ります</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'center',
  },
  error: {
    fontSize: 13,
    color: colors.danger,
    textAlign: 'center',
  },
  hint: {
    fontSize: 13,
    color: colors.inkTertiary,
    textAlign: 'center',
  },
});
