import type { AvatarName } from '@/components/avatarSources';

export const MILESTONES = [3, 7, 14, 30, 50, 100] as const;

const MILESTONE_AVATARS: AvatarName[] = ['running', 'skipping', 'boxing', 'kettle_bell'];

const HEADLINES: Record<number, string> = {
  3: 'THREE IN A ROW',
  7: 'ONE WEEK STRONG',
  14: 'TWO WEEKS OF GRIT',
  30: 'A WHOLE MONTH',
  50: 'FIFTY. FIVE-OH.',
  100: 'TRIPLE DIGITS',
};

export function milestoneFor(streak: number) {
  const idx = (MILESTONES as readonly number[]).indexOf(streak);
  if (idx === -1) return null;
  return { days: streak, headline: HEADLINES[streak], avatar: MILESTONE_AVATARS[idx % MILESTONE_AVATARS.length] };
}
