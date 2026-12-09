jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { setDebugOffsetDays } from '@/lib/clock';
import { useStore } from '@/store/store';

const s = () => useStore.getState();

/** Simulates fully watching a plan video today. */
function watchFully(planId: string, slotId: string) {
  const session = s().startOrResumeSession(planId, slotId)!;
  s().recordProgress(session.id, [[0, 600]], 600, 600);
  return s().completeSession(session.id);
}

beforeEach(() => {
  setDebugOffsetDays(0);
  s().resetAll();
});

describe('store flow', () => {
  it('starter template creates the test video plan', () => {
    const id = s().createPlanFromTemplate('starter')!;
    const plan = s().plans.find((p) => p.id === id)!;
    expect(plan.videos[0].youtubeId).toBe('zTgUQKVR740');
    expect(s().activePlanId).toBe(id);
  });

  it('daily → extra → plan complete; rewatch adds minutes only', () => {
    const id = s().createPlanFromLinks('Three', [
      'https://youtu.be/aaaaaaaaaaa',
      'https://youtu.be/bbbbbbbbbbb',
      'https://youtu.be/ccccccccccc',
    ]);
    const [a, b, c] = s().plans[0].videos;

    expect(watchFully(id, a.slotId)?.kind).toBe('daily');
    expect(watchFully(id, b.slotId)?.kind).toBe('extra');
    expect(watchFully(id, a.slotId)?.kind).toBe('rewatch');
    expect(s().plans[0].videos[0].completedOn).not.toBeNull();

    const last = watchFully(id, c.slotId);
    expect(last?.kind).toBe('plan');
    expect(s().plans[0].completedAt).not.toBeNull();
  });

  it('will not complete below 90%', () => {
    const id = s().createPlanFromLinks('One', ['https://youtu.be/aaaaaaaaaaa']);
    const v = s().plans[0].videos[0];
    const session = s().startOrResumeSession(id, v.slotId)!;
    s().recordProgress(session.id, [[0, 500]], 590, 600);
    expect(s().completeSession(session.id)).toBeNull();
  });

  it('resumes the same session on the same day', () => {
    const id = s().createPlanFromLinks('One', ['https://youtu.be/aaaaaaaaaaa']);
    const v = s().plans[0].videos[0];
    const first = s().startOrResumeSession(id, v.slotId)!;
    s().recordProgress(first.id, [[0, 100]], 100, 600);
    const again = s().startOrResumeSession(id, v.slotId)!;
    expect(again.id).toBe(first.id);
    expect(again.lastPositionSec).toBe(100);
  });

  it('swap keeps completion', () => {
    const id = s().createPlanFromLinks('Two', ['https://youtu.be/aaaaaaaaaaa', 'https://youtu.be/bbbbbbbbbbb']);
    const a = s().plans[0].videos[0];
    watchFully(id, a.slotId);
    expect(s().swapVideo(id, a.slotId, 'https://youtu.be/zzzzzzzzzzz')).toBe(true);
    const swapped = s().plans[0].videos[0];
    expect(swapped.youtubeId).toBe('zzzzzzzzzzz');
    expect(swapped.completedOn).not.toBeNull();
    expect(s().swapVideo(id, a.slotId, 'nope')).toBe(false);
  });

  it('milestone at 3 days in a row (with the day offset)', () => {
    const id = s().createPlanFromLinks('Many', [
      'https://youtu.be/aaaaaaaaaaa',
      'https://youtu.be/bbbbbbbbbbb',
      'https://youtu.be/ccccccccccc',
      'https://youtu.be/ddddddddddd',
    ]);
    const vids = s().plans[0].videos;
    expect(watchFully(id, vids[0].slotId)?.kind).toBe('daily');
    s().setDebugDayOffset(1);
    expect(watchFully(id, vids[1].slotId)?.kind).toBe('daily');
    s().setDebugDayOffset(2);
    const third = watchFully(id, vids[2].slotId);
    expect(third?.kind).toBe('milestone');
    expect(third?.streak).toBe(3);
  });
});
