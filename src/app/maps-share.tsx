import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCalendar } from '@/calendar/store/CalendarContext';
import { occurrencesForDay } from '@/calendar/utils/recurrence';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { useSaves } from '@/context/SavesContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import { detectMapsPlace, formatPlaceNote, type DetectedPlace } from '@/lib/maps-share';

export default function MapsShareScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { addFromUrl } = useSaves();
  const { events, focusDayKey, appendEventNote } = useCalendar();
  const [text, setText] = useState('');
  const [place, setPlace] = useState<DetectedPlace | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const dayEvent = useMemo(() => {
    const occ = occurrencesForDay(events, focusDayKey);
    if (!occ.length) return null;
    return events.find((e) => e.id === occ[0].eventId) ?? null;
  }, [events, focusDayKey]);

  const onDetect = () => {
    setNote(null);
    const found = detectMapsPlace(text);
    if (!found) {
      setPlace(null);
      setNote(t('mapsShare.none'));
      return;
    }
    setPlace(found);
    setNote(t('mapsShare.detected', { name: found.name }));
  };

  const onSave = async () => {
    if (!place) return;
    setNote(null);
    await addFromUrl(place.url, {
      title: place.name,
      note: `Maps · ${place.provider}`,
      via: 'manual',
    });
    setNote(t('mapsShare.saved'));
  };

  const onAttach = () => {
    if (!place) return;
    if (!dayEvent) {
      setNote(t('mapsShare.noEvent'));
      return;
    }
    appendEventNote(dayEvent.id, formatPlaceNote(place));
    setNote(t('mapsShare.attached', { title: dayEvent.title }));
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
            {t('mapsShare.subtitle')}
          </ThemedText>

          <Card>
            <View style={{ gap: theme.spacing.sm }}>
              <ThemedText typo="title">{t('mapsShare.paste')}</ThemedText>
              <TextInput
                value={text}
                onChangeText={setText}
                multiline
                placeholder="https://maps.google.com/…"
                placeholderTextColor={theme.colors.inkTertiary}
                autoCapitalize="none"
                autoCorrect={false}
                style={{
                  minHeight: 96,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.md,
                  color: theme.colors.ink,
                  backgroundColor: theme.colors.surfaceMuted,
                  textAlignVertical: 'top',
                }}
              />
              <Button label={t('mapsShare.detect')} onPress={onDetect} />
              <Button
                label={t('mapsShare.clear')}
                variant="ghost"
                onPress={() => {
                  setText('');
                  setPlace(null);
                  setNote(null);
                }}
              />
            </View>
          </Card>

          {place ? (
            <Card>
              <View style={{ gap: theme.spacing.sm }}>
                <ThemedText typo="label">{place.name}</ThemedText>
                <ThemedText typo="caption" color="tertiary">
                  {place.url}
                </ThemedText>
                <Button label={t('mapsShare.saveLibrary')} variant="secondary" onPress={() => void onSave()} />
                <Button label={t('mapsShare.attachEvent')} onPress={onAttach} />
              </View>
            </Card>
          ) : null}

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
