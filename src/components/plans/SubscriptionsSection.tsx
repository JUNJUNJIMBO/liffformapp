import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { CreditCard, Trash2 } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { OrbitEmptyState } from '@/components/ui/OrbitEmptyState';
import { ThemedText } from '@/components/ui/ThemedText';
import { useSubscriptions } from '@/context/SubscriptionContext';
import { daysUntil } from '@/lib/recurring';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function SubscriptionsSection() {
  const { theme } = useTheme();
  const { t, locale } = useI18n();
  const { subscriptions, addSubscription, markPaid, removeSubscription, ready, dueTomorrow } =
    useSubscriptions();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [day, setDay] = useState('1');

  const submit = () => {
    addSubscription({
      name,
      amountLabel: amount,
      billingDay: Number(day) || 1,
    });
    setName('');
    setAmount('');
    setDay('1');
  };

  const dueLabel = (nextDueAt: string) => {
    const d = daysUntil(nextDueAt);
    if (d < 0) return t('subs.overdue', { days: Math.abs(d) });
    if (d === 0) return t('subs.dueToday');
    if (d === 1) return t('subs.dueTomorrow');
    return t('subs.dueIn', { days: d });
  };

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CreditCard size={16} color={theme.colors.inkSecondary} strokeWidth={1.8} />
        <ThemedText typo="title" style={{ fontSize: 18 }}>
          {t('subs.title')}
        </ThemedText>
      </View>
      <ThemedText typo="caption" color="secondary">
        {t('subs.subtitle')}
      </ThemedText>

      {dueTomorrow.length > 0 ? (
        <View
          style={{
            backgroundColor: theme.colors.accentSoft,
            borderRadius: 16,
            padding: 12,
            borderWidth: 1,
            borderColor: theme.colors.accent,
          }}
        >
          <ThemedText typo="label">
            {t('subs.tipBanner', { name: dueTomorrow[0].name })}
          </ThemedText>
        </View>
      ) : null}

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
          value={name}
          onChangeText={setName}
          placeholder={t('subs.namePlaceholder')}
          placeholderTextColor={theme.colors.inkTertiary}
          style={inputStyle(theme)}
        />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            value={amount}
            onChangeText={setAmount}
            placeholder={t('subs.amountPlaceholder')}
            placeholderTextColor={theme.colors.inkTertiary}
            style={[inputStyle(theme), { flex: 1 }]}
          />
          <TextInput
            value={day}
            onChangeText={setDay}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor={theme.colors.inkTertiary}
            style={[inputStyle(theme), { width: 72 }]}
          />
        </View>
        <ThemedText typo="caption" color="tertiary">
          {t('subs.billingDayHint')}
        </ThemedText>
        <Button label={t('subs.add')} onPress={submit} disabled={!name.trim()} />
      </View>

      {!ready ? null : subscriptions.length === 0 ? (
        <OrbitEmptyState title={t('subs.emptyTitle')} body={t('subs.empty')} />
      ) : (
        subscriptions.map((sub) => {
          const urgent = daysUntil(sub.nextDueAt) <= 1;
          return (
            <View
              key={sub.id}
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
                  <ThemedText typo="label">{sub.name}</ThemedText>
                  <ThemedText typo="caption" color="secondary">
                    {sub.amountLabel ? `${sub.amountLabel} · ` : ''}
                    {t('subs.everyMonth', { day: sub.billingDay })} · {dueLabel(sub.nextDueAt)}
                  </ThemedText>
                  <ThemedText typo="caption" color="tertiary">
                    {t('subs.nextDue', {
                      date: new Date(sub.nextDueAt).toLocaleDateString(
                        locale === 'ja' ? 'ja-JP' : 'en-US',
                        { month: 'short', day: 'numeric' },
                      ),
                    })}
                  </ThemedText>
                </View>
                <Pressable onPress={() => removeSubscription(sub.id)} hitSlop={8}>
                  <Trash2 size={16} color={theme.colors.inkTertiary} strokeWidth={1.8} />
                </Pressable>
              </View>
              <Pressable
                onPress={() => markPaid(sub.id)}
                style={{
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: 14,
                  backgroundColor: theme.colors.primarySoft,
                }}
              >
                <ThemedText typo="label">{t('subs.markPaid')}</ThemedText>
              </Pressable>
            </View>
          );
        })
      )}
    </View>
  );
}

function inputStyle(theme: ReturnType<typeof useTheme>['theme']) {
  return {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: theme.colors.ink,
    fontFamily: theme.fonts.regular,
  } as const;
}
