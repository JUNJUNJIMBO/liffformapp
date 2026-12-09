import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { WishlistSection } from '@/components/shop/WishlistSection';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useCharacterContext } from '@/context/CharacterContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function ShopScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { character } = useCharacterContext();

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

          {!character ? (
            <OrbitEmptyState
              title={t('shop.emptyTitle')}
              body={t('shop.emptyBody')}
              hint={t('shop.emptyHint')}
            />
          ) : null}

          <WishlistSection />

          <View style={{ gap: theme.spacing.sm }}>
            <ThemedText typo="label" color="tertiary">
              {t('shop.atelierLabel')}
            </ThemedText>
            <Button label={t('home.dressUp')} onPress={() => router.push('/dress-up')} />
            <Button label={t('home.editRoom')} onPress={() => router.push('/edit-room')} />
          </View>

          <View style={{ gap: theme.spacing.sm }}>
            <ThemedText typo="label" color="tertiary">
              {t('shop.iapLabel')}
            </ThemedText>
            <Card>
              <View style={{ gap: theme.spacing.sm }}>
                <ThemedText typo="title">{t('shop.iapTitle')}</ThemedText>
                <ThemedText typo="caption" color="secondary">
                  {t('shop.iapBody')}
                </ThemedText>
                <Button label={t('shop.iapCta')} variant="ghost" disabled />
              </View>
            </Card>
          </View>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
