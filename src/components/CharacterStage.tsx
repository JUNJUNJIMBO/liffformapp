import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { IdleCharacter, type CharacterPose } from '@/components/IdleCharacter';
import { colors, radii, spacing } from '@/lib/theme';
import type { CharacterProfile } from '@/types/character';

type Props = {
  character: CharacterProfile;
  caption?: string;
  compact?: boolean;
  interactive?: boolean;
};

type Facing = 'left' | 'right';

export function CharacterStage({
  character,
  caption,
  compact = false,
  interactive = false,
}: Props) {
  const figureSize = compact ? 168 : interactive ? 248 : 228;
  const walkRange = compact ? 40 : 96;
  const useNativeDriver = Platform.OS !== 'web';

  const x = useRef(new Animated.Value(0)).current;
  const facingRef = useRef<Facing>('right');
  const [facing, setFacing] = useState<Facing>('right');
  const [pose, setPose] = useState<CharacterPose>(interactive ? 'walk' : 'idle');
  const walkAnim = useRef<Animated.CompositeAnimation | null>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyLock = useRef(false);

  useEffect(() => {
    if (!interactive) {
      setPose('idle');
      x.setValue(0);
      return;
    }

    const clearReaction = () => {
      if (reactionTimer.current) {
        clearTimeout(reactionTimer.current);
        reactionTimer.current = null;
      }
    };

    const applyFacing = (next: Facing) => {
      facingRef.current = next;
      setFacing(next);
    };

    const startPatrol = () => {
      if (happyLock.current) return;
      setPose('walk');
      walkAnim.current?.stop();
      walkAnim.current = Animated.loop(
        Animated.sequence([
          Animated.timing(x, {
            toValue: walkRange,
            duration: 2600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: -walkRange,
            duration: 3200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
        ]),
      );
      walkAnim.current.start();

      // Periodic non-walk reactions while still moving slowly is noisy;
      // interrupt briefly every ~9s for wave/look.
      const scheduleReaction = () => {
        clearReaction();
        reactionTimer.current = setTimeout(() => {
          if (happyLock.current) return;
          walkAnim.current?.stop();
          const next: CharacterPose = Math.random() > 0.5 ? 'wave' : 'look';
          setPose(next);
          reactionTimer.current = setTimeout(() => {
            if (happyLock.current) return;
            startPatrol();
            scheduleReaction();
          }, next === 'wave' ? 1800 : 2200);
        }, 7000);
      };
      scheduleReaction();
    };

    // Flip facing based on x direction approximately via listener
    const id = x.addListener(({ value }) => {
      if (happyLock.current) return;
      if (value > 8 && facingRef.current !== 'right') applyFacing('right');
      if (value < -8 && facingRef.current !== 'left') applyFacing('left');
    });

    startPatrol();

    return () => {
      happyLock.current = false;
      clearReaction();
      walkAnim.current?.stop();
      x.removeListener(id);
      x.stopAnimation();
    };
  }, [interactive, useNativeDriver, walkRange, x]);

  const onTap = () => {
    if (!interactive) return;
    happyLock.current = true;
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    walkAnim.current?.stop();
    setPose('happy');
    setTimeout(() => {
      happyLock.current = false;
      setPose('walk');
      walkAnim.current = Animated.loop(
        Animated.sequence([
          Animated.timing(x, {
            toValue: walkRange,
            duration: 2600,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: -walkRange,
            duration: 3200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: 0,
            duration: 1800,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
        ]),
      );
      walkAnim.current.start();
    }, 1500);
  };

  return (
    <View style={[styles.stage, compact && styles.stageCompact, interactive && styles.stagePlay]}>
      <LinearGradient
        colors={['#F4FBF7', '#D7EFE5', '#C8E6DA']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.orbOne} />
      <View style={styles.orbTwo} />
      <View style={[styles.floor, compact && { bottom: 64 }]} />

      <Pressable
        onPress={onTap}
        disabled={!interactive}
        style={[styles.arena, { height: figureSize + 8 }]}
        accessibilityRole={interactive ? 'button' : undefined}
        accessibilityLabel={interactive ? 'キャラをタップしてリアクション' : undefined}
      >
        <Animated.View style={{ transform: [{ translateX: interactive ? x : 0 }] }}>
          <IdleCharacter character={character} size={figureSize} facing={facing} pose={pose} />
        </Animated.View>
      </Pressable>

      {interactive ? (
        <Text style={styles.hint}>タップするとよろこぶよ · たまごっちみたいに歩き回る</Text>
      ) : null}
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      <Text style={[styles.name, compact && styles.nameCompact]}>{character.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    minHeight: 360,
    borderRadius: radii.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(62, 143, 116, 0.18)',
  },
  stageCompact: { minHeight: 250 },
  stagePlay: { minHeight: 400 },
  arena: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  floor: {
    position: 'absolute',
    left: 28,
    right: 28,
    bottom: 88,
    height: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(62, 143, 116, 0.12)',
  },
  orbOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(232, 137, 107, 0.16)',
    top: 24,
    right: -20,
  },
  orbTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(123, 196, 168, 0.28)',
    bottom: 40,
    left: -24,
  },
  hint: {
    marginTop: spacing.xs,
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 12,
  },
  caption: {
    marginTop: 2,
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 13,
  },
  name: {
    marginTop: 2,
    fontFamily: 'Fredoka_600SemiBold',
    fontSize: 26,
    color: colors.ink,
  },
  nameCompact: { fontSize: 20 },
});
