import { Redirect, Stack, useSegments } from 'expo-router';
import { ShareIntentProvider } from 'expo-share-intent';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CalendarDecorProvider } from '@/calendar/store/CalendarDecorContext';
import { CalendarProvider } from '@/calendar/store/CalendarContext';
import { ActivityHistoryProvider } from '@/context/ActivityHistoryContext';
import { CareLogProvider } from '@/context/CareLogContext';
import { CharacterProvider } from '@/context/CharacterContext';
import { DiaryProvider } from '@/context/DiaryContext';
import { LibraryProvider } from '@/context/LibraryContext';
import { LoyaltyProvider } from '@/context/LoyaltyContext';
import { OnboardingProvider, useOnboarding } from '@/context/OnboardingContext';
import { ProgressProvider } from '@/context/ProgressContext';
import { RecurringProvider } from '@/context/RecurringContext';
import { RoomDecorProvider } from '@/context/RoomDecorContext';
import { SavesProvider } from '@/context/SavesContext';
import { SavingsProvider } from '@/context/SavingsContext';
import { StreakProvider } from '@/context/StreakContext';
import { SubscriptionProvider } from '@/context/SubscriptionContext';
import { VaultProvider } from '@/context/VaultContext';
import { VitalityProvider } from '@/context/VitalityContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { ThemeProvider, useTheme } from '@/design/ThemeProvider';
import { I18nProvider, useI18n } from '@/i18n';

function RootNavigation() {
  const { theme, fontsReady } = useTheme();
  const { t } = useI18n();
  const { ready: onboardingReady, completed } = useOnboarding();
  const segments = useSegments();

  if (!fontsReady || !onboardingReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.bg,
        }}
      >
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  const onOnboarding = segments[0] === 'onboarding';

  return (
    <>
      {!completed && !onOnboarding ? <Redirect href="/onboarding" /> : null}
      <StatusBar style={theme.id === 'dark' || theme.id === 'pixel' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTitleStyle: {
            fontFamily: theme.typography.title.fontFamily,
            fontWeight: theme.typography.title.fontWeight,
            fontSize: theme.typography.title.fontSize,
            color: theme.colors.ink,
          },
          headerTintColor: theme.colors.ink,
          contentStyle: { backgroundColor: theme.colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="create" options={{ title: t('create.title') }} />
        <Stack.Screen name="dress-up" options={{ title: t('dressup.title') }} />
        <Stack.Screen name="edit-room" options={{ title: t('room.title') }} />
        <Stack.Screen name="legal/[doc]" options={{ title: t('legal.title') }} />
        <Stack.Screen name="calendar-sync" options={{ title: t('sync.title') }} />
        <Stack.Screen name="calendar-import" options={{ title: t('sync.previewTitle') }} />
        <Stack.Screen name="maps-share" options={{ title: t('mapsShare.title') }} />
        <Stack.Screen name="todo-import" options={{ title: t('todoImport.title') }} />
        <Stack.Screen name="shopping" options={{ title: t('shopping.title') }} />
        <Stack.Screen
          name="shareintent"
          options={{
            title: t('saves.title'),
            presentation: 'modal',
            headerShown: false,
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ShareIntentProvider
        options={{
          disabled: Platform.OS === 'web',
          debug: __DEV__,
          resetOnBackground: true,
          scheme: 'liffform',
        }}
      >
        <SafeAreaProvider>
          <ThemeProvider>
            <I18nProvider>
              <OnboardingProvider>
                <CharacterProvider>
                  <ProgressProvider>
                    <VitalityProvider>
                      <StreakProvider>
                        <DiaryProvider>
                          <SavesProvider>
                            <LibraryProvider>
                              <RoomDecorProvider>
                                <VaultProvider>
                                  <RecurringProvider>
                                    <SubscriptionProvider>
                                      <LoyaltyProvider>
                                        <CareLogProvider>
                                          <SavingsProvider>
                                            <ActivityHistoryProvider>
                                              <CalendarProvider>
                                                <CalendarDecorProvider>
                                                  <WishlistProvider>
                                                    <RootNavigation />
                                                  </WishlistProvider>
                                                </CalendarDecorProvider>
                                              </CalendarProvider>
                                            </ActivityHistoryProvider>
                                          </SavingsProvider>
                                        </CareLogProvider>
                                      </LoyaltyProvider>
                                    </SubscriptionProvider>
                                  </RecurringProvider>
                                </VaultProvider>
                              </RoomDecorProvider>
                            </LibraryProvider>
                          </SavesProvider>
                        </DiaryProvider>
                      </StreakProvider>
                    </VitalityProvider>
                  </ProgressProvider>
                </CharacterProvider>
              </OnboardingProvider>
            </I18nProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </ShareIntentProvider>
    </GestureHandlerRootView>
  );
}
