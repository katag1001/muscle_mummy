import { addDays, format } from 'date-fns';
import type { DateKey } from '@/store/types';

export const toDateKey = (d: Date): DateKey => format(d, 'yyyy-MM-dd');

export const fromDateKey = (key: DateKey): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDaysKey = (key: DateKey, n: number): DateKey => toDateKey(addDays(fromDateKey(key), n));

/** 0 = Sunday … 6 = Saturday */
export const weekdayOf = (key: DateKey): number => fromDateKey(key).getDay();

/** Every date from start to end, inclusive. Empty if start > end. */
export function eachDayKey(start: DateKey, end: DateKey): DateKey[] {
  const out: DateKey[] = [];
  for (let k = start; k <= end; k = addDaysKey(k, 1)) out.push(k);
  return out;
}

export const maxKey = (a: DateKey, b: DateKey) => (a > b ? a : b);

/** "HH:mm" → { hour, minute } */
export function parseTime(t: string): { hour: number; minute: number } {
  const [h, m] = t.split(':').map(Number);
  return { hour: h || 0, minute: m || 0 };
}

export const formatTime = (hour: number, minute: number) =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

/** Date object for a date key at a given "HH:mm" in local time. */
export function atTime(key: DateKey, time: string): Date {
  const d = fromDateKey(key);
  const { hour, minute } = parseTime(time);
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function formatDuration(sec: number | null | undefined): string {
  if (!sec || sec <= 0) return '';
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
