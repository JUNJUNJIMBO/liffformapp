import { useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { exportBackupFile, importBackupFromPicker } from '@/lib/data-backup';

export function DataBackupSection() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const onExport = async () => {
    setBusy(true);
    setNote(null);
    const result = await exportBackupFile();
    setBusy(false);
    if (!result.ok) {
      setNote(
        result.reason === 'empty' ? t('backup.exportEmpty') : t('backup.exportFail'),
      );
      return;
    }
    const modeKey =
      result.mode === 'share'
        ? 'backup.exportShare'
        : result.mode === 'download'
          ? 'backup.exportDownload'
          : 'backup.exportClipboard';
    setNote(t(modeKey, { count: result.keyCount }));
  };

  const runImport = async () => {
    setBusy(true);
    setNote(null);
    const result = await importBackupFromPicker();
    setBusy(false);
    if (!result.ok) {
      if (result.reason === 'canceled') return;
      setNote(result.reason === 'invalid' ? t('backup.importInvalid') : t('backup.importFail'));
      return;
    }
    setNote(t('backup.importOk', { count: result.keyCount }));
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      setTimeout(() => window.location.reload(), 900);
    }
  };

  const onImport = () => {
    if (Platform.OS === 'web') {
      const ok =
        typeof window !== 'undefined' &&
        window.confirm(`${t('backup.confirmTitle')}\n\n${t('backup.confirmBody')}`);
      if (ok) void runImport();
      return;
    }
    Alert.alert(t('backup.confirmTitle'), t('backup.confirmBody'), [
      { text: t('backup.confirmCancel'), style: 'cancel' },
      { text: t('backup.confirmOverwrite'), onPress: () => void runImport() },
    ]);
  };

  return (
    <Card>
      <View style={{ gap: theme.spacing.sm }}>
        <ThemedText typo="title">{t('backup.title')}</ThemedText>
        <ThemedText typo="caption" color="secondary">
          {t('backup.subtitle')}
        </ThemedText>
        <Button
          label={busy ? t('backup.working') : t('backup.export')}
          accessibilityLabel={t('a11y.backupExport')}
          accessibilityHint={t('a11y.backupExportHint')}
          variant="secondary"
          disabled={busy}
          onPress={() => void onExport()}
        />
        <Button
          label={busy ? t('backup.working') : t('backup.import')}
          accessibilityLabel={t('a11y.backupImport')}
          accessibilityHint={t('a11y.backupImportHint')}
          variant="ghost"
          disabled={busy}
          onPress={onImport}
        />
        {note ? (
          <ThemedText typo="caption" color="tertiary">
            {note}
          </ThemedText>
        ) : null}
      </View>
    </Card>
  );
}
