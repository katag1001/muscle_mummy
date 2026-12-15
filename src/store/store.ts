import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import templates from '@/data/plans.json';
import { now, setDebugOffsetDays, todayKey } from '@/lib/clock';
import { closeOutDays, todayStatus } from '@/lib/days';
import { uuid } from '@/lib/ids';
import { milestoneFor } from '@/lib/milestones';
import { buildPlan, buildPlanFromTemplate, isPlanComplete, makeVideo, moveItem } from '@/lib/plan';
import { currentStreak } from '@/lib/stats';
import { isComplete, totalSeconds } from '@/lib/watchTracking';
import { parseYouTubeId } from '@/lib/youtube';
import { CURRENT_SCHEMA_VERSION, migrate } from './migrations';
import type {
  Activity,
  ActivityType,
  AppData,
  CompletionResult,
  Plan,
  PlanTemplate,
  PlanVideo,
  Range,
  Settings,
  WatchSession,
} from './types';

export const DEFAULT_SETTINGS: Settings = {
  reminderTime: '08:00',
  nudgeEnabled: true,
  nudgeTime: '19:00',
  restWeekdays: [],
};

export const initialData = (): AppData => ({
  schemaVersion: CURRENT_SCHEMA_VERSION,
  plans: [],
  activePlanId: null,
  sessions: [],
  activities: [],
  dayLog: {},
  manualRestDates: [],
  lastClosedDate: null,
  firstUseDate: null,
  settings: DEFAULT_SETTINGS,
  dismissedMissedDate: null,
  debugDayOffset: 0,
});

export const MAX_ACTIVITY_MINUTES = 600;

export const PLAN_TEMPLATES = templates as PlanTemplate[];

type Actions = {
  ensureFirstUse: () => void;
  createPlanFromTemplate: (templateId: string) => string | null;
  createPlanFromLinks: (name: string, urls: string[]) => string;
  renamePlan: (planId: string, name: string) => void;
  addVideos: (planId: string, urls: string[]) => void;
  removeVideo: (planId: string, slotId: string) => void;
  moveVideo: (planId: string, slotId: string, toIndex: number) => void;
  swapVideo: (planId: string, slotId: string, url: string) => boolean;
  setVideoMeta: (youtubeId: string, meta: { title: string; channel: string }) => void;
  setVideoDuration: (youtubeId: string, durationSec: number) => void;
  startOrResumeSession: (planId: string, slotId: string) => WatchSession | null;
  recordProgress: (sessionId: string, ranges: Range[], lastPositionSec: number, durationSec: number | null) => void;
  completeSession: (sessionId: string) => CompletionResult | null;
  /** Logs exercise done outside the plan. Returns null unless minutes rounds to 1–600 and the date isn't in the future. */
  logActivity: (input: { type: ActivityType; minutes: number; date?: string; name?: string | null }) => Activity | null;
  removeActivity: (id: string) => void;
  markRestToday: () => void;
  undoRestToday: () => void;
  closeOutPastDays: () => void;
  updateSettings: (partial: Partial<Settings>) => void;
  dismissStreakBroken: (missedDate: string) => void;
  setDebugDayOffset: (n: number) => void;
  /** Dev only: instantly "watch" today's next plan video in full. */
  devCompleteNext: () => CompletionResult | null;
  resetAll: () => void;
};

export type Store = AppData & Actions;

/** "Today" as seen by the UI. Refreshed on foreground, every minute, and when the debug offset changes. */
export const useClock = create<{ today: string }>(() => ({ today: todayKey() }));
export const refreshToday = () => {
  const t = todayKey();
  if (useClock.getState().today !== t) useClock.setState({ today: t });
};

/** Keep completedAt in step with the plan's videos after any edit. */
function withCompletion(plan: Plan): Plan {
  const complete = isPlanComplete(plan);
  if (complete && !plan.completedAt) return { ...plan, completedAt: now().toISOString() };
  if (!complete && plan.completedAt) return { ...plan, completedAt: null };
  return plan;
}

function mapVideos(plans: Plan[], fn: (v: PlanVideo) => PlanVideo): Plan[] {
  return plans.map((p) => ({ ...p, videos: p.videos.map(fn) }));
}

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const updatePlan = (planId: string, fn: (p: Plan) => Plan) =>
        set((s) => ({ plans: s.plans.map((p) => (p.id === planId ? withCompletion(fn(p)) : p)) }));

      const addPlan = (plan: Plan) => {
        set((s) => ({ plans: [...s.plans, plan], activePlanId: plan.id }));
        return plan.id;
      };

      return {
        ...initialData(),

        ensureFirstUse: () => {
          if (!get().firstUseDate) set({ firstUseDate: todayKey() });
        },

        createPlanFromTemplate: (templateId) => {
          const t = PLAN_TEMPLATES.find((x) => x.id === templateId);
          if (!t) return null;
          return addPlan(buildPlanFromTemplate(t, now().toISOString()));
        },

        createPlanFromLinks: (name, urls) => addPlan(buildPlan(name, urls, now().toISOString())),

        renamePlan: (planId, name) => updatePlan(planId, (p) => ({ ...p, name: name.trim() || p.name })),

        addVideos: (planId, urls) =>
          updatePlan(planId, (p) => ({
            ...p,
            videos: [...p.videos, ...urls.map((u) => makeVideo(u)).filter((v): v is PlanVideo => v !== null)],
          })),

        removeVideo: (planId, slotId) =>
          updatePlan(planId, (p) => ({ ...p, videos: p.videos.filter((v) => v.slotId !== slotId) })),

        moveVideo: (planId, slotId, toIndex) =>
          updatePlan(planId, (p) => {
            const from = p.videos.findIndex((v) => v.slotId === slotId);
            return { ...p, videos: moveItem(p.videos, from, toIndex) };
          }),

        swapVideo: (planId, slotId, url) => {
          const youtubeId = parseYouTubeId(url);
          if (!youtubeId) return false;
          // Reuse known info if the same video is already somewhere in a plan.
          const known = get()
            .plans.flatMap((p) => p.videos)
            .find((v) => v.youtubeId === youtubeId);
          updatePlan(planId, (p) => ({
            ...p,
            videos: p.videos.map((v) =>
              v.slotId === slotId
                ? {
                    ...v,
                    youtubeId,
                    url: url.trim(),
                    title: known?.title ?? null,
                    channel: known?.channel ?? null,
                    durationSec: known?.durationSec ?? null,
                  }
                : v
            ),
          }));
          return true;
        },

        setVideoMeta: (youtubeId, meta) =>
          set((s) => ({
            plans: mapVideos(s.plans, (v) =>
              v.youtubeId === youtubeId ? { ...v, title: meta.title, channel: meta.channel } : v
            ),
          })),

        setVideoDuration: (youtubeId, durationSec) =>
          set((s) => ({
            plans: mapVideos(s.plans, (v) => (v.youtubeId === youtubeId ? { ...v, durationSec } : v)),
          })),

        startOrResumeSession: (planId, slotId) => {
          const s = get();
          const plan = s.plans.find((p) => p.id === planId);
          const video = plan?.videos.find((v) => v.slotId === slotId);
          if (!plan || !video) return null;
          const today = todayKey();
          const existing = s.sessions.find(
            (x) =>
              x.date === today &&
              x.planId === planId &&
              x.slotId === slotId &&
              x.youtubeId === video.youtubeId &&
              !x.completed
          );
          if (existing) return existing;
          const session: WatchSession = {
            id: uuid(),
            date: today,
            planId,
            slotId,
            youtubeId: video.youtubeId,
            watchedRanges: [],
            watchedSec: 0,
            lastPositionSec: 0,
            durationSec: video.durationSec,
            completed: false,
            isRewatch: video.completedOn !== null,
            updatedAt: now().toISOString(),
          };
          set({ sessions: [...s.sessions, session] });
          return session;
        },

        recordProgress: (sessionId, ranges, lastPositionSec, durationSec) =>
          set((s) => ({
            sessions: s.sessions.map((x) =>
              x.id === sessionId
                ? {
                    ...x,
                    watchedRanges: ranges,
                    watchedSec: Math.round(totalSeconds(ranges)),
                    lastPositionSec,
                    durationSec: durationSec ?? x.durationSec,
                    updatedAt: now().toISOString(),
                  }
                : x
            ),
          })),

        completeSession: (sessionId) => {
          const s = get();
          const session = s.sessions.find((x) => x.id === sessionId);
          if (!session || session.completed) return null;
          if (!isComplete(session.watchedSec, session.durationSec)) return null;

          const today = todayKey();
          const before = todayStatus(s, today);
          const minutesAdded = Math.max(1, Math.round(session.watchedSec / 60));

          const sessions = s.sessions.map((x) => (x.id === sessionId ? { ...x, completed: true } : x));
          let plans = s.plans;
          let planDone = false;
          if (!session.isRewatch) {
            plans = s.plans.map((p) => {
              if (p.id !== session.planId) return p;
              const updated = withCompletion({
                ...p,
                videos: p.videos.map((v) => (v.slotId === session.slotId ? { ...v, completedOn: session.date } : v)),
              });
              planDone = updated.completedAt !== null && p.completedAt === null;
              return updated;
            });
          }
          set({ sessions, plans });

          const after = get();
          const status = todayStatus(after, today);
          const streak = currentStreak(after.dayLog, status, today, after.firstUseDate);
          const base = { streak, minutesAdded, planId: session.planId, milestoneDays: null };

          if (session.isRewatch) return { ...base, kind: 'rewatch' };
          if (planDone) return { ...base, kind: 'plan' };
          if (before === 'done') return { ...base, kind: 'extra' };
          const m = milestoneFor(streak);
          if (m) return { ...base, kind: 'milestone', milestoneDays: m.days };
          return { ...base, kind: 'daily' };
        },

        logActivity: ({ type, minutes, date, name }) => {
          const m = Math.round(minutes);
          if (!Number.isFinite(m) || m < 1 || m > MAX_ACTIVITY_MINUTES) return null;
          const today = todayKey();
          if (date && date > today) return null;
          const activity: Activity = {
            id: uuid(),
            date: date ?? today,
            type,
            minutes: m,
            name: type === 'other' ? name?.trim() || null : null,
            createdAt: now().toISOString(),
          };
          set((s) => ({ activities: [...s.activities, activity] }));
          return activity;
        },

        removeActivity: (id) => set((s) => ({ activities: s.activities.filter((a) => a.id !== id) })),

        markRestToday: () => {
          const t = todayKey();
          set((s) => (s.manualRestDates.includes(t) ? s : { manualRestDates: [...s.manualRestDates, t] }));
        },

        undoRestToday: () => {
          const t = todayKey();
          set((s) => ({ manualRestDates: s.manualRestDates.filter((d) => d !== t) }));
        },

        closeOutPastDays: () => {
          const s = get();
          const result = closeOutDays(s, todayKey());
          if (result.lastClosedDate !== s.lastClosedDate) set(result);
        },

        updateSettings: (partial) => set((s) => ({ settings: { ...s.settings, ...partial } })),

        dismissStreakBroken: (missedDate) => set({ dismissedMissedDate: missedDate }),

        setDebugDayOffset: (n) => {
          setDebugOffsetDays(n);
          set({ debugDayOffset: n });
          refreshToday();
          get().ensureFirstUse();
          get().closeOutPastDays();
        },

        devCompleteNext: () => {
          const s = get();
          const plan = getActivePlan(s);
          const video = plan?.videos.find((v) => v.completedOn === null);
          if (!plan || !video) return null;
          const session = get().startOrResumeSession(plan.id, video.slotId);
          if (!session) return null;
          const d = video.durationSec ?? 600;
          get().recordProgress(session.id, [[0, d]], d, d);
          return get().completeSession(session.id);
        },

        resetAll: () => {
          const { settings, debugDayOffset } = get();
          set({ ...initialData(), settings, debugDayOffset, firstUseDate: todayKey() });
        },
      };
    },
    {
      name: 'muscle-mummy',
      version: CURRENT_SCHEMA_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      migrate,
      partialize: (s): AppData => ({
        schemaVersion: s.schemaVersion,
        plans: s.plans,
        activePlanId: s.activePlanId,
        sessions: s.sessions,
        activities: s.activities,
        dayLog: s.dayLog,
        manualRestDates: s.manualRestDates,
        lastClosedDate: s.lastClosedDate,
        firstUseDate: s.firstUseDate,
        settings: s.settings,
        dismissedMissedDate: s.dismissedMissedDate,
        debugDayOffset: s.debugDayOffset,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) setDebugOffsetDays(state.debugDayOffset ?? 0);
        refreshToday();
      },
    }
  )
);

export const getActivePlan = (s: AppData) => s.plans.find((p) => p.id === s.activePlanId) ?? null;
