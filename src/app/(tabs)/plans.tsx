import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { CalendarScreen } from '@/calendar/screens/CalendarScreen';
import { LifeStubsSection } from '@/components/life/LifeStubsSection';
import { SocialStubsSection } from '@/components/social/SocialStubsSection';
import { LoyaltyCardsSection } from '@/components/plans/LoyaltyCardsSection';
import { RecurringSection } from '@/components/plans/RecurringSection';
import { SubscriptionsSection } from '@/components/plans/SubscriptionsSection';
import { VaultNotesSection } from '@/components/plans/VaultNotesSection';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function PlansScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl + 72,
            gap: theme.spacing.lg,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="greeting">{t('plans.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('plans.subtitle')}
            </ThemedText>
          </View>

          <OrbitEmptyState
            title={t('plans.hubTitle')}
            body={t('plans.hubBody')}
            hint={t('plans.hubHint')}
          />

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('shopping.title')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('shopping.entryBody')}
              </ThemedText>
              <Button
                label={t('shopping.openRestock')}
                variant="secondary"
                onPress={() => router.push('/shopping')}
              />
            </View>
          </Card>

          <CalendarScreen />
          <SocialStubsSection />
          <LifeStubsSection />
          <VaultNotesSection />
          <RecurringSection />
          <SubscriptionsSection />
          <LoyaltyCardsSection />
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
