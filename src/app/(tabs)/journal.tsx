import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useDiary } from '@/context/DiaryContext';
import { useProgress } from '@/context/ProgressContext';
import { useStreak } from '@/context/StreakContext';
import { useVitality } from '@/context/VitalityContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';
import { buildCharacterTips } from '@/lib/character-tips';
import { entryForDay, MOODS, moodLabelKey, moodMark, weekDayKeys } from '@/lib/diary';
import type { MoodId } from '@/types/diary';
import type { StreakClaimError } from '@/types/streak';

const claimErrorKey: Record<StreakClaimError, MessageKey> = {
  not_found: 'streak.error.notFound',
  already_claimed: 'streak.error.alreadyClaimed',
  not_complete: 'streak.error.notComplete',
};

const weekToneKey = {
  bright: 'diary.week.toneBright',
  stable: 'diary.week.toneStable',
  soft: 'diary.week.toneSoft',
  tired: 'diary.week.toneTired',
  empty: 'diary.week.empty',
} as const satisfies Record<string, MessageKey>;

export default function JournalScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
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
        unfinishedTodos: todos.filter((x) => !x.done).length,
      }),
    [loginStreak, todoStreak, vitality.band, vitality.lowActivity, todayEntry?.mood, todos],
  );

  const weekKeys = weekDayKeys();

  if (!diaryReady || !streakReady) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.colors.bg,
        }}
      >
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  const pickMood = (mood: MoodId) => {
    setTodayMood(mood, note);
  };

  const saveNote = () => {
    if (!todayEntry) {
      Alert.alert(t('diary.alert.needMoodTitle'), t('diary.alert.needMoodBody'));
      return;
    }
    setTodayMood(todayEntry.mood, note);
  };

  const reportText =
    weekReport.tone === 'empty'
      ? t('diary.week.empty')
      : t('diary.week.summary', {
          tone: t(weekToneKey[weekReport.tone]),
          count: weekReport.count,
          best: weekReport.bestMood ? t(moodLabelKey(weekReport.bestMood)) : '',
          notes:
            weekReport.notes > 0
              ? t('diary.week.notes', { count: weekReport.notes })
              : t('diary.week.notesNone'),
        });

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.md,
            paddingBottom: theme.spacing.xxl + (theme.glass.floatingTab ? 72 : 0),
            gap: theme.spacing.md,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ gap: theme.spacing.xs }}>
            <ThemedText typo="brand">{t('journal.title')}</ThemedText>
            <ThemedText typo="subtitle" color="secondary">
              {t('journal.subtitle')}
            </ThemedText>
          </View>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('journal.moodTitle')}</ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
                {MOODS.map((m) => {
                  const selected = todayEntry?.mood === m.id;
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => pickMood(m.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={{
                        minWidth: '30%',
                        flexGrow: 1,
                        alignItems: 'center',
                        gap: 4,
                        paddingVertical: theme.spacing.sm,
                        paddingHorizontal: theme.spacing.sm,
                        borderRadius: theme.radii.md,
                        backgroundColor: selected ? theme.colors.glassStrong : theme.colors.glass,
                        borderWidth: theme.glass.borderWidth,
                        borderColor: selected
                          ? theme.colors.glassHighlight
                          : theme.colors.glassBorder,
                      }}
                    >
                      <ThemedText typo="label" color={selected ? 'ink' : 'tertiary'}>
                        {m.mark}
                      </ThemedText>
                      <ThemedText typo="caption" color={selected ? 'ink' : 'secondary'}>
                        {t(m.labelKey)}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder={t('journal.notePlaceholder')}
                placeholderTextColor={theme.colors.inkTertiary}
                multiline
                style={{
                  minHeight: 72,
                  backgroundColor: theme.colors.glass,
                  borderWidth: theme.glass.borderWidth,
                  borderColor: theme.colors.glassBorder,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.md,
                  fontFamily: theme.typography.body.fontFamily,
                  fontSize: theme.typography.body.fontSize,
                  color: theme.colors.ink,
                  textAlignVertical: 'top',
                }}
              />
              <Button label={t('journal.saveNote')} variant="glass" onPress={saveNote} />
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('journal.streakTitle')}</ThemedText>
              <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                <View
                  style={{
                    flex: 1,
                    gap: 2,
                    padding: theme.spacing.sm,
                    borderRadius: theme.radii.md,
                    backgroundColor: theme.colors.glass,
                    borderWidth: theme.glass.borderWidth,
                    borderColor: theme.colors.glassBorder,
                  }}
                >
                  <ThemedText typo="metric" color="primary">
                    {loginStreak}
                  </ThemedText>
                  <ThemedText typo="caption" color="secondary">
                    {t('journal.loginStreak')}
                  </ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {t('journal.best', { days: bestLoginStreak })}
                  </ThemedText>
                </View>
                <View
                  style={{
                    flex: 1,
                    gap: 2,
                    padding: theme.spacing.sm,
                    borderRadius: theme.radii.md,
                    backgroundColor: theme.colors.glass,
                    borderWidth: theme.glass.borderWidth,
                    borderColor: theme.colors.glassBorder,
                  }}
                >
                  <ThemedText typo="metric" color="primary">
                    {todoStreak}
                  </ThemedText>
                  <ThemedText typo="caption" color="secondary">
                    {t('journal.todoStreak')}
                  </ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {t('journal.best', { days: bestTodoStreak })}
                  </ThemedText>
                </View>
              </View>
            </View>
          </Card>

          <View style={{ gap: theme.spacing.sm }}>
            <ThemedText typo="title">{t('journal.bonusTitle')}</ThemedText>
            {milestones.map((m) => (
              <Card key={m.id}>
                <View style={{ gap: theme.spacing.sm }}>
                  <View style={{ gap: 2 }}>
                    <ThemedText typo="label">{t(m.titleKey)}</ThemedText>
                    <ThemedText typo="caption" color="link">
                      {t('journal.reward', { name: m.rewardName })}
                    </ThemedText>
                  </View>
                  <ThemedText typo="body" color="secondary">
                    {t(m.descriptionKey)}
                  </ThemedText>
                  <ProgressBar value={m.progress} max={m.days} />
                  <ThemedText typo="caption" color="tertiary">
                    {t('journal.progress', { current: m.progress, total: m.days })}
                    {m.claimed
                      ? ` · ${t('journal.claimed')}`
                      : m.complete
                        ? ` · ${t('journal.complete')}`
                        : ''}
                  </ThemedText>
                  <Button
                    label={m.claimed ? t('journal.claimed') : t('journal.claim')}
                    variant={m.complete && !m.claimed ? 'primary' : 'glass'}
                    disabled={!m.complete || m.claimed}
                    onPress={() => {
                      const result = claimMilestone(m.id);
                      if (result.ok) {
                        Alert.alert(
                          t('streak.alert.unlockTitle'),
                          t('streak.alert.unlockBody', {
                            name: result.rewardName ?? m.rewardName,
                          }),
                        );
                      } else {
                        Alert.alert(
                          t('streak.alert.blockedTitle'),
                          t(claimErrorKey[result.error ?? 'not_complete']),
                        );
                      }
                    }}
                  />
                </View>
              </Card>
            ))}

            <View style={{ gap: theme.spacing.xs, paddingTop: theme.spacing.xs }}>
              <ThemedText typo="caption" color="tertiary">
                {t('journal.demoTitle')}
              </ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
                <Button
                  label={t('journal.demoLogin3')}
                  variant="ghost"
                  onPress={() => demoSetLoginStreak(3)}
                />
                <Button
                  label={t('journal.demoTodo3')}
                  variant="ghost"
                  onPress={() => demoSetTodoStreak(3)}
                />
                <Button
                  label={t('journal.demoLogin7')}
                  variant="ghost"
                  onPress={() => demoSetLoginStreak(7)}
                />
              </View>
            </View>
          </View>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('journal.weekTitle')}</ThemedText>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.xs,
                }}
              >
                {weekKeys.map((k) => {
                  const e = entryForDay(entries, k);
                  return (
                    <View key={k} style={{ alignItems: 'center', gap: 6, width: 36 }}>
                      <ThemedText typo="caption" color="tertiary">
                        {k.slice(-2)}
                      </ThemedText>
                      <ThemedText typo="label">{e ? moodMark(e.mood) : '·'}</ThemedText>
                    </View>
                  );
                })}
              </View>
              <View
                style={{
                  gap: theme.spacing.xs,
                  padding: theme.spacing.sm,
                  borderRadius: theme.radii.md,
                  backgroundColor: theme.colors.glass,
                  borderWidth: theme.glass.borderWidth,
                  borderColor: theme.colors.glassBorder,
                }}
              >
                <ThemedText typo="caption" color="tertiary">
                  {t('journal.reportLabel')}
                </ThemedText>
                <ThemedText typo="body">{reportText}</ThemedText>
              </View>
            </View>
          </Card>

          <View style={{ gap: theme.spacing.sm }}>
            <ThemedText typo="title">{t('journal.tipsTitle')}</ThemedText>
            {tips.map((tip) => (
              <Card key={tip.id}>
                <ThemedText typo="body" color="secondary">
                  {t(tip.key, tip.vars)}
                </ThemedText>
              </Card>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
