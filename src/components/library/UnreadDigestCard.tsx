import { Pressable, View } from 'react-native';
import { BookOpen, Clock } from 'lucide-react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/ui/ThemedText';
import { useLibrary } from '@/context/LibraryContext';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';

export function UnreadDigestCard() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { unread, digest, markRead, ready } = useLibrary();

  if (!ready || !digest) return null;

  return (
    <View
      style={{
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: theme.colors.primary,
        ...theme.shadow.card,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <BookOpen size={16} color={theme.colors.primaryDeep} strokeWidth={1.8} />
        <ThemedText typo="label">{t('digest.title')}</ThemedText>
      </View>
      <ThemedText typo="body" style={{ fontSize: 15 }}>
        {t('digest.suggest', {
          count: unread.length,
          minutes: digest.minutes,
          title: digest.title,
        })}
      </ThemedText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Clock size={14} color={theme.colors.inkTertiary} strokeWidth={1.8} />
        <ThemedText typo="caption" color="tertiary">
          {t('digest.minutes', { minutes: digest.minutes })} · {digest.category}
        </ThemedText>
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          onPress={() => markRead(digest.id)}
          style={{
            flex: 1,
            alignItems: 'center',
            paddingVertical: 10,
            borderRadius: 14,
            backgroundColor: theme.colors.primarySoft,
          }}
        >
          <ThemedText typo="label">{t('digest.markRead')}</ThemedText>
        </Pressable>
        <Pressable
          onPress={() => router.push('/library')}
          style={{
            flex: 1,
            alignItems: 'center',
            paddingVertical: 10,
            borderRadius: 14,
            backgroundColor: theme.colors.surfaceMuted,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <ThemedText typo="label">{t('digest.openLibrary')}</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}
