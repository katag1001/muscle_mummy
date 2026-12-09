import type { Range } from '@/store/types';

export type TrackerState = { ranges: Range[]; lastPos: number | null };

/** Largest forward step (seconds) between two polls that still counts as watching. Covers 1s polling at up to 2× speed. */
export const MAX_STEP = 2.5;
export const COMPLETE_RATIO = 0.9;

export function mergeRanges(ranges: Range[]): Range[] {
  const sorted = ranges
    .filter(([a, b]) => b > a)
    .map(([a, b]) => [a, b] as Range)
    .sort((x, y) => x[0] - y[0]);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push(r);
  }
  return out;
}

export const totalSeconds = (ranges: Range[]) => ranges.reduce((sum, [a, b]) => sum + (b - a), 0);

/**
 * Feed the current playback position (polled about once a second while playing).
 * Normal forward progress is added to the watched ranges; jumps (seeking ahead or back) are not.
 */
export function applyTick(s: TrackerState, pos: number): TrackerState {
  let ranges = s.ranges;
  if (s.lastPos !== null) {
    const d = pos - s.lastPos;
    if (d > 0 && d <= MAX_STEP) ranges = mergeRanges([...ranges, [s.lastPos, pos]]);
  }
  return { ranges, lastPos: pos };
}

/** Call on pause / buffering / end / seek so the next tick starts a fresh stretch. */
export const resetAnchor = (s: TrackerState): TrackerState => ({ ...s, lastPos: null });

export const watchedRatio = (watchedSec: number, durationSec: number | null | undefined) =>
  durationSec && durationSec > 0 ? Math.min(1, watchedSec / durationSec) : 0;

export const isComplete = (watchedSec: number, durationSec: number | null | undefined) =>
  !!durationSec && durationSec > 0 && watchedSec / durationSec >= COMPLETE_RATIO;
