import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { WishlistSection } from '@/components/shop/WishlistSection';
import { Button } from '@/components/ui/Button';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function ShopScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl + 78,
            gap: theme.spacing.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="greeting">{t('shop.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('shop.subtitle')}
            </ThemedText>
          </View>

          <WishlistSection />

          <Button label={t('home.dressUp')} onPress={() => router.push('/dress-up')} />
          <Button label={t('home.editRoom')} onPress={() => router.push('/edit-room')} />
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
