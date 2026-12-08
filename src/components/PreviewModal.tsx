import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PreviewBrowser } from '@/components/PreviewBrowser';
import { colors, spacing } from '@/lib/theme';
import { sourceLabel } from '@/lib/url';
import type { SavedItem } from '@/types/saved';

type Props = {
  item: SavedItem | null;
  onClose: () => void;
};

export function PreviewModal({ item, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);

  return (
    <Modal
      visible={Boolean(item)}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      onShow={() => setLoading(true)}
    >
      <View style={[styles.sheet, { paddingTop: insets.top || spacing.md }]}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.kicker}>{item ? sourceLabel(item.source) : ''}</Text>
            <Text style={styles.title} numberOfLines={1}>
              {item?.title ?? ''}
            </Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
            <Text style={styles.close}>閉じる</Text>
          </Pressable>
        </View>
        <View style={styles.webWrap}>
          {loading ? (
            <View style={styles.loader}>
              <ActivityIndicator color={colors.ink} />
            </View>
          ) : null}
          {item ? (
            <PreviewBrowser
              url={item.url}
              onLoadEnd={() => {
                setLoading(false);
              }}
            />
          ) : null}
        </View>
        <Text style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          アプリ内プレビュー · 別アプリは開きません
        </Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.inkTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  close: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.link,
  },
  webWrap: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loader: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.inkTertiary,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
