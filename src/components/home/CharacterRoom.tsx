import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Shirt, Sofa } from 'lucide-react-native';
import { router } from 'expo-router';

import { CharacterSpeechBubble } from '@/components/home/CharacterSpeechBubble';
import { OrbitCharacter } from '@/components/home/OrbitCharacter';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  speech: string;
  mood?: 'calm' | 'happy' | 'sleepy';
  onTapCharacter?: () => void;
};

export function CharacterRoom({ speech, mood = 'calm', onTapCharacter }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View
      style={{
        borderRadius: theme.radii.xl,
        overflow: 'hidden',
        backgroundColor: theme.colors.roomWall,
        minHeight: 320,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      {/* soft window light */}
      <View
        style={{
          position: 'absolute',
          top: 24,
          right: 28,
          width: 88,
          height: 110,
          borderRadius: theme.radii.md,
          backgroundColor: '#F8F3E8',
          borderWidth: 3,
          borderColor: '#E5DCCE',
          opacity: 0.95,
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: 36,
          right: 40,
          width: 64,
          height: 36,
          borderRadius: 8,
          backgroundColor: '#F3E7C8',
          opacity: 0.7,
        }}
      />

      {/* shelf */}
      <View
        style={{
          position: 'absolute',
          left: 22,
          top: 48,
          width: 54,
          height: 8,
          borderRadius: 4,
          backgroundColor: '#D8CDBD',
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 28,
          top: 30,
          width: 18,
          height: 22,
          borderRadius: 4,
          backgroundColor: theme.colors.dustyBlue,
          opacity: 0.55,
        }}
      />

      {/* plant */}
      <View
        style={{
          position: 'absolute',
          right: 36,
          bottom: 78,
          width: 28,
          height: 36,
          borderTopLeftRadius: 40,
          borderTopRightRadius: 40,
          backgroundColor: theme.colors.sage,
          opacity: 0.75,
        }}
      />
      <View
        style={{
          position: 'absolute',
          right: 40,
          bottom: 64,
          width: 20,
          height: 16,
          borderRadius: 4,
          backgroundColor: theme.colors.clay,
          opacity: 0.7,
        }}
      />

      {/* floor */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 96,
          backgroundColor: theme.colors.roomFloor,
        }}
      />
      {/* rug */}
      <View
        style={{
          position: 'absolute',
          alignSelf: 'center',
          bottom: 28,
          width: 150,
          height: 42,
          borderRadius: 999,
          backgroundColor: '#F7F4EF',
          borderWidth: 1,
          borderColor: theme.colors.border,
          left: '50%',
          marginLeft: -75,
        }}
      />

      {/* dress / room buttons */}
      <View style={{ position: 'absolute', left: theme.spacing.md, top: 120, gap: theme.spacing.sm, zIndex: 5 }}>
        <RoundIconButton
          icon={<Shirt size={18} color={theme.colors.ink} strokeWidth={1.75} />}
          label={t('home.dressUp')}
          onPress={() => router.push('/dress-up')}
        />
        <RoundIconButton
          icon={<Sofa size={18} color={theme.colors.ink} strokeWidth={1.75} />}
          label={t('home.editRoom')}
          onPress={() => router.push('/me')}
        />
      </View>

      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 48,
          paddingTop: 36,
        }}
      >
        <View style={{ position: 'absolute', right: 18, top: 108, zIndex: 6 }}>
          <CharacterSpeechBubble text={speech} />
        </View>
        <OrbitCharacter size={168} mood={mood} onPress={onTapCharacter} />
      </View>
    </View>
  );
}

function RoundIconButton({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.soft,
      }}
    >
      {icon}
    </Pressable>
  );
}
