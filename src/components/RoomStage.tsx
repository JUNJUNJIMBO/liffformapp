import { Pressable, View } from 'react-native';

import { IdleCharacter } from '@/components/IdleCharacter';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import type { CharacterProfile } from '@/types/character';
import type { VitalityBand } from '@/types/vitality';

type Props = {
  character: CharacterProfile;
  vitalityBand?: VitalityBand;
  energy?: number;
  speech?: string;
  onPressCharacter?: () => void;
};

/** Legacy room stage — prefer CharacterRoom for LITTLE ORBIT home. */
export function RoomStage({
  character,
  vitalityBand = 'calm',
  energy = 70,
  speech,
  onPressCharacter,
}: Props) {
  const { theme } = useTheme();

  return (
    <View style={{ minHeight: 280, alignItems: 'center', justifyContent: 'flex-end' }}>
      {speech ? (
        <Card style={{ marginBottom: theme.spacing.sm, maxWidth: '80%' }}>
          <ThemedText typo="caption">{speech}</ThemedText>
        </Card>
      ) : null}
      <Pressable onPress={onPressCharacter}>
        <IdleCharacter character={character} size={200} vitalityBand={vitalityBand} pose="wave" />
      </Pressable>
      <View style={{ width: '100%', marginTop: theme.spacing.sm }}>
        <Card>
          <ProgressBar value={energy} max={100} accent />
        </Card>
      </View>
    </View>
  );
}
