import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoomStage } from '@/components/RoomStage';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useCharacterContext } from '@/context/CharacterContext';
import { useDiary } from '@/context/DiaryContext';
import { useProgress } from '@/context/ProgressContext';
import { useSaves } from '@/context/SavesContext';
import { useStreak } from '@/context/StreakContext';
import { useVitality } from '@/context/VitalityContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { moodLabelKey } from '@/lib/diary';

function greetingKey(hour: number) {
  if (hour < 5) return 'home.greetingNight' as const;
  if (hour < 11) return 'home.greetingMorning' as const;
  if (hour < 17) return 'home.greetingAfternoon' as const;
  if (hour < 22) return 'home.greetingEvening' as const;
  return 'home.greetingNight' as const;
}

export default function HomeScreen() {
  const { character, loading } = useCharacterContext();
  const { vitality } = useVitality();
  const { todos, stepsToday, toggleTodo } = useProgress();
  const { items: saves } = useSaves();
  const { loginStreak, todoStreak } = useStreak();
  const { todayEntry } = useDiary();
  const { theme, themeId, cycleTheme, setThemeId, themes } = useTheme();
  const { t, locale, toggleLocale } = useI18n();

  const openTodos = todos.filter((x) => !x.done).slice(0, 3);
  const previewTodos = (openTodos.length ? openTodos : todos.slice(0, 3)).slice(0, 3);
  const doneCount = todos.filter((x) => x.done).length;
  const totalCount = Math.max(todos.length, previewTodos.length);
  const stepGoal = 8000;
  const recentSaves = saves.slice(0, 3);
  const hour = new Date().getHours();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.bg }}>
        <ActivityIndicator color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.lg,
            paddingBottom: theme.spacing.xxl + (theme.glass.floatingTab ? 72 : 0),
            gap: theme.spacing.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              paddingTop: theme.spacing.md,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: theme.spacing.md,
            }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <ThemedText typo="brand">{t('app.name')}</ThemedText>
              <ThemedText typo="greeting">
                {t(greetingKey(hour))}
                {character ? `, ${character.name}` : ''}
              </ThemedText>
              <ThemedText typo="subtitle" color="secondary">
                {character
                  ? t('home.subtitleWithName', { name: character.name })
                  : t('home.subtitleEmpty')}
              </ThemedText>
            </View>
            <View style={{ gap: theme.spacing.xs, alignItems: 'flex-end' }}>
              <Pressable
                onPress={cycleTheme}
                style={{
                  backgroundColor: theme.colors.glassStrong,
                  borderRadius: theme.radii.pill,
                  paddingHorizontal: theme.spacing.sm + 2,
                  paddingVertical: 6,
                  borderWidth: theme.glass.borderWidth,
                  borderColor: theme.colors.glassBorder,
                  ...theme.shadow.soft,
                }}
              >
                <ThemedText typo="caption" color="ink">
                  {t(themes.find((x) => x.id === themeId)?.labelKey ?? 'theme.default')}
                </ThemedText>
              </Pressable>
              <Pressable onPress={toggleLocale}>
                <ThemedText typo="caption" color="link">
                  {locale.toUpperCase()}
                </ThemedText>
              </Pressable>
            </View>
          </View>

          {character ? (
            <>
              <RoomStage
                character={character}
                vitalityBand={vitality.band}
                energy={vitality.energy}
                speech={t('home.speech')}
                onPressCharacter={() => router.push('/dress-up')}
              />

              <Card>
                <Pressable
                  onPress={() => router.push('/journal')}
                  style={{ gap: theme.spacing.sm }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <ThemedText typo="title">{t('home.streakTitle')}</ThemedText>
                    <ThemedText typo="caption" color="link">
                      {t('nav.journal')}
                    </ThemedText>
                  </View>
                  <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
                    <ThemedText typo="body" color="secondary">
                      {t('home.streakLogin', { days: loginStreak })}
                    </ThemedText>
                    <ThemedText typo="body" color="secondary">
                      {t('home.streakTodo', { days: todoStreak })}
                    </ThemedText>
                  </View>
                  <ThemedText typo="caption" color={todayEntry ? 'ink' : 'link'}>
                    {todayEntry
                      ? t('home.moodLogged', { mood: t(moodLabelKey(todayEntry.mood)) })
                      : t('home.moodPrompt')}
                  </ThemedText>
                </Pressable>
              </Card>

              <Card>
                <Pressable onPress={() => router.push('/todos')} style={{ gap: theme.spacing.sm }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <ThemedText typo="title">{t('home.todayTitle')}</ThemedText>
                    <ThemedText typo="caption" color="secondary">
                      {t('home.todayProgress', {
                        done: doneCount,
                        total: totalCount || 0,
                      })}
                    </ThemedText>
                  </View>
                  <ProgressBar value={doneCount} max={Math.max(totalCount, 1)} />
                  {previewTodos.length === 0 ? (
                    <ThemedText typo="body" color="tertiary">
                      {t('home.todayEmpty')}
                    </ThemedText>
                  ) : (
                    previewTodos.map((todo) => (
                      <Pressable
                        key={todo.id}
                        onPress={() => toggleTodo(todo.id)}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: theme.spacing.sm,
                          paddingVertical: theme.spacing.xs,
                        }}
                      >
                        <View
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: theme.radii.pill,
                            borderWidth: 1.5,
                            borderColor: todo.done ? theme.colors.primary : theme.colors.borderStrong,
                            backgroundColor: todo.done ? theme.colors.primary : 'transparent',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {todo.done ? (
                            <ThemedText typo="caption" color="inverse">
                              ✓
                            </ThemedText>
                          ) : null}
                        </View>
                        <ThemedText
                          typo="body"
                          color={todo.done ? 'tertiary' : 'ink'}
                          style={todo.done ? { textDecorationLine: 'line-through' } : undefined}
                        >
                          {todo.title}
                        </ThemedText>
                      </Pressable>
                    ))
                  )}
                </Pressable>
              </Card>

              <Card>
                <Pressable
                  onPress={() => router.push('/todos')}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <ThemedText typo="title">{t('home.stepsTitle')}</ThemedText>
                    <ThemedText typo="caption" color="secondary">
                      {t('home.stepsGoal')}
                    </ThemedText>
                    <ThemedText typo="metric" color="primary">
                      {t('home.stepsValue', {
                        current: stepsToday.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US'),
                        goal: stepGoal.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US'),
                      })}
                    </ThemedText>
                  </View>
                  <CircularProgress value={stepsToday} max={stepGoal} label={String(Math.min(stepsToday, stepGoal))} />
                </Pressable>
              </Card>

              <Card>
                <View style={{ gap: theme.spacing.sm }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <ThemedText typo="title">{t('home.savedTitle')}</ThemedText>
                    <Pressable onPress={() => router.push('/saves')}>
                      <ThemedText typo="caption" color="link">
                        {t('home.savedViewAll')}
                      </ThemedText>
                    </Pressable>
                  </View>
                  {recentSaves.length === 0 ? (
                    <ThemedText typo="body" color="tertiary">
                      {t('home.savedEmpty')}
                    </ThemedText>
                  ) : (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                      <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
                        {recentSaves.map((item) => (
                          <Pressable
                            key={item.id}
                            onPress={() => router.push('/saves')}
                            style={{
                              width: 132,
                              backgroundColor: theme.colors.surfaceMuted,
                              borderRadius: theme.radii.md,
                              padding: theme.spacing.sm,
                              gap: 6,
                              borderWidth: StyleSheet.hairlineWidth,
                              borderColor: theme.colors.border,
                            }}
                          >
                            <View
                              style={{
                                height: 64,
                                borderRadius: theme.radii.sm,
                                backgroundColor: theme.colors.primarySoft,
                              }}
                            />
                            <ThemedText typo="label" numberOfLines={2}>
                              {item.title}
                            </ThemedText>
                            <ThemedText typo="caption" color="tertiary" numberOfLines={1}>
                              {t('home.savedMeta', {
                                source: item.source,
                                when: 'today',
                              })}
                            </ThemedText>
                          </Pressable>
                        ))}
                      </View>
                    </ScrollView>
                  )}
                </View>
              </Card>

              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs }}>
                {themes.map((pack) => (
                  <Pressable
                    key={pack.id}
                    onPress={() => setThemeId(pack.id)}
                    style={{
                      paddingHorizontal: theme.spacing.sm + 2,
                      paddingVertical: 6,
                      borderRadius: theme.radii.pill,
                      backgroundColor:
                        pack.id === themeId ? theme.colors.glassStrong : theme.colors.glass,
                      borderWidth: theme.glass.borderWidth,
                      borderColor:
                        pack.id === themeId ? theme.colors.glassHighlight : theme.colors.glassBorder,
                    }}
                  >
                    <ThemedText typo="caption" color="ink">
                      {t(pack.labelKey)}
                      {pack.incomplete ? ` · ${t('theme.incomplete')}` : ''}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </>
          ) : (
            <Card>
              <View style={{ gap: theme.spacing.md }}>
                <ThemedText typo="title">{t('home.subtitleEmpty')}</ThemedText>
                <ThemedText typo="body" color="secondary">
                  {t('app.tagline')}
                </ThemedText>
                <Button label={t('home.createCta')} onPress={() => router.push('/create')} />
              </View>
            </Card>
          )}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
