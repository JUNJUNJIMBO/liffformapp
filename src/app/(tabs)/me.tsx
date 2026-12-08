import { useState } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { CareLogCard } from '@/components/home/CareLogCard';
import { PiggyBankCard } from '@/components/home/PiggyBankCard';
import { MoodInsightsCard } from '@/components/journal/MoodInsightsCard';
import { DataBackupSection } from '@/components/me/DataBackupSection';
import { SocialStubsSection } from '@/components/social/SocialStubsSection';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useOnboarding } from '@/context/OnboardingContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { scheduleCharacterTipNotification } from '@/lib/local-notifications';

export default function MeScreen() {
  const { theme, themeId, setThemeId, themes } = useTheme();
  const { t, locale, toggleLocale } = useI18n();
  const { reset } = useOnboarding();
  const [tipNote, setTipNote] = useState<string | null>(null);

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
          <ThemedText typo="greeting">{t('me.title')}</ThemedText>
          <ThemedText typo="subtitle" color="secondary">
            {t('me.subtitle')}
          </ThemedText>

          <CareLogCard />
          <PiggyBankCard />
          <MoodInsightsCard compact />
          <SocialStubsSection />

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
                {themes.map((pack) => {
                  const selected = pack.id === themeId;
                  return (
                    <Pressable
                      key={pack.id}
                      onPress={() => setThemeId(pack.id)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 8,
                        paddingHorizontal: theme.spacing.sm + 2,
                        paddingVertical: 8,
                        borderRadius: theme.radii.md,
                        backgroundColor: selected
                          ? theme.colors.primarySoft
                          : theme.colors.surfaceMuted,
                        borderWidth: 1,
                        borderColor: selected ? theme.colors.primary : theme.colors.border,
                      }}
                    >
                      <View style={{ flexDirection: 'row', gap: 3 }}>
                        {[pack.colors.primary, pack.colors.accent, pack.colors.bg].map((c) => (
                          <View
                            key={`${pack.id}-${c}`}
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: pack.radii.sm,
                              backgroundColor: c,
                              borderWidth: 1,
                              borderColor: theme.colors.border,
                            }}
                          />
                        ))}
                      </View>
                      <ThemedText typo="caption">
                        {t(pack.labelKey)}
                        {pack.incomplete ? ` · ${t('theme.incomplete')}` : ''}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Card>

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

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('tips.notifyTitle')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('tips.notifyBody')}
              </ThemedText>
              <Button
                label={t('tips.notifyEnable')}
                variant="secondary"
                onPress={() => {
                  if (Platform.OS === 'web') {
                    setTipNote(t('tips.notifyWeb'));
                    return;
                  }
                  void scheduleCharacterTipNotification(t('tips.notifyScheduled'), 12).then((ok) => {
                    setTipNote(ok ? t('tips.notifyScheduled') : t('tips.notifyDenied'));
                  });
                }}
              />
              {tipNote ? (
                <ThemedText typo="caption" color="tertiary">
                  {tipNote}
                </ThemedText>
              ) : null}
            </View>
          </Card>

          <DataBackupSection />

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('todoImport.title')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('todoImport.subtitle')}
              </ThemedText>
              <Button
                label={t('todoImport.title')}
                variant="secondary"
                onPress={() => router.push('/todo-import')}
              />
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('legal.section')}</ThemedText>
              <Button
                label={t('legal.privacy')}
                variant="secondary"
                onPress={() => router.push('/legal/privacy')}
              />
              <Button
                label={t('legal.terms')}
                variant="secondary"
                onPress={() => router.push('/legal/terms')}
              />
              <Button
                label={t('onboarding.replay')}
                variant="ghost"
                onPress={() => {
                  void reset().then(() => router.replace('/onboarding'));
                }}
              />
            </View>
          </Card>

          <Button
            label={t('journal.open')}
            onPress={() => router.push('/(tabs)/journal')}
          />
          <Button label={t('home.dressUp')} onPress={() => router.push('/dress-up')} />
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
