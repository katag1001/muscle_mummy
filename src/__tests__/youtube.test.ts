import rawTemplates from '@/data/plans.json';
import type { PlanTemplate } from '@/store/types';

const templates = rawTemplates as PlanTemplate[];
import { parseYouTubeId, splitLinks } from '@/lib/youtube';

const ID = 'zTgUQKVR740';

describe('parseYouTubeId', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=42s`,
    `https://www.youtube.com/watch?list=PL123&v=${ID}&index=2`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://music.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc123`,
    `youtu.be/${ID}`,
    `https://www.youtube.com/shorts/${ID}`,
    `https://www.youtube.com/embed/${ID}`,
    `https://www.youtube.com/live/${ID}?feature=share`,
    `https://www.youtube-nocookie.com/embed/${ID}`,
    `  ${ID}  `,
  ])('parses %s', (input) => {
    expect(parseYouTubeId(input)).toBe(ID);
  });

  it.each(['', 'hello', 'https://vimeo.com/12345', 'https://www.youtube.com/watch?v=short', 'https://www.youtube.com/'])(
    'rejects %s',
    (input) => {
      expect(parseYouTubeId(input)).toBeNull();
    }
  );

  it('splits pasted links', () => {
    expect(splitLinks(` a \n\n b\r\nc `)).toEqual(['a', 'b', 'c']);
  });

  it('every bundled plan URL parses', () => {
    for (const t of templates) for (const v of t.videos) expect(parseYouTubeId(v.url)).not.toBeNull();
  });
});
