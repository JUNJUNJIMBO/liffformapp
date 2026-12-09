/**
 * Pluggable AI module — Step 2 / Phase AI.
 * Swap this file for a real model later; UI should only consume the return shape.
 */

export type EventCandidate = {
  title: string;
  startAt?: string;
  endAt?: string;
  location?: string;
  deadline?: string;
  sourceText?: string;
};

/** Local heuristic stub: pull date-like / “tomorrow” / time fragments from free text. */
export function extractEventCandidates(input: {
  texts?: string[];
  imageLabels?: string[];
}): EventCandidate[] {
  const blobs = [...(input.texts ?? []), ...(input.imageLabels ?? [])].filter(Boolean);
  const out: EventCandidate[] = [];

  for (const text of blobs) {
    const trimmed = text.trim();
    if (!trimmed) continue;

    const timeMatch = trimmed.match(/(\d{1,2})[:：](\d{2})/);
    const dayMatch = trimmed.match(/(\d{1,2})[\/月](\d{1,2})/);
    const looksLikeEvent =
      /meeting|面談|会議|deadline|締切|party|予定|予約|tomorrow|明日/i.test(trimmed);

    if (!looksLikeEvent && !timeMatch && !dayMatch) continue;

    const now = new Date();
    if (/tomorrow|明日/i.test(trimmed)) now.setDate(now.getDate() + 1);
    if (dayMatch) {
      const m = Number(dayMatch[1]);
      const d = Number(dayMatch[2]);
      // Heuristic: if first number > 12 treat as day/month JP style already handled by 月
      if (trimmed.includes('月')) {
        now.setMonth(m - 1, d);
      } else {
        now.setMonth(m - 1, d);
      }
    }
    if (timeMatch) {
      now.setHours(Number(timeMatch[1]), Number(timeMatch[2]), 0, 0);
    } else {
      now.setHours(10, 0, 0, 0);
    }
    const end = new Date(now.getTime() + 60 * 60 * 1000);
    const title =
      trimmed
        .replace(/\d{1,2}[:：]\d{2}/g, '')
        .replace(/\d{1,2}[\/月]\d{1,2}日?/g, '')
        .replace(/tomorrow|明日/gi, '')
        .trim()
        .slice(0, 48) || 'calendar.untitled';

    out.push({
      title,
      startAt: now.toISOString(),
      endAt: end.toISOString(),
      sourceText: trimmed.slice(0, 120),
    });
  }

  return out.slice(0, 8);
}
