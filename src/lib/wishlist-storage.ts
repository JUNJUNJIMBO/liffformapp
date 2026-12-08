import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PriceDropAlert, WishlistItem } from '@/types/wishlist';

const KEY = 'little-orbit.wishlist.v1';
const ALERT_KEY = 'little-orbit.wishlist.alerts.v1';

export function seedWishlist(): WishlistItem[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'wish_mug',
      title: 'Orbit mug',
      titleKey: 'wishlist.item.mug',
      storeLabel: 'Orbit Store',
      storeKey: 'wishlist.store.orbit',
      currency: '¥',
      price: 2800,
      previousPrice: 2800,
      url: 'https://example.local/mug',
      updatedAt: now,
    },
    {
      id: 'wish_lamp',
      title: 'Desk lamp',
      titleKey: 'wishlist.item.lamp',
      storeLabel: 'Atelier Lane',
      storeKey: 'wishlist.store.atelier',
      currency: '¥',
      price: 6400,
      previousPrice: 6400,
      url: 'https://example.local/lamp',
      updatedAt: now,
    },
    {
      id: 'wish_plant',
      title: 'Mini plant',
      titleKey: 'wishlist.item.plant',
      storeLabel: 'Orbit Store',
      storeKey: 'wishlist.store.orbit',
      currency: '¥',
      price: 1900,
      previousPrice: 1900,
      url: 'https://example.local/plant',
      updatedAt: now,
    },
  ];
}

type LegacyWishlist = Partial<WishlistItem> & {
  urlHint?: string;
  titleKey?: WishlistItem['titleKey'];
};

function normalizeItem(raw: LegacyWishlist, index: number): WishlistItem | null {
  const id = typeof raw.id === 'string' ? raw.id : `wish_${index}_${Date.now()}`;
  const url =
    (typeof raw.url === 'string' && raw.url) ||
    (typeof raw.urlHint === 'string' && raw.urlHint) ||
    '';
  const title =
    (typeof raw.title === 'string' && raw.title.trim()) ||
    (raw.titleKey ? String(raw.titleKey).replace(/^wishlist\.item\./, '') : '') ||
    'Item';
  if (!url && !raw.titleKey) return null;
  return {
    id,
    title,
    titleKey: raw.titleKey,
    storeLabel:
      (typeof raw.storeLabel === 'string' && raw.storeLabel) ||
      (raw.storeKey === 'wishlist.store.atelier' ? 'Atelier Lane' : 'Web'),
    storeKey: raw.storeKey,
    currency: '¥',
    price: typeof raw.price === 'number' ? raw.price : 0,
    previousPrice: typeof raw.previousPrice === 'number' ? raw.previousPrice : raw.price ?? 0,
    url: url || 'https://example.local/',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

export async function loadWishlist(): Promise<WishlistItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedWishlist();
      await AsyncStorage.setItem(KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as LegacyWishlist[];
    if (!Array.isArray(parsed) || !parsed.length) return seedWishlist();
    const normalized = parsed
      .map((item, i) => normalizeItem(item, i))
      .filter((item): item is WishlistItem => Boolean(item));
    return normalized.length ? normalized : seedWishlist();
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
    const parsed = JSON.parse(raw) as Array<Partial<PriceDropAlert> & { titleKey?: string }>;
    return parsed.map((a) => ({
      itemId: a.itemId ?? '',
      title: a.title ?? a.titleKey ?? '',
      from: a.from ?? 0,
      to: a.to ?? 0,
      at: a.at ?? new Date().toISOString(),
    }));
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
    if (!item.price) {
      return { ...item, updatedAt: now };
    }
    const cut = 0.1 + (index % 3) * 0.02;
    const to = Math.max(400, Math.round(item.price * (1 - cut)));
    if (to >= item.price) {
      return { ...item, updatedAt: now };
    }
    drops.push({
      itemId: item.id,
      title: item.title,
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
