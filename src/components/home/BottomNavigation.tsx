import { Pressable, View } from 'react-native';
import { BookOpen, CalendarDays, Home, Sparkles, UserRound } from 'lucide-react-native';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

/** Loose props — Expo Router tabBar injects navigateToTab (not classic navigation). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Props = any;

const ICONS: Record<string, typeof Home> = {
  index: Home,
  library: BookOpen,
  plans: CalendarDays,
  shop: Sparkles,
  me: UserRound,
};

/** Pill bottom nav matching LITTLE ORBIT mock. */
export function BottomNavigation({ state, descriptors, navigateToTab }: Props) {
  const { theme } = useTheme();

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: theme.spacing.lg,
        right: theme.spacing.lg,
        bottom: theme.spacing.md,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radii.pill,
          borderWidth: 1,
          borderColor: theme.colors.border,
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.sm,
          ...theme.shadow.card,
        }}
      >
        {state.routes.map((route: { key: string; name: string }, index: number) => {
          if (!ICONS[route.name]) return null;
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const rawLabel = options.tabBarLabel;
          const label =
            typeof rawLabel === 'string'
              ? rawLabel
              : options.title ?? route.name;
          const Icon = ICONS[route.name] ?? Home;
          const color = focused ? theme.colors.tabActive : theme.colors.tabInactive;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={typeof label === 'string' ? label : String(label)}
              accessibilityState={focused ? { selected: true } : {}}
              onPress={() => {
                if (!focused) navigateToTab(route.key);
              }}
              style={{
                flex: 1,
                alignItems: 'center',
                gap: 2,
                paddingVertical: 4,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 28,
                  borderRadius: theme.radii.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: focused ? theme.colors.primarySoft : 'transparent',
                }}
              >
                <Icon size={20} color={color} strokeWidth={focused ? 2.25 : 1.75} />
              </View>
              <ThemedText typo="tab" style={{ color }}>
                {label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
