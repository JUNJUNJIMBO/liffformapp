import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useOnboarding } from '@/context/OnboardingContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

const roomSource = require('../../assets/orbit/room-bg.jpg');
const characterSource = require('../../assets/orbit/character.png');

type Step = 0 | 1 | 2;

export default function OnboardingScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { complete } = useOnboarding();
  const [step, setStep] = useState<Step>(0);

  const finishToHome = async () => {
    await complete();
    router.replace('/');
  };

  const goCreate = async () => {
    await complete();
    router.replace('/create');
  };

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: theme.spacing.md,
            justifyContent: 'space-between',
          }}
        >
          <View style={{ gap: theme.spacing.md, flex: 1 }}>
            <ThemedText typo="brand" color="secondary">
              {t('app.name')}
            </ThemedText>

            {step === 0 ? (
              <>
                <ThemedText typo="greeting">{t('onboarding.conceptTitle')}</ThemedText>
                <ThemedText typo="subtitle" color="secondary">
                  {t('onboarding.conceptBody')}
                </ThemedText>
                <View
                  style={{
                    flex: 1,
                    marginTop: theme.spacing.sm,
                    borderRadius: theme.radii.xl,
                    overflow: 'hidden',
                    backgroundColor: theme.colors.stage,
                    ...theme.shadow.card,
                  }}
                >
                  <Image source={roomSource} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                  <Image
                    source={characterSource}
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      alignSelf: 'center',
                      width: 160,
                      height: 160,
                    }}
                    contentFit="contain"
                  />
                </View>
              </>
            ) : null}

            {step === 1 ? (
              <>
                <ThemedText typo="greeting">{t('onboarding.createTitle')}</ThemedText>
                <ThemedText typo="subtitle" color="secondary">
                  {t('onboarding.createBody')}
                </ThemedText>
                <View
                  style={{
                    flex: 1,
                    marginTop: theme.spacing.md,
                    borderRadius: theme.radii.xl,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: theme.spacing.lg,
                    gap: theme.spacing.md,
                    ...theme.shadow.soft,
                  }}
                >
                  <Image source={characterSource} style={{ width: 180, height: 180 }} contentFit="contain" />
                  <ThemedText typo="caption" color="tertiary" style={{ textAlign: 'center' }}>
                    {t('onboarding.createHint')}
                  </ThemedText>
                </View>
              </>
            ) : null}

            {step === 2 ? (
              <>
                <ThemedText typo="greeting">{t('onboarding.homeTitle')}</ThemedText>
                <ThemedText typo="subtitle" color="secondary">
                  {t('onboarding.homeBody')}
                </ThemedText>
                <View
                  style={{
                    flex: 1,
                    marginTop: theme.spacing.md,
                    borderRadius: theme.radii.xl,
                    overflow: 'hidden',
                    ...theme.shadow.card,
                  }}
                >
                  <Image source={roomSource} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                </View>
              </>
            ) : null}
          </View>

          <View style={{ gap: theme.spacing.sm, paddingTop: theme.spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 4 }}>
              {([0, 1, 2] as Step[]).map((i) => (
                <View
                  key={i}
                  style={{
                    width: i === step ? 18 : 8,
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: i === step ? theme.colors.primaryDeep : theme.colors.borderStrong,
                  }}
                />
              ))}
            </View>

            {step === 0 ? (
              <Button
                label={t('onboarding.next')}
                accessibilityLabel={t('a11y.onboardingNext')}
                onPress={() => setStep(1)}
              />
            ) : null}

            {step === 1 ? (
              <>
                <Button
                  label={t('onboarding.createCta')}
                  accessibilityLabel={t('a11y.onboardingCreate')}
                  onPress={() => void goCreate()}
                />
                <Button
                  label={t('onboarding.skipCreate')}
                  accessibilityLabel={t('a11y.onboardingSkipCreate')}
                  variant="ghost"
                  onPress={() => setStep(2)}
                />
              </>
            ) : null}

            {step === 2 ? (
              <Button
                label={t('onboarding.enterHome')}
                accessibilityLabel={t('a11y.onboardingEnterHome')}
                onPress={() => void finishToHome()}
              />
            ) : null}

            {step > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('a11y.onboardingBack')}
                onPress={() => setStep((s) => (s > 0 ? ((s - 1) as Step) : s))}
                hitSlop={8}
              >
                <ThemedText typo="caption" color="tertiary" style={{ textAlign: 'center' }}>
                  {t('onboarding.back')}
                </ThemedText>
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('a11y.onboardingSkipAll')}
                onPress={() => void finishToHome()}
                hitSlop={8}
              >
                <ThemedText typo="caption" color="tertiary" style={{ textAlign: 'center' }}>
                  {t('onboarding.skipAll')}
                </ThemedText>
              </Pressable>
            )}
          </View>
        </View>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
