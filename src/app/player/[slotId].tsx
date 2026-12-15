import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { ProgressRing } from '@/components/ProgressRing';
import { Avatar, Button, Card, Screen } from '@/components/ui';
import { useWatchTracker } from '@/hooks/useWatchTracker';
import { celebrate } from '@/lib/celebrate';
import { copy } from '@/lib/copy';
import { watchedRatio } from '@/lib/watchTracking';
import { useStore } from '@/store/store';
import type { CompletionResult, WatchSession } from '@/store/types';
import { colors, radius, space, text } from '@/theme/tokens';

const fmt = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function PlayerScreen() {
  const { slotId } = useLocalSearchParams<{ slotId: string }>();
  const plan = useStore((s) => s.plans.find((p) => p.videos.some((v) => v.slotId === slotId)));
  const [session, setSession] = useState<WatchSession | null>(null);

  // Start (or resume) today's session once, after mount.
  useEffect(() => {
    if (!plan || session) return;
    setSession(useStore.getState().startOrResumeSession(plan.id, slotId));
  }, [plan, slotId, session]);

  if (!plan) {
    return (
      <Screen onBack={() => router.back()}>
        <Text style={text.body}>This video isn’t in your plan anymore.</Text>
      </Screen>
    );
  }
  if (!session) return <Screen onBack={() => router.back()}>{null}</Screen>;
  return <Player key={session.id} session={session} />;
}

function Player({ session }: { session: WatchSession }) {
  const { width } = useWindowDimensions();
  const video = useStore((s) =>
    s.plans.find((p) => p.id === session.planId)?.videos.find((v) => v.slotId === session.slotId)
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // 90% quietly counts the workout; the celebration waits for the end of the video.
  const pending = useRef<CompletionResult | null>(null);
  const [counted, setCounted] = useState(false);

  const onComplete = useCallback(() => {
    pending.current = useStore.getState().completeSession(session.id);
    if (pending.current) setCounted(true);
  }, [session.id]);

  const onEnded = useCallback(() => {
    const result = pending.current;
    if (!result) return;
    pending.current = null;
    // Minutes as of the end, not as of 90%.
    const watched = useStore.getState().sessions.find((x) => x.id === session.id)?.watchedSec ?? 0;
    celebrate({ ...result, minutesAdded: Math.max(result.minutesAdded, Math.round(watched / 60)) });
  }, [session.id]);

  const tracker = useWatchTracker(session, onComplete, onEnded);
  const ratio = watchedRatio(tracker.watchedSec, tracker.durationSec);
  const playerWidth = width - space.lg * 2;

  return (
    <Screen onBack={() => router.back()} title={session.isRewatch ? 'Rewatch' : 'Workout'}>
      <View style={[styles.playerBox, { height: (playerWidth * 9) / 16 }]}>
        {error ? (
          <View style={styles.error}>
            <Text style={[text.body, { color: colors.white, textAlign: 'center' }]}>{copy.playerError}</Text>
            <Text style={[text.small, { color: colors.mutedOnBlack, textAlign: 'center', marginTop: space.xs }]}>
              {copy.playerOffline}
            </Text>
          </View>
        ) : (
          <YoutubePlayer
            key={reloadKey}
            ref={tracker.playerRef}
            height={(playerWidth * 9) / 16}
            width={playerWidth}
            videoId={session.youtubeId}
            initialPlayerParams={{ start: Math.max(0, Math.floor(session.lastPositionSec) - 2), rel: false }}
            onReady={tracker.onReady}
            onChangeState={tracker.onChangeState}
            onError={(e: string) => setError(String(e))}
          />
        )}
      </View>

      {error && (
        <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.md }}>
          <Button
            label="Swap video"
            icon="refresh-cw"
            style={{ flex: 1 }}
            onPress={() => router.push({ pathname: '/plans/swap/[slotId]', params: { slotId: session.slotId } })}
          />
          <Button
            label="Try again"
            variant="outline"
            style={{ flex: 1 }}
            onPress={() => {
              setError(null);
              setReloadKey((k) => k + 1);
            }}
          />
        </View>
      )}

      <Text style={[text.h2, { marginTop: space.lg }]} numberOfLines={3}>
        {video?.title ?? 'Workout'}
      </Text>
      {!!video?.channel && <Text style={[text.small, { marginTop: 2 }]}>{video.channel}</Text>}

      <Card style={styles.ringCard}>
        <ProgressRing value={ratio} />
        <View style={{ flex: 1, marginLeft: space.md }}>
          <Text style={text.h3}>
            {fmt(tracker.watchedSec)} <Text style={text.small}>/ {tracker.durationSec ? fmt(tracker.durationSec) : '–:––'}</Text>
          </Text>
          {counted ? (
            <Text style={[text.small, { marginTop: space.xs, color: colors.black }]}>
              ✓ {session.isRewatch ? 'Minutes counted.' : 'Today’s workout is counted.'} Finish the video to celebrate!
            </Text>
          ) : (
            <Text style={[text.small, { marginTop: space.xs }]}>
              Watch 90% to complete. Skipping ahead doesn’t count.
            </Text>
          )}
          {session.isRewatch && (
            <Text style={[text.small, { marginTop: space.xs, color: colors.black }]}>
              Rewatching: minutes count, the plan doesn’t move.
            </Text>
          )}
        </View>
      </Card>

      {ratio < 0.05 && !error && (
        <View style={{ alignItems: 'center', marginTop: space.md }}>
          <Avatar name="skipping" size={120} />
        </View>
      )}

      {__DEV__ && (
        <Text style={[text.small, { marginTop: space.md, fontSize: 11 }]}>
          DEV · pos {tracker.debug.pos.toFixed(1)}s · watched {tracker.watchedSec.toFixed(1)}s · ranges{' '}
          {tracker.debug.ranges} · duration {tracker.durationSec ?? '?'}
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  playerBox: { borderRadius: radius.tile, overflow: 'hidden', backgroundColor: colors.black },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.md },
  ringCard: { flexDirection: 'row', alignItems: 'center', marginTop: space.md, padding: space.md, backgroundColor: colors.white },
});
