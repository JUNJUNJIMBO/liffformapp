import type { WardrobeItem } from '@/types/character';

/** Always available from the start. */
export const STARTER_UNLOCKED_IDS = [
  'outfit-tee',
  'outfit-hoodie',
  'acc-cap',
  'acc-glasses',
] as const;

export const WARDROBE: WardrobeItem[] = [
  {
    id: 'outfit-tee',
    name: 'シンプル Tee',
    slot: 'outfit',
    accent: '#E5E5E5',
    fill: '#FAFAFA',
    emoji: '👕',
  },
  {
    id: 'outfit-hoodie',
    name: 'フーディ',
    slot: 'outfit',
    accent: '#D4D4D4',
    fill: '#F5F5F5',
    emoji: '🧥',
  },
  {
    id: 'outfit-formal',
    name: 'フォーマル',
    slot: 'outfit',
    accent: '#404040',
    fill: '#737373',
    emoji: '👔',
  },
  {
    id: 'outfit-pj',
    name: 'ルームウェア',
    slot: 'outfit',
    accent: '#A3A3A3',
    fill: '#E5E5E5',
    emoji: '🛌',
  },
  {
    id: 'outfit-sport',
    name: 'スポーツ',
    slot: 'outfit',
    accent: '#525252',
    fill: '#D4D4D4',
    emoji: '🏃',
  },
  {
    id: 'outfit-star',
    name: 'スタージャケット',
    slot: 'outfit',
    accent: '#171717',
    fill: '#525252',
    emoji: '✨',
  },
  {
    id: 'outfit-midnight',
    name: 'ミッドナイト',
    slot: 'outfit',
    accent: '#0A0A0A',
    fill: '#404040',
    emoji: '🌙',
  },
  {
    id: 'acc-cap',
    name: 'キャップ',
    slot: 'accessory',
    accent: '#0A0A0A',
    fill: '#404040',
    emoji: '🧢',
  },
  {
    id: 'acc-glasses',
    name: 'グラス',
    slot: 'accessory',
    accent: '#262626',
    fill: '#A3A3A3',
    emoji: '🕶️',
  },
  {
    id: 'acc-scarf',
    name: 'スカーフ',
    slot: 'accessory',
    accent: '#737373',
    fill: '#E5E5E5',
    emoji: '🧣',
  },
  {
    id: 'acc-headphones',
    name: 'ヘッドフォン',
    slot: 'accessory',
    accent: '#171717',
    fill: '#525252',
    emoji: '🎧',
  },
  {
    id: 'acc-watch',
    name: 'ウォッチ',
    slot: 'accessory',
    accent: '#262626',
    fill: '#A3A3A3',
    emoji: '⌚',
  },
  {
    id: 'acc-badge',
    name: '継続バッジ',
    slot: 'accessory',
    accent: '#404040',
    fill: '#E5E5E5',
    emoji: '🏅',
  },
];

export function getWardrobeItem(id: string | null | undefined): WardrobeItem | undefined {
  if (!id) return undefined;
  return WARDROBE.find((item) => item.id === id);
}

export function wardrobeBySlot(slot: WardrobeItem['slot']): WardrobeItem[] {
  return WARDROBE.filter((item) => item.slot === slot);
}

export const OUTFITS = wardrobeBySlot('outfit');
export const ACCESSORIES = wardrobeBySlot('accessory');

export function isStarterItem(id: string): boolean {
  return (STARTER_UNLOCKED_IDS as readonly string[]).includes(id);
}
