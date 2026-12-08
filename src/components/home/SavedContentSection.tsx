import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { HomeSavedItem } from '@/data/home-dummy';

type Props = {
  items: HomeSavedItem[];
};

const categoryTint: Record<string, string> = {
  Recipes: '#F3E7C8',
  Travel: '#DDE7F2',
  Watch: '#E8E0F2',
  Inspiration: '#E4EBE0',
  Shopping: '#F3E7E1',
};

export function SavedContentSection({ items }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <ThemedText typo="title">{t('home.savedTitle')}</ThemedText>
        <Pressable onPress={() => router.push('/library')} hitSlop={8}>
          <ThemedText typo="caption" color="link">
            {t('home.savedViewAll')}
          </ThemedText>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          {items.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push('/library')}
              style={{
                width: 118,
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radii.lg,
                borderWidth: 1,
                borderColor: theme.colors.border,
                overflow: 'hidden',
                ...theme.shadow.soft,
              }}
            >
              <View
                style={{
                  height: 88,
                  backgroundColor: categoryTint[item.category] ?? theme.colors.surfaceMuted,
                }}
              />
              <View style={{ padding: theme.spacing.sm, gap: 2 }}>
                <ThemedText typo="label" numberOfLines={1}>
                  {item.title}
                </ThemedText>
                <ThemedText typo="caption" color="tertiary">
                  {item.category}
                </ThemedText>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
