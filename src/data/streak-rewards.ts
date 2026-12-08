import type { StreakMilestone } from '@/types/streak';

export const STREAK_MILESTONES: StreakMilestone[] = [
  {
    id: 'login-3',
    kind: 'login',
    days: 3,
    title: '3日ログイン',
    description: '3日連続でアプリを開く',
    rewardItemId: 'acc-watch',
  },
  {
    id: 'login-7',
    kind: 'login',
    days: 7,
    title: '7日ログイン',
    description: '7日連続ログインでレアジャケット',
    rewardItemId: 'outfit-star',
  },
  {
    id: 'todo-3',
    kind: 'todo',
    days: 3,
    title: '3日 ToDo',
    description: '3日連続で ToDo を1件以上完了',
    rewardItemId: 'acc-badge',
  },
  {
    id: 'todo-7',
    kind: 'todo',
    days: 7,
    title: '7日 ToDo',
    description: '7日連続 ToDo 達成でミッドナイト',
    rewardItemId: 'outfit-midnight',
  },
];

export function getMilestoneById(id: string): StreakMilestone | undefined {
  return STREAK_MILESTONES.find((m) => m.id === id);
}
