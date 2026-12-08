import type { ReactNode } from 'react';
import { ImageBackground, Pressable, View } from 'react-native';
import { Shirt, Armchair, Droplets, Utensils } from 'lucide-react-native';
import { router } from 'expo-router';

import { ActivityCard } from '@/components/home/ActivityCard';
import { CharacterSpeechBubble } from '@/components/home/CharacterSpeechBubble';
import { OrbitCharacter } from '@/components/home/OrbitCharacter';
import { RoomFurnitureLayer } from '@/components/home/RoomFurnitureLayer';
import { useRoomDecor } from '@/context/RoomDecorContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { ThemedText } from '@/components/ui/ThemedText';

const roomSource = require('../../../assets/orbit/room-bg.jpg');

type Props = {
  speech: string;
  steps: number;
  stepGoal: number;
  missionsDone: number;
  missionsTotal: number;
  meals: number;
  mealGoal: number;
  water: number;
  waterGoal: number;
  onTapCharacter?: () => void;
  onFeedMeal?: () => void;
  onFeedWater?: () => void;
};

export function CharacterRoom({
  speech,
  steps,
  stepGoal,
  missionsDone,
  missionsTotal,
  meals,
  mealGoal,
  water,
  waterGoal,
  onTapCharacter,
  onFeedMeal,
  onFeedWater,
}: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { placed } = useRoomDecor();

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
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: 'rgba(244,241,234,0.08)',
          }}
        />
        <RoomFurnitureLayer placed={placed} />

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
                onPress={() => router.push('/edit-room')}
              />
            </View>

            <View
              style={{
                position: 'absolute',
                right: 8,
                bottom: 88,
                gap: 10,
                zIndex: 5,
                alignItems: 'center',
              }}
            >
              <FeedChip
                icon={<Utensils size={16} color={theme.colors.ink} strokeWidth={1.7} />}
                label={t('care.feedMeal')}
                count={`${meals}/${mealGoal}`}
                onPress={onFeedMeal}
              />
              <FeedChip
                icon={<Droplets size={16} color={theme.colors.ink} strokeWidth={1.7} />}
                label={t('care.feedWater')}
                count={`${water}/${waterGoal}`}
                onPress={onFeedWater}
              />
            </View>

            <View style={{ position: 'absolute', right: 8, bottom: 200, zIndex: 6 }}>
              <CharacterSpeechBubble text={speech} />
            </View>

            <View
              style={{
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingBottom: 8,
                minHeight: 230,
                overflow: 'visible',
              }}
            >
              <OrbitCharacter size={188} patrolRange={96} onPress={onTapCharacter} />
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
}

function FeedChip({
  icon,
  label,
  count,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  count: string;
  onPress?: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        minWidth: 52,
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.95)',
        alignItems: 'center',
        gap: 2,
        ...theme.shadow.soft,
      }}
    >
      {icon}
      <ThemedText typo="caption" style={{ fontSize: 10 }}>
        {count}
      </ThemedText>
    </Pressable>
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
