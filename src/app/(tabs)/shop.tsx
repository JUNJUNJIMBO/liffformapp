import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function ShopScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1, padding: theme.spacing.lg }} edges={['top']}>
        <View style={{ gap: theme.spacing.md }}>
          <ThemedText typo="greeting">{t('shop.title')}</ThemedText>
          <ThemedText typo="subtitle" color="secondary">
            {t('shop.subtitle')}
          </ThemedText>
          <Card>
            <View style={{ gap: theme.spacing.md }}>
              <ThemedText typo="body" color="secondary">
                {t('common.comingSoon')}
              </ThemedText>
              <Button label={t('home.dressUp')} onPress={() => router.push('/dress-up')} />
            </View>
          </Card>
        </View>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
