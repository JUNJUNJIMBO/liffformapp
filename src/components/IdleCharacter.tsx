import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { getWardrobeItem } from '@/data/outfits';
import { colors } from '@/lib/theme';
import type { CharacterProfile } from '@/types/character';
import type { VitalityBand } from '@/types/vitality';

export type CharacterPose = 'idle' | 'wave' | 'look' | 'happy' | 'walk' | 'sleepy';

type Props = {
  character: CharacterProfile;
  size?: number;
  facing?: 'left' | 'right';
  pose?: CharacterPose;
  vitalityBand?: VitalityBand;
};

/** Soft Memoji-like full-body human (proportional, shaded) — not super-deformed chibi. */
export function IdleCharacter({
  character,
  size = 280,
  facing = 'right',
  pose = 'idle',
  vitalityBand = 'calm',
}: Props) {
  const useNativeDriver = Platform.OS !== 'web';
  const blink = useRef(new Animated.Value(1)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const arm = useRef(new Animated.Value(0)).current;
  const headTilt = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(2500),
        Animated.timing(blink, { toValue: 0.12, duration: 70, useNativeDriver }),
        Animated.timing(blink, { toValue: 1, duration: 100, useNativeDriver }),
      ]),
    );
    const stepMs =
      pose === 'walk' ? 380 : pose === 'sleepy' ? 2200 : vitalityBand === 'tired' ? 2000 : 1600;
    const breathLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: stepMs,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: stepMs,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ]),
    );
    blinkLoop.start();
    breathLoop.start();
    return () => {
      blinkLoop.stop();
      breathLoop.stop();
    };
  }, [blink, breath, pose, useNativeDriver, vitalityBand]);

  useEffect(() => {
    arm.stopAnimation();
    headTilt.stopAnimation();
    hop.stopAnimation();

    if (pose === 'wave') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(arm, { toValue: 1, duration: 250, useNativeDriver }),
          Animated.timing(arm, { toValue: 0.35, duration: 250, useNativeDriver }),
        ]),
        { iterations: 5 },
      ).start(({ finished }) => {
        if (finished) arm.setValue(0);
      });
      return;
    }
    if (pose === 'look') {
      Animated.sequence([
        Animated.timing(headTilt, { toValue: 1, duration: 400, useNativeDriver }),
        Animated.delay(400),
        Animated.timing(headTilt, { toValue: -1, duration: 600, useNativeDriver }),
        Animated.delay(300),
        Animated.timing(headTilt, { toValue: 0, duration: 350, useNativeDriver }),
      ]).start();
      return;
    }
    if (pose === 'happy') {
      Animated.sequence([
        Animated.timing(hop, { toValue: 1, duration: 150, useNativeDriver }),
        Animated.timing(hop, { toValue: 0, duration: 170, useNativeDriver }),
        Animated.timing(hop, { toValue: 1, duration: 150, useNativeDriver }),
        Animated.timing(hop, { toValue: 0, duration: 200, useNativeDriver }),
      ]).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(arm, { toValue: 1, duration: 170, useNativeDriver }),
          Animated.timing(arm, { toValue: 0.2, duration: 170, useNativeDriver }),
        ]),
        { iterations: 4 },
      ).start(({ finished }) => {
        if (finished) arm.setValue(0);
      });
      return;
    }
    if (pose === 'sleepy') {
      Animated.timing(headTilt, { toValue: 0.55, duration: 700, useNativeDriver }).start();
      hop.setValue(0);
      arm.setValue(0);
      return;
    }
    arm.setValue(0);
    headTilt.setValue(0);
    hop.setValue(0);
  }, [arm, headTilt, hop, pose, useNativeDriver]);

  const outfit = getWardrobeItem(character.equippedOutfitId);
  const accessory = getWardrobeItem(character.equippedAccessoryId);
  const cloth = outfit?.fill ?? character.palette.body;
  const clothDeep = outfit?.accent ?? '#2F6F5C';
  const skin = character.palette.skin;
  const skinDeep = shade(skin, -22);
  const hair = character.palette.hair;
  const blush = character.palette.blush;

  const head = size * 0.168;
  const neck = size * 0.038;
  const torsoW = size * 0.3;
  const torsoH = size * 0.32;
  const armW = size * 0.07;
  const armH = size * 0.27;
  const legW = size * 0.088;
  const thigh = size * 0.17;
  const shin = size * 0.15;
  const shoe = size * 0.048;

  const tired = vitalityBand === 'tired' || pose === 'sleepy';
  const bodyY = Animated.add(
    breath.interpolate({
      inputRange: [0, 1],
      outputRange:
        pose === 'walk' ? [0, tired ? -2 : -4] : pose === 'sleepy' ? [2, 4] : [0, -2],
    }),
    hop.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }),
  );
  const headRot = headTilt.interpolate({ inputRange: [-1, 1], outputRange: ['-9deg', '9deg'] });
  const waveArm = arm.interpolate({ inputRange: [0, 1], outputRange: ['10deg', '-75deg'] });
  const legSwing = pose === 'walk' ? (tired ? 8 : 14) : 2;
  const legA = breath.interpolate({
    inputRange: [0, 1],
    outputRange: pose === 'walk' ? [`-${legSwing}deg`, `${legSwing}deg`] : ['2deg', '2deg'],
  });
  const legB = breath.interpolate({
    inputRange: [0, 1],
    outputRange: pose === 'walk' ? [`${legSwing}deg`, `-${legSwing}deg`] : ['-2deg', '-2deg'],
  });

  const eyeScale = tired ? 0.45 : 1;
  const figureOpacity = tired ? 0.86 : 1;

  return (
    <View style={[styles.wrap, { width: size * 0.58, height: size }]}>
      <View
        style={[
          styles.shadow,
          {
            width: size * 0.22,
            height: size * 0.035,
            bottom: size * 0.012,
            opacity: pose === 'happy' ? 0.15 : tired ? 0.18 : 0.24,
          },
        ]}
      />

      <Animated.View
        style={[
          styles.figure,
          {
            opacity: figureOpacity,
            transform: [{ scaleX: facing === 'left' ? -1 : 1 }, { translateY: bodyY }],
          },
        ]}
      >
        <Animated.View style={{ alignItems: 'center', zIndex: 4, transform: [{ rotate: headRot }] }}>
          {/* Hair volume */}
          <View
            style={{
              position: 'absolute',
              top: -head * 0.08,
              width: head * 1.2,
              height: head * 0.7,
              borderRadius: head * 0.6,
              backgroundColor: hair,
              zIndex: 0,
            }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.ear, { width: head * 0.2, height: head * 0.24, backgroundColor: skinDeep }]} />
            <View
              style={[
                styles.head,
                {
                  width: head,
                  height: head * 1.08,
                  borderRadius: head * 0.54,
                  backgroundColor: skin,
                },
              ]}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.6)', 'rgba(255,255,255,0.1)', 'rgba(0,0,0,0.08)']}
                locations={[0, 0.4, 1]}
                style={StyleSheet.absoluteFill}
              />
              <Image
                source={{ uri: character.faceUri }}
                style={{
                  position: 'absolute',
                  width: head * 0.72,
                  height: head * 0.72,
                  borderRadius: head * 0.36,
                  top: head * 0.18,
                  opacity: 0.28,
                  alignSelf: 'center',
                }}
                contentFit="cover"
              />
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  width: '100%',
                  height: head * 0.34,
                  backgroundColor: hair,
                  borderBottomLeftRadius: head * 0.35,
                  borderBottomRightRadius: head * 0.35,
                }}
              />
              <View style={[styles.cheek, { left: '14%', backgroundColor: blush }]} />
              <View style={[styles.cheek, { right: '14%', backgroundColor: blush }]} />
              <Animated.View
                style={[
                  styles.eyes,
                  {
                    top: '48%',
                    transform: [
                      {
                        scaleY: blink.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.12 * eyeScale, eyeScale],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={[styles.eye, tired && styles.eyeTired]}>
                  <View style={styles.iris} />
                  <View style={styles.shine} />
                </View>
                <View style={[styles.eye, tired && styles.eyeTired]}>
                  <View style={styles.iris} />
                  <View style={styles.shine} />
                </View>
              </Animated.View>
              <View
                style={{
                  position: 'absolute',
                  top: '62%',
                  width: head * 0.07,
                  height: head * 0.05,
                  borderRadius: 3,
                  backgroundColor: skinDeep,
                  opacity: 0.55,
                }}
              />
              <View
                style={[
                  pose === 'happy'
                    ? styles.mouthHappy
                    : tired
                      ? styles.mouthTired
                      : styles.mouthIdle,
                  { top: '72%' },
                ]}
              />
              {accessory?.id === 'acc-glasses' ? (
                <View style={[styles.glasses, { top: '46%' }]}>
                  <View style={[styles.lens, { borderColor: accessory.accent }]} />
                  <View style={[styles.bridge, { backgroundColor: accessory.accent }]} />
                  <View style={[styles.lens, { borderColor: accessory.accent }]} />
                </View>
              ) : null}
            </View>
            <View style={[styles.ear, { width: head * 0.2, height: head * 0.24, backgroundColor: skinDeep }]} />
          </View>
          {accessory?.id === 'acc-cap' ? (
            <View
              style={[
                styles.cap,
                {
                  width: head * 1.22,
                  height: head * 0.28,
                  top: -head * 0.02,
                  backgroundColor: accessory.fill,
                  borderColor: accessory.accent,
                },
              ]}
            />
          ) : null}
          {accessory?.id === 'acc-headphones' ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: head * 0.08,
                left: -head * 0.12,
                right: -head * 0.12,
                height: head * 0.7,
                zIndex: 8,
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '18%',
                  right: '18%',
                  height: head * 0.1,
                  borderRadius: 99,
                  backgroundColor: accessory.accent,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: head * 0.12,
                  width: head * 0.28,
                  height: head * 0.36,
                  borderRadius: head * 0.14,
                  backgroundColor: accessory.fill,
                  borderWidth: 2,
                  borderColor: accessory.accent,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  right: 0,
                  top: head * 0.12,
                  width: head * 0.28,
                  height: head * 0.36,
                  borderRadius: head * 0.14,
                  backgroundColor: accessory.fill,
                  borderWidth: 2,
                  borderColor: accessory.accent,
                }}
              />
            </View>
          ) : null}
        </Animated.View>

        <View
          style={{
            width: head * 0.2,
            height: neck,
            backgroundColor: skin,
            borderRadius: 6,
            marginTop: -1,
            zIndex: 3,
            overflow: 'hidden',
          }}
        >
          <LinearGradient colors={['rgba(255,255,255,0.3)', 'rgba(0,0,0,0.05)']} style={StyleSheet.absoluteFill} />
        </View>

        {/* Soft single torso (hoodie-like), not a flat bar */}
        <View style={{ width: torsoW + armW * 2.4, alignItems: 'center', zIndex: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Animated.View
              style={{
                width: armW,
                height: armH,
                borderRadius: armW / 2,
                backgroundColor: skin,
                marginTop: size * 0.018,
                transform: [{ rotate: waveArm }],
                overflow: 'hidden',
                alignItems: 'center',
              }}
            >
              <LinearGradient colors={['rgba(255,255,255,0.4)', 'rgba(0,0,0,0.06)']} style={StyleSheet.absoluteFill} />
              <View
                style={{
                  position: 'absolute',
                  bottom: -2,
                  width: armW * 1.1,
                  height: armW * 1.1,
                  borderRadius: 99,
                  backgroundColor: skin,
                }}
              />
            </Animated.View>

            <View
              style={{
                width: torsoW,
                height: torsoH,
                borderTopLeftRadius: torsoW * 0.42,
                borderTopRightRadius: torsoW * 0.42,
                borderBottomLeftRadius: torsoW * 0.32,
                borderBottomRightRadius: torsoW * 0.32,
                backgroundColor: cloth,
                marginHorizontal: 1,
                overflow: 'hidden',
                alignItems: 'center',
              }}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.42)', 'rgba(255,255,255,0.05)', 'rgba(0,0,0,0.1)']}
                locations={[0, 0.45, 1]}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={{
                  marginTop: 6,
                  width: torsoW * 0.38,
                  height: 9,
                  borderRadius: 8,
                  backgroundColor: skin,
                  borderWidth: 2,
                  borderColor: clothDeep,
                }}
              />
              {outfit?.id === 'outfit-hoodie' ? (
                <View
                  style={{
                    marginTop: 10,
                    width: '52%',
                    height: torsoH * 0.22,
                    borderRadius: 10,
                    borderWidth: 1.5,
                    borderColor: 'rgba(0,0,0,0.08)',
                    backgroundColor: 'rgba(255,255,255,0.12)',
                  }}
                />
              ) : null}
              {accessory?.id === 'acc-scarf' ? (
                <View
                  style={{
                    marginTop: 6,
                    width: '82%',
                    height: 11,
                    borderRadius: 8,
                    backgroundColor: accessory.fill,
                    borderWidth: 2,
                    borderColor: accessory.accent,
                  }}
                />
              ) : null}
              {/* soft belly highlight */}
              <View
                style={{
                  position: 'absolute',
                  bottom: '18%',
                  width: '46%',
                  height: '28%',
                  borderRadius: 40,
                  backgroundColor: 'rgba(255,255,255,0.18)',
                }}
              />
            </View>

            <View
              style={{
                width: armW,
                height: armH,
                borderRadius: armW / 2,
                backgroundColor: skin,
                marginTop: size * 0.018,
                transform: [{ rotate: '12deg' }],
                overflow: 'hidden',
                alignItems: 'center',
              }}
            >
              <LinearGradient colors={['rgba(255,255,255,0.4)', 'rgba(0,0,0,0.06)']} style={StyleSheet.absoluteFill} />
              <View
                style={{
                  position: 'absolute',
                  bottom: -2,
                  width: armW * 1.1,
                  height: armW * 1.1,
                  borderRadius: 99,
                  backgroundColor: skin,
                }}
              />
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', marginTop: -size * 0.012 }}>
          <Animated.View style={{ alignItems: 'center', transform: [{ rotate: legA }] }}>
            <View style={{ width: legW, height: thigh, borderRadius: legW / 2, backgroundColor: clothDeep }} />
            <View
              style={{
                width: legW * 0.9,
                height: shin,
                borderRadius: legW / 2,
                backgroundColor: shade(clothDeep, 12),
                marginTop: -3,
              }}
            />
            <View
              style={{
                width: legW * 1.3,
                height: shoe,
                borderRadius: shoe,
                backgroundColor: colors.ink,
                marginTop: -1,
              }}
            />
          </Animated.View>
          <Animated.View style={{ alignItems: 'center', marginLeft: size * 0.045, transform: [{ rotate: legB }] }}>
            <View style={{ width: legW, height: thigh, borderRadius: legW / 2, backgroundColor: clothDeep }} />
            <View
              style={{
                width: legW * 0.9,
                height: shin,
                borderRadius: legW / 2,
                backgroundColor: shade(clothDeep, 12),
                marginTop: -3,
              }}
            />
            <View
              style={{
                width: legW * 1.3,
                height: shoe,
                borderRadius: shoe,
                backgroundColor: colors.ink,
                marginTop: -1,
              }}
            />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

function shade(hex: string, amount: number) {
  const raw = hex.replace('#', '');
  if (raw.length !== 6) return hex;
  const num = parseInt(raw, 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
  const b = Math.min(255, Math.max(0, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'flex-end' },
  shadow: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: colors.ink,
    borderRadius: 99,
  },
  figure: { alignItems: 'center', width: '100%' },
  ear: { borderRadius: 99, marginHorizontal: -4, zIndex: 1 },
  head: {
    overflow: 'hidden',
    alignItems: 'center',
    zIndex: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  cheek: {
    position: 'absolute',
    bottom: '30%',
    width: 10,
    height: 7,
    borderRadius: 8,
    opacity: 0.42,
  },
  eyes: { position: 'absolute', flexDirection: 'row', gap: 10 },
  eye: {
    width: 10,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
    borderWidth: 1.2,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iris: { width: 5, height: 6, borderRadius: 3, backgroundColor: colors.ink },
  shine: {
    position: 'absolute',
    top: 2,
    left: 2,
    width: 2.5,
    height: 2.5,
    borderRadius: 2,
    backgroundColor: '#fff',
  },
  mouthIdle: {
    position: 'absolute',
    width: 12,
    height: 7,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#C45A3C',
    backgroundColor: 'transparent',
  },
  mouthHappy: {
    position: 'absolute',
    width: 16,
    height: 10,
    borderRadius: 8,
    backgroundColor: '#D4655A',
  },
  mouthTired: {
    position: 'absolute',
    width: 10,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#A3A3A3',
  },
  eyeTired: {
    height: 6,
    borderRadius: 3,
  },
  glasses: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  lens: {
    width: 16,
    height: 13,
    borderRadius: 8,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  bridge: { width: 4, height: 2 },
  cap: {
    position: 'absolute',
    zIndex: 6,
    borderWidth: 2,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
});
