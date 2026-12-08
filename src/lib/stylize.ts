import { extractPaletteFromPhoto, type PaletteMood } from '@/lib/photo-palette';
import type { CharacterPalette } from '@/types/character';

/**
 * Character generation.
 * - If EXPO_PUBLIC_OPENAI_API_KEY (or EXPO_PUBLIC_IMAGE_API_KEY) is set, call a
 *   real image stylization endpoint.
 * - Otherwise, extract a simple designer-toy palette/mood from the photo and keep
 *   the source image as the soft face on IdleCharacter (not realistic 3D).
 */

const OPENAI_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
const IMAGE_API_KEY = process.env.EXPO_PUBLIC_IMAGE_API_KEY;
const IMAGE_API_URL = process.env.EXPO_PUBLIC_IMAGE_API_URL;

export type GenerationResult = {
  faceUri: string;
  palette: CharacterPalette;
  mode: 'ai' | 'stylize';
  mood?: PaletteMood;
};

const PALETTE_PRESETS: CharacterPalette[] = [
  {
    skin: '#F3C7A8',
    hair: '#4A3428',
    blush: '#F0A090',
    body: '#7BC4A8',
    glow: '#B7E0D0',
  },
  {
    skin: '#E8B896',
    hair: '#2C1B12',
    blush: '#E8896B',
    body: '#E8896B',
    glow: '#F6D5C8',
  },
  {
    skin: '#D9A07A',
    hair: '#6B4423',
    blush: '#E8896B',
    body: '#6B7FD7',
    glow: '#C9D2F5',
  },
  {
    skin: '#F5D0B0',
    hair: '#8B5A2B',
    blush: '#F0A090',
    body: '#F5C84C',
    glow: '#FBE7A1',
  },
];

function hashUri(uri: string): number {
  let hash = 0;
  for (let i = 0; i < uri.length; i += 1) {
    hash = (hash * 31 + uri.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function pickPalette(seed: string): CharacterPalette {
  return PALETTE_PRESETS[hashUri(seed) % PALETTE_PRESETS.length];
}

async function generateWithOpenAI(imageUri: string): Promise<GenerationResult | null> {
  if (!OPENAI_KEY) return null;

  try {
    // Image-to-image stylization via OpenAI Images edit is binary-heavy on
    // device. For mobile we request a stylized avatar description path that
    // returns a hosted PNG URL when available; fall back on failure.
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-image-1',
        prompt:
          'Soft Apple Memoji style personal avatar, proportional human figure not chibi, gentle 3D shading, friendly expression, soft mint and coral accents, clean stylized look',
        size: '1024x1024',
        n: 1,
      }),
    });

    if (!response.ok) return null;
    const data = (await response.json()) as {
      data?: { url?: string; b64_json?: string }[];
    };
    const first = data.data?.[0];
    if (first?.url) {
      return {
        faceUri: first.url,
        palette: pickPalette(imageUri),
        mode: 'ai',
      };
    }
    if (first?.b64_json) {
      return {
        faceUri: `data:image/png;base64,${first.b64_json}`,
        palette: pickPalette(imageUri),
        mode: 'ai',
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function generateWithCustomApi(imageUri: string): Promise<GenerationResult | null> {
  if (!IMAGE_API_URL || !IMAGE_API_KEY) return null;

  try {
    const response = await fetch(IMAGE_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${IMAGE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageUri,
        style: 'memoji-avatar',
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { faceUri?: string; palette?: CharacterPalette };
    if (!data.faceUri) return null;
    return {
      faceUri: data.faceUri,
      palette: data.palette ?? pickPalette(imageUri),
      mode: 'ai',
    };
  } catch {
    return null;
  }
}

/** Simulates a short "generation" beat so the product feel stays intact offline. */
async function waitForStylizeBeat() {
  await new Promise((resolve) => setTimeout(resolve, 1200));
}

export async function generateCharacterFromImage(imageUri: string): Promise<GenerationResult> {
  const ai =
    (await generateWithCustomApi(imageUri)) ?? (await generateWithOpenAI(imageUri));
  if (ai) {
    const local = await extractPaletteFromPhoto(imageUri);
    return { ...ai, palette: ai.palette ?? local.palette, mood: local.mood };
  }

  await waitForStylizeBeat();
  const { palette, mood } = await extractPaletteFromPhoto(imageUri);
  return {
    faceUri: imageUri,
    palette,
    mood,
    mode: 'stylize',
  };
}

/** Draft-only: palette/mood from photo without committing a character. */
export async function draftPaletteFromPhoto(imageUri: string): Promise<PhotoPaletteDraft> {
  const { palette, mood } = await extractPaletteFromPhoto(imageUri);
  return { palette, mood, faceUri: imageUri };
}

export type PhotoPaletteDraft = {
  faceUri: string;
  palette: CharacterPalette;
  mood: PaletteMood;
};

export function hasAiGenerationConfigured(): boolean {
  return Boolean(OPENAI_KEY || (IMAGE_API_URL && IMAGE_API_KEY));
}
