import { Pressable, View } from 'react-native';
import Animated, { FadeIn, Layout } from 'react-native-reanimated';
import { Check, ChevronRight } from 'lucide-react-native';
import { router } from 'expo-router';

import { ProgressBar } from '@/components/ui/ProgressBar';
import { ThemedText } from '@/components/ui/ThemedText';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { HomeTodo } from '@/data/home-dummy';

type Props = {
  todos: HomeTodo[];
  onToggle: (id: string) => void;
};

export function TodoCard({ todos, onToggle }: Props) {
  const { theme } = useTheme();
  const { t } = useI18n();
  const done = todos.filter((x) => x.done).length;
  const total = todos.length;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.surface,
        borderRadius: 22,
        padding: 14,
        gap: 10,
        ...theme.shadow.card,
      }}
    >
      <Pressable
        onPress={() => router.push('/plans')}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: '#E4EBE0',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check size={14} color={theme.colors.primaryDeep} strokeWidth={2.5} />
          </View>
          <ThemedText typo="label" style={{ fontSize: 14 }}>
            {t('home.todoTitle')}
          </ThemedText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <ThemedText typo="caption" color="secondary">
            {t('home.todoProgress', { done, total })}
          </ThemedText>
          <ChevronRight size={15} color={theme.colors.inkTertiary} />
        </View>
      </Pressable>

      <ProgressBar value={done} max={Math.max(total, 1)} height={5} />

      <View style={{ gap: 8 }}>
        {todos.slice(0, 3).map((todo) => (
          <Animated.View key={todo.id} layout={Layout.springify()} entering={FadeIn.duration(160)}>
            <Pressable
              onPress={() => onToggle(todo.id)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  borderWidth: 1.5,
                  borderColor: todo.done ? theme.colors.primaryDeep : theme.colors.borderStrong,
                  backgroundColor: todo.done ? theme.colors.primary : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {todo.done ? <Check size={11} color={theme.colors.ink} strokeWidth={3} /> : null}
              </View>
              <ThemedText
                typo="body"
                color={todo.done ? 'tertiary' : 'ink'}
                style={[
                  { fontSize: 13, flex: 1 },
                  todo.done ? { textDecorationLine: 'line-through' } : null,
                ]}
                numberOfLines={1}
              >
                {todo.title}
              </ThemedText>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}
