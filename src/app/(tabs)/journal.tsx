import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { useDiary } from '@/context/DiaryContext';
import { useProgress } from '@/context/ProgressContext';
import { useStreak } from '@/context/StreakContext';
import { useVitality } from '@/context/VitalityContext';
import { buildCharacterTips } from '@/lib/character-tips';
import { entryForDay, MOODS, moodMark, weekDayKeys } from '@/lib/diary';
import { colors, radii, spacing } from '@/lib/theme';
import type { MoodId } from '@/types/diary';

function Meter({ value, max }: { value: number; max: number }) {
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  return (
    <View style={styles.meterTrack}>
      <View style={[styles.meterFill, { width: `${ratio * 100}%` }]} />
    </View>
  );
}

export default function JournalScreen() {
  const { ready: diaryReady, todayEntry, weekReport, entries, setTodayMood } = useDiary();
  const {
    ready: streakReady,
    loginStreak,
    todoStreak,
    bestLoginStreak,
    bestTodoStreak,
    milestones,
    claimMilestone,
    demoSetLoginStreak,
    demoSetTodoStreak,
  } = useStreak();
  const { todos } = useProgress();
  const { vitality } = useVitality();
  const [note, setNote] = useState(todayEntry?.note ?? '');

  const tips = useMemo(
    () =>
      buildCharacterTips({
        loginStreak,
        todoStreak,
        vitalityBand: vitality.band,
        todayMood: todayEntry?.mood ?? null,
        lowActivity: vitality.lowActivity,
        unfinishedTodos: todos.filter((t) => !t.done).length,
      }),
    [loginStreak, todoStreak, vitality.band, vitality.lowActivity, todayEntry?.mood, todos],
  );

  const weekKeys = weekDayKeys();

  if (!diaryReady || !streakReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  const pickMood = (mood: MoodId) => {
    setTodayMood(mood, note);
  };

  const saveNote = () => {
    if (!todayEntry) {
      Alert.alert('気分を先に選んでね', '上の気分を1つタップしてからひとことを残せます');
      return;
    }
    setTodayMood(todayEntry.mood, note);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>記録</Text>
          <Text style={styles.sub}>気分とストリーク。キャラが週次でまとめて報告します。</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>きょうの気分</Text>
          <View style={styles.moodRow}>
            {MOODS.map((m) => {
              const selected = todayEntry?.mood === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => pickMood(m.id)}
                  style={[styles.moodChip, selected && styles.moodChipOn]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.moodMark, selected && styles.moodMarkOn]}>{m.mark}</Text>
                  <Text style={[styles.moodLabel, selected && styles.moodLabelOn]}>{m.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="ひとこと（任意）"
            placeholderTextColor={colors.inkTertiary}
            style={styles.noteInput}
            multiline
          />
          <Button label="ひとことを保存" variant="secondary" onPress={saveNote} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ストリーク</Text>
          <View style={styles.streakRow}>
            <View style={styles.streakCard}>
              <Text style={styles.streakValue}>{loginStreak}</Text>
              <Text style={styles.streakCaption}>ログイン連続</Text>
              <Text style={styles.meta}>ベスト {bestLoginStreak}</Text>
            </View>
            <View style={styles.streakCard}>
              <Text style={styles.streakValue}>{todoStreak}</Text>
              <Text style={styles.streakCaption}>ToDo 連続</Text>
              <Text style={styles.meta}>ベスト {bestTodoStreak}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ボーナス</Text>
          {milestones.map((m) => (
            <View key={m.id} style={styles.bonusCard}>
              <View style={styles.bonusHead}>
                <Text style={styles.bonusTitle}>{m.title}</Text>
                <Text style={styles.bonusReward}>報酬 · {m.rewardName}</Text>
              </View>
              <Text style={styles.bonusDesc}>{m.description}</Text>
              <Meter value={m.progress} max={m.days} />
              <Text style={styles.meta}>
                {m.progress}/{m.days}
                {m.claimed ? ' · 受取済み' : m.complete ? ' · 達成' : ''}
              </Text>
              <Button
                label={m.claimed ? '受取済み' : '報酬を受け取る'}
                variant={m.complete && !m.claimed ? 'primary' : 'secondary'}
                disabled={!m.complete || m.claimed}
                onPress={() => {
                  const result = claimMilestone(m.id);
                  if (result.ok) {
                    Alert.alert('アンロック', `${result.rewardName} が使えるようになりました`);
                  } else {
                    Alert.alert('まだです', result.error ?? '受け取れません');
                  }
                }}
              />
            </View>
          ))}
          <View style={styles.demoRow}>
            <Text style={styles.demoTitle}>ストリークデモ</Text>
            <View style={styles.demoButtons}>
              <Button
                label="ログイン3日"
                variant="ghost"
                onPress={() => demoSetLoginStreak(3)}
                style={styles.demoBtn}
              />
              <Button
                label="ToDo3日"
                variant="ghost"
                onPress={() => demoSetTodoStreak(3)}
                style={styles.demoBtn}
              />
              <Button
                label="ログイン7日"
                variant="ghost"
                onPress={() => demoSetLoginStreak(7)}
                style={styles.demoBtn}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>今週のようす</Text>
          <View style={styles.weekRow}>
            {weekKeys.map((k) => {
              const e = entryForDay(entries, k);
              const dayNum = k.slice(-2);
              return (
                <View key={k} style={styles.weekCell}>
                  <Text style={styles.weekDay}>{dayNum}</Text>
                  <Text style={styles.weekMark}>{e ? moodMark(e.mood) : '·'}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.reportCard}>
            <Text style={styles.reportLabel}>キャラからの報告</Text>
            <Text style={styles.reportBody}>{weekReport}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>キャラのひとこと</Text>
          {tips.map((tip) => (
            <View key={tip.id} style={styles.tipCard}>
              <Text style={styles.tipText}>{tip.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: { gap: spacing.sm },
  title: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    color: colors.ink,
  },
  sub: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSecondary,
  },
  section: { gap: spacing.sm },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  moodChip: {
    minWidth: '30%',
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: 12,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  moodChipOn: {
    borderColor: colors.ink,
    borderWidth: 1.5,
  },
  moodMark: {
    fontSize: 16,
    color: colors.inkTertiary,
    fontWeight: '600',
  },
  moodMarkOn: { color: colors.ink },
  moodLabel: {
    fontSize: 12,
    color: colors.inkSecondary,
    fontWeight: '500',
  },
  moodLabelOn: { color: colors.ink, fontWeight: '600' },
  noteInput: {
    minHeight: 72,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    padding: spacing.md,
    fontSize: 15,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  streakRow: { flexDirection: 'row', gap: spacing.sm },
  streakCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 2,
  },
  streakValue: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  streakCaption: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.inkSecondary,
  },
  meta: { fontSize: 12, color: colors.inkTertiary },
  bonusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  bonusHead: { gap: 2 },
  bonusTitle: { fontSize: 16, fontWeight: '600', color: colors.ink },
  bonusReward: { fontSize: 12, color: colors.link, fontWeight: '500' },
  bonusDesc: { fontSize: 14, color: colors.inkSecondary },
  meterTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
    overflow: 'hidden',
  },
  meterFill: { height: '100%', backgroundColor: colors.ink },
  demoRow: { gap: 2, paddingTop: spacing.xs },
  demoTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  demoButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  demoBtn: { paddingHorizontal: spacing.sm, paddingVertical: 8 },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  weekCell: { alignItems: 'center', gap: 6, width: 36 },
  weekDay: { fontSize: 11, color: colors.inkTertiary, fontWeight: '500' },
  weekMark: { fontSize: 16, color: colors.ink, fontWeight: '600' },
  reportCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  reportLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkTertiary,
  },
  reportBody: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  tipCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  tipText: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkSecondary,
  },
});
