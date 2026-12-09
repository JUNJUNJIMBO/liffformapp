export type MoodId = 'great' | 'good' | 'ok' | 'low' | 'tired';

export type DiaryEntry = {
  id: string;
  dayKey: string;
  mood: MoodId;
  note?: string;
  createdAt: string;
  updatedAt: string;
};

export type DiaryState = {
  entries: DiaryEntry[];
};
