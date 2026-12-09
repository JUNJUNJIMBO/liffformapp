import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

/** All known Mii-ne / liffform AsyncStorage keys (local-only). */
export const BACKUP_STORAGE_KEYS = [
  // character / wardrobe unlocks
  'liffform.character.v1',
  '@liffform/progress_v1',
  // room
  'little-orbit.room-decor.v1',
  // calendar
  'little-orbit.calendar.events.v1',
  'little-orbit.calendar.attachments.v1',
  'little-orbit.calendar.decor.v1',
  'little-orbit.calendar.sync.v1',
  // library / shopping / legacy saves
  'little-orbit.library.v1',
  'liffform.saves.v1',
  // plans toolkit
  'little-orbit.vault-notes.v1',
  'little-orbit.recurring.v1',
  'little-orbit.subscriptions.v1',
  'little-orbit.loyalty-cards.v1',
  // care / money / mood / vitality / streaks
  'little-orbit.care-log.v1',
  'little-orbit.savings.v1',
  'little-orbit.activity-history.v1',
  '@liffform/diary_v1',
  '@liffform/vitality_v1',
  '@liffform/streak_v1',
  // shop
  'little-orbit.wishlist.v1',
  'little-orbit.wishlist.alerts.v1',
  // prefs
  'little-orbit.onboarding.v1',
  '@liffform/theme_id_v1',
  '@liffform/locale_v1',
] as const;

export type BackupEnvelope = {
  schema: 'little-orbit.backup';
  version: 1;
  app: 'Mii-ne';
  exportedAt: string;
  platform: string;
  entries: Record<string, unknown>;
};

export function isBackupEnvelope(value: unknown): value is BackupEnvelope {
  if (!value || typeof value !== 'object') return false;
  const v = value as BackupEnvelope;
  return (
    v.schema === 'little-orbit.backup' &&
    v.version === 1 &&
    typeof v.exportedAt === 'string' &&
    v.entries !== null &&
    typeof v.entries === 'object' &&
    !Array.isArray(v.entries)
  );
}

function parseStored(raw: string | null): unknown {
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export async function buildBackupEnvelope(): Promise<BackupEnvelope> {
  const pairs = await AsyncStorage.multiGet([...BACKUP_STORAGE_KEYS]);
  const entries: Record<string, unknown> = {};
  for (const [key, raw] of pairs) {
    if (raw == null) continue;
    entries[key] = parseStored(raw);
  }
  return {
    schema: 'little-orbit.backup',
    version: 1,
    app: 'Mii-ne',
    exportedAt: new Date().toISOString(),
    platform: Platform.OS,
    entries,
  };
}

export function backupToJson(envelope: BackupEnvelope): string {
  return `${JSON.stringify(envelope, null, 2)}\n`;
}

export type ExportResult =
  | { ok: true; mode: 'share' | 'download' | 'clipboard'; keyCount: number }
  | { ok: false; reason: 'empty' | 'failed'; message?: string };

export async function exportBackupFile(): Promise<ExportResult> {
  const envelope = await buildBackupEnvelope();
  const keyCount = Object.keys(envelope.entries).length;
  if (!keyCount) return { ok: false, reason: 'empty' };

  const json = backupToJson(envelope);
  const fileName = `little-orbit-backup-${envelope.exportedAt.slice(0, 10)}.json`;

  try {
    if (Platform.OS === 'web') {
      // Browser download — local file only, no upload.
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
      return { ok: true, mode: 'download', keyCount };
    }

    const dir = FileSystem.cacheDirectory;
    if (!dir) {
      await Clipboard.setStringAsync(json);
      return { ok: true, mode: 'clipboard', keyCount };
    }

    const uri = `${dir}${fileName}`;
    await FileSystem.writeAsStringAsync(uri, json, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/json',
        dialogTitle: 'Mii-ne',
        UTI: 'public.json',
      });
      return { ok: true, mode: 'share', keyCount };
    }

    await Clipboard.setStringAsync(json);
    return { ok: true, mode: 'clipboard', keyCount };
  } catch (error) {
    return {
      ok: false,
      reason: 'failed',
      message: error instanceof Error ? error.message : undefined,
    };
  }
}

export type ImportResult =
  | { ok: true; keyCount: number }
  | { ok: false; reason: 'canceled' | 'invalid' | 'failed'; message?: string };

export async function importBackupFromPicker(): Promise<ImportResult> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (picked.canceled || !picked.assets?.[0]) {
      return { ok: false, reason: 'canceled' };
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
      return { ok: false, reason: 'invalid' };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      return { ok: false, reason: 'invalid' };
    }

    if (!isBackupEnvelope(parsed)) {
      return { ok: false, reason: 'invalid' };
    }

    const pairs: [string, string][] = [];
    for (const [key, value] of Object.entries(parsed.entries)) {
      if (!BACKUP_STORAGE_KEYS.includes(key as (typeof BACKUP_STORAGE_KEYS)[number])) {
        // Allow unknown keys for forward compatibility, still write them.
      }
      pairs.push([key, typeof value === 'string' ? value : JSON.stringify(value)]);
    }

    if (!pairs.length) return { ok: false, reason: 'invalid' };

    // Overwrite: clear known keys first so removed keys don't linger, then write backup.
    await AsyncStorage.multiRemove([...BACKUP_STORAGE_KEYS]);
    await AsyncStorage.multiSet(pairs);

    return { ok: true, keyCount: pairs.length };
  } catch (error) {
    return {
      ok: false,
      reason: 'failed',
      message: error instanceof Error ? error.message : undefined,
    };
  }
}
