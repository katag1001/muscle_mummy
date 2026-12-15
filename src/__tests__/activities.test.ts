jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { parseMinutes } from '@/lib/activities';
import { setDebugOffsetDays, todayKey } from '@/lib/clock';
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
    const a = s().logActivity({ type: 'walk', minutes: 40, note: '  park  ' });
    expect(a).not.toBeNull();
    expect(a!.date).toBe(todayKey());
    expect(a!.note).toBe('park');
    s().logActivity({ type: 'swim', minutes: 20, note: '   ' });
    expect(s().activities).toHaveLength(2);
    expect(s().activities[1].note).toBeNull();
    expect(totalMinutes(s().sessions, s().activities)).toBe(60);

    s().removeActivity(a!.id);
    expect(s().activities.map((x) => x.type)).toEqual(['swim']);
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
});
