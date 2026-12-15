import { useMemo } from 'react';
import { addDaysKey, fromDateKey, toDateKey } from '@/lib/dates';
import { didWorkout, isFixedRestDay, latestMissed, todayStatus } from '@/lib/days';
import { nextVideo, nextVideoIndex, planProgress } from '@/lib/plan';
import { bestStreak, currentStreak, totalMinutes, workoutsCompleted } from '@/lib/stats';
import { useClock, useStore } from './store';
import type { Activity, DateKey, Plan, TodayStatus } from './types';

export const useToday = () => useClock((s) => s.today);

export function useActivePlan(): Plan | null {
  const plans = useStore((s) => s.plans);
  const activePlanId = useStore((s) => s.activePlanId);
  return useMemo(() => plans.find((p) => p.id === activePlanId) ?? null, [plans, activePlanId]);
}

function useTodayStatus(): TodayStatus {
  const today = useToday();
  const plans = useStore((s) => s.plans);
  const sessions = useStore((s) => s.sessions);
  const manualRestDates = useStore((s) => s.manualRestDates);
  const settings = useStore((s) => s.settings);
  const activePlanId = useStore((s) => s.activePlanId);
  return useMemo(
    () => todayStatus({ plans, sessions, manualRestDates, settings, activePlanId }, today),
    [plans, sessions, manualRestDates, settings, activePlanId, today]
  );
}

export function useStats() {
  const today = useToday();
  const status = useTodayStatus();
  const dayLog = useStore((s) => s.dayLog);
  const sessions = useStore((s) => s.sessions);
  const activities = useStore((s) => s.activities);
  const firstUseDate = useStore((s) => s.firstUseDate);
  return useMemo(
    () => ({
      currentStreak: currentStreak(dayLog, status, today, firstUseDate),
      bestStreak: bestStreak(dayLog, status, today),
      totalMinutes: totalMinutes(sessions, activities),
      workoutsCompleted: workoutsCompleted(dayLog, status, today),
    }),
    [dayLog, sessions, activities, status, today, firstUseDate]
  );
}

/** Logged exercise, newest first. */
export function useRecentActivities(limit = 10): Activity[] {
  const activities = useStore((s) => s.activities);
  return useMemo(
    () =>
      [...activities]
        .sort((a, b) => (a.date === b.date ? (a.createdAt < b.createdAt ? 1 : -1) : a.date < b.date ? 1 : -1))
        .slice(0, limit),
    [activities, limit]
  );
}

export function useTodayView() {
  const today = useToday();
  const status = useTodayStatus();
  const plan = useActivePlan();
  const sessions = useStore((s) => s.sessions);
  const manualRestDates = useStore((s) => s.manualRestDates);
  const settings = useStore((s) => s.settings);
  const dayLog = useStore((s) => s.dayLog);
  const dismissedMissedDate = useStore((s) => s.dismissedMissedDate);
  const stats = useStats();

  return useMemo(() => {
    const video = nextVideo(plan);
    const index = plan ? nextVideoIndex(plan) : -1;
    const session = video
      ? sessions.find((s) => s.date === today && s.slotId === video.slotId && s.youtubeId === video.youtubeId && !s.completed) ?? null
      : null;
    const missed = latestMissed(dayLog);
    const showStreakBroken =
      missed !== null &&
      missed !== dismissedMissedDate &&
      missed >= addDaysKey(today, -7) &&
      stats.currentStreak === 0 &&
      status !== 'done';
    // The most recently finished plan, if no plan is active.
    const planJustCompleted = plan?.completedAt != null;
    return {
      today,
      status,
      plan,
      video,
      index,
      progress: planProgress(plan),
      session,
      isManualRest: manualRestDates.includes(today),
      isFixedRest: isFixedRestDay({ settings }, today),
      workedOutToday: didWorkout(sessions, today),
      missedDate: missed,
      showStreakBroken,
      planJustCompleted,
      stats,
    };
  }, [plan, sessions, manualRestDates, settings, dayLog, dismissedMissedDate, stats, status, today]);
}

export type CalendarCell = {
  date: DateKey;
  day: number;
  inMonth: boolean;
  kind: 'done' | 'rest' | 'missed' | 'no-plan' | 'today' | 'future' | 'before-start';
  isToday: boolean;
};

/** Month grid (Monday first) with a status for every day. month is 0-based. */
export function useCalendarMonth(year: number, month: number): CalendarCell[] {
  const today = useToday();
  const status = useTodayStatus();
  const dayLog = useStore((s) => s.dayLog);
  const firstUseDate = useStore((s) => s.firstUseDate);

  return useMemo(() => {
    const first = new Date(year, month, 1);
    const lead = (first.getDay() + 6) % 7; // days before the 1st, Monday-first
    const start = toDateKey(new Date(year, month, 1 - lead));
    const cells: CalendarCell[] = [];
    for (let i = 0; i < 42; i++) {
      const date = addDaysKey(start, i);
      const d = fromDateKey(date);
      const inMonth = d.getMonth() === month;
      let kind: CalendarCell['kind'];
      if (date === today) kind = status === 'done' ? 'done' : status === 'rest' ? 'rest' : 'today';
      else if (date > today) kind = 'future';
      else if (!firstUseDate || date < firstUseDate) kind = 'before-start';
      else kind = dayLog[date]?.status ?? 'no-plan';
      cells.push({ date, day: d.getDate(), inMonth, kind, isToday: date === today });
    }
    // Trim trailing weeks that belong entirely to the next month.
    while (cells.length > 28 && cells.slice(-7).every((c) => !c.inMonth)) cells.splice(-7);
    return cells;
  }, [year, month, today, status, dayLog, firstUseDate]);
}
