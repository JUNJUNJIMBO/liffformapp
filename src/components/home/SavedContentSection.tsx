import { Image, Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { HomeSavedItem } from '@/data/home-dummy';

type Props = {
  items: HomeSavedItem[];
};

const thumbs: Record<string, number> = {
  Recipes: require('../../../assets/orbit/saved-recipes.jpg'),
  Travel: require('../../../assets/orbit/saved-travel.jpg'),
  Watch: require('../../../assets/orbit/saved-watch.jpg'),
  Inspiration: require('../../../assets/orbit/saved-inspiration.jpg'),
};

export function SavedContentSection({ items }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <ThemedText typo="title" style={{ fontSize: 18 }}>
          {t('home.savedTitle')}
        </ThemedText>
        <Pressable onPress={() => router.push('/library')} hitSlop={8}>
          <ThemedText typo="caption" color="link" style={{ fontSize: 13 }}>
            {t('home.savedViewAll')}
          </ThemedText>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {items.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push('/library')}
              style={{
                width: 112,
                backgroundColor: theme.colors.surface,
                borderRadius: 20,
                overflow: 'hidden',
                ...theme.shadow.soft,
              }}
            >
              <Image
                source={thumbs[item.category] ?? thumbs.Inspiration}
                style={{ width: 112, height: 96 }}
                resizeMode="cover"
              />
              <View style={{ paddingHorizontal: 10, paddingVertical: 8, gap: 2 }}>
                <ThemedText typo="label" numberOfLines={1} style={{ fontSize: 13 }}>
                  {item.title}
                </ThemedText>
                <ThemedText typo="caption" color="tertiary" style={{ fontSize: 11 }}>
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
