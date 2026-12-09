import { useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { PRIVACY_POLICY_JA } from '@/content/legal/privacy.ja';
import { TERMS_OF_USE_JA } from '@/content/legal/terms.ja';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function LegalDocScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const kind = doc === 'terms' ? 'terms' : 'privacy';
  const body = kind === 'terms' ? TERMS_OF_USE_JA : PRIVACY_POLICY_JA;
  const title = kind === 'terms' ? t('legal.terms') : t('legal.privacy');

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          <ThemedText typo="brand" color="secondary">
            {t('app.name')}
          </ThemedText>
          <ThemedText typo="greeting">{title}</ThemedText>
          <ThemedText typo="caption" color="tertiary">
            {t('legal.draftNote')}
          </ThemedText>
          <View
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.lg,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              gap: theme.spacing.sm,
            }}
          >
            {body.split('\n').map((line, index) => (
              <ThemedText
                key={`${index}-${line.slice(0, 12)}`}
                typo={line.trim().length === 0 ? 'caption' : 'body'}
                color={line.startsWith('・') || /^\d+\./.test(line) ? 'secondary' : 'ink'}
              >
                {line.length ? line : ' '}
              </ThemedText>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
