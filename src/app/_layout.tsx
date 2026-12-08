import { Stack } from 'expo-router';
import { ShareIntentProvider } from 'expo-share-intent';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CharacterProvider } from '@/context/CharacterContext';
import { DiaryProvider } from '@/context/DiaryContext';
import { ProgressProvider } from '@/context/ProgressContext';
import { SavesProvider } from '@/context/SavesContext';
import { StreakProvider } from '@/context/StreakContext';
import { VitalityProvider } from '@/context/VitalityContext';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ShareIntentProvider
        options={{
          // Native module is unavailable on web / Expo Go — keep app usable.
          disabled: Platform.OS === 'web',
          debug: __DEV__,
          resetOnBackground: true,
          scheme: 'liffform',
        }}
      >
        <SafeAreaProvider>
          <CharacterProvider>
            <ProgressProvider>
              <VitalityProvider>
                <StreakProvider>
                  <DiaryProvider>
                    <SavesProvider>
                      <StatusBar style="dark" />
                      <Stack
                        screenOptions={{
                          headerShadowVisible: false,
                          headerStyle: { backgroundColor: colors.surface },
                          headerTitleStyle: {
                            fontWeight: '600',
                            fontSize: 17,
                            color: colors.ink,
                          },
                          headerTintColor: colors.ink,
                          contentStyle: { backgroundColor: colors.bg },
                        }}
                      >
                        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                        <Stack.Screen name="create" options={{ title: 'キャラをつくる' }} />
                        <Stack.Screen name="dress-up" options={{ title: '着せ替え' }} />
                        <Stack.Screen
                          name="shareintent"
                          options={{
                            title: '共有から保存',
                            presentation: 'modal',
                            headerShown: false,
                          }}
                        />
                      </Stack>
                    </SavesProvider>
                  </DiaryProvider>
                </StreakProvider>
              </VitalityProvider>
            </ProgressProvider>
          </CharacterProvider>
        </SafeAreaProvider>
      </ShareIntentProvider>
    </GestureHandlerRootView>
  );
}
