import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';
import type { PatternTokens } from '@/design/tokens/types';

export function PatternBackdrop({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const kind = theme.patterns.backdrop;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      {(kind === 'pastelBokeh' || kind === 'darkBokeh') && (
        <LinearGradient
          colors={[theme.colors.gradientFrom, theme.colors.gradientVia, theme.colors.gradientTo]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {kind === 'pastelBokeh' || kind === 'darkBokeh' ? <BokehField dense={kind === 'darkBokeh'} /> : null}
      {kind === 'softDots' ? <SoftDots /> : null}
      {kind === 'washi' ? <WashiWash /> : null}
      {kind === 'pixelGrid' ? <PixelGrid /> : null}
      <View style={StyleSheet.absoluteFill}>{children}</View>
    </View>
  );
}

export function PatternStrip({ kind }: { kind: PatternTokens['cardFooter'] }) {
  const { theme } = useTheme();
  if (kind === 'seigaiha') {
    return (
      <View
        style={{
          height: 10,
          backgroundColor: theme.colors.accentSoft,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: theme.colors.accent,
        }}
      />
    );
  }
  if (kind === 'pixelStrip') {
    return (
      <View style={{ height: 8, flexDirection: 'row' }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              backgroundColor: i % 2 === 0 ? theme.colors.primary : theme.colors.accent,
            }}
          />
        ))}
      </View>
    );
  }
  return null;
}

function BokehField({ dense }: { dense?: boolean }) {
  const { theme } = useTheme();
  const orbs = dense ? 10 : 14;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: orbs }).map((_, i) => {
        const size = 40 + ((i * 37) % 90);
        return (
          <View
            key={`b-${i}`}
            style={{
              position: 'absolute',
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: theme.colors.bokeh,
              left: `${(i * 19) % 92}%`,
              top: `${(i * 29) % 88}%`,
              opacity: 0.55,
            }}
          />
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => (
        <View
          key={`s-${i}`}
          style={{
            position: 'absolute',
            width: 3,
            height: 3,
            borderRadius: 2,
            backgroundColor: theme.colors.sparkle,
            left: `${(i * 23 + 7) % 95}%`,
            top: `${(i * 31 + 11) % 90}%`,
          }}
        />
      ))}
    </View>
  );
}

function SoftDots() {
  const { theme } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 18 }).map((_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: theme.colors.primarySoft,
            opacity: 0.55,
            left: `${(i * 17) % 100}%`,
            top: `${(i * 23) % 100}%`,
          }}
        />
      ))}
    </View>
  );
}

function WashiWash() {
  const { theme } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.bgElevated, opacity: 0.5 }]}
    />
  );
}

function PixelGrid() {
  const { theme } = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 10 }).map((_, i) => (
        <View
          key={`h-${i}`}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: i * 48,
            height: 1,
            backgroundColor: theme.colors.border,
            opacity: 0.35,
          }}
        />
      ))}
    </View>
  );
}
