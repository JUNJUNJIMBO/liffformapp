import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShoppingListSection } from '@/components/library/ShoppingListSection';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function ShoppingScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="brand" color="secondary">
              {t('app.name')}
            </ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('shopping.screenSubtitle')}
            </ThemedText>
          </View>
          <ShoppingListSection />
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
