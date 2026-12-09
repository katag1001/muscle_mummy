import type { Plan, PlanTemplate, PlanVideo } from '@/store/types';
import { uuid } from './ids';
import { parseYouTubeId } from './youtube';

export function makeVideo(url: string, title?: string | null, durationSec?: number | null): PlanVideo | null {
  const youtubeId = parseYouTubeId(url);
  if (!youtubeId) return null;
  return {
    slotId: uuid(),
    youtubeId,
    url: url.trim(),
    title: title ?? null,
    channel: null,
    durationSec: durationSec ?? null,
    completedOn: null,
  };
}

export function buildPlan(name: string, urls: string[], createdAt: string, templateId: string | null = null): Plan {
  return {
    id: uuid(),
    name: name.trim() || 'My plan',
    templateId,
    videos: urls.map((u) => makeVideo(u)).filter((v): v is PlanVideo => v !== null),
    createdAt,
    completedAt: null,
  };
}

export function buildPlanFromTemplate(t: PlanTemplate, createdAt: string): Plan {
  return {
    id: uuid(),
    name: t.name,
    templateId: t.id,
    videos: t.videos
      .map((v) => makeVideo(v.url, v.title, v.durationSec))
      .filter((v): v is PlanVideo => v !== null),
    createdAt,
    completedAt: null,
  };
}

/** Today's workout: the first video not yet completed. */
export const nextVideo = (plan: Plan | null | undefined): PlanVideo | null =>
  plan?.videos.find((v) => v.completedOn === null) ?? null;

export const nextVideoIndex = (plan: Plan) => plan.videos.findIndex((v) => v.completedOn === null);

export function planProgress(plan: Plan | null | undefined) {
  if (!plan) return { done: 0, total: 0 };
  return { done: plan.videos.filter((v) => v.completedOn !== null).length, total: plan.videos.length };
}

export const isPlanComplete = (plan: Plan) =>
  plan.videos.length > 0 && plan.videos.every((v) => v.completedOn !== null);

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length) return list;
  const target = Math.max(0, Math.min(list.length - 1, to));
  const copy = list.slice();
  const [item] = copy.splice(from, 1);
  copy.splice(target, 0, item);
  return copy;
}
