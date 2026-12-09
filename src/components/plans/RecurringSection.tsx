import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Check, RefreshCw, Trash2 } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { ThemedText } from '@/components/ui/ThemedText';
import { useRecurring } from '@/context/RecurringContext';
import { daysUntil } from '@/lib/recurring';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';
import type { RecurringKind } from '@/types/recurring';

const PRESETS: { kind: RecurringKind; days: number; titleKey: MessageKey }[] = [
  { kind: 'toothbrush', days: 90, titleKey: 'recurring.preset.toothbrush' },
  { kind: 'ac', days: 180, titleKey: 'recurring.preset.ac' },
  { kind: 'haircut', days: 45, titleKey: 'recurring.preset.haircut' },
];

export function RecurringSection() {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const { tasks, markDone, addTask, removeTask, ready } = useRecurring();
  const [customTitle, setCustomTitle] = useState('');
  const [customDays, setCustomDays] = useState('30');

  const formatDue = (nextDueAt: string) => {
    const days = daysUntil(nextDueAt);
    if (days < 0) return t('recurring.overdue', { days: Math.abs(days) });
    if (days === 0) return t('recurring.dueToday');
    if (days === 1) return t('recurring.dueTomorrow');
    return t('recurring.dueIn', { days });
  };

  const addPreset = (kind: RecurringKind, days: number, titleKey: MessageKey) => {
    if (tasks.some((x) => x.kind === kind && kind !== 'custom')) return;
    addTask({ title: t(titleKey), kind, intervalDays: days });
  };

  const addCustom = () => {
    const days = Number(customDays);
    if (!customTitle.trim() || !Number.isFinite(days) || days < 1) return;
    addTask({ title: customTitle, kind: 'custom', intervalDays: Math.floor(days) });
    setCustomTitle('');
    setCustomDays('30');
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <RefreshCw size={16} color={theme.colors.inkSecondary} strokeWidth={1.8} />
        <ThemedText typo="title" style={{ fontSize: 18 }}>
          {t('recurring.title')}
        </ThemedText>
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('recurring.subtitle')}
      </ThemedText>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PRESETS.map((p) => (
          <Pressable
            key={p.kind}
            onPress={() => addPreset(p.kind, p.days, p.titleKey)}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
              backgroundColor: theme.colors.surface,
              borderWidth: 1,
              borderColor: theme.colors.border,
              ...theme.shadow.soft,
            }}
          >
            <ThemedText typo="caption">
              + {t(p.titleKey)} · {t('recurring.everyDays', { days: p.days })}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <View
        style={{
          backgroundColor: theme.colors.surface,
          borderRadius: 22,
          padding: 14,
          gap: 10,
          ...theme.shadow.card,
        }}
      >
        <TextInput
          value={customTitle}
          onChangeText={setCustomTitle}
          placeholder={t('recurring.customTitle')}
          placeholderTextColor={theme.colors.inkTertiary}
          style={{
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: 14,
            paddingHorizontal: 12,
            paddingVertical: 10,
            color: theme.colors.ink,
            fontFamily: theme.fonts.regular,
          }}
        />
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextInput
            value={customDays}
            onChangeText={setCustomDays}
            keyboardType="number-pad"
            placeholder="30"
            placeholderTextColor={theme.colors.inkTertiary}
            style={{
              width: 88,
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: 14,
              paddingHorizontal: 12,
              paddingVertical: 10,
              color: theme.colors.ink,
              fontFamily: theme.fonts.regular,
            }}
          />
          <ThemedText typo="caption" color="secondary" style={{ flex: 1 }}>
            {t('recurring.daysUnit')}
          </ThemedText>
          <Button label={t('recurring.add')} onPress={addCustom} disabled={!customTitle.trim()} />
        </View>
      </View>

      {!ready ? null : tasks.length === 0 ? (
        <OrbitEmptyState title={t('recurring.emptyTitle')} body={t('recurring.empty')} />
      ) : (
        tasks.map((task) => {
          const days = daysUntil(task.nextDueAt);
          const urgent = days <= 7;
          return (
            <View
              key={task.id}
              style={{
                backgroundColor: theme.colors.surface,
                borderRadius: 20,
                padding: 14,
                gap: 10,
                borderWidth: 1,
                borderColor: urgent ? theme.colors.accent : theme.colors.border,
                ...theme.shadow.soft,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                <View style={{ flex: 1, gap: 3 }}>
                  <ThemedText typo="label">{task.title}</ThemedText>
                  <ThemedText typo="caption" color="secondary">
                    {t('recurring.everyDays', { days: task.intervalDays })} · {formatDue(task.nextDueAt)}
                  </ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {t('recurring.nextDue', {
                      date: new Date(task.nextDueAt).toLocaleDateString(
                        locale === 'ja' ? 'ja-JP' : 'en-US',
                        { month: 'short', day: 'numeric' },
                      ),
                    })}
                  </ThemedText>
                </View>
                <Pressable onPress={() => removeTask(task.id)} hitSlop={8}>
                  <Trash2 size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
                </Pressable>
              </View>
              <Pressable
                onPress={() => markDone(task.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  paddingVertical: 10,
                  borderRadius: 14,
                  backgroundColor: theme.colors.primarySoft,
                }}
              >
                <Check size={16} color={theme.colors.primaryDeep} strokeWidth={2.4} />
                <ThemedText typo="label">{t('recurring.markDone')}</ThemedText>
              </Pressable>
            </View>
          );
        })
      )}
    </View>
  );
}
