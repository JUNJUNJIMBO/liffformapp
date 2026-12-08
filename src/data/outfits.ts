import type { WardrobeItem } from '@/types/character';

export const WARDROBE: WardrobeItem[] = [
  {
    id: 'outfit-tee',
    name: 'ミントT',
    slot: 'outfit',
    accent: '#3E8F74',
    fill: '#7BC4A8',
    emoji: '👕',
  },
  {
    id: 'outfit-hoodie',
    name: 'コーラルパーカー',
    slot: 'outfit',
    accent: '#C45A3C',
    fill: '#E8896B',
    emoji: '🧥',
  },
  {
    id: 'outfit-formal',
    name: 'ナイトスーツ',
    slot: 'outfit',
    accent: '#243447',
    fill: '#3A5168',
    emoji: '🤵',
  },
  {
    id: 'outfit-pj',
    name: 'おやすみパジャマ',
    slot: 'outfit',
    accent: '#6B7FD7',
    fill: '#A8B6F0',
    emoji: '🛌',
  },
  {
    id: 'acc-cap',
    name: 'サニーキャップ',
    slot: 'accessory',
    accent: '#E0A100',
    fill: '#F5C84C',
    emoji: '🧢',
  },
  {
    id: 'acc-glasses',
    name: 'ラウンドメガネ',
    slot: 'accessory',
    accent: '#1F2A2E',
    fill: '#7BC4A8',
    emoji: '👓',
  },
  {
    id: 'acc-scarf',
    name: 'ふんわりマフラー',
    slot: 'accessory',
    accent: '#C45A3C',
    fill: '#F0A090',
    emoji: '🧣',
  },
  {
    id: 'acc-headphones',
    name: 'スタジオヘッドホン',
    slot: 'accessory',
    accent: '#243447',
    fill: '#E8896B',
    emoji: '🎧',
  },
];

export const OUTFITS = WARDROBE.filter((item) => item.slot === 'outfit');
export const ACCESSORIES = WARDROBE.filter((item) => item.slot === 'accessory');

export function getWardrobeItem(id: string | null | undefined) {
  if (!id) return null;
  return WARDROBE.find((item) => item.id === id) ?? null;
}
