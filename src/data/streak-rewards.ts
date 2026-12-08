import type { StreakMilestone } from '@/types/streak';

export const STREAK_MILESTONES: StreakMilestone[] = [
  {
    id: 'login-3',
    kind: 'login',
    days: 3,
    titleKey: 'streak.milestone.login-3.title',
    descriptionKey: 'streak.milestone.login-3.desc',
    rewardItemId: 'acc-watch',
  },
  {
    id: 'login-7',
    kind: 'login',
    days: 7,
    titleKey: 'streak.milestone.login-7.title',
    descriptionKey: 'streak.milestone.login-7.desc',
    rewardItemId: 'outfit-star',
  },
  {
    id: 'todo-3',
    kind: 'todo',
    days: 3,
    titleKey: 'streak.milestone.todo-3.title',
    descriptionKey: 'streak.milestone.todo-3.desc',
    rewardItemId: 'acc-badge',
  },
  {
    id: 'todo-7',
    kind: 'todo',
    days: 7,
    titleKey: 'streak.milestone.todo-7.title',
    descriptionKey: 'streak.milestone.todo-7.desc',
    rewardItemId: 'outfit-midnight',
  },
];

export function getMilestoneById(id: string): StreakMilestone | undefined {
  return STREAK_MILESTONES.find((m) => m.id === id);
}
