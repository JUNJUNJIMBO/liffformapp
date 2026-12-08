import type { ReactNode } from 'react';
import { ImageBackground, Pressable, View } from 'react-native';
import { Shirt, Armchair } from 'lucide-react-native';
import { router } from 'expo-router';

import { ActivityCard } from '@/components/home/ActivityCard';
import { CharacterSpeechBubble } from '@/components/home/CharacterSpeechBubble';
import { OrbitCharacter } from '@/components/home/OrbitCharacter';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

const roomSource = require('../../../assets/orbit/room-bg.jpg');

type Props = {
  speech: string;
  steps: number;
  stepGoal: number;
  missionsDone: number;
  missionsTotal: number;
  onTapCharacter?: () => void;
};

export function CharacterRoom({
  speech,
  steps,
  stepGoal,
  missionsDone,
  missionsTotal,
  onTapCharacter,
}: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View
      style={{
        borderRadius: 28,
        overflow: 'hidden',
        minHeight: 390,
        ...theme.shadow.card,
      }}
    >
      <ImageBackground source={roomSource} style={{ minHeight: 390 }} resizeMode="cover">
        {/* soft top wash so floating cards read clearly */}
        <View
          style={{
            ...StyleSheetAbsFill,
            backgroundColor: 'rgba(244,241,234,0.08)',
          }}
        />

        <View style={{ padding: 12, gap: 8, flex: 1 }}>
          <ActivityCard
            steps={steps}
            stepGoal={stepGoal}
            missionsDone={missionsDone}
            missionsTotal={missionsTotal}
          />

          <View style={{ flex: 1, justifyContent: 'flex-end' }}>
            <View
              style={{
                position: 'absolute',
                left: 4,
                bottom: 150,
                gap: 10,
                zIndex: 5,
              }}
            >
              <RoundIconButton
                icon={<Shirt size={18} color={theme.colors.ink} strokeWidth={1.7} />}
                label={t('home.dressUp')}
                onPress={() => router.push('/dress-up')}
              />
              <RoundIconButton
                icon={<Armchair size={18} color={theme.colors.ink} strokeWidth={1.7} />}
                label={t('home.editRoom')}
                onPress={() => router.push('/me')}
              />
            </View>

            <View style={{ position: 'absolute', right: 8, bottom: 170, zIndex: 6 }}>
              <CharacterSpeechBubble text={speech} />
            </View>

            <View style={{ alignItems: 'center', paddingBottom: 8 }}>
              <OrbitCharacter size={210} onPress={onTapCharacter} />
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

const StyleSheetAbsFill = {
  position: 'absolute' as const,
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
};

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
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        justifyContent: 'center',
        ...theme.shadow.soft,
      }}
    >
      {icon}
    </Pressable>
  );
}
