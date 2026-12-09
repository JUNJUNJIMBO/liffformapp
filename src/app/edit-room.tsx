import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Lock } from 'lucide-react-native';

import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { ThemedText } from '@/components/ui/ThemedText';
import { FURNITURE_CATALOG, WALL_PRESETS } from '@/data/furniture';
import { useRoomDecor } from '@/context/RoomDecorContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export default function EditRoomScreen() {
  const { theme } = useTheme();
  const { locale, t } = useI18n();
  const {
    placed,
    wallId,
    toggle,
    setWall,
    isPlaced,
    isFurnitureUnlocked,
    isWallUnlocked,
  } = useRoomDecor();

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

          <ThemedText typo="label" color="tertiary">
            {t('room.walls')}
          </ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {WALL_PRESETS.map((wall) => {
              const unlocked = isWallUnlocked(wall);
              const active = wallId === wall.id;
              const label = locale === 'ja' ? wall.nameJa : wall.nameEn;
              return (
                <Pressable
                  key={wall.id}
                  disabled={!unlocked}
                  onPress={() => setWall(wall.id)}
                  style={{
                    width: '47%',
                    gap: 8,
                    padding: 12,
                    borderRadius: theme.radii.lg,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1.5,
                    borderColor: active ? theme.colors.primaryDeep : theme.colors.border,
                    opacity: unlocked ? 1 : 0.5,
                    ...theme.shadow.soft,
                  }}
                >
                  <View
                    style={{
                      height: 36,
                      borderRadius: theme.radii.md,
                      backgroundColor: theme.colors.stage,
                      overflow: 'hidden',
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: wall.tint,
                      }}
                    />
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {!unlocked ? (
                      <Lock size={12} color={theme.colors.inkTertiary} strokeWidth={1.8} />
                    ) : active ? (
                      <Check size={12} color={theme.colors.primaryDeep} strokeWidth={2.4} />
                    ) : null}
                    <ThemedText typo="caption">{label}</ThemedText>
                  </View>
                  {!unlocked ? (
                    <ThemedText typo="caption" color="tertiary">
                      {t('room.lockedHint')}
                    </ThemedText>
                  ) : null}
                </Pressable>
              );
            })}
          </View>

          <ThemedText typo="label" color="tertiary">
            {t('room.furniture')}
          </ThemedText>
          <View style={{ gap: 10 }}>
            {FURNITURE_CATALOG.map((item) => {
              const unlocked = isFurnitureUnlocked(item);
              const active = isPlaced(item.id);
              const label = locale === 'ja' ? item.nameJa : item.nameEn;
              return (
                <Pressable
                  key={item.id}
                  disabled={!unlocked}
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
                    opacity: unlocked ? 1 : 0.5,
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
                    {!unlocked ? (
                      <Lock size={12} color={theme.colors.inkTertiary} strokeWidth={1.8} />
                    ) : active ? (
                      <Check size={14} color={theme.colors.ink} strokeWidth={2.5} />
                    ) : null}
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <ThemedText typo="label">{label}</ThemedText>
                    {!unlocked ? (
                      <ThemedText typo="caption" color="tertiary">
                        {t('room.lockedHint')}
                      </ThemedText>
                    ) : null}
                  </View>
                  <ThemedText typo="caption" color="tertiary">
                    {!unlocked ? t('room.locked') : active ? t('room.on') : t('room.off')}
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
