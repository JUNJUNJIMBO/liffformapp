import { router } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CharacterStage } from '@/components/CharacterStage';
import { Button } from '@/components/ui/Button';
import { useCharacterContext } from '@/context/CharacterContext';
import { useVitality } from '@/context/VitalityContext';
import { colors, spacing } from '@/lib/theme';

export default function HomeScreen() {
  const { character, loading } = useCharacterContext();
  const { vitality, demoFatigue, demoLateNight, demoRecover } = useVitality();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.brand}>Liffform</Text>
        <Text style={styles.tagline}>
          {character
            ? vitality.hint
            : '写真からキャラをつくり、リンクもアプリ内で見る。'}
        </Text>
      </View>

      {character ? (
        <View style={styles.body}>
          <CharacterStage
            character={character}
            interactive
            vitalityBand={vitality.band}
            celebrateToken={vitality.celebrateToken}
            energy={vitality.energy}
            moodLabel={vitality.label}
            caption={
              vitality.lateNight
                ? '夜更かしモード · ローカル時刻ヒューリスティック'
                : vitality.lowActivity
                  ? '低活動 · 歩数か ToDo で回復'
                  : character.generationMode === 'ai'
                    ? 'AI stylize'
                    : 'Placeholder avatar · 3D CG は後続'
            }
          />
          <View style={styles.actions}>
            <Button label="着せ替え" onPress={() => router.push('/dress-up')} />
            <Button label="キャラを作り直す" variant="secondary" onPress={() => router.push('/create')} />
          </View>
          <View style={styles.demoRow}>
            <Text style={styles.demoTitle}>状態デモ</Text>
            <View style={styles.demoButtons}>
              <Button label="お疲れ" variant="ghost" onPress={demoFatigue} style={styles.demoBtn} />
              <Button label="夜更かし" variant="ghost" onPress={demoLateNight} style={styles.demoBtn} />
              <Button label="よろこび" variant="ghost" onPress={demoRecover} style={styles.demoBtn} />
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>キャラがまだありません</Text>
          <Text style={styles.emptyBody}>
            写真やイラストからアバターを作成できます。見た目の本格 3D 化は後続です。
          </Text>
          <Button label="キャラをつくる" onPress={() => router.push('/create')} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing.lg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  brand: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    color: colors.ink,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSecondary,
    maxWidth: 340,
  },
  body: {
    flex: 1,
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  demoRow: {
    gap: 2,
    paddingTop: spacing.xs,
  },
  demoTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  demoButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: spacing.xs,
  },
  demoBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSecondary,
    marginBottom: spacing.sm,
  },
});
