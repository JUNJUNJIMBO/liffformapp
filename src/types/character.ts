export type OutfitSlot = 'outfit' | 'accessory';

export type WardrobeItem = {
  id: string;
  name: string;
  slot: OutfitSlot;
  /** Accent color used when drawing the item on the character. */
  accent: string;
  /** Secondary fill for layered drawing. */
  fill: string;
  emoji: string;
};

export type CharacterPalette = {
  skin: string;
  hair: string;
  blush: string;
  body: string;
  glow: string;
};

export type CharacterProfile = {
  id: string;
  name: string;
  /** Local URI of the source / stylized face image. */
  faceUri: string;
  /** How the character was produced. */
  generationMode: 'ai' | 'stylize';
  palette: CharacterPalette;
  createdAt: string;
  equippedOutfitId: string | null;
  equippedAccessoryId: string | null;
};

export type AppState = {
  character: CharacterProfile | null;
};
