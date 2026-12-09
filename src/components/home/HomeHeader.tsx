import { Pressable, View } from 'react-native';
import { Settings } from 'lucide-react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

type Props = {
  greeting: string;
  subtitle: string;
};

export function HomeHeader({ greeting, subtitle }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm + 4,
        paddingHorizontal: 2,
      }}
    >
      <Pressable
        onPress={() => router.push('/me')}
        accessibilityLabel={t('nav.me')}
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          backgroundColor: '#E8D5C8',
          borderWidth: 2,
          borderColor: theme.colors.surface,
          overflow: 'hidden',
          ...theme.shadow.soft,
        }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: '#E2C4B4',
            alignItems: 'center',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: '#F4E7DC',
              marginBottom: 4,
            }}
          />
        </View>
      </Pressable>

      <View style={{ flex: 1, gap: 2 }}>
        <ThemedText
          typo="greeting"
          style={{ fontSize: 26, lineHeight: 32, letterSpacing: -0.5 }}
        >
          {greeting}
        </ThemedText>
        <ThemedText typo="subtitle" color="secondary" style={{ fontSize: 15 }}>
          {subtitle}
        </ThemedText>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('home.settings')}
        onPress={() => router.push('/me')}
        hitSlop={8}
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Settings size={22} color={theme.colors.ink} strokeWidth={1.6} />
      </Pressable>
    </View>
  );
}
