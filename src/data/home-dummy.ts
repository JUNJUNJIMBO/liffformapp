export type HomeSavedItem = {
  id: string;
  title: string;
  category: 'Recipes' | 'Travel' | 'Watch' | 'Inspiration' | 'Shopping';
  source: 'instagram' | 'web' | 'youtube';
};

export type HomeTodo = {
  id: string;
  title: string;
  done: boolean;
};

export const DUMMY_SAVED: HomeSavedItem[] = [
  { id: 's1', title: 'Slow morning oats', category: 'Recipes', source: 'web' },
  { id: 's2', title: 'Kyoto side streets', category: 'Travel', source: 'instagram' },
  { id: 's3', title: 'Quiet playlist', category: 'Watch', source: 'youtube' },
  { id: 's4', title: 'Desk setup ideas', category: 'Inspiration', source: 'web' },
];

export const DUMMY_TODOS: HomeTodo[] = [
  { id: 't1', title: 'Morning stretch', done: true },
  { id: 't2', title: 'Reply to messages', done: true },
  { id: 't3', title: 'Water plants', done: false },
  { id: 't4', title: 'Plan weekend walk', done: false },
];

export const DUMMY_STEPS = 6320;
export const DUMMY_STEP_GOAL = 8000;
export const DUMMY_MISSIONS_DONE = 3;
export const DUMMY_MISSIONS_TOTAL = 5;
