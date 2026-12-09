import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';

import { DayView } from '@/calendar/components/DayView';
import { DecorPanel } from '@/calendar/components/DecorPanel';
import { EventEditor } from '@/calendar/components/EventEditor';
import { FromSaveCandidates } from '@/calendar/components/FromSaveCandidates';
import { MonthGrid } from '@/calendar/components/MonthGrid';
import { UndoToast } from '@/calendar/components/UndoToast';
import { ViewSwitcher } from '@/calendar/components/ViewSwitcher';
import { WeekView } from '@/calendar/components/WeekView';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { useCalendarDecor } from '@/calendar/store/CalendarDecorContext';
import type { CalendarOccurrence } from '@/calendar/types';
import { addDays, formatMonthLabel, startOfMonth, toDayKey } from '@/calendar/utils/dates';
import { OrbitWidgetPreview } from '@/widgets/OrbitWidgetPreview';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  compact?: boolean;
};

export function CalendarScreen({ compact }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const {
    ready,
    events,
    viewMode,
    setViewMode,
    focusDayKey,
    setFocusDayKey,
    movingEventId,
    cancelMove,
    clipboardEventId,
    pasteEvent,
  } = useCalendar();
  const { dayStyles, stampsCatalog } = useCalendarDecor();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorDay, setEditorDay] = useState(toDayKey());
  const [editingId, setEditingId] = useState<string | null>(null);

  const editing = useMemo(
    () => (editingId ? events.find((e) => e.id === editingId) ?? null : null),
    [editingId, events],
  );

  const dayTint = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of dayStyles) {
      if (s.backgroundToken === 'primarySoft') map[s.dateKey] = theme.colors.primarySoft;
      else if (s.backgroundToken === 'accentSoft') map[s.dateKey] = theme.colors.accentSoft;
      else if (s.backgroundToken === 'surfaceMuted') map[s.dateKey] = theme.colors.surfaceMuted;
    }
    return map;
  }, [dayStyles, theme.colors]);

  const stampMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const s of dayStyles) {
      map[s.dateKey] = s.stampIds
        .map((id) => stampsCatalog.find((c) => c.id === id)?.glyph)
        .filter((g): g is string => !!g);
    }
    return map;
  }, [dayStyles, stampsCatalog]);

  if (!ready) {
    return (
      <ThemedText typo="caption" color="tertiary">
        {t('common.loading')}
      </ThemedText>
    );
  }

  const shift = (dir: -1 | 1) => {
    if (viewMode === 'month') {
      const base = startOfMonth(focusDayKey);
      const [y, m] = base.split('-').map(Number);
      const next = new Date(y, m - 1 + dir, 1);
      setFocusDayKey(toDayKey(next));
    } else if (viewMode === 'week') {
      setFocusDayKey(addDays(focusDayKey, dir * 7));
    } else {
      setFocusDayKey(addDays(focusDayKey, dir));
    }
  };

  const openCreate = (dayKey: string) => {
    setEditorDay(dayKey);
    setEditingId(null);
    setEditorOpen(true);
  };

  const openOcc = (occ: CalendarOccurrence) => {
    setEditorDay(occ.occurrenceKey.split('_').slice(-1)[0] ?? focusDayKey);
    setEditingId(occ.eventId);
    setEditorOpen(true);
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
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <ThemedText typo="title">{t('calendar.title')}</ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('mapsShare.open')}
            onPress={() => router.push('/maps-share')}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <ThemedText typo="caption">{t('mapsShare.open')}</ThemedText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('sync.title')}
            onPress={() => router.push('/calendar-sync')}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: theme.radii.pill,
              backgroundColor: theme.colors.surfaceMuted,
              borderWidth: 1,
              borderColor: theme.colors.border,
            }}
          >
            <ThemedText typo="caption">{t('sync.short')}</ThemedText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('calendar.addEvent')}
            onPress={() => openCreate(focusDayKey)}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: theme.colors.primarySoft,
            }}
          >
            <Plus size={18} color={theme.colors.ink} strokeWidth={1.8} />
          </Pressable>
        </View>
      </View>

      <ViewSwitcher mode={viewMode} onChange={setViewMode} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => shift(-1)} accessibilityRole="button" hitSlop={8}>
          <ChevronLeft size={22} color={theme.colors.ink} />
        </Pressable>
        <ThemedText typo="label">
          {viewMode === 'month'
            ? formatMonthLabel(focusDayKey, locale)
            : focusDayKey}
        </ThemedText>
        <Pressable onPress={() => shift(1)} accessibilityRole="button" hitSlop={8}>
          <ChevronRight size={22} color={theme.colors.ink} />
        </Pressable>
      </View>

      {movingEventId ? (
        <View
          style={{
            padding: theme.spacing.sm,
            borderRadius: theme.radii.md,
            backgroundColor: theme.colors.accentSoft,
            gap: 6,
          }}
        >
          <ThemedText typo="caption">{t('calendar.movingBanner')}</ThemedText>
          <Button label={t('calendar.cancelMove')} variant="ghost" onPress={cancelMove} />
        </View>
      ) : null}

      {clipboardEventId ? (
        <Button
          label={t('calendar.paste')}
          variant="secondary"
          onPress={() => pasteEvent(focusDayKey)}
        />
      ) : null}

      {viewMode === 'month' ? (
        <MonthGrid
          onSelectDay={(d) => {
            setFocusDayKey(d);
            // Focus only — create via ＋ to avoid accidental editors.
          }}
          onOpenOccurrence={openOcc}
          dayTint={dayTint}
          stamps={stampMap}
        />
      ) : null}
      {viewMode === 'month' ? (
        <Button
          label={t('calendar.addForDay', { day: focusDayKey.slice(-2) })}
          variant="secondary"
          onPress={() => openCreate(focusDayKey)}
        />
      ) : null}
      {viewMode === 'week' ? (
        <WeekView
          onSelectDay={(d) => {
            setFocusDayKey(d);
            setViewMode('day');
          }}
          onOpenOccurrence={openOcc}
        />
      ) : null}
      {viewMode === 'day' ? <DayView onOpenOccurrence={openOcc} /> : null}

      {!compact ? (
        <>
          <UndoToast />
          <DecorPanel />
          <FromSaveCandidates />
          <OrbitWidgetPreview size="medium" opacity={0.94} />
        </>
      ) : (
        <UndoToast />
      )}

      <EventEditor
        visible={editorOpen}
        dayKey={editorDay}
        editing={editing}
        onClose={() => setEditorOpen(false)}
      />
    </View>
  );
}
