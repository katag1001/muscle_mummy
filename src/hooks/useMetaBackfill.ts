import { useEffect } from 'react';
import { fetchVideoMeta } from '@/lib/oembed';
import { useStore } from '@/store/store';
import type { Plan } from '@/store/types';

const inFlight = new Set<string>();

/** Fetches title + channel for any video in the plan that doesn't have them yet. */
export function useMetaBackfill(plan: Plan | null | undefined) {
  const missing = (plan?.videos ?? []).filter((v) => v.title === null).map((v) => v.youtubeId);
  const key = Array.from(new Set(missing)).join(',');

  useEffect(() => {
    if (!key) return;
    for (const id of key.split(',')) {
      if (inFlight.has(id)) continue;
      inFlight.add(id);
      fetchVideoMeta(id)
        .then((meta) => {
          if (meta) useStore.getState().setVideoMeta(id, meta);
        })
        .finally(() => inFlight.delete(id));
    }
  }, [key]);
}
