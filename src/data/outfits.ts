import type { WardrobeItem } from '@/types/character';

/** Always available from the start — hoodie + headphones match home Orbit look. */
export const STARTER_UNLOCKED_IDS = [
  'outfit-tee',
  'outfit-hoodie',
  'acc-cap',
  'acc-glasses',
  'acc-headphones',
] as const;

export const WARDROBE: WardrobeItem[] = [
  {
    id: 'outfit-tee',
    name: 'シンプル Tee',
    slot: 'outfit',
    accent: '#C5D0BE',
    fill: '#F7F5F0',
    emoji: '👕',
  },
  {
    id: 'outfit-hoodie',
    name: 'ベージュフーディ',
    slot: 'outfit',
    accent: '#C9B8A6',
    fill: '#E8DFD2',
    emoji: '🧥',
  },
  {
    id: 'outfit-formal',
    name: 'フォーマル',
    slot: 'outfit',
    accent: '#6E7580',
    fill: '#AAB9CF',
    emoji: '👔',
  },
  {
    id: 'outfit-pj',
    name: 'ルームウェア',
    slot: 'outfit',
    accent: '#A894A8',
    fill: '#E4D8E6',
    emoji: '🛌',
  },
  {
    id: 'outfit-sport',
    name: 'スポーツ',
    slot: 'outfit',
    accent: '#8FA086',
    fill: '#D5E0D0',
    emoji: '🏃',
  },
  {
    id: 'outfit-star',
    name: 'スタージャケット',
    slot: 'outfit',
    accent: '#9A8AA8',
    fill: '#D9CFE0',
    emoji: '✨',
  },
  {
    id: 'outfit-midnight',
    name: 'ミッドナイト',
    slot: 'outfit',
    accent: '#3A3D42',
    fill: '#6B7078',
    emoji: '🌙',
  },
  {
    id: 'acc-cap',
    name: 'キャップ',
    slot: 'accessory',
    accent: '#4A4E48',
    fill: '#777B75',
    emoji: '🧢',
  },
  {
    id: 'acc-glasses',
    name: 'グラス',
    slot: 'accessory',
    accent: '#4A4E48',
    fill: '#C9C6BF',
    emoji: '🕶️',
  },
  {
    id: 'acc-scarf',
    name: 'スカーフ',
    slot: 'accessory',
    accent: '#C4A090',
    fill: '#E8D5CB',
    emoji: '🧣',
  },
  {
    id: 'acc-headphones',
    name: 'ヘッドフォン',
    slot: 'accessory',
    accent: '#3A3D42',
    fill: '#5C615C',
    emoji: '🎧',
  },
  {
    id: 'acc-watch',
    name: 'ウォッチ',
    slot: 'accessory',
    accent: '#4A4E48',
    fill: '#C9C6BF',
    emoji: '⌚',
  },
  {
    id: 'acc-badge',
    name: '継続バッジ',
    slot: 'accessory',
    accent: '#8FA086',
    fill: '#E4EBE0',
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
