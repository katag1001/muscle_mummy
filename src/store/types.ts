/** Local calendar date, "YYYY-MM-DD". */
export type DateKey = string;

export type PlanTemplate = {
  id: string;
  name: string;
  videos: { url: string; title?: string; durationSec?: number }[];
};

export type PlanVideo = {
  /** Stays the same when the link is swapped. */
  slotId: string;
  youtubeId: string;
  url: string;
  title: string | null;
  channel: string | null;
  durationSec: number | null;
  /** Date the video counted for the plan (not a rewatch). */
  completedOn: DateKey | null;
};

export type Plan = {
  id: string;
  name: string;
  templateId: string | null;
  /** Order = queue. */
  videos: PlanVideo[];
  createdAt: string;
  completedAt: string | null;
};

export type Range = [number, number];

export type WatchSession = {
  id: string;
  date: DateKey;
  planId: string;
  slotId: string;
  youtubeId: string;
  watchedRanges: Range[];
  watchedSec: number;
  lastPositionSec: number;
  durationSec: number | null;
  completed: boolean;
  isRewatch: boolean;
  updatedAt: string;
};

export type ActivityType = 'walk' | 'run' | 'swim' | 'cycle' | 'yoga' | 'gym' | 'sport' | 'other';

/** Exercise logged by hand, outside the plan. Adds minutes only; never affects streaks. */
export type Activity = {
  id: string;
  date: DateKey;
  type: ActivityType;
  minutes: number;
  /** What the user typed for an "other" activity; null for every other type. */
  name: string | null;
  createdAt: string;
};

export type DayStatus = 'done' | 'rest' | 'missed' | 'no-plan';
export type DayRecord = { date: DateKey; status: DayStatus };

export type TodayStatus = 'done' | 'rest' | 'pending' | 'no-plan';

export type Settings = {
  /** "HH:mm" */
  reminderTime: string;
  nudgeEnabled: boolean;
  /** "HH:mm" */
  nudgeTime: string;
  /** 0 = Sun … 6 = Sat */
  restWeekdays: number[];
};

export type AppData = {
  schemaVersion: number;
  plans: Plan[];
  activePlanId: string | null;
  sessions: WatchSession[];
  activities: Activity[];
  dayLog: Record<DateKey, DayRecord>;
  manualRestDates: DateKey[];
  lastClosedDate: DateKey | null;
  firstUseDate: DateKey | null;
  settings: Settings;
  /** The missed day whose "streak broken" banner was dismissed. */
  dismissedMissedDate: DateKey | null;
  /** Dev only: shifts "today" by this many days. */
  debugDayOffset: number;
};

export type CompletionKind = 'daily' | 'milestone' | 'plan' | 'rewatch' | 'extra';

export type CompletionResult = {
  kind: CompletionKind;
  streak: number;
  minutesAdded: number;
  milestoneDays: number | null;
  planId: string;
};
