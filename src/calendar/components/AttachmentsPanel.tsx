import { useEffect, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import {
  loadAttachments,
  saveAttachments,
  type AttachmentMap,
} from '@/calendar/store/attachment-storage';
import type { CalendarAttachment } from '@/calendar/types';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  eventId: string;
};

function makeId(): string {
  return `att_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
}

export function AttachmentsPanel({ eventId }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [map, setMap] = useState<AttachmentMap>({});
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    void loadAttachments().then(setMap);
  }, []);

  const list = map[eventId] ?? [];

  const persist = (next: AttachmentMap) => {
    setMap(next);
    void saveAttachments(next);
  };

  const add = (att: CalendarAttachment) => {
    persist({ ...map, [eventId]: [...list, att] });
  };

  const remove = (id: string) => {
    persist({ ...map, [eventId]: list.filter((a) => a.id !== id) });
  };

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <ThemedText typo="label">{t('calendar.attachments')}</ThemedText>
      {list.map((a) => (
        <View
          key={a.id}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            padding: 8,
            borderRadius: theme.radii.sm,
            backgroundColor: theme.colors.surfaceMuted,
          }}
        >
          <ThemedText typo="caption" style={{ flex: 1 }} numberOfLines={2}>
            {a.label}: {a.value}
          </ThemedText>
          <Pressable onPress={() => remove(a.id)}>
            <ThemedText typo="caption" color="link">
              {t('common.delete')}
            </ThemedText>
          </Pressable>
        </View>
      ))}
      <TextInput
        value={url}
        onChangeText={setUrl}
        placeholder={t('calendar.attachUrl')}
        placeholderTextColor={theme.colors.inkTertiary}
        style={{
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          padding: 8,
          color: theme.colors.ink,
        }}
      />
      <Pressable
        onPress={() => {
          if (!url.trim()) return;
          add({ id: makeId(), kind: 'url', label: t('calendar.attachKindUrl'), value: url.trim() });
          setUrl('');
        }}
      >
        <ThemedText typo="label" color="primary">
          {t('calendar.addUrl')}
        </ThemedText>
      </Pressable>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder={t('calendar.attachNote')}
        placeholderTextColor={theme.colors.inkTertiary}
        style={{
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.sm,
          padding: 8,
          color: theme.colors.ink,
        }}
      />
      <Pressable
        onPress={() => {
          if (!note.trim()) return;
          add({
            id: makeId(),
            kind: 'note',
            label: t('calendar.attachKindNote'),
            value: note.trim(),
          });
          setNote('');
        }}
      >
        <ThemedText typo="label" color="primary">
          {t('calendar.addNoteAttach')}
        </ThemedText>
      </Pressable>
    </View>
  );
}
