import { Platform } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import jpeg from 'jpeg-js';

import type { CharacterPalette } from '@/types/character';

export type PaletteMood = 'warm' | 'cool' | 'soft' | 'bright';

export type PhotoPaletteResult = {
  palette: CharacterPalette;
  mood: PaletteMood;
};

type Rgb = { r: number; g: number; b: number };

function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, '');
  if (typeof globalThis.atob === 'function') {
    const binary = globalThis.atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }
  // Minimal fallback for environments without atob.
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const out: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of clean.replace(/=+$/, '')) {
    const val = alphabet.indexOf(ch);
    if (val < 0) continue;
    buffer = (buffer << 6) | val;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 0xff);
    }
  }
  return Uint8Array.from(out);
}

function clamp(n: number, min = 0, max = 255) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function hex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((v) => clamp(v).toString(16).padStart(2, '0')).join('')}`;
}

function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  };
}

function luminance({ r, g, b }: Rgb) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function saturation({ r, g, b }: Rgb) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

function hue({ r, g, b }: Rgb) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return h;
}

function average(pixels: Rgb[]): Rgb {
  if (!pixels.length) return { r: 210, g: 180, b: 150 };
  const sum = pixels.reduce(
    (acc, p) => ({ r: acc.r + p.r, g: acc.g + p.g, b: acc.b + p.b }),
    { r: 0, g: 0, b: 0 },
  );
  const n = pixels.length;
  return { r: sum.r / n, g: sum.g / n, b: sum.b / n };
}

function buildPaletteFromSamples(samples: Rgb[]): PhotoPaletteResult {
  const sorted = [...samples].sort((a, b) => luminance(a) - luminance(b));
  const dark = average(sorted.slice(0, Math.max(1, Math.floor(sorted.length * 0.25))));
  const mid = average(
    sorted.slice(Math.floor(sorted.length * 0.35), Math.floor(sorted.length * 0.7)),
  );
  const light = average(sorted.slice(Math.floor(sorted.length * 0.75)));
  const vivid = [...samples].sort((a, b) => saturation(b) - saturation(a))[0] ?? mid;

  const avgHue = hue(mid);
  const avgSat = saturation(mid);
  const avgLum = luminance(mid);

  let mood: PaletteMood = 'soft';
  if (avgLum > 180 && avgSat > 0.25) mood = 'bright';
  else if (avgHue < 50 || avgHue > 330) mood = 'warm';
  else if (avgHue >= 160 && avgHue <= 260) mood = 'cool';

  // Designer-toy: push toward soft skin / calm clothing, not photoreal.
  const skin = mix(mid, { r: 243, g: 199, b: 168 }, 0.35);
  const hair = mix(dark, { r: 60, g: 42, b: 32 }, 0.25);
  const blush = mix(vivid, { r: 240, g: 160, b: 144 }, 0.45);
  let body = mix(vivid, mid, 0.4);
  if (mood === 'cool') body = mix(body, { r: 150, g: 180, b: 200 }, 0.35);
  if (mood === 'warm') body = mix(body, { r: 220, g: 170, b: 130 }, 0.3);
  if (mood === 'soft') body = mix(body, { r: 185, g: 199, b: 176 }, 0.4);
  const glow = mix(light, { r: 255, g: 250, b: 240 }, 0.5);

  return {
    mood,
    palette: {
      skin: hex(skin),
      hair: hex(hair),
      blush: hex(blush),
      body: hex(body),
      glow: hex(glow),
    },
  };
}

async function samplesFromWebCanvas(uri: string): Promise<Rgb[] | null> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return null;
  return await new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const out: Rgb[] = [];
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 200) continue;
          out.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
        }
        resolve(out.length ? out : null);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = uri;
  });
}

async function samplesFromJpeg(uri: string): Promise<Rgb[] | null> {
  try {
    const resized = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 32, height: 32 } }],
      { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true },
    );
    if (!resized.base64) return null;
    const bytes = base64ToBytes(resized.base64);
    const decoded = jpeg.decode(bytes, { useTArray: true }) as {
      data: Uint8Array;
      width: number;
      height: number;
    };
    const out: Rgb[] = [];
    for (let i = 0; i < decoded.data.length; i += 4) {
      out.push({ r: decoded.data[i], g: decoded.data[i + 1], b: decoded.data[i + 2] });
    }
    return out.length ? out : null;
  } catch {
    return null;
  }
}

function fallbackFromUri(uri: string): PhotoPaletteResult {
  let hash = 0;
  for (let i = 0; i < uri.length; i += 1) hash = (hash * 31 + uri.charCodeAt(i)) >>> 0;
  const presets: PhotoPaletteResult[] = [
    {
      mood: 'soft',
      palette: {
        skin: '#F2E3D5',
        hair: '#5C5346',
        blush: '#E8B4A8',
        body: '#B9C7B0',
        glow: '#F4F1EA',
      },
    },
    {
      mood: 'warm',
      palette: {
        skin: '#F3C7A8',
        hair: '#4A3428',
        blush: '#F0A090',
        body: '#D4A574',
        glow: '#F6D5C8',
      },
    },
    {
      mood: 'cool',
      palette: {
        skin: '#E8B896',
        hair: '#2C1B12',
        blush: '#E8896B',
        body: '#8FA8C8',
        glow: '#D8E4F0',
      },
    },
    {
      mood: 'bright',
      palette: {
        skin: '#F5D0B0',
        hair: '#6B4423',
        blush: '#F0A090',
        body: '#E8C36A',
        glow: '#FBE7A1',
      },
    },
  ];
  return presets[hash % presets.length];
}

/** Extract a designer-toy palette + mood from a local photo URI. */
export async function extractPaletteFromPhoto(uri: string): Promise<PhotoPaletteResult> {
  const samples =
    (await samplesFromWebCanvas(uri)) ?? (await samplesFromJpeg(uri));
  if (!samples?.length) return fallbackFromUri(uri);
  return buildPaletteFromSamples(samples);
}
