import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parseIcs } from '@/calendar/sync/ics/parseIcs';
import { fetchIcsUrl } from '@/calendar/sync/ics/fetchIcsUrl';
import { requestDeviceCalendarPermission } from '@/calendar/sync/apple/permissions';
import {
  isDeviceCalendarSupported,
  listDeviceCalendars,
  readDeviceEvents,
  type DeviceCalendarInfo,
} from '@/calendar/sync/apple/readDeviceEvents';
import { getGoogleOAuthConfig, isGoogleOAuthConfigured } from '@/calendar/sync/google/scaffold';
import { buildImportPreview } from '@/calendar/sync/conflict';
import type { ExternalEventDraft, ImportPreviewRow } from '@/calendar/sync/types';
import { loadCalendarSyncState, saveCalendarSyncState } from '@/calendar/store/sync-storage';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export type ImportSession = {
  rows: ImportPreviewRow[];
  label: string;
};

let pendingImportSession: ImportSession | null = null;

export function takePendingImportSession(): ImportSession | null {
  const s = pendingImportSession;
  pendingImportSession = null;
  return s;
}

export function peekPendingImportSession(): ImportSession | null {
  return pendingImportSession;
}

export default function CalendarSyncScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { events } = useCalendar();
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [deviceCals, setDeviceCals] = useState<DeviceCalendarInfo[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deviceReady, setDeviceReady] = useState(false);
  const googleReady = isGoogleOAuthConfigured();
  const googleCfg = getGoogleOAuthConfig();

  useEffect(() => {
    void loadCalendarSyncState().then((s) => {
      setLastSync(s.lastImportAt ?? null);
      const device = s.connections.find((c) => c.provider === 'apple' && c.status === 'connected');
      if (device?.selectedCalendarIds?.length) {
        setSelectedIds(device.selectedCalendarIds);
      }
    });
  }, []);

  const goPreview = useCallback(
    (drafts: ExternalEventDraft[], label: string) => {
      if (!drafts.length) {
        setNote(t('sync.icsEmpty'));
        return;
      }
      const rows = buildImportPreview(drafts, events, 'keep-local');
      pendingImportSession = { rows, label };
      router.push('/calendar-import');
    },
    [events, t],
  );

  const onPickFile = async () => {
    setBusy(true);
    setNote(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ['text/calendar', 'text/plain', 'application/octet-stream', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (picked.canceled || !picked.assets?.[0]) {
        setBusy(false);
        return;
      }
      const asset = picked.assets[0];
      let text: string;
      if (Platform.OS === 'web' && asset.file) {
        text = await asset.file.text();
      } else if (asset.uri) {
        text = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      } else {
        setNote(t('sync.icsFail'));
        setBusy(false);
        return;
      }
      const { drafts, fingerprint } = parseIcs(text, asset.name || 'ICS');
      const state = await loadCalendarSyncState();
      const connId = `ics_${fingerprint}`;
      const nextConn = {
        id: connId,
        provider: 'ics' as const,
        label: asset.name || 'ICS',
        selectedCalendarIds: [fingerprint],
        status: 'connected' as const,
        lastSyncAt: new Date().toISOString(),
      };
      await saveCalendarSyncState({
        ...state,
        connections: [...state.connections.filter((c) => c.id !== connId), nextConn],
      });
      goPreview(drafts, asset.name || 'ICS');
    } catch {
      setNote(t('sync.icsFail'));
    } finally {
      setBusy(false);
    }
  };

  const onFetchUrl = async () => {
    setBusy(true);
    setNote(null);
    try {
      const text = await fetchIcsUrl(url);
      const { drafts, fingerprint } = parseIcs(text, 'ICS URL');
      const state = await loadCalendarSyncState();
      const connId = `ics_${fingerprint}`;
      await saveCalendarSyncState({
        ...state,
        connections: [
          ...state.connections.filter((c) => c.id !== connId),
          {
            id: connId,
            provider: 'ics',
            label: url.trim().slice(0, 48),
            selectedCalendarIds: [fingerprint],
            status: 'connected',
            lastSyncAt: new Date().toISOString(),
          },
        ],
      });
      goPreview(drafts, 'ICS URL');
    } catch {
      setNote(t('sync.icsUrlFail'));
    } finally {
      setBusy(false);
    }
  };

  const onConnectDevice = async () => {
    setBusy(true);
    setNote(null);
    try {
      if (!isDeviceCalendarSupported()) {
        setNote(t('sync.deviceWebOnly'));
        return;
      }
      const perm = await requestDeviceCalendarPermission();
      if (perm.unsupported) {
        setNote(t('sync.deviceWebOnly'));
        return;
      }
      if (!perm.granted) {
        setNote(t('sync.deviceDenied'));
        return;
      }
      const list = await listDeviceCalendars();
      setDeviceCals(list);
      setDeviceReady(true);
      if (!selectedIds.length && list[0]) {
        setSelectedIds([list[0].id]);
      }
      setNote(list.length ? t('sync.deviceReady', { count: list.length }) : t('sync.deviceEmpty'));
    } catch {
      setNote(t('sync.deviceFail'));
    } finally {
      setBusy(false);
    }
  };

  const toggleCal = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const onImportDevice = async () => {
    if (!selectedIds.length) {
      setNote(t('sync.devicePickOne'));
      return;
    }
    setBusy(true);
    setNote(null);
    try {
      const labels: Record<string, string> = {};
      for (const c of deviceCals) labels[c.id] = c.title;
      const drafts = await readDeviceEvents({
        calendarIds: selectedIds,
        calendarLabels: labels,
      });
      const state = await loadCalendarSyncState();
      await saveCalendarSyncState({
        ...state,
        connections: [
          ...state.connections.filter((c) => c.id !== 'device_calendar'),
          {
            id: 'device_calendar',
            provider: 'apple',
            label: t('sync.deviceTitle'),
            selectedCalendarIds: selectedIds,
            status: 'connected',
            lastSyncAt: new Date().toISOString(),
          },
        ],
      });
      goPreview(drafts, t('sync.deviceTitle'));
    } catch {
      setNote(t('sync.deviceFail'));
    } finally {
      setBusy(false);
    }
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
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText typo="subtitle" color="secondary">
            {t('sync.subtitle')}
          </ThemedText>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('sync.icsTitle')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('sync.icsBody')}
              </ThemedText>
              <Button
                label={busy ? t('sync.working') : t('sync.pickFile')}
                accessibilityLabel={t('sync.pickFile')}
                disabled={busy}
                onPress={() => void onPickFile()}
              />
              <ThemedText typo="caption" color="tertiary">
                {t('sync.orUrl')}
              </ThemedText>
              <TextInput
                value={url}
                onChangeText={setUrl}
                placeholder="https://…"
                placeholderTextColor={theme.colors.inkTertiary}
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.md,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm + 2,
                  color: theme.colors.ink,
                  backgroundColor: theme.colors.surfaceMuted,
                }}
              />
              <Button
                label={busy ? t('sync.working') : t('sync.fetchUrl')}
                variant="secondary"
                disabled={busy || !url.trim()}
                onPress={() => void onFetchUrl()}
              />
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('sync.deviceTitle')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('sync.deviceBody')}
              </ThemedText>
              {!isDeviceCalendarSupported() ? (
                <ThemedText typo="caption" color="tertiary">
                  {t('sync.deviceWebOnly')}
                </ThemedText>
              ) : (
                <>
                  <Button
                    label={busy ? t('sync.working') : t('sync.deviceConnect')}
                    accessibilityLabel={t('sync.deviceConnect')}
                    disabled={busy}
                    onPress={() => void onConnectDevice()}
                  />
                  {deviceReady
                    ? deviceCals.map((c) => {
                        const on = selectedIds.includes(c.id);
                        return (
                          <Pressable
                            key={c.id}
                            onPress={() => toggleCal(c.id)}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: on }}
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 10,
                              paddingVertical: 10,
                              paddingHorizontal: 12,
                              borderRadius: theme.radii.md,
                              backgroundColor: on
                                ? theme.colors.primarySoft
                                : theme.colors.surfaceMuted,
                              borderWidth: 1,
                              borderColor: on ? theme.colors.primary : theme.colors.border,
                            }}
                          >
                            <View
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 6,
                                backgroundColor: c.color || theme.colors.sage,
                              }}
                            />
                            <View style={{ flex: 1, gap: 2 }}>
                              <ThemedText typo="label">{c.title}</ThemedText>
                              {c.sourceName ? (
                                <ThemedText typo="caption" color="tertiary">
                                  {c.sourceName}
                                </ThemedText>
                              ) : null}
                            </View>
                            <ThemedText typo="caption" color="secondary">
                              {on ? t('sync.deviceSelected') : t('sync.deviceSelect')}
                            </ThemedText>
                          </Pressable>
                        );
                      })
                    : null}
                  {deviceReady ? (
                    <Button
                      label={busy ? t('sync.working') : t('sync.deviceImport')}
                      variant="secondary"
                      disabled={busy || !selectedIds.length}
                      onPress={() => void onImportDevice()}
                    />
                  ) : null}
                  <ThemedText typo="caption" color="tertiary">
                    {t('sync.deviceReadOnly')}
                  </ThemedText>
                </>
              )}
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('sync.googleTitle')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('sync.googleBody')}
              </ThemedText>
              <ThemedText typo="caption" color="tertiary">
                {googleReady
                  ? t('sync.googleConfigured')
                  : t('sync.googleNeedsClient', {
                      hint: googleCfg.scopes[0].split('/').pop() ?? 'readonly',
                    })}
              </ThemedText>
              <Button label={t('sync.googleConnect')} variant="ghost" disabled />
            </View>
          </Card>

          <Card>
            <View style={{ gap: 6 }}>
              <ThemedText typo="title">{t('sync.policyTitle')}</ThemedText>
              <ThemedText typo="caption" color="secondary">
                {t('sync.policyKeepLocal')}
              </ThemedText>
              {lastSync ? (
                <ThemedText typo="caption" color="tertiary">
                  {t('sync.lastImport', { at: lastSync.slice(0, 16).replace('T', ' ') })}
                </ThemedText>
              ) : null}
              {note ? (
                <ThemedText typo="caption" color="tertiary">
                  {note}
                </ThemedText>
              ) : null}
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
