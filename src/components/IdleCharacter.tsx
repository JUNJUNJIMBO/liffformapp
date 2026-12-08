import { Image } from 'expo-image';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { getWardrobeItem } from '@/data/outfits';
import { colors } from '@/lib/theme';
import type { CharacterProfile } from '@/types/character';

type Props = {
  character: CharacterProfile;
  size?: number;
};

export function IdleCharacter({ character, size = 220 }: Props) {
  const bob = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const blink = useRef(new Animated.Value(1)).current;
  const shadow = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const bobLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: -10,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ]),
    );

    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sway, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(sway, {
          toValue: -1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver,
        }),
      ]),
    );

    const shadowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shadow, {
          toValue: 0.78,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(shadow, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ]),
    );

    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(2400),
        Animated.timing(blink, {
          toValue: 0.08,
          duration: 90,
          useNativeDriver,
        }),
        Animated.timing(blink, {
          toValue: 1,
          duration: 120,
          useNativeDriver,
        }),
      ]),
    );

    bobLoop.start();
    swayLoop.start();
    shadowLoop.start();
    blinkLoop.start();

    return () => {
      bobLoop.stop();
      swayLoop.stop();
      shadowLoop.stop();
      blinkLoop.stop();
    };
  }, [blink, bob, shadow, sway]);

  const outfit = getWardrobeItem(character.equippedOutfitId);
  const accessory = getWardrobeItem(character.equippedAccessoryId);
  const bodyColor = outfit?.fill ?? character.palette.body;
  const bodyAccent = outfit?.accent ?? character.palette.hair;

  const faceSize = size * 0.42;
  const bodyWidth = size * 0.55;
  const bodyHeight = size * 0.48;
  const rotate = sway.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-3deg', '3deg'],
  });

  return (
    <View style={[styles.wrap, { width: size, height: size * 1.15 }]}>
      <Animated.View
        style={[
          styles.shadow,
          {
            width: size * 0.42,
            height: size * 0.1,
            borderRadius: size * 0.05,
            transform: [{ scaleX: shadow }],
            opacity: shadow.interpolate({
              inputRange: [0.78, 1],
              outputRange: [0.28, 0.4],
            }),
          },
        ]}
      />
      <Animated.View
        style={[
          styles.figure,
          {
            transform: [{ translateY: bob }, { rotate }],
          },
        ]}
      >
        {accessory?.id === 'acc-cap' ? (
          <View
            style={[
              styles.cap,
              {
                backgroundColor: accessory.fill,
                borderColor: accessory.accent,
                width: faceSize * 1.15,
                height: faceSize * 0.34,
                top: size * 0.02,
              },
            ]}
          />
        ) : null}

        <View
          style={[
            styles.faceRing,
            {
              width: faceSize,
              height: faceSize,
              borderRadius: faceSize / 2,
              borderColor: character.palette.glow,
              backgroundColor: character.palette.skin,
            },
          ]}
        >
          <Image
            source={{ uri: character.faceUri }}
            style={{ width: faceSize * 0.92, height: faceSize * 0.92, borderRadius: faceSize / 2 }}
            contentFit="cover"
          />
          <View style={[styles.blush, { left: faceSize * 0.12, backgroundColor: character.palette.blush }]} />
          <View style={[styles.blush, { right: faceSize * 0.12, backgroundColor: character.palette.blush }]} />
          <Animated.View style={[styles.eyesRow, { transform: [{ scaleY: blink }] }]}>
            <View style={[styles.eye, { backgroundColor: colors.ink }]} />
            <View style={[styles.eye, { backgroundColor: colors.ink }]} />
          </Animated.View>
          {accessory?.id === 'acc-glasses' ? (
            <View style={styles.glassesRow}>
              <View style={[styles.lens, { borderColor: accessory.accent }]} />
              <View style={[styles.bridge, { backgroundColor: accessory.accent }]} />
              <View style={[styles.lens, { borderColor: accessory.accent }]} />
            </View>
          ) : null}
        </View>

        {accessory?.id === 'acc-headphones' ? (
          <>
            <View
              style={[
                styles.headphoneCup,
                {
                  left: size * 0.14,
                  backgroundColor: accessory.fill,
                  borderColor: accessory.accent,
                  top: size * 0.18,
                },
              ]}
            />
            <View
              style={[
                styles.headphoneCup,
                {
                  right: size * 0.14,
                  backgroundColor: accessory.fill,
                  borderColor: accessory.accent,
                  top: size * 0.18,
                },
              ]}
            />
          </>
        ) : null}

        <View
          style={[
            styles.body,
            {
              width: bodyWidth,
              height: bodyHeight,
              backgroundColor: bodyColor,
              borderColor: bodyAccent,
              marginTop: -faceSize * 0.12,
            },
          ]}
        >
          <View style={[styles.belly, { backgroundColor: colors.cream }]} />
          {accessory?.id === 'acc-scarf' ? (
            <View style={[styles.scarf, { backgroundColor: accessory.fill, borderColor: accessory.accent }]} />
          ) : null}
        </View>

        <View style={styles.legs}>
          <View style={[styles.leg, { backgroundColor: bodyAccent }]} />
          <View style={[styles.leg, { backgroundColor: bodyAccent }]} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  shadow: {
    position: 'absolute',
    bottom: 8,
    backgroundColor: colors.ink,
  },
  figure: {
    alignItems: 'center',
    width: '100%',
  },
  faceRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    overflow: 'hidden',
    zIndex: 2,
  },
  blush: {
    position: 'absolute',
    bottom: '28%',
    width: 14,
    height: 8,
    borderRadius: 8,
    opacity: 0.55,
  },
  eyesRow: {
    position: 'absolute',
    top: '46%',
    flexDirection: 'row',
    gap: 18,
  },
  eye: {
    width: 8,
    height: 10,
    borderRadius: 5,
  },
  glassesRow: {
    position: 'absolute',
    top: '42%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  lens: {
    width: 28,
    height: 22,
    borderRadius: 14,
    borderWidth: 2.5,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  bridge: {
    width: 8,
    height: 2.5,
  },
  cap: {
    position: 'absolute',
    zIndex: 3,
    borderWidth: 3,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  headphoneCup: {
    position: 'absolute',
    width: 22,
    height: 34,
    borderRadius: 12,
    borderWidth: 3,
    zIndex: 3,
  },
  body: {
    borderRadius: 36,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  belly: {
    width: '42%',
    height: '42%',
    borderRadius: 24,
    opacity: 0.85,
  },
  scarf: {
    position: 'absolute',
    top: 8,
    width: '78%',
    height: 18,
    borderRadius: 10,
    borderWidth: 2,
  },
  legs: {
    flexDirection: 'row',
    gap: 18,
    marginTop: -6,
  },
  leg: {
    width: 18,
    height: 28,
    borderRadius: 10,
  },
});
