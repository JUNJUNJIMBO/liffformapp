import type { CharacterPalette } from '@/types/character';
import type { VitalityBand } from '@/types/vitality';

/** Colors + wardrobe ids applied to the procedural 3D toy rig. */
export type Character3DColors = {
  skin: string;
  hair: string;
  blush: string;
  body: string;
  cloth: string;
  clothDeep: string;
  ink: string;
  glow: string;
  accessory?: string;
  accessoryAccent?: string;
  accessoryId?: string | null;
  outfitId?: string | null;
};

/** Calm facial moods — not emoji faces. */
export type Character3DExpression = 'idle' | 'happy' | 'sleepy' | 'react';

export type Character3DBehavior = 'patrol' | 'idle' | 'look' | 'react' | 'calm';

export const DEFAULT_TOY_PALETTE: CharacterPalette = {
  skin: '#E8C4A8',
  hair: '#5C4638',
  blush: '#E8A090',
  body: '#E8DFD2',
  glow: '#C5D0BE',
};

export const DEFAULT_3D_COLORS: Character3DColors = {
  skin: DEFAULT_TOY_PALETTE.skin,
  hair: DEFAULT_TOY_PALETTE.hair,
  blush: DEFAULT_TOY_PALETTE.blush,
  body: DEFAULT_TOY_PALETTE.body,
  cloth: '#E8DFD2',
  clothDeep: '#C9B8A6',
  ink: '#292B29',
  glow: DEFAULT_TOY_PALETTE.glow,
  accessoryId: 'acc-headphones',
  accessory: '#F4F1EA',
  accessoryAccent: '#5C615C',
  outfitId: 'outfit-hoodie',
};

/** Map vitality + behavior into a calm expression. */
export function resolveCharacter3DExpression(
  behavior: Character3DBehavior,
  vitalityBand: VitalityBand = 'calm',
  celebrating = false,
): Character3DExpression {
  if (behavior === 'react') return 'react';
  if (vitalityBand === 'tired') return 'sleepy';
  if (celebrating || vitalityBand === 'joyful') return 'happy';
  if (vitalityBand === 'bright' && (behavior === 'idle' || behavior === 'look')) return 'happy';
  return 'idle';
}
