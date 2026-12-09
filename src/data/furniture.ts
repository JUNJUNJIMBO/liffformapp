export type FurnitureId = 'plant' | 'lamp' | 'shelf' | 'cushion' | 'rugSoft' | 'frame' | 'tray';

export type WallId = 'wall-linen' | 'wall-sage' | 'wall-clay' | 'wall-dusk';

export type FurnitureItem = {
  id: FurnitureId;
  nameJa: string;
  nameEn: string;
  /** Always available in the starter set. */
  unlockedByDefault: boolean;
  /** Unlocks when this mission is claimed. */
  unlockMissionId?: string;
  /** Unlocks when this streak milestone is claimed. */
  unlockMilestoneId?: string;
};

export type WallPreset = {
  id: WallId;
  nameJa: string;
  nameEn: string;
  /** Soft overlay on the room photo — design-token inspired, not neon. */
  tint: string;
  unlockedByDefault: boolean;
  unlockMissionId?: string;
  unlockMilestoneId?: string;
};

export const FURNITURE_CATALOG: FurnitureItem[] = [
  { id: 'plant', nameJa: '観葉植物', nameEn: 'Houseplant', unlockedByDefault: true },
  { id: 'lamp', nameJa: 'フロアランプ', nameEn: 'Floor lamp', unlockedByDefault: true },
  { id: 'rugSoft', nameJa: 'やわらかラグ', nameEn: 'Soft rug', unlockedByDefault: true },
  {
    id: 'shelf',
    nameJa: '小さな棚',
    nameEn: 'Small shelf',
    unlockedByDefault: false,
    unlockMissionId: 'mission-todo-1',
  },
  {
    id: 'cushion',
    nameJa: 'クッション',
    nameEn: 'Cushion',
    unlockedByDefault: false,
    unlockMissionId: 'mission-todo-2',
  },
  {
    id: 'frame',
    nameJa: '細いフレーム',
    nameEn: 'Slim frame',
    unlockedByDefault: false,
    unlockMilestoneId: 'login-3',
  },
  {
    id: 'tray',
    nameJa: 'トレイテーブル',
    nameEn: 'Tray table',
    unlockedByDefault: false,
    unlockMissionId: 'mission-steps-2k',
  },
];

export const WALL_PRESETS: WallPreset[] = [
  {
    id: 'wall-linen',
    nameJa: 'リネン',
    nameEn: 'Linen',
    tint: 'rgba(244,241,234,0.12)',
    unlockedByDefault: true,
  },
  {
    id: 'wall-sage',
    nameJa: 'セージ',
    nameEn: 'Sage',
    tint: 'rgba(185,199,176,0.22)',
    unlockedByDefault: true,
  },
  {
    id: 'wall-clay',
    nameJa: 'クレイ',
    nameEn: 'Clay',
    tint: 'rgba(196,168,146,0.24)',
    unlockedByDefault: false,
    unlockMissionId: 'mission-todo-5',
  },
  {
    id: 'wall-dusk',
    nameJa: '夕暮れ',
    nameEn: 'Dusk',
    tint: 'rgba(140,128,118,0.28)',
    unlockedByDefault: false,
    unlockMilestoneId: 'login-7',
  },
];

export type RoomDecorState = {
  placed: FurnitureId[];
  wallId: WallId;
};

export const DEFAULT_ROOM_DECOR: RoomDecorState = {
  placed: ['plant', 'rugSoft'],
  wallId: 'wall-linen',
};

export function getWallPreset(id: WallId): WallPreset {
  return WALL_PRESETS.find((w) => w.id === id) ?? WALL_PRESETS[0];
}
