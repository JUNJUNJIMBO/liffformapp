import { useState } from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';
import { Check, MapPin, ShoppingCart, Trash2 } from 'lucide-react-native';

import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { useLibrary } from '@/context/LibraryContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';

const RESTOCK_PRESETS: MessageKey[] = [
  'shopping.preset.milk',
  'shopping.preset.eggs',
  'shopping.preset.rice',
  'shopping.preset.tissue',
  'shopping.preset.detergent',
  'shopping.preset.trashBags',
];

type Props = {
  /** Compact mode for embedded cards (Plans / Me). */
  compact?: boolean;
};

export function ShoppingListSection({ compact = false }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const {
    shopping,
    addShoppingItem,
    toggleShopping,
    removeShopping,
    clearDoneShopping,
    nearbyNotifyEnabled,
    setNearbyNotifyEnabled,
    ready,
  } = useLibrary();
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState<string | null>(null);

  const open = shopping.filter((s) => !s.done).length;

  const onAdd = (name: string, kind: 'restock' | 'manual' = 'manual') => {
    const added = addShoppingItem(name, kind);
    if (!added) {
      setNote(t('shopping.alreadyAdded'));
    } else {
      setNote(t('shopping.itemAdded', { name: added.name }));
      setDraft('');
    }
    setTimeout(() => setNote(null), 1600);
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ShoppingCart size={16} color={theme.colors.inkSecondary} strokeWidth={1.8} />
          <ThemedText typo="title" style={{ fontSize: 18 }}>
            {t('shopping.title')}
          </ThemedText>
        </View>
        {shopping.some((s) => s.done) ? (
          <Pressable onPress={clearDoneShopping} hitSlop={8}>
            <ThemedText typo="caption" color="link">
              {t('shopping.clearDone')}
            </ThemedText>
          </Pressable>
        ) : null}
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('shopping.restockSubtitle', { count: open })}
      </ThemedText>

      <View style={{ gap: 8 }}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={t('shopping.addPlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          onSubmitEditing={() => onAdd(draft, 'manual')}
          returnKeyType="done"
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radii.md,
            borderWidth: 1,
            borderColor: theme.colors.border,
            paddingHorizontal: 14,
            paddingVertical: 12,
            fontSize: 14,
            color: theme.colors.ink,
            fontFamily: theme.fonts.regular,
          }}
        />
        <Button
          label={t('shopping.addItem')}
          variant="secondary"
          onPress={() => onAdd(draft, 'manual')}
          disabled={!draft.trim()}
        />
        <ThemedText typo="caption" color="tertiary">
          {t('shopping.restockQuick')}
        </ThemedText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {RESTOCK_PRESETS.map((key) => (
            <Pressable
              key={key}
              onPress={() => onAdd(t(key), 'restock')}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: theme.radii.md,
                backgroundColor: theme.colors.surfaceMuted,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
            >
              <ThemedText typo="caption">{t(key)}</ThemedText>
            </Pressable>
          ))}
        </View>
        {note ? (
          <ThemedText typo="caption" color="secondary">
            {note}
          </ThemedText>
        ) : null}
      </View>

      {!compact ? (
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: 18,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            ...theme.shadow.soft,
          }}
        >
          <MapPin size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
          <View style={{ flex: 1, gap: 2 }}>
            <ThemedText typo="label" style={{ fontSize: 13 }}>
              {t('shopping.geoTitle')}
            </ThemedText>
            <ThemedText typo="caption" color="tertiary">
              {t('shopping.geoStub')}
            </ThemedText>
          </View>
          <Switch
            value={nearbyNotifyEnabled}
            onValueChange={setNearbyNotifyEnabled}
            trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      ) : null}

      {!ready ? null : shopping.length === 0 ? (
        <OrbitEmptyState title={t('shopping.emptyTitle')} body={t('shopping.emptyRestock')} />
      ) : (
        shopping.map((item) => (
          <View
            key={item.id}
            style={{
              backgroundColor: theme.colors.surface,
              borderRadius: 18,
              padding: 12,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              ...theme.shadow.soft,
            }}
          >
            <Pressable
              onPress={() => toggleShopping(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.done }}
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 1.5,
                borderColor: item.done ? theme.colors.primaryDeep : theme.colors.borderStrong,
                backgroundColor: item.done ? theme.colors.primary : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {item.done ? <Check size={13} color={theme.colors.ink} strokeWidth={2.6} /> : null}
            </Pressable>
            <View style={{ flex: 1, gap: 2 }}>
              <ThemedText
                typo="body"
                style={[
                  { fontSize: 14 },
                  item.done ? { textDecorationLine: 'line-through', opacity: 0.55 } : null,
                ]}
              >
                {item.name}
              </ThemedText>
              {item.fromRecipeTitle ? (
                <ThemedText typo="caption" color="tertiary">
                  {t('shopping.fromRecipe', { title: item.fromRecipeTitle })}
                </ThemedText>
              ) : item.kind === 'restock' ? (
                <ThemedText typo="caption" color="tertiary">
                  {t('shopping.kindRestock')}
                </ThemedText>
              ) : null}
            </View>
            <Pressable onPress={() => removeShopping(item.id)} hitSlop={8}>
              <Trash2 size={15} color={theme.colors.inkTertiary} strokeWidth={1.8} />
            </Pressable>
          </View>
        ))
      )}
    </View>
  );
}
