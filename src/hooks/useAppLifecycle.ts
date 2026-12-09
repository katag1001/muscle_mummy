import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { configureNotifications, rescheduleAll, scheduleKey } from '@/services/notifications';
import { refreshToday, useStore } from '@/store/store';

/** Brings the app up to date: today's date, closing out past days. */
function catchUp() {
  refreshToday();
  const s = useStore.getState();
  s.ensureFirstUse();
  s.closeOutPastDays();
}

/**
 * Runs once the saved data has loaded:
 * - closes out past days on launch, on foreground, and when the date changes
 * - keeps notifications in step with the data
 * - opens Today when a notification is tapped
 */
export function useAppLifecycle(ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    configureNotifications();
    catchUp();

    let lastKey = scheduleKey();
    void rescheduleAll();

    const appSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        catchUp();
        lastKey = scheduleKey();
        void rescheduleAll();
      }
    });

    const timer = setInterval(catchUp, 60_000);

    let pending: ReturnType<typeof setTimeout> | null = null;
    const unsubStore = useStore.subscribe(() => {
      const key = scheduleKey();
      if (key === lastKey) return;
      lastKey = key;
      if (pending) clearTimeout(pending);
      pending = setTimeout(() => void rescheduleAll(), 400);
    });

    const responseSub = Notifications.addNotificationResponseReceivedListener(() => {
      router.navigate('/');
    });

    return () => {
      appSub.remove();
      clearInterval(timer);
      unsubStore();
      responseSub.remove();
      if (pending) clearTimeout(pending);
    };
  }, [ready]);
}
