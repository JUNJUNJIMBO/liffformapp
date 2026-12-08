import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';

import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { FURNITURE_CATALOG } from '@/data/furniture';
import { useRoomDecor } from '@/context/RoomDecorContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function EditRoomScreen() {
  const { theme } = useTheme();
  const { locale, t } = useI18n();
  const { placed, toggle, isPlaced } = useRoomDecor();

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
            {t('room.subtitle')}
          </ThemedText>
          <ThemedText typo="caption" color="tertiary">
            {t('room.hint', { count: placed.length })}
          </ThemedText>

          <View style={{ gap: 10 }}>
            {FURNITURE_CATALOG.map((item) => {
              const active = isPlaced(item.id);
              const label = locale === 'ja' ? item.nameJa : item.nameEn;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => toggle(item.id)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    backgroundColor: theme.colors.surface,
                    borderRadius: 18,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    borderWidth: 1.5,
                    borderColor: active ? theme.colors.primaryDeep : theme.colors.border,
                    ...theme.shadow.soft,
                  }}
                >
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: active ? theme.colors.primary : theme.colors.surfaceMuted,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: active ? theme.colors.primaryDeep : theme.colors.border,
                    }}
                  >
                    {active ? <Check size={14} color={theme.colors.ink} strokeWidth={2.5} /> : null}
                  </View>
                  <ThemedText typo="label" style={{ flex: 1 }}>
                    {label}
                  </ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {active ? t('room.on') : t('room.off')}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
