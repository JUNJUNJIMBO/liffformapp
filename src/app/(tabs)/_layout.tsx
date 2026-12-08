import { Tabs } from 'expo-router';
import { View } from 'react-native';

import { GlassTabBar } from '@/components/ui/GlassTabBar';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function TabsLayout() {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...(props as React.ComponentProps<typeof GlassTabBar>)} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
        sceneStyle: {
          backgroundColor: 'transparent',
          // leave room for floating tab
          paddingBottom: theme.glass.floatingTab ? 88 : 0,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarLabel: t('nav.home'),
          tabBarIcon: () => <View />,
        }}
      />
      <Tabs.Screen
        name="todos"
        options={{
          title: t('nav.todos'),
          tabBarLabel: t('nav.todos'),
          tabBarIcon: () => <View />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: t('nav.journal'),
          tabBarLabel: t('nav.journal'),
          tabBarIcon: () => <View />,
        }}
      />
      <Tabs.Screen
        name="saves"
        options={{
          title: t('nav.saves'),
          tabBarLabel: t('nav.saves'),
          tabBarIcon: () => <View />,
        }}
      />
    </Tabs>
  );
}
