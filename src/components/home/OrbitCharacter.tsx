import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { CharacterGLCanvas } from '@/components/character3d/CharacterGLCanvas';
import { IdleCharacter } from '@/components/IdleCharacter';
import { useCharacterContext } from '@/context/CharacterContext';
import { useVitality } from '@/context/VitalityContext';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useI18n } from '@/i18n';
import { resolveCharacter3DColors } from '@/lib/character3d/resolveColors';
import type { Character3DBehavior } from '@/lib/character3d/types';
import { DEFAULT_TOY_PALETTE, resolveCharacter3DExpression } from '@/lib/character3d/types';
import type { CharacterProfile } from '@/types/character';

type Props = {
  size?: number;
  patrolRange?: number;
  onPress?: () => void;
};

export type CharacterBehavior = Character3DBehavior;

const CYCLE: Character3DBehavior[] = [
  'patrol',
  'idle',
  'patrol',
  'look',
  'patrol',
  'idle',
  'look',
  'patrol',
];

/**
 * Home room character — procedural 3D CG walk (expo-gl + three).
 * Reduce Motion: stay put with calm breathe + blink only.
 * Outfit / palette follow CharacterContext when a profile exists.
 */
export function OrbitCharacter({ size = 188, patrolRange = 100, onPress }: Props) {
  const { t } = useI18n();
  const reduceMotion = useReduceMotion();
  const { character } = useCharacterContext();
  const { vitality } = useVitality();
  const colors = useMemo(() => resolveCharacter3DColors(character), [character]);

  const [x, setX] = useState(0);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [behavior, setBehavior] = useState<Character3DBehavior>(reduceMotion ? 'calm' : 'patrol');
  const [tapPulse, setTapPulse] = useState(0);
  const [glFailed, setGlFailed] = useState(false);
  const expression = useMemo(
    () =>
      resolveCharacter3DExpression(
        reduceMotion ? 'calm' : behavior,
        vitality.band,
        vitality.celebrating,
      ),
    [behavior, reduceMotion, vitality.band, vitality.celebrating],
  );
  const tapBounce = useSharedValue(0);

  const behaviorRef = useRef<Character3DBehavior>('patrol');
  const indexRef = useRef(0);
  const targetX = useRef(patrolRange);
  const until = useRef(0);
  const raf = useRef<number | null>(null);
  const alive = useRef(true);
  const tapUntil = useRef(0);
  const tapStart = useRef(0);
  const xRef = useRef(0);

  useEffect(() => {
    alive.current = true;
    let last = performance.now();

    if (reduceMotion) {
      behaviorRef.current = 'calm';
      setBehavior('calm');
      setX(0);
      setFacing(1);
      setTapPulse(0);
      xRef.current = 0;
      return () => {
        alive.current = false;
      };
    }

    until.current = last + 5200;
    behaviorRef.current = 'patrol';
    targetX.current = patrolRange;
    setFacing(1);
    setBehavior('patrol');

    const pickNext = (now: number) => {
      if (now < tapUntil.current) return;
      indexRef.current = (indexRef.current + 1) % CYCLE.length;
      const next = CYCLE[indexRef.current];
      behaviorRef.current = next;
      setBehavior(next);

      if (next === 'patrol') {
        until.current = now + 5200 + Math.random() * 1200;
        targetX.current = Math.random() > 0.5 ? patrolRange : -patrolRange;
        setFacing(targetX.current > 0 ? 1 : -1);
        return;
      }
      if (next === 'look') {
        until.current = now + 2600 + Math.random() * 600;
        targetX.current = xRef.current;
        return;
      }
      until.current = now + 2800 + Math.random() * 800;
      targetX.current = xRef.current;
    };

    let renderAccum = 0;

    const tick = (now: number) => {
      if (!alive.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      renderAccum += dt;

      if (now < tapUntil.current) {
        behaviorRef.current = 'react';
        const span = Math.max(0.001, tapUntil.current - tapStart.current);
        const pulse = 1 - (tapUntil.current - now) / span;
        if (renderAccum >= 0.05) {
          renderAccum = 0;
          setBehavior('react');
          setTapPulse(Math.min(1, Math.max(0, pulse)));
          setX(xRef.current);
        }
        raf.current = requestAnimationFrame(tick);
        return;
      }

      if (behaviorRef.current === 'react') {
        behaviorRef.current = 'patrol';
        setBehavior('patrol');
        setTapPulse(0);
        until.current = now + 4000;
      }

      if (now >= until.current) pickNext(now);

      const speed = behaviorRef.current === 'patrol' ? 70 : 40;
      const next = xRef.current + (targetX.current - xRef.current) * Math.min(1, speed * dt * 0.1);
      xRef.current = next;
      if (behaviorRef.current === 'patrol' && Math.abs(targetX.current - next) < 2.5) {
        targetX.current = targetX.current > 0 ? -patrolRange : patrolRange;
        setFacing(targetX.current > 0 ? 1 : -1);
      }

      if (renderAccum >= 0.05) {
        renderAccum = 0;
        setX(xRef.current);
        setBehavior(behaviorRef.current);
      }

      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      alive.current = false;
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
  }, [patrolRange, reduceMotion]);

  const tapStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: tapBounce.value }],
  }));

  const handlePress = () => {
    if (!reduceMotion) {
      tapStart.current = performance.now();
      tapUntil.current = tapStart.current + 900;
      behaviorRef.current = 'react';
      setBehavior('react');
      setTapPulse(0);
      tapBounce.value = withSequence(
        withSpring(-10, { damping: 8, stiffness: 190 }),
        withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) }),
      );
    }
    onPress?.();
  };

  const canvasW = Math.round(size * 1.55);
  const canvasH = Math.round(size * 1.15);

  const fallbackProfile: CharacterProfile = character ?? {
    id: 'default-toy',
    name: 'Mii-ne',
    faceUri: '',
    generationMode: 'stylize',
    palette: DEFAULT_TOY_PALETTE,
    createdAt: new Date(0).toISOString(),
    equippedOutfitId: 'outfit-hoodie',
    equippedAccessoryId: 'acc-headphones',
  };

  const poseFor2d =
    reduceMotion || behavior === 'calm'
      ? 'idle'
      : behavior === 'patrol'
        ? 'walk'
        : behavior === 'react'
          ? 'happy'
          : behavior === 'look'
            ? 'look'
            : 'idle';

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={t('a11y.character')}
      accessibilityHint={t('a11y.characterHint')}
      testID={`character-${behavior}`}
      style={{ alignItems: 'center' }}
    >
      <Animated.View style={tapStyle}>
        {glFailed ? (
          <View style={{ transform: [{ translateX: x }] }}>
            <IdleCharacter
              character={fallbackProfile}
              size={size}
              facing={facing > 0 ? 'right' : 'left'}
              pose={poseFor2d}
              vitalityBand={vitality.band}
            />
          </View>
        ) : (
          <View style={{ width: canvasW, height: canvasH }}>
            <CharacterGLCanvas
              width={canvasW}
              height={canvasH}
              colors={colors}
              behavior={behavior}
              expression={expression}
              x={x}
              facing={facing}
              reduceMotion={reduceMotion}
              tapPulse={tapPulse}
              style={styles.canvas}
              onError={() => setGlFailed(true)}
            />
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  canvas: {
    backgroundColor: 'transparent',
  },
});
