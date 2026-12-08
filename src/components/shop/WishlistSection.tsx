import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Alert, Linking, Pressable, Share, TextInput, View } from 'react-native';
import { ExternalLink, Link2, Tag, Trash2 } from 'lucide-react-native';

import { useWishlist } from '@/context/WishlistContext';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { scheduleCharacterTipNotification } from '@/lib/local-notifications';
import type { WishlistItem } from '@/types/wishlist';
import type { MessageKey } from '@/i18n/locales/ja';

function displayTitle(item: WishlistItem, t: (key: MessageKey) => string) {
  if (item.titleKey) return t(item.titleKey);
  return item.title;
}

function displayStore(item: WishlistItem, t: (key: MessageKey) => string) {
  if (item.storeKey) return t(item.storeKey);
  return item.storeLabel;
}

export function WishlistSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { ready, items, lastDrops, addFromUrl, removeItem, runPriceCheck, clearLastDrops } =
    useWishlist();
  const [checking, setChecking] = useState(false);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  if (!ready) return null;

  const onPaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text?.trim()) setUrl(text.trim());
  };

  const onAdd = async () => {
    setBusy(true);
    setNote(null);
    try {
      const added = await addFromUrl(url);
      if (!added) {
        setNote(t('wishlist.invalidUrl'));
        return;
      }
      setUrl('');
      setNote(t('wishlist.added', { name: displayTitle(added, t) }));
    } finally {
      setBusy(false);
    }
  };

  const onOpen = async (item: WishlistItem) => {
    try {
      await Linking.openURL(item.url);
    } catch {
      Alert.alert(t('wishlist.openFail'));
    }
  };

  const onShare = async (item: WishlistItem) => {
    try {
      await Share.share({
        message: `${displayTitle(item, t)}\n${item.url}`,
        url: item.url,
        title: displayTitle(item, t),
      });
    } catch {
      // user dismissed
    }
  };

  const onCheck = async () => {
    setChecking(true);
    const drops = await runPriceCheck();
    if (drops.length) {
      const top = drops[0];
      const body = t('wishlist.dropTip', {
        name: top.titleKey ? t(top.titleKey) : top.title,
        from: `${top.from.toLocaleString()}`,
        to: `${top.to.toLocaleString()}`,
      });
      void scheduleCharacterTipNotification(body, 6);
    }
    setChecking(false);
  };

  return (
    <View
      style={{
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Tag size={16} color={theme.colors.primaryDeep} strokeWidth={1.8} />
        <ThemedText typo="label">{t('wishlist.title')}</ThemedText>
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('wishlist.subtitle')}
      </ThemedText>

      <View style={{ gap: theme.spacing.sm }}>
        <ThemedText typo="caption" color="tertiary">
          {t('wishlist.addHint')}
        </ThemedText>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder={t('wishlist.urlPlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={{
            backgroundColor: theme.colors.surfaceMuted,
            borderRadius: theme.radii.md,
            borderWidth: 1,
            borderColor: theme.colors.border,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: 12,
            fontSize: 14,
            color: theme.colors.ink,
            fontFamily: theme.fonts.regular,
          }}
        />
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <Button
            label={t('wishlist.paste')}
            variant="secondary"
            onPress={() => void onPaste()}
            style={{ flex: 1 }}
          />
          <Button
            label={busy ? t('wishlist.adding') : t('wishlist.add')}
            onPress={() => void onAdd()}
            disabled={busy || !url.trim()}
            style={{ flex: 1 }}
          />
        </View>
        {note ? (
          <ThemedText typo="caption" color="secondary">
            {note}
          </ThemedText>
        ) : null}
      </View>

      {items.map((item) => {
        const dropped = item.previousPrice > item.price && item.price > 0;
        const title = displayTitle(item, t);
        return (
          <View
            key={item.id}
            style={{
              gap: 6,
              padding: theme.spacing.sm,
              borderRadius: theme.radii.md,
              backgroundColor: dropped ? theme.colors.primarySoft : theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <ThemedText typo="body">{title}</ThemedText>
            <ThemedText typo="caption" color="tertiary">
              {displayStore(item, t)}
            </ThemedText>
            {item.price > 0 ? (
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <ThemedText typo="label">
                  {item.currency}
                  {item.price.toLocaleString()}
                </ThemedText>
                {dropped ? (
                  <ThemedText
                    typo="caption"
                    color="secondary"
                    style={{ textDecorationLine: 'line-through' }}
                  >
                    {item.currency}
                    {item.previousPrice.toLocaleString()}
                  </ThemedText>
                ) : null}
                {dropped ? (
                  <ThemedText typo="caption" color="primary">
                    {t('wishlist.cheaper')}
                  </ThemedText>
                ) : null}
              </View>
            ) : (
              <ThemedText typo="caption" color="tertiary">
                {t('wishlist.noPrice')}
              </ThemedText>
            )}
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', marginTop: 2 }}>
              <Pressable
                onPress={() => void onOpen(item)}
                hitSlop={8}
                accessibilityRole="link"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <ExternalLink size={14} color={theme.colors.inkSecondary} strokeWidth={1.8} />
                <ThemedText typo="caption" color="link">
                  {t('wishlist.open')}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={() => void onShare(item)}
                hitSlop={8}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <Link2 size={14} color={theme.colors.inkSecondary} strokeWidth={1.8} />
                <ThemedText typo="caption" color="link">
                  {t('wishlist.share')}
                </ThemedText>
              </Pressable>
              <Pressable onPress={() => removeItem(item.id)} hitSlop={8} style={{ marginLeft: 'auto' }}>
                <Trash2 size={14} color={theme.colors.inkTertiary} strokeWidth={1.8} />
              </Pressable>
            </View>
          </View>
        );
      })}

      <Button
        label={checking ? t('wishlist.checking') : t('wishlist.checkPrices')}
        onPress={() => void onCheck()}
        disabled={checking || !items.some((i) => i.price > 0)}
        variant="secondary"
      />

      {lastDrops.length ? (
        <View
          style={{
            padding: theme.spacing.sm,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.accentSoft,
            gap: 6,
          }}
        >
          <ThemedText typo="body">
            {t('wishlist.dropBanner', { count: lastDrops.length })}
          </ThemedText>
          {lastDrops.map((d) => (
            <ThemedText key={`${d.itemId}_${d.at}`} typo="caption" color="secondary">
              {t('wishlist.dropTip', {
                name: d.titleKey ? t(d.titleKey) : d.title,
                from: d.from.toLocaleString(),
                to: d.to.toLocaleString(),
              })}
            </ThemedText>
          ))}
          <Pressable onPress={clearLastDrops}>
            <ThemedText typo="label">{t('wishlist.dismiss')}</ThemedText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
