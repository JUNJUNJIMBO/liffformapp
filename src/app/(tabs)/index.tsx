import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CharacterRoom } from '@/components/home/CharacterRoom';
import { HomeHeader } from '@/components/home/HomeHeader';
import { MoodCard, type HomeMood } from '@/components/home/MoodCard';
import { SavedContentSection } from '@/components/home/SavedContentSection';
import { TodoCard } from '@/components/home/TodoCard';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import {
  DUMMY_MISSIONS_DONE,
  DUMMY_MISSIONS_TOTAL,
  DUMMY_SAVED,
  DUMMY_STEP_GOAL,
  DUMMY_STEPS,
  DUMMY_TODOS,
  type HomeTodo,
} from '@/data/home-dummy';
import { useTheme } from '@/design/ThemeProvider';
import { useI18n } from '@/i18n';
import type { MessageKey } from '@/i18n/locales/ja';

function greetingKey(hour: number): MessageKey {
  if (hour < 5) return 'home.greetingNight';
  if (hour < 11) return 'home.greetingMorning';
  if (hour < 17) return 'home.greetingAfternoon';
  if (hour < 22) return 'home.greetingEvening';
  return 'home.greetingNight';
}

function speechFor(hour: number, tapped: boolean, mood: HomeMood): MessageKey {
  if (tapped) return 'home.speech.tap';
  if (mood === 'tired') return 'home.speech.rest';
  if (mood === 'great' || mood === 'good') return 'home.speech.happy';
  if (hour >= 6 && hour < 17) return 'home.speech.weather';
  return 'home.speech.default';
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const [todos, setTodos] = useState<HomeTodo[]>(DUMMY_TODOS);
  const [mood, setMood] = useState<HomeMood>('great');
  const [tapped, setTapped] = useState(false);

  const hour = useMemo(() => new Date().getHours(), []);

  const toggleTodo = (id: string) => {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)));
    setTapped(true);
  };

  return (
    <PatternBackdrop>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: theme.spacing.xxl + 78,
            gap: 16,
          }}
          showsVerticalScrollIndicator={false}
        >
          <HomeHeader
            greeting={`${t(greetingKey(hour))}!`}
            subtitle={`${t(hour < 17 ? 'home.subtitleGreat' : 'home.subtitleLovely')} ✨`}
          />

          <CharacterRoom
            speech={t(speechFor(hour, tapped, mood))}
            steps={DUMMY_STEPS}
            stepGoal={DUMMY_STEP_GOAL}
            missionsDone={DUMMY_MISSIONS_DONE}
            missionsTotal={DUMMY_MISSIONS_TOTAL}
            onTapCharacter={() => setTapped(true)}
          />

          <SavedContentSection items={DUMMY_SAVED} />

          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'stretch' }}>
            <TodoCard todos={todos} onToggle={toggleTodo} />
            <MoodCard value={mood} onChange={setMood} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </PatternBackdrop>
  );
}
