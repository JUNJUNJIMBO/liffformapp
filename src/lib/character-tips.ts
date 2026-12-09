import type { MessageKey } from '@/i18n/locales/ja';
import type { MoodId } from '@/types/diary';
import type { VitalityBand } from '@/types/vitality';

export type CharacterTip = {
  id: string;
  key: MessageKey;
  vars?: Record<string, string | number>;
};

type TipInput = {
  loginStreak: number;
  todoStreak: number;
  vitalityBand: VitalityBand;
  todayMood?: MoodId | null;
  lowActivity: boolean;
  unfinishedTodos: number;
  /** Subscription due tomorrow (day-before tip). */
  subscriptionDueTomorrow?: string | null;
  /** Subscription due today. */
  subscriptionDueToday?: string | null;
  /** Unread saved-for-later digest suggestion. */
  unreadDigest?: { count: number; minutes: number; title: string } | null;
  /** Today’s calendar event count → morning busy tip. */
  calendarBusy?: 'calm' | 'normal' | 'busy' | null;
  /** Wishlist price-drop tip. */
  priceDrop?: { name: string; from: string; to: string } | null;
};

/** Lightweight in-app tips as a stepping stone toward push notifications. */
export function buildCharacterTips(input: TipInput): CharacterTip[] {
  const tips: CharacterTip[] = [];

  if (input.unfinishedTodos > 0) {
    tips.push({
      id: 'todo-pending',
      key: 'tips.todoPending',
      vars: { count: input.unfinishedTodos },
    });
  } else {
    tips.push({
      id: 'todo-clear',
      key: 'tips.todoClear',
    });
  }

  if (input.lowActivity) {
    tips.push({
      id: 'steps',
      key: 'tips.steps',
    });
  }

  if (input.loginStreak >= 2) {
    tips.push({
      id: 'login-streak',
      key: 'tips.loginStreak',
      vars: { days: input.loginStreak },
    });
  } else {
    tips.push({
      id: 'login-start',
      key: 'tips.loginStart',
    });
  }

  if (input.todoStreak >= 2) {
    tips.push({
      id: 'todo-streak',
      key: 'tips.todoStreak',
      vars: { days: input.todoStreak },
    });
  }

  if (input.todayMood === 'tired' || input.todayMood === 'low') {
    tips.push({
      id: 'mood-care',
      key: 'tips.moodCare',
    });
  } else if (input.todayMood === 'great' || input.todayMood === 'good') {
    tips.push({
      id: 'mood-good',
      key: 'tips.moodGood',
    });
  } else if (!input.todayMood) {
    tips.push({
      id: 'mood-ask',
      key: 'tips.moodAsk',
    });
  }

  if (input.vitalityBand === 'tired') {
    tips.push({
      id: 'vitality-tired',
      key: 'tips.vitalityTired',
    });
  }

  if (input.calendarBusy === 'busy') {
    tips.unshift({ id: 'cal-busy', key: 'tips.calendarBusy' });
  } else if (input.calendarBusy === 'calm') {
    tips.unshift({ id: 'cal-calm', key: 'tips.calendarCalm' });
  } else if (input.calendarBusy === 'normal') {
    tips.unshift({ id: 'cal-normal', key: 'tips.calendarNormal' });
  }

  if (input.subscriptionDueTomorrow) {
    tips.unshift({
      id: 'sub-tomorrow',
      key: 'tips.subTomorrow',
      vars: { name: input.subscriptionDueTomorrow },
    });
  } else if (input.subscriptionDueToday) {
    tips.unshift({
      id: 'sub-today',
      key: 'tips.subToday',
      vars: { name: input.subscriptionDueToday },
    });
  }

  if (input.unreadDigest && input.unreadDigest.count > 0) {
    tips.unshift({
      id: 'unread-digest',
      key: 'tips.unreadDigest',
      vars: {
        count: input.unreadDigest.count,
        minutes: input.unreadDigest.minutes,
        title: input.unreadDigest.title,
      },
    });
  }

  // Fresh price drops win the speech bubble over quieter tips.
  if (input.priceDrop) {
    tips.unshift({
      id: 'price-drop',
      key: 'tips.priceDrop',
      vars: input.priceDrop,
    });
  }

  return tips.slice(0, 5);
}
