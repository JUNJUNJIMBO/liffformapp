export type FurnitureId = 'plant' | 'lamp' | 'shelf' | 'cushion' | 'rugSoft';

export type FurnitureItem = {
  id: FurnitureId;
  nameJa: string;
  nameEn: string;
  unlocked: boolean;
};

export const FURNITURE_CATALOG: FurnitureItem[] = [
  { id: 'plant', nameJa: '観葉植物', nameEn: 'Houseplant', unlocked: true },
  { id: 'lamp', nameJa: 'フロアランプ', nameEn: 'Floor lamp', unlocked: true },
  { id: 'shelf', nameJa: '小さな棚', nameEn: 'Small shelf', unlocked: true },
  { id: 'cushion', nameJa: 'クッション', nameEn: 'Cushion', unlocked: true },
  { id: 'rugSoft', nameJa: 'やわらかラグ', nameEn: 'Soft rug', unlocked: true },
];

export type RoomDecorState = {
  placed: FurnitureId[];
};

export const DEFAULT_ROOM_DECOR: RoomDecorState = {
  placed: ['plant', 'rugSoft'],
};
