import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { applyConflictSelection } from '@/calendar/sync/conflict';
import { draftToNewEvent } from '@/calendar/sync/applyImport';
import type { ImportPreviewRow } from '@/calendar/sync/types';
import {
  peekPendingImportSession,
  takePendingImportSession,
} from '@/calendar/screens/CalendarSyncScreen';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { loadCalendarSyncState, saveCalendarSyncState } from '@/calendar/store/sync-storage';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

function kindKey(kind: ImportPreviewRow['kind']) {
  if (kind === 'new') return 'sync.kindNew' as const;
  if (kind === 'update') return 'sync.kindUpdate' as const;
  if (kind === 'skip') return 'sync.kindSkip' as const;
  return 'sync.kindConflict' as const;
}

export default function CalendarImportPreview() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { applyImportedEvents } = useCalendar();
  const [rows, setRows] = useState<ImportPreviewRow[]>([]);
  const [label, setLabel] = useState('ICS');
  const [doneNote, setDoneNote] = useState<string | null>(null);

  useEffect(() => {
    const session = takePendingImportSession() ?? peekPendingImportSession();
    if (!session) {
      router.replace('/calendar-sync');
      return;
    }
    setRows(session.rows);
    setLabel(session.label);
  }, []);

  const counts = useMemo(() => {
    const selected = rows.filter((r) => r.selected);
    return {
      selected: selected.length,
      new: selected.filter((r) => r.kind === 'new').length,
      update: selected.filter((r) => r.kind === 'update').length,
      conflict: rows.filter((r) => r.kind === 'conflict').length,
      skip: rows.filter((r) => r.kind === 'skip').length,
    };
  }, [rows]);

  const toggle = (key: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.key !== key) return r;
        if (r.kind === 'skip') return r;
        // keep-local: conflict stays off unless user explicitly toggles on
        return { ...r, selected: !r.selected };
      }),
    );
  };

  const onApply = async () => {
    const { toCreate, toUpdate } = applyConflictSelection(rows);
    const createEvents = toCreate.map(draftToNewEvent);
    applyImportedEvents(createEvents, toUpdate.map(({ id, draft }) => ({ id, draft })));
    const state = await loadCalendarSyncState();
    await saveCalendarSyncState({
      ...state,
      lastImportAt: new Date().toISOString(),
    });
    setDoneNote(
      t('sync.importDone', {
        created: createEvents.length,
        updated: toUpdate.length,
      }),
    );
  };

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          }}
        >
          <ThemedText typo="subtitle" color="secondary">
            {t('sync.previewSubtitle', { label, count: rows.length })}
          </ThemedText>
          <ThemedText typo="caption" color="tertiary">
            {t('sync.previewHint')}
          </ThemedText>

          {rows.map((row) => {
            const start = row.draft.startAt.slice(0, 16).replace('T', ' ');
            return (
              <Pressable
                key={row.key}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: row.selected }}
                accessibilityLabel={`${row.draft.title}, ${t(kindKey(row.kind))}`}
                onPress={() => toggle(row.key)}
              >
                <Card>
                  <View style={{ gap: 6 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        gap: theme.spacing.sm,
                      }}
                    >
                      <ThemedText typo="label" style={{ flex: 1 }}>
                        {row.draft.title}
                      </ThemedText>
                      <ThemedText typo="caption" color="secondary">
                        {row.selected ? '✓ ' : ''}
                        {t(kindKey(row.kind))}
                      </ThemedText>
                    </View>
                    <ThemedText typo="caption" color="tertiary">
                      {start}
                      {row.draft.allDay ? ` · ${t('sync.allDay')}` : ''}
                    </ThemedText>
                    {row.draft.warning ? (
                      <ThemedText typo="caption" color="tertiary">
                        {row.draft.warning === 'rrule-expanded'
                          ? t('sync.warnExpanded')
                          : t('sync.warnRrule')}
                      </ThemedText>
                    ) : null}
                    {row.kind === 'conflict' ? (
                      <ThemedText typo="caption" color="secondary">
                        {t('sync.conflictKeepLocal')}
                      </ThemedText>
                    ) : null}
                  </View>
                </Card>
              </Pressable>
            );
          })}

          <Button
            label={t('sync.apply', { count: counts.selected })}
            disabled={!counts.selected || !!doneNote}
            onPress={() => void onApply()}
          />
          {doneNote ? (
            <>
              <ThemedText typo="caption" color="secondary">
                {doneNote}
              </ThemedText>
              <Button
                label={t('sync.backToPlans')}
                variant="secondary"
                onPress={() => router.replace('/(tabs)/plans')}
              />
            </>
          ) : (
            <Button label={t('sync.cancel')} variant="ghost" onPress={() => router.back()} />
          )}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
