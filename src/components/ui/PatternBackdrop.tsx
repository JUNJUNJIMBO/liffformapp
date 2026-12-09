import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/design/ThemeProvider';

/** Soft cream wash + optional theme pattern (washi / pixel grid). */
export function PatternBackdrop({ children, style, ...rest }: ViewProps) {
  const { theme } = useTheme();
  const kind = theme.patterns.backdrop;

  return (
    <View {...rest} style={[{ flex: 1, backgroundColor: theme.colors.bg }, style]}>
      {kind === 'washi' ? <WashiWash /> : null}
      {kind === 'pixelGrid' ? <PixelGridWash /> : null}
      {kind === 'softWash' ? <SoftWash /> : null}
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

function SoftWash() {
  const { theme } = useTheme();
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '42%',
        backgroundColor: theme.colors.bgElevated,
        opacity: 0.55,
      }}
    />
  );
}

function WashiWash() {
  const { theme } = useTheme();
  return (
    <>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -40,
          right: -30,
          width: 220,
          height: 220,
          borderRadius: 110,
          backgroundColor: theme.colors.primarySoft,
          opacity: 0.45,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          bottom: 80,
          left: -50,
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: theme.colors.accentSoft,
          opacity: 0.4,
        }}
      />
    </>
  );
}

function PixelGridWash() {
  const { theme } = useTheme();
  const cells = Array.from({ length: 48 });
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        flexWrap: 'wrap',
        opacity: 0.18,
      }}
    >
      {cells.map((_, i) => (
        <View
          key={i}
          style={{
            width: '12.5%',
            height: 48,
            borderWidth: 1,
            borderColor: theme.colors.border,
            backgroundColor: i % 3 === 0 ? theme.colors.primarySoft : 'transparent',
          }}
        />
      ))}
    </View>
  );
}

export function PatternStrip({ kind }: { kind: string }) {
  if (kind === 'none') return null;
  const { theme } = useTheme();
  return (
    <View
      style={{
        height: kind === 'pixelStrip' ? 6 : 4,
        backgroundColor:
          kind === 'seigaiha' ? theme.colors.primarySoft : theme.colors.surfaceMuted,
        borderTopWidth: 1,
        borderTopColor: theme.colors.border,
      }}
    />
  );
}
