const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const URL_RE =
  /^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)(\/[^?#]*)?(\?[^#]*)?/i;

/**
 * Pulls the 11-character video ID out of any common YouTube link format
 * (watch, youtu.be, shorts, embed, live), or accepts a bare ID. Returns null if invalid.
 */
export function parseYouTubeId(input: string): string | null {
  const s = (input ?? '').trim();
  if (!s) return null;
  if (ID_RE.test(s)) return s;

  const m = s.match(URL_RE);
  if (!m) return null;
  const host = m[1].toLowerCase();
  const path = m[2] ?? '';
  const query = m[3] ?? '';

  let id: string | null = null;
  if (host === 'youtu.be') {
    id = path.split('/')[1] ?? null;
  } else if (/^\/watch\/?$/.test(path)) {
    const v = query.match(/[?&]v=([^&]+)/);
    id = v ? v[1] : null;
  } else {
    const p = path.match(/^\/(?:shorts|embed|live|v)\/([^/]+)/);
    id = p ? p[1] : null;
  }
  return id && ID_RE.test(id) ? id : null;
}

export const thumbnailUrl = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Splits pasted text into non-empty trimmed lines. */
export const splitLinks = (text: string) =>
  text
    .split(/[\r\n\s]+/)
    .map((l) => l.trim())
    .filter(Boolean);
