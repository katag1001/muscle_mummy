import { milestoneFor } from '@/lib/milestones';
import { buildPlan, isPlanComplete, moveItem, nextVideo, planProgress } from '@/lib/plan';

const urls = ['https://youtu.be/aaaaaaaaaaa', 'https://youtu.be/bbbbbbbbbbb', 'not a link', 'https://youtu.be/ccccccccccc'];

describe('plan helpers', () => {
  it('builds from links, skipping invalid ones', () => {
    const p = buildPlan('Test', urls, '2026-12-09T08:00:00');
    expect(p.videos.map((v) => v.youtubeId)).toEqual(['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc']);
  });

  it('next video is the first unfinished, after reorder too', () => {
    const p = buildPlan('Test', urls, '');
    p.videos[0].completedOn = '2026-12-09';
    expect(nextVideo(p)?.youtubeId).toBe('bbbbbbbbbbb');
    const moved = { ...p, videos: moveItem(p.videos, 2, 0) };
    expect(nextVideo(moved)?.youtubeId).toBe('ccccccccccc');
    expect(planProgress(p)).toEqual({ done: 1, total: 3 });
  });

  it('detects completion', () => {
    const p = buildPlan('Test', urls.slice(0, 1), '');
    expect(isPlanComplete(p)).toBe(false);
    p.videos[0].completedOn = '2026-12-09';
    expect(isPlanComplete(p)).toBe(true);
    expect(nextVideo(p)).toBeNull();
  });

  it('allows duplicates as separate slots', () => {
    const p = buildPlan('Dup', ['https://youtu.be/aaaaaaaaaaa', 'https://youtu.be/aaaaaaaaaaa'], '');
    expect(new Set(p.videos.map((v) => v.slotId)).size).toBe(2);
  });
});

describe('milestones', () => {
  it('only exact matches, rotating avatars', () => {
    expect(milestoneFor(2)).toBeNull();
    expect(milestoneFor(3)?.avatar).toBe('running');
    expect(milestoneFor(7)?.headline).toBe('ONE WEEK STRONG');
    expect(milestoneFor(50)?.avatar).toBe('running');
  });
});
