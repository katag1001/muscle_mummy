import { addDays } from 'date-fns';
import { toDateKey } from './dates';

let debugOffsetDays = 0;

const isDev = typeof __DEV__ !== 'undefined' && __DEV__;

/** Dev only: pretend "today" is n days away from the real date. */
export function setDebugOffsetDays(n: number) {
  debugOffsetDays = isDev ? n : 0;
}

export const getDebugOffsetDays = () => debugOffsetDays;

export const now = (): Date => addDays(new Date(), debugOffsetDays);

export const todayKey = () => toDateKey(now());
