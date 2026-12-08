import { Pressable, Switch, View } from 'react-native';
import { Check, MapPin, ShoppingCart, Trash2 } from 'lucide-react-native';

import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { ThemedText } from '@/components/ui/ThemedText';
import { useLibrary } from '@/context/LibraryContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function ShoppingListSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const {
    shopping,
    toggleShopping,
    removeShopping,
    clearDoneShopping,
    nearbyNotifyEnabled,
    setNearbyNotifyEnabled,
    ready,
  } = useLibrary();

  const open = shopping.filter((s) => !s.done).length;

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
        {t('shopping.subtitle', { count: open })}
      </ThemedText>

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

      {!ready ? null : shopping.length === 0 ? (
        <OrbitEmptyState title={t('shopping.emptyTitle')} body={t('shopping.empty')} />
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
