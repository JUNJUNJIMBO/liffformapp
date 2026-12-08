import { useState } from 'react';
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
import { useProgress } from '@/context/ProgressContext';
import { colors, radii, spacing } from '@/lib/theme';

function ProgressBar({ value, max }: { value: number; max: number }) {
  const ratio = max <= 0 ? 0 : Math.min(1, value / max);
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${ratio * 100}%` }]} />
    </View>
  );
}

export default function TodosScreen() {
  const {
    ready,
    todos,
    missions,
    stepsToday,
    stepsSource,
    completedTodoCount,
    addTodo,
    toggleTodo,
    removeTodo,
    claimMission,
    addMockSteps,
    refreshStepsFromSensor,
  } = useProgress();
  const [draft, setDraft] = useState('');

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.ink} />
      </View>
    );
  }

  const submit = () => {
    addTodo(draft);
    setDraft('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>ToDo</Text>
          <Text style={styles.sub}>
            完了するとミッションが進み、着せ替えアイテムがもらえます。
          </Text>
        </View>

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="やること…"
            placeholderTextColor={colors.inkTertiary}
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          <Button label="追加" onPress={submit} disabled={!draft.trim()} style={styles.addBtn} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>一覧 · 完了 {completedTodoCount}</Text>
          {todos.length === 0 ? (
            <Text style={styles.empty}>まだありません。上から追加してください。</Text>
          ) : (
            todos.map((todo) => (
              <View key={todo.id} style={styles.todoRow}>
                <Pressable
                  onPress={() => toggleTodo(todo.id)}
                  style={styles.todoMain}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: todo.done }}
                >
                  <View style={[styles.check, todo.done && styles.checkOn]}>
                    {todo.done ? <Text style={styles.checkMark}>✓</Text> : null}
                  </View>
                  <Text style={[styles.todoTitle, todo.done && styles.todoDone]}>{todo.title}</Text>
                </Pressable>
                <Pressable onPress={() => removeTodo(todo.id)} hitSlop={8}>
                  <Text style={styles.delete}>削除</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>歩数</Text>
          <Text style={styles.stepsValue}>{stepsToday.toLocaleString('ja-JP')} 歩</Text>
          <Text style={styles.meta}>
            ソース: {stepsSource === 'sensor' ? '端末センサー' : 'モック（デモ用）'}
          </Text>
          <View style={styles.rowActions}>
            <Button
              label="+500 歩（デモ）"
              variant="secondary"
              onPress={() => addMockSteps(500)}
              style={styles.flexBtn}
            />
            <Button
              label="センサー更新"
              variant="ghost"
              onPress={() => {
                void refreshStepsFromSensor();
              }}
              style={styles.flexBtn}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ミッション</Text>
          {missions.map((mission) => (
            <View key={mission.id} style={styles.missionCard}>
              <View style={styles.missionHead}>
                <Text style={styles.missionTitle}>{mission.title}</Text>
                <Text style={styles.missionReward}>報酬 · {mission.rewardName}</Text>
              </View>
              <Text style={styles.missionDesc}>{mission.description}</Text>
              <ProgressBar value={mission.progress} max={mission.target} />
              <Text style={styles.meta}>
                {mission.progress.toLocaleString('ja-JP')} /{' '}
                {mission.target.toLocaleString('ja-JP')}
                {mission.claimed ? ' · 受取済み' : mission.complete ? ' · 達成' : ''}
              </Text>
              <Button
                label={mission.claimed ? '受取済み' : '報酬を受け取る'}
                variant={mission.complete && !mission.claimed ? 'primary' : 'secondary'}
                disabled={!mission.complete || mission.claimed}
                onPress={() => {
                  const result = claimMission(mission.id);
                  if (result.ok) {
                    Alert.alert('アンロック', `${result.rewardName} が使えるようになりました`);
                  } else {
                    Alert.alert('まだです', result.error ?? '受け取れません');
                  }
                }}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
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
  header: {
    gap: spacing.sm,
  },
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
  composer: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.ink,
  },
  addBtn: {
    paddingHorizontal: spacing.md,
    minWidth: 72,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.inkTertiary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  empty: {
    fontSize: 14,
    color: colors.inkTertiary,
  },
  todoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    gap: spacing.sm,
  },
  todoMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  checkMark: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  todoTitle: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    fontWeight: '500',
  },
  todoDone: {
    color: colors.inkTertiary,
    textDecorationLine: 'line-through',
  },
  delete: {
    fontSize: 13,
    color: colors.danger,
    fontWeight: '500',
  },
  stepsValue: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.ink,
  },
  meta: {
    fontSize: 12,
    color: colors.inkTertiary,
  },
  rowActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  missionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  missionHead: {
    gap: 2,
  },
  missionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  missionReward: {
    fontSize: 12,
    color: colors.link,
    fontWeight: '500',
  },
  missionDesc: {
    fontSize: 14,
    color: colors.inkSecondary,
  },
  barTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.accentSoft,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.ink,
  },
});
