import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { DUMMY_SAVED } from '@/data/home-dummy';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function LibraryScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl + 72,
            gap: theme.spacing.md,
          }}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="greeting">{t('saves.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('saves.subtitle')}
            </ThemedText>
          </View>
          {DUMMY_SAVED.map((item) => (
            <Card key={item.id}>
              <ThemedText typo="title">{item.title}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {item.category} · {item.source}
              </ThemedText>
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
