import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { BottomNavigation } from '@/components/home/BottomNavigation';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function TabsLayout() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
        sceneStyle: {
          backgroundColor: theme.colors.bg,
          paddingBottom: 88,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('nav.home'), tabBarLabel: t('nav.home'), tabBarIcon: () => <View /> }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: t('nav.library'),
          tabBarLabel: t('nav.library'),
          tabBarIcon: () => <View />,
        }}
      />
      <Tabs.Screen
        name="plans"
        options={{ title: t('nav.plans'), tabBarLabel: t('nav.plans'), tabBarIcon: () => <View /> }}
      />
      <Tabs.Screen
        name="shop"
        options={{ title: t('nav.shop'), tabBarLabel: t('nav.shop'), tabBarIcon: () => <View /> }}
      />
      <Tabs.Screen
        name="me"
        options={{ title: t('nav.me'), tabBarLabel: t('nav.me'), tabBarIcon: () => <View /> }}
      />
      {/* Reachable via deep link / Me; custom BottomNavigation only shows ICONS keys */}
      <Tabs.Screen name="todos" options={{ href: null, title: t('nav.todos') }} />
      <Tabs.Screen name="journal" options={{ title: t('nav.journal') }} />
      <Tabs.Screen name="saves" options={{ href: null, title: t('nav.saves') }} />
    </Tabs>
  );
}
