import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PriceDropAlert, WishlistItem } from '@/types/wishlist';

const KEY = 'little-orbit.wishlist.v1';
const ALERT_KEY = 'little-orbit.wishlist.alerts.v1';

export function seedWishlist(): WishlistItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'wish_mug',
      titleKey: 'wishlist.item.mug',
      storeKey: 'wishlist.store.orbit',
      currency: '¥',
      price: 2800,
      previousPrice: 2800,
      urlHint: 'https://example.local/mug',
      updatedAt: now,
    },
    {
      id: 'wish_lamp',
      titleKey: 'wishlist.item.lamp',
      storeKey: 'wishlist.store.atelier',
      currency: '¥',
      price: 6400,
      previousPrice: 6400,
      urlHint: 'https://example.local/lamp',
      updatedAt: now,
    },
    {
      id: 'wish_plant',
      titleKey: 'wishlist.item.plant',
      storeKey: 'wishlist.store.orbit',
      currency: '¥',
      price: 1900,
      previousPrice: 1900,
      urlHint: 'https://example.local/plant',
      updatedAt: now,
    },
  ];
}

export async function loadWishlist(): Promise<WishlistItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedWishlist();
      await AsyncStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as WishlistItem[];
    return Array.isArray(parsed) && parsed.length ? parsed : seedWishlist();
  } catch {
    return seedWishlist();
  }
}

export async function saveWishlist(items: WishlistItem[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items));
}

export async function loadPriceAlerts(): Promise<PriceDropAlert[]> {
  try {
    const raw = await AsyncStorage.getItem(ALERT_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as PriceDropAlert[];
  } catch {
    return [];
  }
}

export async function savePriceAlerts(alerts: PriceDropAlert[]): Promise<void> {
  await AsyncStorage.setItem(ALERT_KEY, JSON.stringify(alerts.slice(0, 20)));
}

/**
 * Mock price check — no scrapers. Each run lowers ~10–14% on watchlist items
 * so demos can show a “cheaper” tip + local notification path.
 */
export function mockPriceCheck(items: WishlistItem[]): {
  items: WishlistItem[];
  drops: PriceDropAlert[];
} {
  const now = new Date().toISOString();
  const drops: PriceDropAlert[] = [];
  const next = items.map((item, index) => {
    const cut = 0.1 + (index % 3) * 0.02;
    const to = Math.max(400, Math.round(item.price * (1 - cut)));
    if (to >= item.price) {
      return { ...item, updatedAt: now };
    }
    drops.push({
      itemId: item.id,
      titleKey: item.titleKey,
      from: item.price,
      to,
      at: now,
    });
    return {
      ...item,
      previousPrice: item.price,
      price: to,
      updatedAt: now,
    };
  });
  return { items: next, drops };
}
