/** Fetch an ICS document from a user-provided URL (local-only; no cloud proxy). */
export async function fetchIcsUrl(url: string): Promise<string> {
  const trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    throw new Error('invalid-url');
  }
  const res = await fetch(trimmed, {
    method: 'GET',
    headers: { Accept: 'text/calendar, text/plain, */*' },
  });
  if (!res.ok) throw new Error(`http-${res.status}`);
  return await res.text();
}
