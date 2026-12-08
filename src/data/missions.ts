import type { MissionDef } from '@/types/progress';

/** Missions that unlock wardrobe items when claimed. */
export const MISSIONS: MissionDef[] = [
  {
    id: 'mission-todo-1',
    title: 'はじめの一歩',
    description: 'ToDo を 1 件完了する',
    kind: 'todos_completed',
    target: 1,
    rewardItemId: 'acc-scarf',
  },
  {
    id: 'mission-todo-2',
    title: 'コツコツ派',
    description: 'ToDo を 3 件完了する',
    kind: 'todos_completed',
    target: 3,
    rewardItemId: 'outfit-formal',
  },
  {
    id: 'mission-todo-5',
    title: 'やりきりマスター',
    description: 'ToDo を 5 件完了する',
    kind: 'todos_completed',
    target: 5,
    rewardItemId: 'outfit-pj',
  },
  {
    id: 'mission-steps-2k',
    title: '軽く歩こう',
    description: '今日 2,000 歩歩く',
    kind: 'steps',
    target: 2000,
    rewardItemId: 'acc-headphones',
  },
  {
    id: 'mission-steps-5k',
    title: 'アクティブデー',
    description: '今日 5,000 歩歩く',
    kind: 'steps',
    target: 5000,
    rewardItemId: 'outfit-sport',
  },
];

export function getMissionById(id: string): MissionDef | undefined {
  return MISSIONS.find((m) => m.id === id);
}
