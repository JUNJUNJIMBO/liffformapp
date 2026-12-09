export type WishlistSeedTitleKey =
  | 'wishlist.item.mug'
  | 'wishlist.item.lamp'
  | 'wishlist.item.plant';

export type WishlistStoreKey = 'wishlist.store.orbit' | 'wishlist.store.atelier';

export type WishlistItem = {
  id: string;
  /** Display title (from URL heuristics or user). Seed items also set titleKey. */
  title: string;
  titleKey?: WishlistSeedTitleKey;
  storeLabel: string;
  storeKey?: WishlistStoreKey;
  currency: '¥';
  /** Last observed mock price */
  price: number;
  /** Previous mock price (for drop detection) */
  previousPrice: number;
  /** Product / listing URL */
  url: string;
  updatedAt: string;
};

export type PriceDropAlert = {
  itemId: string;
  title: string;
  titleKey?: WishlistSeedTitleKey;
  from: number;
  to: number;
  at: string;
};
