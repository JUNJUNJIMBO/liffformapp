import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  size?: number;
  patrolRange?: number;
  onPress?: () => void;
};

export type CharacterBehavior = 'patrol' | 'idle' | 'sit' | 'stretch';

const characterSource = require('../../../assets/orbit/character.png');

const CYCLE: CharacterBehavior[] = [
  'patrol',
  'idle',
  'patrol',
  'stretch',
  'patrol',
  'sit',
  'idle',
  'patrol',
];

/**
 * Calm lifestyle character that never freezes:
 * patrols left-right, fidgets, sits, and stretches.
 * Position is driven by JS clock so motion stays visible on web.
 */
export function OrbitCharacter({ size = 188, patrolRange = 100, onPress }: Props) {
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [bob, setBob] = useState(0);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [stretch, setStretch] = useState(1);
  const [behavior, setBehavior] = useState<CharacterBehavior>('patrol');
  const tapBounce = useSharedValue(0);

  const behaviorRef = useRef<CharacterBehavior>('patrol');
  const indexRef = useRef(0);
  const targetX = useRef(patrolRange);
  const phase = useRef(0);
  const until = useRef(0);
  const raf = useRef<number | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    let last = performance.now();
    until.current = last + 5200;
    behaviorRef.current = 'patrol';
    targetX.current = patrolRange;
    setFacing(1);
    setBehavior('patrol');

    const pickNext = (now: number) => {
      indexRef.current = (indexRef.current + 1) % CYCLE.length;
      const next = CYCLE[indexRef.current];
      behaviorRef.current = next;
      setBehavior(next);
      phase.current = 0;

      if (next === 'patrol') {
        until.current = now + 5200 + Math.random() * 1200;
        targetX.current = Math.random() > 0.5 ? patrolRange : -patrolRange;
        setFacing(targetX.current > 0 ? 1 : -1);
        setStretch(1);
        setY(0);
        return;
      }
      if (next === 'idle') {
        until.current = now + 2800 + Math.random() * 800;
        targetX.current = 0;
        setStretch(1);
        setY(0);
        return;
      }
      if (next === 'sit') {
        until.current = now + 3600 + Math.random() * 700;
        targetX.current = 0;
        setStretch(0.94);
        setY(12);
        return;
      }
      until.current = now + 2200;
      targetX.current = 0;
      setStretch(1.08);
      setY(-8);
    };

    let renderAccum = 0;
    const xRef = { current: 0 };

    const tick = (now: number) => {
      if (!alive.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      phase.current += dt;
      renderAccum += dt;

      const b = behaviorRef.current;
      if (now >= until.current) {
        if (b === 'stretch') setStretch(1);
        pickNext(now);
      }

      const speed = b === 'patrol' ? 70 : 40;
      const next = xRef.current + (targetX.current - xRef.current) * Math.min(1, speed * dt * 0.1);
      xRef.current = next;
      if (b === 'patrol' && Math.abs(targetX.current - next) < 2.5) {
        targetX.current = targetX.current > 0 ? -patrolRange : patrolRange;
        setFacing(targetX.current > 0 ? 1 : -1);
      }

      // ~20fps UI updates keep motion smooth enough without flooding React.
      if (renderAccum >= 0.05) {
        renderAccum = 0;
        setX(xRef.current);
        if (b === 'patrol') setBob(Math.sin(phase.current * 8.5) * 5.5);
        else if (b === 'idle') setBob(Math.sin(phase.current * 2.2) * 2.4);
        else if (b === 'sit') setBob(Math.sin(phase.current * 1.6) * 1.4);
        else {
          setBob(Math.sin(phase.current * 3) * 1.2);
          setStretch(1.04 + Math.sin(phase.current * 4) * 0.04);
        }
      }

      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      alive.current = false;
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
  }, [patrolRange]);

  const tapStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: tapBounce.value }],
  }));

  const handlePress = () => {
    tapBounce.value = withSequence(
      withSpring(-12, { damping: 8, stiffness: 190 }),
      withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) }),
    );
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} accessibilityRole="button" style={{ alignItems: 'center' }}>
      <View
        accessibilityLabel={`character-${behavior}`}
        style={{
          width: size * 0.42,
          height: 14,
          borderRadius: 999,
          backgroundColor: 'rgba(41,43,41,0.22)',
          marginBottom: -8,
          transform: [{ translateX: x }, { scaleX: 0.9 }],
        }}
      />
      <Animated.View style={tapStyle}>
        <View
          style={{
            width: size,
            height: size,
            transform: [
              { translateX: x },
              { translateY: y + bob },
              { scaleX: facing },
              { scaleY: stretch },
            ],
          }}
        >
          <Image source={characterSource} style={{ width: size, height: size }} resizeMode="contain" />
        </View>
      </Animated.View>
    </Pressable>
  );
}
