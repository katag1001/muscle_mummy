jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { activityLabel, parseMinutes } from '@/lib/activities';
import { setDebugOffsetDays, todayKey } from '@/lib/clock';
import { addDaysKey } from '@/lib/dates';
import { todayStatus } from '@/lib/days';
import { totalMinutes } from '@/lib/stats';
import { CURRENT_SCHEMA_VERSION, migrate } from '@/store/migrations';
import { useStore } from '@/store/store';
import type { Activity, WatchSession } from '@/store/types';

const s = () => useStore.getState();

beforeEach(() => {
  setDebugOffsetDays(0);
  s().resetAll();
});

const session = (watchedSec: number) => ({ watchedSec }) as WatchSession;
const activity = (minutes: number) => ({ minutes }) as Activity;

describe('totalMinutes', () => {
  it('adds logged exercise to watched time', () => {
    expect(totalMinutes([session(600), session(90)], [activity(30), activity(15)])).toBe(11 + 45);
  });
  it('works with no activities', () => {
    expect(totalMinutes([session(600)])).toBe(10);
  });
});

describe('parseMinutes', () => {
  it.each([
    ['30', 30],
    [' 45 ', 45],
    ['0', null],
    ['', null],
    ['2.5', null],
    ['-5', null],
    ['abc', null],
  ])('%p → %p', (input, out) => expect(parseMinutes(input)).toBe(out));
});

describe('store: logged exercise', () => {
  it('logs, totals and removes', () => {
    const a = s().logActivity({ type: 'walk', minutes: 40 });
    expect(a).not.toBeNull();
    expect(a!.date).toBe(todayKey());
    expect(a!.name).toBeNull();
    s().logActivity({ type: 'swim', minutes: 20, date: addDaysKey(todayKey(), -5) });
    expect(s().activities).toHaveLength(2);
    expect(s().activities[1].date).toBe(addDaysKey(todayKey(), -5));
    expect(totalMinutes(s().sessions, s().activities)).toBe(60);

    s().removeActivity(a!.id);
    expect(s().activities.map((x) => x.type)).toEqual(['swim']);
  });

  it('keeps a typed name only for "other"', () => {
    const o = s().logActivity({ type: 'other', minutes: 30, name: '  Paddleboarding ' });
    expect(o!.name).toBe('Paddleboarding');
    expect(activityLabel(o!)).toBe('Paddleboarding');
    const blank = s().logActivity({ type: 'other', minutes: 30, name: '  ' });
    expect(blank!.name).toBeNull();
    expect(activityLabel(blank!)).toBe('Other');
    const walk = s().logActivity({ type: 'walk', minutes: 30, name: 'ignored' });
    expect(walk!.name).toBeNull();
    expect(activityLabel(walk!)).toBe('Walk');
  });

  it('rejects future dates', () => {
    expect(s().logActivity({ type: 'run', minutes: 30, date: addDaysKey(todayKey(), 1) })).toBeNull();
    expect(s().activities).toHaveLength(0);
  });

  it('rejects out-of-range minutes', () => {
    expect(s().logActivity({ type: 'run', minutes: 0 })).toBeNull();
    expect(s().logActivity({ type: 'run', minutes: 601 })).toBeNull();
    expect(s().logActivity({ type: 'run', minutes: Number.NaN })).toBeNull();
    expect(s().activities).toHaveLength(0);
  });

  it('does not count as a workout day', () => {
    s().createPlanFromLinks('One', ['https://youtu.be/aaaaaaaaaaa']);
    s().logActivity({ type: 'gym', minutes: 60 });
    expect(todayStatus(s(), todayKey())).toBe('pending');
  });

  it('resetAll clears activities', () => {
    s().logActivity({ type: 'yoga', minutes: 30 });
    s().resetAll();
    expect(s().activities).toEqual([]);
  });
});

describe('migrate', () => {
  it('v1 → v2 adds an empty activity list and keeps the rest', () => {
    const out = migrate({ schemaVersion: 1, sessions: [{ id: 'x' }] }, 1) as unknown as Record<string, unknown>;
    expect(out.activities).toEqual([]);
    expect(out.sessions).toEqual([{ id: 'x' }]);
    expect(out.schemaVersion).toBe(CURRENT_SCHEMA_VERSION);
  });

  it('v2 → v3 drops notes; an "other" note becomes its name', () => {
    const out = migrate(
      {
        activities: [
          { id: 'a', type: 'walk', minutes: 10, date: '2026-12-01', note: 'park', createdAt: '' },
          { id: 'b', type: 'other', minutes: 20, date: '2026-12-02', note: ' Climbing ', createdAt: '' },
          { id: 'c', type: 'other', minutes: 30, date: '2026-12-03', note: null, createdAt: '' },
        ],
      },
      2
    ) as unknown as { activities: Record<string, unknown>[] };
    expect(out.activities.map((a) => a.name)).toEqual([null, 'Climbing', null]);
    expect(out.activities.every((a) => !('note' in a))).toBe(true);
    expect(out.activities[0].minutes).toBe(10);
  });
});
