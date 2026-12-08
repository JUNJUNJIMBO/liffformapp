/** Local heuristic / stub modules for roadmap items (no heavy external APIs). */

export type AdventureStub = {
  id: string;
  titleKey: 'adventure.park' | 'adventure.cafe' | 'adventure.bookstore';
  placeHintKey: 'adventure.hintNearby';
  status: 'available' | 'done';
};

export function listAdventureStubs(): AdventureStub[] {
  return [
    { id: 'adv1', titleKey: 'adventure.park', placeHintKey: 'adventure.hintNearby', status: 'available' },
    { id: 'adv2', titleKey: 'adventure.cafe', placeHintKey: 'adventure.hintNearby', status: 'available' },
    { id: 'adv3', titleKey: 'adventure.bookstore', placeHintKey: 'adventure.hintNearby', status: 'done' },
  ];
}

export type SleepRhythm = {
  bedtimeHour: number;
  wakeHour: number;
  score: number;
  band: 'steady' | 'short' | 'late';
};

/** Heuristic from local “bed/wake” mock logs — no HealthKit yet. */
export function sleepRhythmHeuristic(logs: { bedtimeHour: number; wakeHour: number }[]): SleepRhythm {
  if (!logs.length) {
    return { bedtimeHour: 23, wakeHour: 7, score: 0.6, band: 'steady' };
  }
  const bed = logs.reduce((s, l) => s + l.bedtimeHour, 0) / logs.length;
  const wake = logs.reduce((s, l) => s + l.wakeHour, 0) / logs.length;
  let duration = wake - bed;
  if (duration < 0) duration += 24;
  let band: SleepRhythm['band'] = 'steady';
  if (duration < 6.5) band = 'short';
  else if (bed >= 24 || bed >= 1 && bed < 5) band = 'late';
  else if (bed >= 0 && bed < 5) band = 'late';
  const score = Math.max(0.2, Math.min(1, duration / 8));
  return { bedtimeHour: Math.round(bed), wakeHour: Math.round(wake), score, band };
}

export type ScreentimeStub = {
  permission: 'mock-granted' | 'mock-denied' | 'mock-unknown';
  minutesToday: number;
  band: 'light' | 'ok' | 'heavy';
};

export function screentimeStub(permission: ScreentimeStub['permission'] = 'mock-granted'): ScreentimeStub {
  if (permission !== 'mock-granted') {
    return { permission, minutesToday: 0, band: 'ok' };
  }
  const minutesToday = 142;
  const band = minutesToday > 180 ? 'heavy' : minutesToday > 90 ? 'ok' : 'light';
  return { permission, minutesToday, band };
}

export type SaveMapPin = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  category: string;
};

/** Stub map pins derived from library titles (fake coords around Tokyo). */
export function mapPinsFromSaves(items: { id: string; title: string; category: string }[]): SaveMapPin[] {
  return items.slice(0, 8).map((item, i) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    lat: 35.68 + i * 0.01,
    lng: 139.76 + (i % 3) * 0.012,
  }));
}

export type PlaceMission = {
  id: string;
  titleKey: 'place.mission.park' | 'place.mission.station';
  radiusM: number;
  status: 'stub';
};

export function placeMissionStubs(): PlaceMission[] {
  return [
    { id: 'pm1', titleKey: 'place.mission.park', radiusM: 120, status: 'stub' },
    { id: 'pm2', titleKey: 'place.mission.station', radiusM: 80, status: 'stub' },
  ];
}

export type AiCategory =
  | 'Recipes'
  | 'Travel'
  | 'Watch'
  | 'Inspiration'
  | 'Shopping'
  | 'Other';

/** Pluggable local categorize heuristic (T-8 / T-15). */
export function categorizeSaveHeuristic(text: string): AiCategory {
  const s = text.toLowerCase();
  if (/recipe|cook|ingredient|レシピ|料理|材料/.test(s)) return 'Recipes';
  if (/travel|trip|hotel|旅|旅行|宿/.test(s)) return 'Travel';
  if (/youtube|watch|video|映画|動画/.test(s)) return 'Watch';
  if (/shop|buy|store|買|ショップ/.test(s)) return 'Shopping';
  if (/inspire|design|mood|inspo|雰囲気/.test(s)) return 'Inspiration';
  return 'Other';
}
