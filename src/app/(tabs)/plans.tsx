import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { DUMMY_TODOS } from '@/data/home-dummy';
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
            gap: theme.spacing.md,
          }}
        >
          <View style={{ gap: 4 }}>
            <ThemedText typo="greeting">{t('plans.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('plans.subtitle')}
            </ThemedText>
          </View>
          {DUMMY_TODOS.map((todo) => (
            <Card key={todo.id}>
              <ThemedText typo="title">{todo.title}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {todo.done ? t('journal.complete') : t('todos.placeholder')}
              </ThemedText>
            </Card>
          ))}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
