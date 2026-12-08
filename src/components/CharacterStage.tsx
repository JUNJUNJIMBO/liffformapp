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
import { useTheme } from '@/design/ThemeProvider';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { useI18n } from '@/i18n';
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
  const { theme } = useTheme();
  const { t } = useI18n();
  const reduceMotion = useReduceMotion();
  const figureSize = compact ? 160 : interactive ? 236 : 220;
  const walkRange = compact ? 36 : vitalityBand === 'tired' ? 52 : 88;
  const useNativeDriver = Platform.OS !== 'web';
  const x = useRef(new Animated.Value(0)).current;
  const facingRef = useRef<Facing>('right');
  const [facing, setFacing] = useState<Facing>('right');
  const [pose, setPose] = useState<CharacterPose>(interactive && !reduceMotion ? 'walk' : 'idle');
  const walkAnim = useRef<Animated.CompositeAnimation | null>(null);
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const happyLock = useRef(false);
  const lastCelebrate = useRef(0);

  useEffect(() => {
    if (!interactive || reduceMotion) {
      setPose(reduceMotion ? 'idle' : 'idle');
      x.setValue(0);
      walkAnim.current?.stop();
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
  }, [interactive, reduceMotion, useNativeDriver, walkRange, x, vitalityBand]);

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

  const stageBg =
    vitalityBand === 'tired'
      ? theme.colors.surfaceMuted
      : vitalityBand === 'joyful'
        ? theme.colors.surface
        : theme.colors.stage;

  return (
    <View
      style={{
        minHeight: compact ? 240 : interactive ? 400 : 340,
        borderRadius: theme.radii.lg,
        backgroundColor: stageBg,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingTop: theme.spacing.md,
        paddingBottom: theme.spacing.md,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: theme.colors.border,
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: theme.spacing.xl,
          right: theme.spacing.xl,
          bottom: compact ? 56 : 72,
          height: 1,
          backgroundColor: theme.colors.borderStrong,
        }}
      />
      <Pressable
        onPress={onTap}
        disabled={!interactive}
        style={{ width: '100%', height: figureSize + 8, alignItems: 'center', justifyContent: 'flex-end' }}
        accessibilityRole={interactive ? 'button' : undefined}
        accessibilityLabel={interactive ? t('a11y.character') : undefined}
        accessibilityHint={interactive ? t('a11y.characterHint') : undefined}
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
        <View style={{ width: '72%', marginTop: theme.spacing.sm, gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: theme.typography.caption.fontSize, color: theme.colors.inkSecondary }}>
              {moodLabel ?? '…'}
            </Text>
            <Text
              style={{
                fontSize: theme.typography.label.fontSize,
                fontWeight: theme.typography.label.fontWeight,
                color: theme.colors.ink,
              }}
            >
              {energy}
            </Text>
          </View>
          <View
            style={{
              height: 4,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.colors.progressTrack,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: `${Math.max(4, Math.min(100, energy))}%`,
                height: '100%',
                backgroundColor:
                  vitalityBand === 'tired'
                    ? theme.colors.inkTertiary
                    : theme.colors.progressFill,
              }}
            />
          </View>
        </View>
      ) : null}
      {interactive ? (
        <Text style={{ marginTop: theme.spacing.xs, fontSize: theme.typography.caption.fontSize, color: theme.colors.inkTertiary }}>
          …
        </Text>
      ) : null}
      {caption ? (
        <Text style={{ marginTop: 2, fontSize: theme.typography.caption.fontSize, color: theme.colors.inkTertiary }}>
          {caption}
        </Text>
      ) : null}
      <Text
        style={{
          marginTop: 4,
          fontSize: compact ? theme.typography.title.fontSize : theme.typography.greeting.fontSize - 2,
          fontWeight: theme.typography.title.fontWeight,
          fontFamily: theme.typography.title.fontFamily,
          color: theme.colors.ink,
        }}
      >
        {character.name}
      </Text>
    </View>
  );
}
