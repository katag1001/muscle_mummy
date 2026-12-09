import type { AppData, DateKey, DayRecord, DayStatus, Plan, TodayStatus, WatchSession } from '@/store/types';
import { addDaysKey, eachDayKey, toDateKey, weekdayOf } from './dates';

type DayInputs = Pick<AppData, 'plans' | 'sessions' | 'manualRestDates' | 'settings'>;

export const isRestDay = (d: Pick<AppData, 'manualRestDates' | 'settings'>, date: DateKey) =>
  d.settings.restWeekdays.includes(weekdayOf(date)) || d.manualRestDates.includes(date);

export const isFixedRestDay = (d: Pick<AppData, 'settings'>, date: DateKey) =>
  d.settings.restWeekdays.includes(weekdayOf(date));

/** A plan video (not a rewatch) was completed on this date. */
export const didWorkout = (sessions: WatchSession[], date: DateKey) =>
  sessions.some((s) => s.date === date && s.completed && !s.isRewatch);

/** Was any plan running on this date (created on/before it and not finished before it)? */
export const planActiveOn = (plans: Plan[], date: DateKey) =>
  plans.some(
    (p) =>
      toDateKey(new Date(p.createdAt)) <= date &&
      (p.completedAt === null || toDateKey(new Date(p.completedAt)) >= date)
  );

export function dayStatusFor(d: DayInputs, date: DateKey): DayStatus {
  if (didWorkout(d.sessions, date)) return 'done';
  if (isRestDay(d, date)) return 'rest';
  if (!planActiveOn(d.plans, date)) return 'no-plan';
  return 'missed';
}

/**
 * Gives every past day since the last close-out a permanent status.
 * Today is never closed. Running it twice for the same day changes nothing.
 */
export function closeOutDays(
  d: DayInputs & Pick<AppData, 'dayLog' | 'lastClosedDate' | 'firstUseDate'>,
  today: DateKey
): Pick<AppData, 'dayLog' | 'lastClosedDate'> {
  if (!d.firstUseDate) return { dayLog: d.dayLog, lastClosedDate: d.lastClosedDate };
  const start = d.lastClosedDate ? addDaysKey(d.lastClosedDate, 1) : d.firstUseDate;
  const end = addDaysKey(today, -1);
  if (start > end) return { dayLog: d.dayLog, lastClosedDate: d.lastClosedDate };

  const dayLog: Record<DateKey, DayRecord> = { ...d.dayLog };
  for (const date of eachDayKey(start, end)) {
    dayLog[date] = { date, status: dayStatusFor(d, date) };
  }
  return { dayLog, lastClosedDate: end };
}

export function todayStatus(
  d: DayInputs & Pick<AppData, 'activePlanId'>,
  today: DateKey
): TodayStatus {
  if (didWorkout(d.sessions, today)) return 'done';
  const active = d.plans.find((p) => p.id === d.activePlanId);
  if (!active || active.completedAt !== null) return 'no-plan';
  if (isRestDay(d, today)) return 'rest';
  return 'pending';
}

/** Most recent missed day in the log, if any. */
export function latestMissed(dayLog: Record<DateKey, DayRecord>): DateKey | null {
  let latest: DateKey | null = null;
  for (const r of Object.values(dayLog)) if (r.status === 'missed' && (!latest || r.date > latest)) latest = r.date;
  return latest;
}
