import { closeOutDays, dayStatusFor, todayStatus } from '@/lib/days';
import { bestStreak, currentStreak, workoutsCompleted } from '@/lib/stats';
import type { AppData, DayRecord, Plan, WatchSession } from '@/store/types';

// 2026-12-07 is a Monday.
const plan = (createdAt: string, completedAt: string | null = null): Plan => ({
  id: 'p1',
  name: 'P',
  templateId: null,
  videos: [],
  createdAt,
  completedAt,
});

const done = (date: string, rewatch = false): WatchSession => ({
  id: date + rewatch,
  date,
  planId: 'p1',
  slotId: 's',
  youtubeId: 'x',
  watchedRanges: [],
  watchedSec: 600,
  lastPositionSec: 0,
  durationSec: 600,
  completed: true,
  isRewatch: rewatch,
  updatedAt: '',
});

const base = (over: Partial<AppData> = {}): AppData => ({
  schemaVersion: 2,
  plans: [plan('2026-12-01T09:00:00')],
  activePlanId: 'p1',
  sessions: [],
  activities: [],
  dayLog: {},
  manualRestDates: [],
  lastClosedDate: null,
  firstUseDate: '2026-12-01',
  settings: { reminderTime: '08:00', nudgeEnabled: true, nudgeTime: '19:00', restWeekdays: [] },
  dismissedMissedDate: null,
  debugDayOffset: 0,
  ...over,
});

const log = (entries: [string, DayRecord['status']][]) =>
  Object.fromEntries(entries.map(([date, status]) => [date, { date, status }]));

describe('dayStatusFor', () => {
  it('done beats rest', () => {
    const d = base({ sessions: [done('2026-12-07')], manualRestDates: ['2026-12-07'] });
    expect(dayStatusFor(d, '2026-12-07')).toBe('done');
  });
  it('rewatch alone is not done', () => {
    expect(dayStatusFor(base({ sessions: [done('2026-12-07', true)] }), '2026-12-07')).toBe('missed');
  });
  it('fixed rest weekday', () => {
    const d = base({ settings: { ...base().settings, restWeekdays: [1] } });
    expect(dayStatusFor(d, '2026-12-07')).toBe('rest');
  });
  it('manual rest', () => {
    expect(dayStatusFor(base({ manualRestDates: ['2026-12-07'] }), '2026-12-07')).toBe('rest');
  });
  it('no-plan before the plan existed and after it finished', () => {
    const d = base({ plans: [plan('2026-12-03T09:00:00', '2026-12-05T10:00:00')] });
    expect(dayStatusFor(d, '2026-12-02')).toBe('no-plan');
    expect(dayStatusFor(d, '2026-12-04')).toBe('missed');
    expect(dayStatusFor(d, '2026-12-05')).toBe('missed');
    expect(dayStatusFor(d, '2026-12-06')).toBe('no-plan');
  });
});

describe('closeOutDays', () => {
  it('closes every past day once, never today', () => {
    const d = base({ sessions: [done('2026-12-02')] });
    const r = closeOutDays(d, '2026-12-05');
    expect(Object.keys(r.dayLog).sort()).toEqual(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']);
    expect(r.dayLog['2026-12-02'].status).toBe('done');
    expect(r.lastClosedDate).toBe('2026-12-04');

    // Changing settings later doesn't rewrite closed days.
    const again = closeOutDays({ ...d, ...r, manualRestDates: ['2026-12-03'] }, '2026-12-05');
    expect(again.dayLog).toBe(r.dayLog);
  });
  it('does nothing on the first day', () => {
    const d = base({ firstUseDate: '2026-12-05' });
    expect(closeOutDays(d, '2026-12-05').lastClosedDate).toBeNull();
  });
});

describe('todayStatus', () => {
  it('pending / rest / done / no-plan', () => {
    expect(todayStatus(base(), '2026-12-08')).toBe('pending');
    expect(todayStatus(base({ manualRestDates: ['2026-12-08'] }), '2026-12-08')).toBe('rest');
    expect(todayStatus(base({ sessions: [done('2026-12-08')] }), '2026-12-08')).toBe('done');
    expect(todayStatus(base({ activePlanId: null }), '2026-12-08')).toBe('no-plan');
  });
});

describe('streaks', () => {
  const l = log([
    ['2026-12-01', 'done'],
    ['2026-12-02', 'missed'],
    ['2026-12-03', 'done'],
    ['2026-12-04', 'rest'],
    ['2026-12-05', 'done'],
    ['2026-12-06', 'no-plan'],
    ['2026-12-07', 'done'],
  ]);

  it('rest and no-plan bridge without adding; missed stops', () => {
    expect(currentStreak(l, 'pending', '2026-12-08', '2026-12-01')).toBe(3);
    expect(currentStreak(l, 'done', '2026-12-08', '2026-12-01')).toBe(4);
  });
  it('missed yesterday resets', () => {
    const l2 = { ...l, ...log([['2026-12-08', 'missed']]) };
    expect(currentStreak(l2, 'pending', '2026-12-09', '2026-12-01')).toBe(0);
  });
  it('best streak', () => {
    expect(bestStreak(l, 'done', '2026-12-08')).toBe(4);
  });
  it('workouts completed', () => {
    expect(workoutsCompleted(l, 'done', '2026-12-08')).toBe(5);
  });
});
