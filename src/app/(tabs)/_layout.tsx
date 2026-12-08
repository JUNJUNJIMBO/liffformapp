import { Tabs } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { colors } from '@/lib/theme';

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: focused ? '600' : '500',
        color: focused ? colors.ink : colors.inkTertiary,
        marginBottom: 2,
      }}
    >
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: 56,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.inkTertiary,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'ホーム',
          tabBarIcon: () => null,
          tabBarLabel: ({ focused }) => <TabLabel label="ホーム" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="todos"
        options={{
          title: 'ToDo',
          tabBarIcon: () => null,
          tabBarLabel: ({ focused }) => <TabLabel label="ToDo" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: '記録',
          tabBarIcon: () => null,
          tabBarLabel: ({ focused }) => <TabLabel label="記録" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="saves"
        options={{
          title: '保存',
          tabBarIcon: () => null,
          tabBarLabel: ({ focused }) => <TabLabel label="保存" focused={focused} />,
        }}
      />
    </Tabs>
  );
}
