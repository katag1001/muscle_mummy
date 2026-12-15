import type { Activity, DateKey, DayRecord, TodayStatus, WatchSession } from '@/store/types';
import { addDaysKey } from './dates';

type Log = Record<DateKey, DayRecord>;

/**
 * Workout days in a row. Rest and no-plan days bridge the gap without adding;
 * a missed day stops the count. A pending today doesn't break anything.
 */
export function currentStreak(dayLog: Log, today: TodayStatus, todayKey: DateKey, firstUse: DateKey | null): number {
  let count = today === 'done' ? 1 : 0;
  if (!firstUse) return count;
  for (let d = addDaysKey(todayKey, -1); d >= firstUse; d = addDaysKey(d, -1)) {
    const rec = dayLog[d];
    if (!rec) continue;
    if (rec.status === 'done') count++;
    else if (rec.status === 'missed') break;
  }
  return count;
}

export function bestStreak(dayLog: Log, today: TodayStatus, todayKey: DateKey): number {
  const statuses = Object.values(dayLog)
    .filter((r) => r.date < todayKey)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((r) => r.status as string);
  statuses.push(today);
  let best = 0;
  let run = 0;
  for (const s of statuses) {
    if (s === 'done') best = Math.max(best, ++run);
    else if (s === 'missed') run = 0;
  }
  return best;
}

export const totalWatchedSec = (sessions: WatchSession[]) => sessions.reduce((s, x) => s + x.watchedSec, 0);

export const activityMinutes = (activities: Activity[]) => activities.reduce((s, a) => s + a.minutes, 0);

/** Plan video time plus exercise logged by hand. */
export const totalMinutes = (sessions: WatchSession[], activities: Activity[] = []) =>
  Math.floor(totalWatchedSec(sessions) / 60) + activityMinutes(activities);

export function workoutsCompleted(dayLog: Log, today: TodayStatus, todayKey: DateKey): number {
  const past = Object.values(dayLog).filter((r) => r.date < todayKey && r.status === 'done').length;
  return past + (today === 'done' ? 1 : 0);
}
