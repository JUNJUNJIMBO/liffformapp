import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { IdleCharacter } from '@/components/IdleCharacter';
import { colors, radii, spacing } from '@/lib/theme';
import type { CharacterProfile } from '@/types/character';

type Props = {
  character: CharacterProfile;
  caption?: string;
  compact?: boolean;
};

export function CharacterStage({ character, caption, compact = false }: Props) {
  return (
    <View style={[styles.stage, compact && styles.stageCompact]}>
      <LinearGradient
        colors={['#F4FBF7', '#D7EFE5', '#C8E6DA']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.orbOne} />
      <View style={styles.orbTwo} />
      <IdleCharacter character={character} size={compact ? 160 : 240} />
      {caption ? <Text style={styles.caption}>{caption}</Text> : null}
      <Text style={[styles.name, compact && styles.nameCompact]}>{character.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    minHeight: 360,
    borderRadius: radii.lg,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(62, 143, 116, 0.18)',
  },
  stageCompact: {
    minHeight: 240,
    paddingVertical: spacing.md,
  },
  orbOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(232, 137, 107, 0.16)',
    top: 24,
    right: -20,
  },
  orbTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(123, 196, 168, 0.28)',
    bottom: 40,
    left: -24,
  },
  caption: {
    marginTop: spacing.md,
    fontFamily: 'Nunito_500Medium',
    color: colors.inkMuted,
    fontSize: 14,
  },
  name: {
    marginTop: spacing.xs,
    fontFamily: 'Fredoka_600SemiBold',
    fontSize: 28,
    color: colors.ink,
  },
  nameCompact: {
    fontSize: 22,
  },
});
