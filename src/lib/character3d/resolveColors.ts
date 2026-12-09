import { getWardrobeItem } from '@/data/outfits';
import {
  DEFAULT_3D_COLORS,
  DEFAULT_TOY_PALETTE,
  type Character3DColors,
} from '@/lib/character3d/types';
import type { CharacterProfile } from '@/types/character';

/** Map persisted profile + wardrobe into 3D material colors (fallback when unset). */
export function resolveCharacter3DColors(character: CharacterProfile | null): Character3DColors {
  if (!character) return { ...DEFAULT_3D_COLORS };

  const outfit = getWardrobeItem(character.equippedOutfitId);
  const accessory = getWardrobeItem(character.equippedAccessoryId);
  const palette = character.palette ?? DEFAULT_TOY_PALETTE;

  return {
    skin: palette.skin,
    hair: palette.hair,
    blush: palette.blush,
    body: palette.body,
    cloth: outfit?.fill ?? palette.body,
    clothDeep: outfit?.accent ?? '#C9B8A6',
    ink: '#292B29',
    glow: palette.glow,
    outfitId: outfit?.id ?? null,
    accessoryId: accessory?.id ?? null,
    accessory: accessory?.fill,
    accessoryAccent: accessory?.accent,
  };
}
