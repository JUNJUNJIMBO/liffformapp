export type SavedSource = 'instagram' | 'x' | 'web';

export type SavedVia = 'manual' | 'share';

export type SavedItem = {
  id: string;
  url: string;
  title: string;
  source: SavedSource;
  via: SavedVia;
  note?: string;
  createdAt: string;
};
