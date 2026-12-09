import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Switch, TextInput, View } from 'react-native';

import { AttachmentsPanel } from '@/calendar/components/AttachmentsPanel';
import { useCalendar } from '@/calendar/store/CalendarContext';
import type { CalendarEvent, RecurrenceRule } from '@/calendar/types';
import { combineDayAndTime, dayKeyFromIso, formatTime } from '@/calendar/utils/dates';
import { displayEventTitle } from '@/calendar/utils/display';
import { Button } from '@/components/ui/Button';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  visible: boolean;
  dayKey: string;
  editing?: CalendarEvent | null;
  onClose: () => void;
};

const RULES: Array<RecurrenceRule | 'none'> = ['none', 'daily', 'weekly', 'monthly', 'yearly'];

export function EventEditor({ visible, dayKey, editing, onClose }: Props) {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const { addEvent, updateEvent, deleteEvent, copyEvent, beginMove } = useCalendar();

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [rule, setRule] = useState<RecurrenceRule | 'none'>('none');
  const [hour, setHour] = useState(10);

  useEffect(() => {
    if (!visible) return;
    if (editing) {
      setTitle(displayEventTitle(editing.title, t));
      setNotes(editing.notes ?? '');
      setAllDay(editing.allDay);
      setRule(editing.recurrence?.rule ?? 'none');
      setHour(new Date(editing.startAt).getHours());
    } else {
      setTitle('');
      setNotes('');
      setAllDay(false);
      setRule('none');
      setHour(10);
    }
  }, [visible, editing, t]);

  const save = () => {
    const startAt = allDay ? combineDayAndTime(dayKey, 0, 0) : combineDayAndTime(dayKey, hour, 0);
    const endAt = allDay ? combineDayAndTime(dayKey, 23, 59) : combineDayAndTime(dayKey, hour + 1, 0);
    const draft = {
      title: title.trim() || t('calendar.untitled'),
      notes,
      startAt,
      endAt,
      allDay,
      recurrenceRule: rule,
    };
    if (editing) updateEvent(editing.id, draft);
    else addEvent(draft);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            backgroundColor: theme.colors.ink,
            opacity: 0.28,
          }}
        />
        <ScrollView
          style={{
            backgroundColor: theme.colors.surface,
            borderTopLeftRadius: theme.radii.xl,
            borderTopRightRadius: theme.radii.xl,
            maxHeight: '88%',
          }}
          contentContainerStyle={{
            padding: theme.spacing.lg,
            gap: theme.spacing.md,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedText typo="title">
            {editing ? t('calendar.editEvent') : t('calendar.addEvent')}
          </ThemedText>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t('calendar.titlePlaceholder')}
            placeholderTextColor={theme.colors.inkTertiary}
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              padding: theme.spacing.sm,
              color: theme.colors.ink,
              backgroundColor: theme.colors.surfaceMuted,
            }}
          />
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder={t('calendar.notesPlaceholder')}
            placeholderTextColor={theme.colors.inkTertiary}
            multiline
            style={{
              minHeight: 64,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              padding: theme.spacing.sm,
              color: theme.colors.ink,
              backgroundColor: theme.colors.surfaceMuted,
              textAlignVertical: 'top',
            }}
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <ThemedText typo="body">{t('calendar.allDay')}</ThemedText>
            <Switch
              value={allDay}
              onValueChange={setAllDay}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.surface}
            />
          </View>

          {!allDay ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {[9, 10, 11, 14, 16, 18].map((h) => (
                <Pressable
                  key={h}
                  onPress={() => setHour(h)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 6,
                    borderRadius: theme.radii.pill,
                    backgroundColor: hour === h ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                    borderWidth: 1,
                    borderColor: hour === h ? theme.colors.primary : theme.colors.border,
                  }}
                >
                  <ThemedText typo="caption">
                    {formatTime(combineDayAndTime(dayKey, h, 0), locale)}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          ) : null}

          <ThemedText typo="label">{t('calendar.recurrence')}</ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {RULES.map((r) => (
              <Pressable
                key={r}
                onPress={() => setRule(r)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: theme.radii.pill,
                  backgroundColor: rule === r ? theme.colors.primarySoft : theme.colors.surfaceMuted,
                  borderWidth: 1,
                  borderColor: rule === r ? theme.colors.primary : theme.colors.border,
                }}
              >
                <ThemedText typo="caption">{t(`calendar.rule.${r}`)}</ThemedText>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Button label={t('common.cancel')} variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label={t('common.save')} onPress={save} />
            </View>
          </View>

          {editing ? (
            <View style={{ gap: 8 }}>
              <AttachmentsPanel eventId={editing.id} />
              <Button
                label={t('calendar.copy')}
                variant="secondary"
                onPress={() => {
                  copyEvent(editing.id);
                  onClose();
                }}
              />
              <Button
                label={t('calendar.move')}
                variant="secondary"
                onPress={() => {
                  beginMove(editing.id);
                  onClose();
                }}
              />
              <Button
                label={t('calendar.delete')}
                variant="ghost"
                onPress={() => {
                  deleteEvent(editing.id);
                  onClose();
                }}
              />
              <ThemedText typo="caption" color="tertiary">
                {t('calendar.editingDay', { day: dayKeyFromIso(editing.startAt) })}
              </ThemedText>
            </View>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}
