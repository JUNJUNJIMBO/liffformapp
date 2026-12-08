import { useEffect } from 'react';
import { Image, Pressable } from 'react-native';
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

type Props = {
  size?: number;
  onPress?: () => void;
};

const characterSource = require('../../../assets/orbit/character.png');

/**
 * Designer-toy character asset with calm Reanimated motion.
 */
export function OrbitCharacter({ size = 200, onPress }: Props) {
  const breath = useSharedValue(0);
  const bounce = useSharedValue(0);
  const sway = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    sway.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 2600 }),
        withTiming(3, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        withTiming(-2.5, { duration: 1000 }),
        withTiming(0, { duration: 800 }),
      ),
      -1,
      false,
    );
  }, [breath, sway]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: breath.value * -4 + bounce.value },
      { translateX: sway.value },
      { scale: 1 + breath.value * 0.012 },
    ],
  }));

  const handlePress = () => {
    bounce.value = withSequence(
      withSpring(-12, { damping: 8, stiffness: 180 }),
      withDelay(30, withSpring(0, { damping: 11, stiffness: 160 })),
    );
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} accessibilityRole="button">
      <Animated.View style={[{ width: size, height: size }, style]}>
        <Image
          source={characterSource}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      </Animated.View>
    </Pressable>
  );
}
