import * as Updates from 'expo-updates';
import { useEffect } from 'react';
import { AppState } from 'react-native';

const MIN_GAP_MS = 10 * 60_000;

/**
 * Downloads over-the-air updates in the background. The app checks on launch by itself;
 * this also checks on coming back to the foreground, at most every 10 minutes.
 * Returns true once an update is downloaded and a restart will apply it.
 */
export function useOtaUpdates(): boolean {
  const { isUpdatePending } = Updates.useUpdates();

  useEffect(() => {
    if (__DEV__ || !Updates.isEnabled) return;
    let last = Date.now();
    const sub = AppState.addEventListener('change', async (state) => {
      if (state !== 'active' || Date.now() - last < MIN_GAP_MS) return;
      last = Date.now();
      try {
        const check = await Updates.checkForUpdateAsync();
        if (check.isAvailable) await Updates.fetchUpdateAsync();
      } catch {
        // Offline or server hiccup: try again next time.
      }
    });
    return () => sub.remove();
  }, []);

  return isUpdatePending;
}

export function applyUpdate() {
  Updates.reloadAsync().catch(() => {});
}
