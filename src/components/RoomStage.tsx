import { Pressable, StyleSheet, View } from 'react-native';

import { IdleCharacter } from '@/components/IdleCharacter';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { CharacterProfile } from '@/types/character';
import type { VitalityBand } from '@/types/vitality';

type Props = {
  character: CharacterProfile;
  vitalityBand?: VitalityBand;
  energy?: number;
  speech?: string;
  onPressCharacter?: () => void;
};

/** Floating character island over glass gradient. */
export function RoomStage({
  character,
  vitalityBand = 'calm',
  energy = 70,
  speech,
  onPressCharacter,
}: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ minHeight: 300, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View
        style={{
          position: 'absolute',
          top: theme.spacing.sm,
          alignSelf: 'center',
          maxWidth: '80%',
        }}
      >
        {speech ? (
          <Card
            strong
            padded={false}
            style={{ paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm }}
          >
            <ThemedText typo="caption" color="ink">
              {speech}
            </ThemedText>
          </Card>
        ) : null}
      </View>

      <Pressable
        onPress={onPressCharacter}
        style={{
          alignItems: 'center',
          paddingBottom: theme.spacing.lg,
          paddingTop: theme.spacing.xxl,
        }}
      >
        <IdleCharacter character={character} size={210} vitalityBand={vitalityBand} pose="wave" />
        <View
          style={{
            marginTop: -theme.spacing.sm,
            width: 160,
            height: 36,
            borderRadius: theme.radii.pill,
            backgroundColor: theme.colors.stageFloor,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.colors.glassBorder,
            ...theme.shadow.soft,
          }}
        />
        <View
          style={{
            position: 'absolute',
            bottom: theme.spacing.xl + 10,
            right: -8,
            width: 28,
            height: 36,
            borderRadius: theme.radii.sm,
            backgroundColor: theme.colors.primarySoft,
          }}
        />
      </Pressable>

      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
        <Card>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <ThemedText typo="caption">♥</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('home.vitality', { current: Math.round(energy / 10), max: 10 })}
              </ThemedText>
            </View>
            <ProgressBar value={energy} max={100} accent />
          </View>
        </Card>
      </View>
    </View>
  );
}
