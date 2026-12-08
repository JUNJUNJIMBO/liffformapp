import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Bell, Settings } from 'lucide-react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  dateLabel: string;
  greeting: string;
  subtitle: string;
};

export function HomeHeader({ dateLabel, greeting, subtitle }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <ThemedText typo="caption" color="tertiary">
        {dateLabel}
      </ThemedText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <Pressable
          onPress={() => router.push('/me')}
          accessibilityLabel={t('nav.me')}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: theme.colors.primarySoft,
            borderWidth: 1,
            borderColor: theme.colors.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: theme.colors.clay,
              opacity: 0.85,
            }}
          />
        </Pressable>

        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText typo="greeting">{greeting}</ThemedText>
          <ThemedText typo="subtitle" color="secondary">
            {subtitle}
          </ThemedText>
        </View>

        <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
          <IconHit
            label={t('home.notifications')}
            onPress={() => router.push('/me')}
            icon={<Bell size={20} color={theme.colors.ink} strokeWidth={1.75} />}
          />
          <IconHit
            label={t('home.settings')}
            onPress={() => router.push('/me')}
            icon={<Settings size={20} color={theme.colors.ink} strokeWidth={1.75} />}
          />
        </View>
      </View>
    </View>
  );
}

function IconHit({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.surface,
        borderWidth: 1,
        borderColor: theme.colors.border,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {icon}
    </Pressable>
  );
}
