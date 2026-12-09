import { View } from 'react-native';

import type { FurnitureId } from '@/data/furniture';
import { useTheme } from '@/design/ThemeProvider';

type Props = {
  placed: FurnitureId[];
};

/** Soft decorative overlays for room customize starter. */
export function RoomFurnitureLayer({ placed }: Props) {
  const { theme } = useTheme();
  const has = (id: FurnitureId) => placed.includes(id);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
      {has('rugSoft') ? (
        <View
          style={{
            position: 'absolute',
            alignSelf: 'center',
            left: '50%',
            marginLeft: -78,
            bottom: 36,
            width: 156,
            height: 48,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.55)',
            borderWidth: 1,
            borderColor: 'rgba(232,229,222,0.8)',
          }}
        />
      ) : null}

      {has('plant') ? (
        <View style={{ position: 'absolute', right: 28, bottom: 58, alignItems: 'center' }}>
          <View
            style={{
              width: 22,
              height: 34,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              backgroundColor: theme.colors.sage,
              opacity: 0.9,
            }}
          />
          <View
            style={{
              width: 18,
              height: 14,
              borderRadius: 4,
              backgroundColor: theme.colors.clay,
              marginTop: -2,
            }}
          />
        </View>
      ) : null}

      {has('lamp') ? (
        <View style={{ position: 'absolute', left: 56, bottom: 70, alignItems: 'center' }}>
          <View
            style={{
              width: 28,
              height: 16,
              borderRadius: 14,
              backgroundColor: '#F3E7C8',
              opacity: 0.95,
            }}
          />
          <View style={{ width: 3, height: 36, backgroundColor: '#D8CDBD' }} />
          <View
            style={{
              width: 16,
              height: 6,
              borderRadius: 3,
              backgroundColor: '#C9BBA8',
            }}
          />
        </View>
      ) : null}

      {has('shelf') ? (
        <View style={{ position: 'absolute', left: 24, top: 86 }}>
          <View
            style={{
              width: 58,
              height: 8,
              borderRadius: 4,
              backgroundColor: '#D8CDBD',
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: 8,
              top: -18,
              width: 16,
              height: 18,
              borderRadius: 3,
              backgroundColor: theme.colors.dustyBlue,
              opacity: 0.65,
            }}
          />
        </View>
      ) : null}

      {has('cushion') ? (
        <View
          style={{
            position: 'absolute',
            right: 72,
            bottom: 48,
            width: 34,
            height: 22,
            borderRadius: 12,
            backgroundColor: theme.colors.accentSoft,
            borderWidth: 1,
            borderColor: theme.colors.border,
            transform: [{ rotate: '-8deg' }],
          }}
        />
      ) : null}

      {has('frame') ? (
        <View
          style={{
            position: 'absolute',
            right: 36,
            top: 92,
            width: 42,
            height: 52,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: '#C9BBA8',
            backgroundColor: 'rgba(255,255,255,0.35)',
          }}
        />
      ) : null}

      {has('tray') ? (
        <View style={{ position: 'absolute', left: 88, bottom: 52, alignItems: 'center' }}>
          <View
            style={{
              width: 44,
              height: 8,
              borderRadius: 4,
              backgroundColor: '#D8CDBD',
            }}
          />
          <View style={{ width: 3, height: 22, backgroundColor: '#C9BBA8' }} />
          <View
            style={{
              width: 28,
              height: 4,
              borderRadius: 2,
              backgroundColor: '#B9A994',
            }}
          />
        </View>
      ) : null}
    </View>
  );
}
