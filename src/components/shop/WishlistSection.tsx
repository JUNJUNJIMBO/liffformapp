import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Tag } from 'lucide-react-native';

import { useWishlist } from '@/context/WishlistContext';
import { ThemedText } from '@/components/ui/ThemedText';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { scheduleCharacterTipNotification } from '@/lib/local-notifications';

export function WishlistSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { ready, items, lastDrops, runPriceCheck, clearLastDrops } = useWishlist();
  const [checking, setChecking] = useState(false);

  if (!ready) return null;

  const onCheck = async () => {
    setChecking(true);
    const drops = await runPriceCheck();
    if (drops.length) {
      const top = drops[0];
      const body = t('wishlist.dropTip', {
        name: t(top.titleKey),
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

      {items.map((item) => {
        const dropped = item.previousPrice > item.price;
        return (
          <View
            key={item.id}
            style={{
              gap: 4,
              padding: theme.spacing.sm,
              borderRadius: theme.radii.md,
              backgroundColor: dropped ? theme.colors.primarySoft : theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <ThemedText typo="body">{t(item.titleKey)}</ThemedText>
            <ThemedText typo="caption" color="tertiary">
              {t(item.storeKey)}
            </ThemedText>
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
          </View>
        );
      })}

      <Button
        label={checking ? t('wishlist.checking') : t('wishlist.checkPrices')}
        onPress={() => void onCheck()}
        disabled={checking}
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
                name: t(d.titleKey),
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
