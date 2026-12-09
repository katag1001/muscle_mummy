import { applyTick, isComplete, mergeRanges, resetAnchor, totalSeconds, TrackerState } from '@/lib/watchTracking';

const play = (s: TrackerState, positions: number[]) => positions.reduce(applyTick, s);
const start: TrackerState = { ranges: [], lastPos: null };

describe('watch tracking', () => {
  it('counts normal playback', () => {
    const s = play(start, [0, 1, 2, 3, 4, 5]);
    expect(totalSeconds(s.ranges)).toBe(5);
  });

  it('does not count skipping ahead', () => {
    const s = play(start, [0, 1, 2, 90, 91]);
    expect(totalSeconds(s.ranges)).toBe(3);
  });

  it('does not double count a rewound section', () => {
    let s = play(start, [0, 1, 2, 3, 4, 5]);
    s = play(s, [2, 3, 4, 5, 6]);
    expect(totalSeconds(s.ranges)).toBe(6);
  });

  it('counts 2x speed', () => {
    const s = play(start, [0, 2, 4, 6]);
    expect(totalSeconds(s.ranges)).toBe(6);
  });

  it('resetAnchor stops a gap after pause being counted', () => {
    let s = play(start, [0, 1, 2]);
    s = resetAnchor(s);
    s = play(s, [2.5, 3.5]);
    expect(totalSeconds(s.ranges)).toBe(3);
  });

  it('merges overlapping ranges', () => {
    expect(mergeRanges([[5, 10], [0, 3], [2, 6], [20, 21]])).toEqual([[0, 10], [20, 21]]);
  });

  it('completes at exactly 90%', () => {
    expect(isComplete(89.9, 100)).toBe(false);
    expect(isComplete(90, 100)).toBe(true);
    expect(isComplete(90, null)).toBe(false);
  });
});
