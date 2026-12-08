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
import type { VitalityBand } from '@/types/vitality';

type Props = {
  character: CharacterProfile;
  caption?: string;
  compact?: boolean;
  interactive?: boolean;
  vitalityBand?: VitalityBand;
  celebrateToken?: number;
  energy?: number;
  moodLabel?: string;
};

type Facing = 'left' | 'right';

function walkDurations(band: VitalityBand | undefined) {
  // Sluggish when tired, snappier when bright/joyful.
  const mult = band === 'tired' ? 1.65 : band === 'joyful' ? 0.78 : band === 'bright' ? 0.9 : 1;
  return {
    right: Math.round(2600 * mult),
    left: Math.round(3200 * mult),
    center: Math.round(1800 * mult),
  };
}

export function CharacterStage({
  character,
  caption,
  compact = false,
  interactive = false,
  vitalityBand = 'calm',
  celebrateToken = 0,
  energy,
  moodLabel,
}: Props) {
  const figureSize = compact ? 160 : interactive ? 236 : 220;
  const walkRange = compact ? 36 : vitalityBand === 'tired' ? 52 : 88;
  const useNativeDriver = Platform.OS !== 'web';
  const x = useRef(new Animated.Value(0)).current;
  const facingRef = useRef<Facing>('right');
  const [facing, setFacing] = useState<Facing>('right');
  const [pose, setPose] = useState<CharacterPose>(interactive ? 'walk' : 'idle');
  const walkAnim = useRef<Animated.CompositeAnimation | null>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyLock = useRef(false);
  const lastCelebrate = useRef(0);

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
      setPose(vitalityBand === 'tired' ? 'sleepy' : 'walk');
      walkAnim.current?.stop();
      const d = walkDurations(vitalityBand);
      walkAnim.current = Animated.loop(
        Animated.sequence([
          Animated.timing(x, {
            toValue: walkRange,
            duration: d.right,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: -walkRange,
            duration: d.left,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: 0,
            duration: d.center,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
        ]),
      );
      walkAnim.current.start();

      const scheduleReaction = () => {
        clearReaction();
        const gap = vitalityBand === 'tired' ? 11000 : 7000;
        reactionTimer.current = setTimeout(() => {
          if (happyLock.current) return;
          walkAnim.current?.stop();
          const next: CharacterPose =
            vitalityBand === 'tired'
              ? 'sleepy'
              : Math.random() > 0.5
                ? 'wave'
                : 'look';
          setPose(next);
          reactionTimer.current = setTimeout(() => {
            if (happyLock.current) return;
            startPatrol();
            scheduleReaction();
          }, next === 'wave' ? 1800 : next === 'sleepy' ? 2800 : 2200);
        }, gap);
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
  }, [interactive, useNativeDriver, walkRange, x, vitalityBand]);

  // ToDo / recover celebrate → happy hop
  useEffect(() => {
    if (!interactive || celebrateToken <= 0 || celebrateToken === lastCelebrate.current) return;
    lastCelebrate.current = celebrateToken;
    happyLock.current = true;
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    walkAnim.current?.stop();
    setPose('happy');
    const t = setTimeout(() => {
      happyLock.current = false;
      setPose(vitalityBand === 'tired' ? 'sleepy' : 'walk');
    }, 1600);
    return () => clearTimeout(t);
  }, [celebrateToken, interactive, vitalityBand]);

  const onTap = () => {
    if (!interactive) return;
    happyLock.current = true;
    if (reactionTimer.current) clearTimeout(reactionTimer.current);
    walkAnim.current?.stop();
    setPose(vitalityBand === 'tired' ? 'sleepy' : 'happy');
    setTimeout(() => {
      happyLock.current = false;
      setPose(vitalityBand === 'tired' ? 'sleepy' : 'walk');
      const d = walkDurations(vitalityBand);
      walkAnim.current = Animated.loop(
        Animated.sequence([
          Animated.timing(x, {
            toValue: walkRange,
            duration: d.right,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: -walkRange,
            duration: d.left,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
          Animated.timing(x, {
            toValue: 0,
            duration: d.center,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver,
          }),
        ]),
      );
      walkAnim.current.start();
    }, vitalityBand === 'tired' ? 2200 : 1500);
  };

  const stageTone =
    vitalityBand === 'tired'
      ? styles.stageTired
      : vitalityBand === 'joyful'
        ? styles.stageJoy
        : vitalityBand === 'bright'
          ? styles.stageBright
          : null;

  return (
    <View
      style={[
        styles.stage,
        compact && styles.stageCompact,
        interactive && styles.stagePlay,
        stageTone,
      ]}
    >
      <View style={[styles.floor, compact && { bottom: 56 }]} />
      <Pressable
        onPress={onTap}
        disabled={!interactive}
        style={[styles.arena, { height: figureSize + 8 }]}
        accessibilityRole={interactive ? 'button' : undefined}
        accessibilityLabel={interactive ? 'キャラをタップしてリアクション' : undefined}
      >
        <Animated.View style={{ transform: [{ translateX: interactive ? x : 0 }] }}>
          <IdleCharacter
            character={character}
            size={figureSize}
            facing={facing}
            pose={pose}
            vitalityBand={vitalityBand}
          />
        </Animated.View>
      </Pressable>
      {interactive && typeof energy === 'number' ? (
        <View style={styles.meterBlock}>
          <View style={styles.meterRow}>
            <Text style={styles.meterLabel}>{moodLabel ?? '元気'}</Text>
            <Text style={styles.meterValue}>{energy}</Text>
          </View>
          <View style={styles.meterTrack}>
            <View
              style={[
                styles.meterFill,
                {
                  width: `${Math.max(4, Math.min(100, energy))}%`,
                  backgroundColor:
                    vitalityBand === 'tired'
                      ? colors.inkTertiary
                      : vitalityBand === 'joyful'
                        ? colors.ink
                        : colors.inkSecondary,
                },
              ]}
            />
          </View>
        </View>
      ) : null}
      {interactive ? (
        <Text style={styles.hint}>
          {vitalityBand === 'tired' ? '元気が低いとゆっくり動きます' : 'タップでリアクション'}
        </Text>
      ) : null}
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
  stageTired: {
    backgroundColor: '#F0F0F0',
  },
  stageBright: {
    backgroundColor: '#F7F7F7',
  },
  stageJoy: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.borderStrong,
  },
  stageCompact: { minHeight: 240 },
  stagePlay: { minHeight: 400 },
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
  meterBlock: {
    width: '72%',
    marginTop: spacing.sm,
    gap: 4,
  },
  meterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  meterLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.inkSecondary,
  },
  meterValue: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  meterTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 999,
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
