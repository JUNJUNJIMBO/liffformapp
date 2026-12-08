import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import {
  listFakeFriends,
  listSharedTodos,
  weekendStepChallenge,
  type SharedTodo,
} from '@/lib/social-stubs';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function SocialStubsSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const friends = useMemo(() => listFakeFriends(), []);
  const [visitingId, setVisitingId] = useState<string | null>(null);
  const [todos, setTodos] = useState<SharedTodo[]>(() => listSharedTodos());
  const challenge = useMemo(() => weekendStepChallenge(6320), []);

  const visiting = friends.find((f) => f.id === visitingId) ?? null;
  const friendName = (id: string) => {
    if (id === 'me') return t('social.you');
    const f = friends.find((x) => x.id === id);
    return f ? t(f.nameKey) : id;
  };

  return (
    <View
      style={{
        gap: theme.spacing.md,
        padding: theme.spacing.md,
        borderRadius: theme.radii.lg,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <ThemedText typo="title">{t('social.title')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t('social.subtitle')}
      </ThemedText>

      {/* T-13 visit friend room */}
      <View style={{ gap: theme.spacing.sm }}>
        <ThemedText typo="label">{t('social.visitTitle')}</ThemedText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {friends.map((f) => {
            const active = visitingId === f.id;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                onPress={() => setVisitingId(active ? null : f.id)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: theme.radii.pill,
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                  borderWidth: 1,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                }}
              >
                <ThemedText typo="caption">{t(f.nameKey)}</ThemedText>
              </Pressable>
            );
          })}
        </View>
        {visiting ? (
          <View
            style={{
              padding: theme.spacing.md,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.primarySoft,
              gap: 6,
              minHeight: 96,
              justifyContent: 'center',
            }}
          >
            <ThemedText typo="body">
              {t('social.visiting', { name: t(visiting.nameKey) })}
            </ThemedText>
            <ThemedText typo="caption" color="secondary">
              {t(visiting.roomMoodKey)}
            </ThemedText>
            <ThemedText typo="caption" color="tertiary">
              {t('social.visitMockNote')}
            </ThemedText>
          </View>
        ) : (
          <ThemedText typo="caption" color="tertiary">
            {t('social.visitHint')}
          </ThemedText>
        )}
      </View>

      {/* T-33 shared todos */}
      <View style={{ gap: theme.spacing.sm }}>
        <ThemedText typo="label">{t('social.sharedTitle')}</ThemedText>
        {todos.map((todo) => (
          <Pressable
            key={todo.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: todo.done }}
            onPress={() =>
              setTodos((prev) =>
                prev.map((x) => (x.id === todo.id ? { ...x, done: !x.done } : x)),
              )
            }
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              padding: theme.spacing.sm,
              borderRadius: theme.radii.md,
              backgroundColor: theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <View
              style={{
                width: 18,
                height: 18,
                borderRadius: 4,
                borderWidth: 1.5,
                borderColor: theme.colors.primaryDeep,
                backgroundColor: todo.done ? theme.colors.primary : 'transparent',
              }}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <ThemedText
                typo="body"
                style={{
                  textDecorationLine: todo.done ? 'line-through' : 'none',
                  opacity: todo.done ? 0.55 : 1,
                }}
              >
                {t(todo.titleKey)}
              </ThemedText>
              <ThemedText typo="caption" color="tertiary">
                {t('social.sharedOwner', { name: friendName(todo.ownerFriendId) })}
              </ThemedText>
            </View>
          </Pressable>
        ))}
      </View>

      {/* T-34 step challenge */}
      <View style={{ gap: theme.spacing.sm }}>
        <ThemedText typo="label">{t(challenge.titleKey)}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t('social.challengeMeta', {
            goal: challenge.goalSteps.toLocaleString(),
            days: challenge.endsInDays,
          })}
        </ThemedText>
        {challenge.standings.map((row, index) => {
          const ratio = Math.min(1, row.steps / challenge.goalSteps);
          return (
            <View key={row.friendId} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <ThemedText typo="caption">
                  {t('social.rank', { rank: index + 1, name: friendName(row.friendId) })}
                </ThemedText>
                <ThemedText typo="caption" color="secondary">
                  {row.steps.toLocaleString()}
                </ThemedText>
              </View>
              <View
                style={{
                  height: 8,
                  borderRadius: theme.radii.pill,
                  backgroundColor: theme.colors.progressTrack,
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    width: `${ratio * 100}%`,
                    height: '100%',
                    backgroundColor:
                      row.friendId === 'me' ? theme.colors.progressAccent : theme.colors.progressFill,
                  }}
                />
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
