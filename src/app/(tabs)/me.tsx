import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function MeScreen() {
  const { theme, themeId, setThemeId, themes } = useTheme();
  const { t, locale, toggleLocale } = useI18n();

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1, padding: theme.spacing.lg }} edges={['top']}>
        <View style={{ gap: theme.spacing.md }}>
          <ThemedText typo="greeting">{t('me.title')}</ThemedText>
          <ThemedText typo="subtitle" color="secondary">
            {t('me.subtitle')}
          </ThemedText>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('me.language')}</ThemedText>
              <Button label={`${t('locale.switch')} · ${locale.toUpperCase()}`} onPress={toggleLocale} />
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('me.theme')}</ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
                {themes.map((pack) => (
                  <Pressable
                    key={pack.id}
                    onPress={() => setThemeId(pack.id)}
                    style={{
                      paddingHorizontal: theme.spacing.sm + 2,
                      paddingVertical: 8,
                      borderRadius: theme.radii.pill,
                      backgroundColor:
                        pack.id === themeId ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                      borderWidth: 1,
                      borderColor: pack.id === themeId ? theme.colors.primary : theme.colors.border,
                    }}
                  >
                    <ThemedText typo="caption">
                      {t(pack.labelKey)}
                      {pack.incomplete ? ` · ${t('theme.incomplete')}` : ''}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          </Card>

          <Button label={t('home.dressUp')} onPress={() => router.push('/dress-up')} />
        </View>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
