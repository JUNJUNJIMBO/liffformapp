export type DetectedPlace = {
  url: string;
  name: string;
  lat?: number;
  lng?: number;
  provider: 'google' | 'apple' | 'geo' | 'unknown';
};

function firstUrl(text: string): string | null {
  const m = text.match(/https?:\/\/[^\s<>"']+/i) || text.match(/geo:[^\s<>"']+/i);
  return m ? m[0].replace(/[),.;]+$/, '') : null;
}

function decodePlus(s: string): string {
  try {
    return decodeURIComponent(s.replace(/\+/g, ' '));
  } catch {
    return s.replace(/\+/g, ' ');
  }
}

/** Detect a maps place from pasted share text or a bare URL. */
export function detectMapsPlace(input: string): DetectedPlace | null {
  const raw = input.trim();
  if (!raw) return null;
  const url = firstUrl(raw) ?? (raw.startsWith('geo:') ? raw : null);
  if (!url) return null;

  if (url.toLowerCase().startsWith('geo:')) {
    const body = url.slice(4);
    const [coords, ...rest] = body.split(';');
    const [latS, lngS] = coords.split(',');
    const lat = Number(latS);
    const lng = Number(lngS);
    const q = rest.find((p) => p.startsWith('q='))?.slice(2);
    const name = q ? decodePlus(q) : Number.isFinite(lat) && Number.isFinite(lng) ? `${lat}, ${lng}` : 'Geo';
    return {
      url,
      name,
      lat: Number.isFinite(lat) ? lat : undefined,
      lng: Number.isFinite(lng) ? lng : undefined,
      provider: 'geo',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  const isGoogle =
    host.includes('google.') || host.includes('goo.gl') || host.includes('maps.app.goo.gl');
  const isApple = host.includes('maps.apple.com') || host.includes('apple.com');

  if (!isGoogle && !isApple && !host.includes('maps')) {
    // Still accept if path looks like maps
    if (!/\/maps/i.test(parsed.pathname)) return null;
  }

  const q = parsed.searchParams.get('q') || parsed.searchParams.get('query');
  let name = q ? decodePlus(q) : '';
  if (!name) {
    const pathBits = parsed.pathname.split('/').filter(Boolean);
    const placeIdx = pathBits.findIndex((p) => p === 'place');
    if (placeIdx >= 0 && pathBits[placeIdx + 1]) name = decodePlus(pathBits[placeIdx + 1]);
  }
  if (!name) name = isApple ? 'Apple Maps' : isGoogle ? 'Google Maps' : 'Map';

  return {
    url: parsed.toString(),
    name,
    provider: isApple ? 'apple' : isGoogle ? 'google' : 'unknown',
  };
}

export function formatPlaceNote(place: DetectedPlace): string {
  return `📍 ${place.name}\n${place.url}`;
}
