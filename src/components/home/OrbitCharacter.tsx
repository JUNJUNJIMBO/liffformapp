import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/design/ThemeProvider';

type Props = {
  size?: number;
  mood?: 'calm' | 'happy' | 'sleepy';
  onPress?: () => void;
};

/**
 * Designer-toy character: soft round body, beige hoodie, headphones.
 * Calm Reanimated: breathe, blink, glance, tap react.
 */
export function OrbitCharacter({ size = 168, mood = 'calm', onPress }: Props) {
  const { theme } = useTheme();
  const breath = useSharedValue(0);
  const blink = useSharedValue(1);
  const glance = useSharedValue(0);
  const bounce = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(
      withTiming(1, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    blink.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2400 }),
        withTiming(0.08, { duration: 90 }),
        withTiming(1, { duration: 90 }),
      ),
      -1,
      false,
    );
    glance.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 3200 }),
        withTiming(4, { duration: 700, easing: Easing.inOut(Easing.quad) }),
        withTiming(-3, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        withTiming(0, { duration: 700 }),
      ),
      -1,
      false,
    );
  }, [breath, blink, glance]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: breath.value * -5 + bounce.value },
      { scaleY: 1 + breath.value * 0.018 },
      { translateX: glance.value * 0.35 },
    ],
  }));

  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: blink.value }, { translateX: glance.value * 0.4 }],
  }));

  const handlePress = () => {
    bounce.value = withSequence(
      withSpring(-10, { damping: 8, stiffness: 180 }),
      withDelay(40, withSpring(0, { damping: 10, stiffness: 160 })),
    );
    onPress?.();
  };

  const hoodie = '#E8D9C8';
  const skin = '#F0E6DA';
  const cheek = theme.colors.clay;
  const cord = '#E4DDD2';

  return (
    <Pressable onPress={handlePress} accessibilityRole="button">
      <Animated.View style={[{ width: size, height: size * 1.15, alignItems: 'center' }, bodyStyle]}>
        {/* headphones band */}
        <View
          style={{
            position: 'absolute',
            top: size * 0.08,
            width: size * 0.72,
            height: size * 0.22,
            borderTopLeftRadius: size,
            borderTopRightRadius: size,
            borderWidth: 7,
            borderBottomWidth: 0,
            borderColor: '#F7F4EF',
            zIndex: 3,
          }}
        />
        {/* ear cups */}
        <View
          style={{
            position: 'absolute',
            top: size * 0.22,
            left: size * 0.02,
            width: size * 0.18,
            height: size * 0.22,
            borderRadius: size * 0.1,
            backgroundColor: '#F7F4EF',
            borderWidth: 1,
            borderColor: theme.colors.border,
            zIndex: 4,
            ...theme.shadow.soft,
          }}
        />
        <View
          style={{
            position: 'absolute',
            top: size * 0.22,
            right: size * 0.02,
            width: size * 0.18,
            height: size * 0.22,
            borderRadius: size * 0.1,
            backgroundColor: '#F7F4EF',
            borderWidth: 1,
            borderColor: theme.colors.border,
            zIndex: 4,
            ...theme.shadow.soft,
          }}
        />

        {/* head */}
        <View
          style={{
            marginTop: size * 0.12,
            width: size * 0.62,
            height: size * 0.58,
            borderRadius: size * 0.32,
            backgroundColor: skin,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            zIndex: 2,
          }}
        >
          <Animated.View
            style={[
              {
                flexDirection: 'row',
                gap: size * 0.12,
                marginTop: mood === 'sleepy' ? size * 0.02 : 0,
              },
              eyeStyle,
            ]}
          >
            <View
              style={{
                width: size * 0.055,
                height: size * 0.07,
                borderRadius: size,
                backgroundColor: theme.colors.ink,
              }}
            />
            <View
              style={{
                width: size * 0.055,
                height: size * 0.07,
                borderRadius: size,
                backgroundColor: theme.colors.ink,
              }}
            />
          </Animated.View>
          <View style={{ flexDirection: 'row', gap: size * 0.22, marginTop: size * 0.04 }}>
            <View
              style={{
                width: size * 0.07,
                height: size * 0.045,
                borderRadius: size,
                backgroundColor: cheek,
                opacity: 0.55,
              }}
            />
            <View
              style={{
                width: size * 0.07,
                height: size * 0.045,
                borderRadius: size,
                backgroundColor: cheek,
                opacity: 0.55,
              }}
            />
          </View>
          <View
            style={{
              marginTop: size * 0.02,
              width: size * 0.08,
              height: size * 0.035,
              borderBottomLeftRadius: size,
              borderBottomRightRadius: size,
              borderWidth: 1.5,
              borderTopWidth: 0,
              borderColor: theme.colors.inkSecondary,
              opacity: mood === 'happy' ? 1 : 0.7,
            }}
          />
        </View>

        {/* hoodie body */}
        <View
          style={{
            marginTop: -size * 0.06,
            width: size * 0.78,
            height: size * 0.52,
            borderRadius: size * 0.28,
            backgroundColor: hoodie,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.border,
            alignItems: 'center',
            zIndex: 1,
            ...theme.shadow.soft,
          }}
        >
          <View
            style={{
              marginTop: size * 0.08,
              width: size * 0.28,
              height: size * 0.16,
              borderRadius: size * 0.08,
              backgroundColor: '#F4EDE4',
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: theme.colors.border,
            }}
          />
          {/* mug */}
          <View
            style={{
              position: 'absolute',
              right: size * 0.08,
              bottom: size * 0.1,
              width: size * 0.16,
              height: size * 0.14,
              borderRadius: 6,
              backgroundColor: '#F7F4EF',
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          />
        </View>

        {/* cord */}
        <View
          style={{
            position: 'absolute',
            top: size * 0.42,
            width: 2,
            height: size * 0.28,
            backgroundColor: cord,
            zIndex: 5,
          }}
        />
      </Animated.View>
    </Pressable>
  );
}
