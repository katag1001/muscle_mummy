import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type { YoutubeIframeRef } from 'react-native-youtube-iframe';
import { applyTick, isComplete, resetAnchor, totalSeconds, type TrackerState } from '@/lib/watchTracking';
import { useStore } from '@/store/store';
import type { WatchSession } from '@/store/types';

const POLL_MS = 1000;
const SAVE_MS = 5000;

/**
 * Polls the YouTube player about once a second while it's playing, adds genuinely
 * watched seconds to the session, saves regularly, and fires onComplete once at 90%.
 * onEnded fires when the video plays to its end (after a final progress check).
 */
export function useWatchTracker(session: WatchSession | null, onComplete: () => void, onEnded?: () => void) {
  const playerRef = useRef<YoutubeIframeRef | null>(null);
  const tracker = useRef<TrackerState>({ ranges: session?.watchedRanges ?? [], lastPos: null });
  const posRef = useRef(session?.lastPositionSec ?? 0);
  const durationRef = useRef<number | null>(session?.durationSec ?? null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const busy = useRef(false);
  const lastSave = useRef(Date.now());
  const completed = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onEndedRef = useRef(onEnded);
  useEffect(() => {
    onCompleteRef.current = onComplete;
    onEndedRef.current = onEnded;
  });

  const [watchedSec, setWatchedSec] = useState(() => totalSeconds(session?.watchedRanges ?? []));
  const [durationSec, setDurationSec] = useState<number | null>(session?.durationSec ?? null);
  const [debug, setDebug] = useState({ pos: 0, ranges: 0 });

  const sessionId = session?.id;

  const save = useCallback(() => {
    if (!sessionId) return;
    useStore.getState().recordProgress(sessionId, tracker.current.ranges, posRef.current, durationRef.current);
    lastSave.current = Date.now();
  }, [sessionId]);

  const checkComplete = useCallback(() => {
    if (completed.current) return;
    if (isComplete(totalSeconds(tracker.current.ranges), durationRef.current)) {
      completed.current = true;
      save();
      onCompleteRef.current();
    }
  }, [save]);

  const tick = useCallback(async () => {
    const player = playerRef.current;
    if (!player || busy.current) return;
    busy.current = true;
    try {
      const pos = await player.getCurrentTime();
      if (typeof pos !== 'number' || Number.isNaN(pos)) return;
      tracker.current = applyTick(tracker.current, pos);
      posRef.current = pos;
      setWatchedSec(totalSeconds(tracker.current.ranges));
      if (__DEV__) setDebug({ pos, ranges: tracker.current.ranges.length });
      if (Date.now() - lastSave.current >= SAVE_MS) save();
      checkComplete();
    } catch {
      // Player not ready yet; try again next tick.
    } finally {
      busy.current = false;
    }
  }, [save, checkComplete]);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    tracker.current = resetAnchor(tracker.current);
  }, []);

  const onChangeState = useCallback(
    async (state: string) => {
      if (state === 'ended') {
        // Count the last second or so before stopping, so 90% is reached if it should be.
        await tick();
        stop();
        save();
        checkComplete();
        onEndedRef.current?.();
        return;
      }
      if (state === 'playing') {
        if (!timer.current) {
          tracker.current = resetAnchor(tracker.current);
          void tick();
          timer.current = setInterval(() => void tick(), POLL_MS);
        }
      } else {
        stop();
        save();
      }
    },
    [tick, stop, save, checkComplete]
  );

  const onReady = useCallback(async () => {
    try {
      const d = await playerRef.current?.getDuration();
      if (d && d > 0) {
        durationRef.current = d;
        setDurationSec(d);
        if (session) {
          const st = useStore.getState();
          const known = st.plans.flatMap((p) => p.videos).find((v) => v.youtubeId === session.youtubeId);
          if (!known?.durationSec || Math.abs(known.durationSec - d) > 1) st.setVideoDuration(session.youtubeId, Math.round(d));
        }
        save();
        checkComplete();
      }
    } catch {
      // ignore
    }
  }, [session, save, checkComplete]);

  // Save and stop when leaving the screen or backgrounding the app.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s !== 'active') {
        stop();
        save();
      }
    });
    return () => {
      sub.remove();
      stop();
      save();
    };
  }, [stop, save]);

  return { playerRef, watchedSec, durationSec, onChangeState, onReady, debug, ranges: tracker.current.ranges };
}
