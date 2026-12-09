import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ToastAndroid } from 'react-native';
import type { CompletionResult } from '@/store/types';
import { copy } from './copy';

/** Shows the right celebration for a completed workout (or a toast for a rewatch). */
export function celebrate(result: CompletionResult | null, mode: 'push' | 'replace' = 'replace') {
  if (!result) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  if (result.kind === 'rewatch') {
    ToastAndroid.show(copy.rewatchToast, ToastAndroid.SHORT);
    return;
  }
  const href = {
    pathname: '/celebration' as const,
    params: {
      kind: result.kind,
      streak: String(result.streak),
      minutes: String(result.minutesAdded),
      milestone: result.milestoneDays ? String(result.milestoneDays) : '',
      planId: result.planId,
    },
  };
  if (mode === 'push') router.push(href);
  else router.replace(href);
}
