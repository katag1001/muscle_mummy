import { watchUrl } from './youtube';

export type VideoMeta = { title: string; channel: string };

/** Title and channel via YouTube oEmbed (no API key). Returns null on any failure. */
export async function fetchVideoMeta(youtubeId: string): Promise<VideoMeta | null> {
  try {
    const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(youtubeId))}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    if (typeof json?.title !== 'string') return null;
    return { title: json.title, channel: typeof json.author_name === 'string' ? json.author_name : '' };
  } catch {
    return null;
  }
}
