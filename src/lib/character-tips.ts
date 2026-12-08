import type { MoodId } from '@/types/diary';
import type { VitalityBand } from '@/types/vitality';

export type CharacterTip = {
  id: string;
  text: string;
};

type TipInput = {
  loginStreak: number;
  todoStreak: number;
  vitalityBand: VitalityBand;
  todayMood?: MoodId | null;
  lowActivity: boolean;
  unfinishedTodos: number;
};

/** Lightweight in-app tips as a stepping stone toward push notifications. */
export function buildCharacterTips(input: TipInput): CharacterTip[] {
  const tips: CharacterTip[] = [];

  if (input.unfinishedTodos > 0) {
    tips.push({
      id: 'todo-pending',
      text: `未完了の ToDo が ${input.unfinishedTodos} 件あるよ。1つだけ片づける？`,
    });
  } else {
    tips.push({
      id: 'todo-clear',
      text: '今日の ToDo はスッキリ。新しいことを1つ書いてみてもいいね。',
    });
  }

  if (input.lowActivity) {
    tips.push({
      id: 'steps',
      text: '今日はまだ歩数が少なめ。短いお散歩でも元気が戻るよ。',
    });
  }

  if (input.loginStreak >= 2) {
    tips.push({
      id: 'login-streak',
      text: `ログイン ${input.loginStreak} 日連続！このまま続けるとボーナスがあるよ。`,
    });
  } else {
    tips.push({
      id: 'login-start',
      text: '毎日会いに来てくれると、ストリークが伸びていくよ。',
    });
  }

  if (input.todoStreak >= 2) {
    tips.push({
      id: 'todo-streak',
      text: `ToDo 連続 ${input.todoStreak} 日。継続バッジまであともう少し！`,
    });
  }

  if (input.todayMood === 'tired' || input.todayMood === 'low') {
    tips.push({
      id: 'mood-care',
      text: '今日は無理しない日でも大丈夫。記録してくれてありがとう。',
    });
  } else if (input.todayMood === 'great' || input.todayMood === 'good') {
    tips.push({
      id: 'mood-good',
      text: '調子よさそう！その気分、来週のまとめでも報告するね。',
    });
  } else if (!input.todayMood) {
    tips.push({
      id: 'mood-ask',
      text: 'いまの気分、1タップで教えてくれる？週次レポートに使うよ。',
    });
  }

  if (input.vitalityBand === 'tired') {
    tips.push({
      id: 'vitality-tired',
      text: 'ちょっとお疲れ気味。夜更かしを減らすと元気が出やすいよ。',
    });
  }

  return tips.slice(0, 4);
}
