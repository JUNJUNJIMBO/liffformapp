export type SavedSource = 'instagram' | 'x' | 'web';

export type SavedItem = {
  id: string;
  url: string;
  title: string;
  source: SavedSource;
  note?: string;
  createdAt: string;
};
