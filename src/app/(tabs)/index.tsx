import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CareLogCard } from '@/components/home/CareLogCard';
import { CharacterRoom } from '@/components/home/CharacterRoom';
import { HomeHeader } from '@/components/home/HomeHeader';
import { MoodCard, type HomeMood } from '@/components/home/MoodCard';
import { PiggyBankCard } from '@/components/home/PiggyBankCard';
import { SavedContentSection } from '@/components/home/SavedContentSection';
import { TodoCard } from '@/components/home/TodoCard';
import { PatternBackdrop } from '@/components/ui/PatternBackdrop';
import { useCalendar } from '@/calendar/store/CalendarContext';
import { busyStateFromEventCount } from '@/calendar/utils/busyState';
import { occurrencesForDay } from '@/calendar/utils/recurrence';
import { toDayKey } from '@/calendar/utils/dates';
import { useCareLog } from '@/context/CareLogContext';
import { useDiary } from '@/context/DiaryContext';
import { useLibrary } from '@/context/LibraryContext';
import { useStreak } from '@/context/StreakContext';
import { useSubscriptions } from '@/context/SubscriptionContext';
import { useVitality } from '@/context/VitalityContext';
import { useWishlist } from '@/context/WishlistContext';
import { UnreadDigestCard } from '@/components/library/UnreadDigestCard';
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
import { buildCharacterTips } from '@/lib/character-tips';
import { scheduleCharacterTipNotification } from '@/lib/local-notifications';

function greetingKey(hour: number): MessageKey {
  if (hour < 5) return 'home.greetingNight';
  if (hour < 11) return 'home.greetingMorning';
  if (hour < 17) return 'home.greetingAfternoon';
  if (hour < 22) return 'home.greetingEvening';
  return 'home.greetingNight';
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const { t } = useI18n();
  const { loginStreak, todoStreak } = useStreak();
  const { vitality } = useVitality();
  const { todayEntry } = useDiary();
  const { dueTomorrow, dueToday } = useSubscriptions();
  const { digest, unread } = useLibrary();
  const { meals, mealGoal, water, waterGoal, feedMeal, feedWater } = useCareLog();
  const { events: calEvents, ready: calReady } = useCalendar();
  const { lastDrops } = useWishlist();
  const [todos, setTodos] = useState<HomeTodo[]>(DUMMY_TODOS);
  const [mood, setMood] = useState<HomeMood>('great');
  const [tappedUntil, setTappedUntil] = useState(0);
  const [tipIndex, setTipIndex] = useState(0);
  const [feedSpeech, setFeedSpeech] = useState<'meal' | 'water' | null>(null);

  const hour = useMemo(() => new Date().getHours(), []);
  const unfinished = todos.filter((x) => !x.done).length;

  const calendarBusy = useMemo(() => {
    if (!calReady) return null;
    return busyStateFromEventCount(occurrencesForDay(calEvents, toDayKey()).length);
  }, [calReady, calEvents]);

  const priceDrop = useMemo(() => {
    const top = lastDrops[0];
    if (!top) return null;
    return {
      name: top.titleKey ? t(top.titleKey) : top.title,
      from: top.from.toLocaleString(),
      to: top.to.toLocaleString(),
    };
  }, [lastDrops, t]);

  const tips = useMemo(
    () =>
      buildCharacterTips({
        loginStreak,
        todoStreak,
        vitalityBand: vitality.band,
        todayMood: todayEntry?.mood ?? (mood === 'okay' ? 'ok' : mood),
        lowActivity: DUMMY_STEPS < DUMMY_STEP_GOAL * 0.5 || vitality.lowActivity,
        unfinishedTodos: unfinished,
        subscriptionDueTomorrow: dueTomorrow[0]?.name ?? null,
        subscriptionDueToday: dueToday[0]?.name ?? null,
        unreadDigest: digest
          ? { count: unread.length, minutes: digest.minutes, title: digest.title }
          : null,
        calendarBusy,
        priceDrop,
      }),
    [
      calendarBusy,
      digest,
      dueToday,
      dueTomorrow,
      loginStreak,
      mood,
      priceDrop,
      todayEntry?.mood,
      todoStreak,
      unfinished,
      unread.length,
      vitality.band,
      vitality.lowActivity,
    ],
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTipIndex((i) => (tips.length ? (i + 1) % tips.length : 0));
    }, 9000);
    return () => clearInterval(id);
  }, [tips.length]);

  useEffect(() => {
    if (!tips.length) return;
    const tip = tips[0];
    const body = t(tip.key, tip.vars);
    void scheduleCharacterTipNotification(body, 50);
    // Schedule once per tip identity, not on every tips array recreate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tips[0]?.id, t]);

  useEffect(() => {
    if (!tappedUntil) return;
    const wait = Math.max(0, tappedUntil - Date.now());
    const id = setTimeout(() => setTappedUntil(0), wait);
    return () => clearTimeout(id);
  }, [tappedUntil]);

  useEffect(() => {
    if (!feedSpeech) return;
    const id = setTimeout(() => setFeedSpeech(null), 3200);
    return () => clearTimeout(id);
  }, [feedSpeech]);

  const speech = useMemo(() => {
    if (feedSpeech === 'meal') return t('care.speechMeal');
    if (feedSpeech === 'water') return t('care.speechWater');
    if (tappedUntil) return t('home.speech.tap');
    const tip = tips[tipIndex % Math.max(tips.length, 1)];
    if (tip) return t(tip.key, tip.vars);
    if (mood === 'tired') return t('home.speech.rest');
    if (mood === 'great' || mood === 'good') return t('home.speech.happy');
    if (hour >= 6 && hour < 17) return t('home.speech.weather');
    return t('home.speech.default');
  }, [feedSpeech, hour, mood, t, tappedUntil, tipIndex, tips]);

  const toggleTodo = (id: string) => {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)));
    setTappedUntil(Date.now() + 3500);
  };

  const onFeedMeal = () => {
    feedMeal();
    setFeedSpeech('meal');
    setTappedUntil(Date.now() + 3200);
  };

  const onFeedWater = () => {
    feedWater();
    setFeedSpeech('water');
    setTappedUntil(Date.now() + 3200);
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
            speech={speech}
            steps={DUMMY_STEPS}
            stepGoal={DUMMY_STEP_GOAL}
            missionsDone={DUMMY_MISSIONS_DONE}
            missionsTotal={DUMMY_MISSIONS_TOTAL}
            meals={meals}
            mealGoal={mealGoal}
            water={water}
            waterGoal={waterGoal}
            onTapCharacter={() => setTappedUntil(Date.now() + 3500)}
            onFeedMeal={onFeedMeal}
            onFeedWater={onFeedWater}
          />

          <CareLogCard />
          <PiggyBankCard compact />
          <UnreadDigestCard />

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
