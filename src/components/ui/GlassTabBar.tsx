import { BlurView } from 'expo-blur';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';

type Route = { key: string; name: string; params?: object };

type TabBarProps = {
  state: { index: number; routes: Route[] };
  descriptors: Record<
    string,
    { options: { title?: string; tabBarLabel?: string | ((props: unknown) => React.ReactNode) } }
  >;
  navigation?: {
    emit: (event: {
      type: string;
      target: string;
      canPreventDefault: boolean;
    }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
  navigateToTab?: (routeKey: string) => void;
};

const ICONS: Record<string, string> = {
  index: '⌂',
  todos: '✓',
  journal: '✦',
  saves: 'bookmark',
};

function iconFor(name: string, focused: boolean, center: boolean) {
  if (name === 'saves') return '◎';
  if (name === 'journal') return center || focused ? '✦' : '✧';
  return ICONS[name] ?? '•';
}

export function GlassTabBar({ state, descriptors, navigation, navigateToTab }: TabBarProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const floating = theme.glass.floatingTab;
  const padBottom = Math.max(insets.bottom, theme.spacing.sm);

  const shell = (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.sm,
        paddingVertical: theme.spacing.sm,
        borderRadius: floating ? theme.radii.xl : 0,
        borderWidth: floating ? theme.glass.borderWidth : StyleSheet.hairlineWidth,
        borderColor: floating ? theme.colors.glassBorder : theme.colors.border,
        backgroundColor: floating ? theme.colors.glassStrong : theme.colors.surface,
        overflow: 'hidden',
        ...(floating ? theme.shadow.card : null),
        ...(Platform.OS === 'web' && floating
          ? ({
              backdropFilter: `blur(${theme.glass.blur}px)`,
              WebkitBackdropFilter: `blur(${theme.glass.blur}px)`,
            } as object)
          : null),
      }}
    >
      {Platform.OS !== 'web' && floating && theme.glass.blur > 0 ? (
        <BlurView
          intensity={theme.glass.blur}
          tint={theme.id === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label =
          typeof options.tabBarLabel === 'string'
            ? options.tabBarLabel
            : options.title ?? route.name;
        const center = index === Math.floor(state.routes.length / 2);

        const onPress = () => {
          if (navigateToTab) {
            navigateToTab(route.key);
            return;
          }
          if (!navigation) return;
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityState={focused ? { selected: true } : {}}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: 2,
              paddingVertical: theme.spacing.xs,
            }}
          >
            <View
              style={{
                width: center ? 44 : 32,
                height: center ? 44 : 32,
                borderRadius: theme.radii.pill,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: center ? -10 : 0,
                backgroundColor: center
                  ? theme.colors.primary
                  : focused
                    ? theme.colors.primarySoft
                    : 'transparent',
                ...(center ? theme.shadow.soft : null),
              }}
            >
              <ThemedText
                typo="title"
                color={center ? 'inverse' : focused ? 'ink' : 'tertiary'}
                style={{ fontSize: center ? 18 : 16 }}
              >
                {iconFor(route.name, focused, center)}
              </ThemedText>
            </View>
            <ThemedText typo="tab" color={focused || center ? 'ink' : 'tertiary'} numberOfLines={1}>
              {label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: floating ? 'absolute' : 'relative',
        left: floating ? theme.spacing.md : 0,
        right: floating ? theme.spacing.md : 0,
        bottom: floating ? padBottom : 0,
        paddingBottom: floating ? 0 : padBottom,
        backgroundColor: floating ? 'transparent' : theme.colors.surface,
      }}
    >
      {shell}
    </View>
  );
}
