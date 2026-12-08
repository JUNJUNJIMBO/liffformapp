import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Plus } from 'lucide-react-native';

import { ShoppingListSection } from '@/components/library/ShoppingListSection';
import { UnreadDigestCard } from '@/components/library/UnreadDigestCard';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useLibrary } from '@/context/LibraryContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function LibraryScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { items, unread, markRead, markUnread, addIngredientsToShopping, ready } = useLibrary();
  const [toast, setToast] = useState<string | null>(null);

  const onAddIngredients = (id: string) => {
    const n = addIngredientsToShopping(id);
    setToast(n > 0 ? t('shopping.added', { count: n }) : t('shopping.alreadyAdded'));
    setTimeout(() => setToast(null), 1800);
  };

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl + 72,
            gap: theme.spacing.lg,
          }}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="greeting">{t('saves.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('digest.librarySubtitle', { unread: unread.length })}
            </ThemedText>
          </View>

          <UnreadDigestCard />

          {toast ? (
            <View
              style={{
                backgroundColor: theme.colors.primarySoft,
                borderRadius: 14,
                padding: 12,
              }}
            >
              <ThemedText typo="caption">{toast}</ThemedText>
            </View>
          ) : null}

          <View style={{ gap: 10 }}>
            <ThemedText typo="title" style={{ fontSize: 18 }}>
              {t('digest.savedList')}
            </ThemedText>
            {ready && items.length === 0 ? (
              <OrbitEmptyState
                title={t('library.emptyTitle')}
                body={t('library.emptyBody')}
                hint={t('library.emptyHint')}
              />
            ) : null}
            {!ready ? null : (
              items.map((item) => {
                const unreadItem = !item.readAt;
                return (
                  <View
                    key={item.id}
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderRadius: 20,
                      padding: 14,
                      gap: 10,
                      borderWidth: 1,
                      borderColor: unreadItem ? theme.colors.primary : theme.colors.border,
                      ...theme.shadow.soft,
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                      <View style={{ flex: 1, gap: 3 }}>
                        <ThemedText typo="label">{item.title}</ThemedText>
                        <ThemedText typo="caption" color="secondary">
                          {item.category} · {t('digest.minutes', { minutes: item.minutes })} ·{' '}
                          {item.source}
                        </ThemedText>
                        <ThemedText typo="caption" color={unreadItem ? 'link' : 'tertiary'}>
                          {unreadItem ? t('digest.unread') : t('digest.read')}
                        </ThemedText>
                      </View>
                      <Pressable
                        onPress={() => (unreadItem ? markRead(item.id) : markUnread(item.id))}
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 18,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: unreadItem
                            ? theme.colors.primarySoft
                            : theme.colors.surfaceMuted,
                        }}
                        accessibilityLabel={unreadItem ? t('digest.markRead') : t('digest.markUnread')}
                      >
                        <Check
                          size={16}
                          color={unreadItem ? theme.colors.primaryDeep : theme.colors.inkTertiary}
                          strokeWidth={2.2}
                        />
                      </Pressable>
                    </View>

                    {item.category === 'Recipes' && item.ingredients?.length ? (
                      <View style={{ gap: 8 }}>
                        <ThemedText typo="caption" color="tertiary">
                          {item.ingredients.join(' · ')}
                        </ThemedText>
                        <Pressable
                          onPress={() => onAddIngredients(item.id)}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            paddingVertical: 10,
                            borderRadius: 14,
                            backgroundColor: theme.colors.accentSoft,
                          }}
                        >
                          <Plus size={15} color={theme.colors.clay} strokeWidth={2.2} />
                          <ThemedText typo="label">{t('shopping.addFromRecipe')}</ThemedText>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                );
              })
            )}
          </View>

          <ShoppingListSection />
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
