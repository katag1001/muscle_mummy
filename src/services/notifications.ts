import { addDays } from 'date-fns';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getDebugOffsetDays, todayKey } from '@/lib/clock';
import { copy } from '@/lib/copy';
import { addDaysKey, atTime } from '@/lib/dates';
import { isRestDay, todayStatus } from '@/lib/days';
import { getActivePlan, useStore } from '@/store/store';

const CHANNEL = 'workouts';
// Far enough ahead that reminders keep coming even if the app isn't opened for weeks.
const DAYS_AHEAD = 30;

export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Workout reminders',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#111111',
    }).catch(() => {});
  }
}

export async function getPermissionStatus(): Promise<'granted' | 'denied' | 'undetermined'> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status as 'granted' | 'denied' | 'undetermined';
  } catch {
    return 'undetermined';
  }
}

/** Asks for permission if it hasn't been decided yet. Returns true if granted. */
export async function ensurePermission(): Promise<boolean> {
  const current = await getPermissionStatus();
  if (current === 'granted') return true;
  if (current === 'denied') return false;
  try {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status === 'granted') void rescheduleAll();
    return status === 'granted';
  } catch {
    return false;
  }
}

/** Real-world fire time for a (possibly debug-shifted) date key. */
const realTime = (key: string, time: string) => addDays(atTime(key, time), -getDebugOffsetDays());

let chain: Promise<void> = Promise.resolve();

/**
 * Replaces all scheduled notifications with a rolling 30-day schedule:
 * a reminder and (optionally) an evening nudge per workout day, none on rest days,
 * none today once the workout is done, none without an active plan.
 */
export function rescheduleAll(): Promise<void> {
  chain = chain.then(doReschedule).catch(() => {});
  return chain;
}

async function doReschedule() {
  if ((await getPermissionStatus()) !== 'granted') return;
  await Notifications.cancelAllScheduledNotificationsAsync();

  const s = useStore.getState();
  const plan = getActivePlan(s);
  if (!plan || plan.completedAt) return;

  const today = todayKey();
  const nowMs = Date.now();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const key = addDaysKey(today, i);
    if (isRestDay(s, key)) continue;
    if (i === 0 && todayStatus(s, today) !== 'pending') continue;
    const seed = Number(key.replace(/-/g, ''));

    const slots: { time: string; content: { title: string; body: string } }[] = [
      { time: s.settings.reminderTime, content: copy.notifReminder(seed) },
    ];
    if (s.settings.nudgeEnabled) slots.push({ time: s.settings.nudgeTime, content: copy.notifNudge(seed) });

    for (const slot of slots) {
      const date = realTime(key, slot.time);
      if (date.getTime() <= nowMs + 5000) continue;
      await Notifications.scheduleNotificationAsync({
        content: { ...slot.content, data: { url: '/' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
      });
    }
  }
}

/** Key that changes whenever the notification schedule would change. */
export function scheduleKey(): string {
  const s = useStore.getState();
  const plan = getActivePlan(s);
  const today = todayKey();
  return JSON.stringify([
    today,
    plan?.id ?? null,
    plan?.completedAt ?? null,
    todayStatus(s, today),
    s.manualRestDates.filter((d) => d >= today),
    s.settings,
  ]);
}

/** Fires a sample reminder in 10 seconds (time to lock the phone). Returns false without permission. */
export async function sendTestNotification(): Promise<boolean> {
  if (!(await ensurePermission())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { ...copy.notifReminder(Date.now()), data: { url: '/' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10, channelId: CHANNEL },
  });
  return true;
}

export async function listScheduled(): Promise<string[]> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.map((n) => {
    const t = n.trigger as { value?: number; date?: number } | null;
    const when = t?.value ?? t?.date;
    return `${when ? new Date(when).toLocaleString() : '?'} — ${n.content.title}`;
  });
}
