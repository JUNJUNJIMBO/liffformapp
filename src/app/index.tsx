import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CharacterStage } from '@/components/CharacterStage';
import { useCharacterContext } from '@/context/CharacterContext';
import { colors, radii, spacing } from '@/lib/theme';

export default function HomeScreen() {
  const { character, loading } = useCharacterContext();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.mintDeep} size="large" />
      </View>
    );
  }

  return (
    <LinearGradient colors={['#E8F3EE', '#FFF8F2', '#F6D5C8']} style={styles.flex}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.heroCopy}>
          <Text style={styles.brand}>Liffform</Text>
          <Text style={styles.tagline}>
            {character
              ? '全身の分身がステージを歩いたり、タップでよろこんだりするよ。'
              : '写真から、Memoji 風の自分キャラをつくろう。'}
          </Text>
        </View>

        {character ? (
          <>
            <CharacterStage
              character={character}
              interactive
              caption={
                character.generationMode === 'ai'
                  ? 'AI スタイルで生成 · Apple アバター寄りの等身'
                  : 'ローカル stylize · Apple Memoji 寄りの等身（ちびではない）'
              }
            />
            <View style={styles.actions}>
              <Pressable
                style={[styles.button, styles.primary]}
                onPress={() => router.push('/dress-up')}
              >
                <Text style={styles.primaryLabel}>着せ替えする</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.secondary]}
                onPress={() => router.push('/create')}
              >
                <Text style={styles.secondaryLabel}>キャラを作り直す</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyOrb} />
            <Text style={styles.emptyTitle}>まだキャラがいないよ</Text>
            <Text style={styles.emptyBody}>
              写真やイラストを選ぶと、Memoji 風の等身キャラに変身。服装も付け外しできる。
            </Text>
            <Pressable
              style={[styles.button, styles.primary]}
              onPress={() => router.push('/create')}
            >
              <Text style={styles.primaryLabel}>キャラをつくる</Text>
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mintSoft,
  },
  heroCopy: {
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  brand: {
    fontFamily: 'Fredoka_700Bold',
    fontSize: 44,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 16,
    lineHeight: 24,
    color: colors.inkMuted,
    maxWidth: 340,
  },
  actions: {
    gap: spacing.sm,
  },
  button: {
    borderRadius: radii.pill,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: colors.mintDeep,
  },
  primaryLabel: {
    fontFamily: 'Fredoka_600SemiBold',
    color: colors.white,
    fontSize: 17,
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: 'rgba(62, 143, 116, 0.35)',
  },
  secondaryLabel: {
    fontFamily: 'Nunito_700Bold',
    color: colors.mintDeep,
    fontSize: 15,
  },
  empty: {
    flex: 1,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    overflow: 'hidden',
  },
  emptyOrb: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.seafoam,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontFamily: 'Fredoka_600SemiBold',
    fontSize: 24,
    color: colors.ink,
  },
  emptyBody: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkMuted,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
