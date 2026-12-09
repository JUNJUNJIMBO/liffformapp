import { Pressable, View } from 'react-native';
import { Gift, PiggyBank } from 'lucide-react-native';

import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useSavings } from '@/context/SavingsContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  compact?: boolean;
};

export function PiggyBankCard({ compact = false }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { ready, state, progress, addDeposit, lastReward, clearLastReward } = useSavings();

  if (!ready || !state) return null;

  const pct = Math.round(progress * 100);
  const next = state.milestones.find((m) => !m.claimed);
  const rewardLabel = (id: string, fallback: string) => {
    if (id === 'm25') return t('savings.reward.coin');
    if (id === 'm50') return t('savings.reward.bow');
    if (id === 'm75') return t('savings.reward.badge');
    if (id === 'm100') return t('savings.reward.sparkle');
    return fallback;
  };
  const goalLabel = t('savings.goalLabel');

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: theme.colors.border,
        ...theme.shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <PiggyBank size={16} color={theme.colors.primaryDeep} strokeWidth={1.8} />
        <ThemedText typo="label">{t('savings.title')}</ThemedText>
      </View>

      <ThemedText typo="body" style={{ fontSize: 15 }}>
        {t('savings.goal', { label: goalLabel })}
      </ThemedText>

      <View
        style={{
          height: compact ? 56 : 72,
          borderRadius: 18,
          backgroundColor: theme.colors.surfaceMuted,
          overflow: 'hidden',
          justifyContent: 'flex-end',
        }}
      >
        <View
          style={{
            height: `${Math.max(8, pct)}%`,
            backgroundColor: theme.colors.primarySoft,
            borderTopWidth: 2,
            borderTopColor: theme.colors.primary,
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ThemedText typo="title">{pct}%</ThemedText>
        </View>
      </View>

      <ProgressBar value={state.savedAmount} max={state.goalAmount} height={8} />

      <ThemedText typo="caption" color="secondary">
        {t('savings.amount', {
          saved: `${state.currency}${state.savedAmount.toLocaleString()}`,
          goal: `${state.currency}${state.goalAmount.toLocaleString()}`,
        })}
      </ThemedText>

      {next ? (
        <ThemedText typo="caption" color="tertiary">
          {t('savings.nextReward', {
            reward: rewardLabel(next.id, next.rewardName),
            at: Math.round(next.at * 100),
          })}
        </ThemedText>
      ) : (
        <ThemedText typo="caption" color="secondary">
          {t('savings.allClaimed')}
        </ThemedText>
      )}

      {lastReward ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            padding: 10,
            borderRadius: 14,
            backgroundColor: theme.colors.primarySoft,
          }}
        >
          <Gift size={16} color={theme.colors.primaryDeep} strokeWidth={1.8} />
          <ThemedText typo="body" style={{ flex: 1, fontSize: 13 }}>
            {t('savings.rewardStub', {
              reward: rewardLabel(lastReward.id, lastReward.rewardName),
            })}
          </ThemedText>
          <Pressable onPress={clearLastReward} accessibilityRole="button">
            <ThemedText typo="label">{t('savings.dismiss')}</ThemedText>
          </Pressable>
        </View>
      ) : null}

      {!compact ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {[1000, 3000, 5000].map((amount) => (
            <Pressable
              key={amount}
              onPress={() => addDeposit(amount)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 10,
                borderRadius: 14,
                backgroundColor: theme.colors.primarySoft,
              }}
            >
              <ThemedText typo="label">
                {t('savings.deposit', { amount: `${state.currency}${amount.toLocaleString()}` })}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      ) : (
        <Pressable
          onPress={() => addDeposit(3000)}
          style={{
            alignItems: 'center',
            paddingVertical: 10,
            borderRadius: 14,
            backgroundColor: theme.colors.primarySoft,
          }}
        >
          <ThemedText typo="label">
            {t('savings.deposit', { amount: `${state.currency}3,000` })}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}
