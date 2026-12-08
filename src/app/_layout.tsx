import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CharacterProvider } from '@/context/CharacterContext';
import { SavesProvider } from '@/context/SavesContext';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <CharacterProvider>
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
            </Stack>
          </SavesProvider>
        </CharacterProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
