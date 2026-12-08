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
  const figureSize = compact ? 160 : interactive ? 236 : 220;
  const walkRange = compact ? 36 : 88;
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
      <View style={[styles.floor, compact && { bottom: 56 }]} />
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
      {interactive ? <Text style={styles.hint}>タップでリアクション</Text> : null}
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      <Text style={[styles.name, compact && styles.nameCompact]}>{character.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    minHeight: 340,
    borderRadius: radii.lg,
    backgroundColor: colors.stage,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  stageCompact: { minHeight: 240 },
  stagePlay: { minHeight: 380 },
  arena: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  floor: {
    position: 'absolute',
    left: 32,
    right: 32,
    bottom: 72,
    height: 1,
    backgroundColor: colors.borderStrong,
  },
  hint: {
    marginTop: spacing.xs,
    fontSize: 12,
    color: colors.inkTertiary,
  },
  caption: {
    marginTop: 2,
    fontSize: 12,
    color: colors.inkTertiary,
  },
  name: {
    marginTop: 4,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  nameCompact: { fontSize: 17 },
});
