export type LibraryCategory = 'Recipes' | 'Travel' | 'Watch' | 'Inspiration' | 'Shopping';

export type LibraryItem = {
  id: string;
  title: string;
  category: LibraryCategory;
  source: 'instagram' | 'web' | 'youtube';
  /** Estimated minutes to consume — used for “3-min read” tips. */
  minutes: number;
  readAt: string | null;
  /** Recipe ingredients (only for Recipes). */
  ingredients?: string[];
};

export type ShoppingKind = 'restock' | 'recipe' | 'manual';

export type ShoppingItem = {
  id: string;
  name: string;
  done: boolean;
  kind?: ShoppingKind;
  fromRecipeId?: string;
  fromRecipeTitle?: string;
  createdAt: string;
};

export type LibraryState = {
  items: LibraryItem[];
  shopping: ShoppingItem[];
  /** Stub for later geo-fence shopping reminders. */
  nearbyNotifyEnabled: boolean;
};
