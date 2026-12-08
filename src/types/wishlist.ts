export type WishlistItem = {
  id: string;
  /** i18n key or plain title */
  titleKey: 'wishlist.item.mug' | 'wishlist.item.lamp' | 'wishlist.item.plant';
  storeKey: 'wishlist.store.orbit' | 'wishlist.store.atelier';
  currency: '¥';
  /** Last observed mock price */
  price: number;
  /** Previous mock price (for drop detection) */
  previousPrice: number;
  urlHint: string;
  updatedAt: string;
};

export type PriceDropAlert = {
  itemId: string;
  titleKey: WishlistItem['titleKey'];
  from: number;
  to: number;
  at: string;
};
