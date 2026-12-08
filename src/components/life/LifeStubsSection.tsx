import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useLibrary } from '@/context/LibraryContext';
import {
  categorizeSaveHeuristic,
  listAdventureStubs,
  mapPinsFromSaves,
  placeMissionStubs,
  screentimeStub,
  sleepRhythmHeuristic,
} from '@/lib/life-stubs';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function LifeStubsSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { items } = useLibrary();
  const [screenPerm, setScreenPerm] = useState<'mock-granted' | 'mock-denied'>('mock-granted');

  const sleep = useMemo(
    () =>
      sleepRhythmHeuristic([
        { bedtimeHour: 23, wakeHour: 7 },
        { bedtimeHour: 0, wakeHour: 7 },
        { bedtimeHour: 23, wakeHour: 6 },
      ]),
    [],
  );
  const screen = screentimeStub(screenPerm);
  const adventures = listAdventureStubs();
  const pins = mapPinsFromSaves(items);
  const missions = placeMissionStubs();
  const sampleCat = categorizeSaveHeuristic(items[0]?.title ?? 'quiet playlist inspire');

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
      <ThemedText typo="title">{t('lifeStubs.title')}</ThemedText>
      <ThemedText typo="caption" color="secondary">
        {t('lifeStubs.subtitle')}
      </ThemedText>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('adventure.title')}</ThemedText>
        {adventures.map((a) => (
          <ThemedText key={a.id} typo="caption" color="secondary">
            {t(a.titleKey)} · {t(a.placeHintKey)} · {a.status}
          </ThemedText>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('sleep.title')}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t(`sleep.band.${sleep.band}`)} · {t('sleep.detail', {
            bed: sleep.bedtimeHour,
            wake: sleep.wakeHour,
            score: Math.round(sleep.score * 100),
          })}
        </ThemedText>
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('screentime.title')}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t(`screentime.band.${screen.band}`)} · {t('screentime.minutes', { minutes: screen.minutesToday })}
        </ThemedText>
        <Pressable
          onPress={() =>
            setScreenPerm((p) => (p === 'mock-granted' ? 'mock-denied' : 'mock-granted'))
          }
        >
          <ThemedText typo="caption" color="link">
            {t('screentime.togglePerm')} ({screen.permission})
          </ThemedText>
        </Pressable>
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('savemap.title')}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t('savemap.subtitle', { count: pins.length })}
        </ThemedText>
        {pins.slice(0, 3).map((p) => (
          <ThemedText key={p.id} typo="caption" color="tertiary">
            {p.title} · {p.lat.toFixed(2)},{p.lng.toFixed(2)}
          </ThemedText>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('place.title')}</ThemedText>
        {missions.map((m) => (
          <ThemedText key={m.id} typo="caption" color="secondary">
            {t(m.titleKey)} · {t('place.radius', { m: m.radiusM })}
          </ThemedText>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        <ThemedText typo="label">{t('aiCat.title')}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t('aiCat.result', { category: sampleCat })}
        </ThemedText>
      </View>
    </View>
  );
}
