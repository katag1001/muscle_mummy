import type { IconName } from '@/components/ui';
import type { Activity, ActivityType } from '@/store/types';

export const ACTIVITY_TYPES: { type: ActivityType; label: string; icon: IconName }[] = [
  { type: 'walk', label: 'Walk', icon: 'map' },
  { type: 'run', label: 'Run', icon: 'wind' },
  { type: 'swim', label: 'Swim', icon: 'droplet' },
  { type: 'cycle', label: 'Cycle', icon: 'disc' },
  { type: 'yoga', label: 'Yoga', icon: 'sun' },
  { type: 'gym', label: 'Gym', icon: 'trending-up' },
  { type: 'sport', label: 'Sport', icon: 'target' },
  { type: 'other', label: 'Other', icon: 'activity' },
];

export const MINUTE_PRESETS = [15, 30, 45, 60];

export const activityMeta = (type: ActivityType) =>
  ACTIVITY_TYPES.find((t) => t.type === type) ?? ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1];

/** What to call an entry: the typed name for "other", otherwise the type's label. */
export const activityLabel = (a: Pick<Activity, 'type' | 'name'>) =>
  (a.type === 'other' && a.name) || activityMeta(a.type).label;

/** Whole minutes from a text field, or null if it isn't a positive whole number. */
export function parseMinutes(input: string): number | null {
  const t = input.trim();
  if (!/^\d+$/.test(t)) return null;
  const n = Number(t);
  return n > 0 ? n : null;
}
