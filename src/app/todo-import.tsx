import { useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useProgress } from '@/context/ProgressContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

/** Parse a simple newline / CSV first-column list into todo titles. */
export function parseTodoLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.split(',')[0]?.trim() ?? '')
    .map((line) => line.replace(/^["']|["']$/g, ''))
    .filter((line) => line && !/^title$/i.test(line));
}

export default function TodoImportScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { addTodo } = useProgress();
  const [preview, setPreview] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);

  const onPick = async () => {
    setNote(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      const asset = picked.assets[0];
      let text: string;
      if (Platform.OS === 'web' && asset.file) text = await asset.file.text();
      else if (asset.uri) {
        text = await FileSystem.readAsStringAsync(asset.uri, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      } else return;
      const lines = parseTodoLines(text).slice(0, 40);
      setPreview(lines);
      setNote(t('todoImport.preview'));
    } catch {
      setNote(t('todoImport.stubNote'));
    }
  };

  const onApply = () => {
    for (const title of preview) addTodo(title);
    setNote(t('sync.importDone', { created: preview.length, updated: 0 }));
    setPreview([]);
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
            {t('todoImport.subtitle')}
          </ThemedText>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="caption" color="tertiary">
                {t('todoImport.stubNote')}
              </ThemedText>
              <ThemedText typo="label" color="tertiary">
                {t('todoImport.appleReminders')}
              </ThemedText>
              <ThemedText typo="label" color="tertiary">
                {t('todoImport.googleTasks')}
              </ThemedText>
            </View>
          </Card>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('todoImport.csv')}</ThemedText>
              <Button label={t('todoImport.pickCsv')} onPress={() => void onPick()} />
              {preview.length ? (
                <>
                  {preview.slice(0, 12).map((title) => (
                    <ThemedText key={title} typo="caption" color="secondary">
                      · {title}
                    </ThemedText>
                  ))}
                  <Button label={t('sync.apply', { count: preview.length })} onPress={onApply} />
                </>
              ) : null}
            </View>
          </Card>

          {note ? (
            <ThemedText typo="caption" color="secondary">
              {note}
            </ThemedText>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
