import { format } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import type { AvatarName } from '@/components/avatarSources';
import { Avatar, Button, Card, EmptyState, IconButton, ProgressBar, Screen, StatTile } from '@/components/ui';
import { copy } from '@/lib/copy';
import { formatDuration, fromDateKey } from '@/lib/dates';
import { thumbnailUrl } from '@/lib/youtube';
import { useTodayView } from '@/store/selectors';
import { useStore } from '@/store/store';
import { colors, radius, space, text } from '@/theme/tokens';

const CARD_AVATARS: AvatarName[] = ['running', 'skipping', 'boxing', 'kettle_bell', 'lifting'];

export default function TodayScreen() {
  const view = useTodayView();
  const markRestToday = useStore((s) => s.markRestToday);
  const undoRestToday = useStore((s) => s.undoRestToday);
  const dismissStreakBroken = useStore((s) => s.dismissStreakBroken);
  const seed = Number(view.today.replace(/-/g, ''));
  const { stats, video, plan } = view;

  const play = () => video && router.push({ pathname: '/player/[slotId]', params: { slotId: video.slotId } });
  const newPlan = () => router.push('/plans/new');

  return (
    <Screen title="Today" avatar="logo">
      <Text style={[text.label, { marginTop: -space.sm, marginBottom: space.md }]}>
        {format(fromDateKey(view.today), 'EEEE d MMMM')}
      </Text>

      <View style={styles.tiles}>
        <StatTile dark icon="zap" label="Streak" value={`${stats.currentStreak} 🔥`} />
        <View style={{ width: space.sm }} />
        <StatTile icon="clock" label="Total minutes" value={stats.totalMinutes} />
      </View>

      {view.showStreakBroken && view.missedDate && (
        <Card style={styles.banner}>
          <Avatar name="tired" size={72} />
          <View style={{ flex: 1, marginLeft: space.sm }}>
            <Text style={text.h3}>{copy.streakBrokenTitle}</Text>
            <Text style={[text.small, { color: colors.black }]}>{copy.streakBrokenBody}</Text>
          </View>
          <IconButton name="x" label="Dismiss" onPress={() => dismissStreakBroken(view.missedDate!)} />
        </Card>
      )}

      {view.status === 'no-plan' &&
        (view.planJustCompleted ? (
          <EmptyState
            avatar="lifting"
            title={copy.planCompleteTitle}
            body={copy.planCompleteBody}
            action={<Button label="Create a new plan" onPress={newPlan} />}
          />
        ) : (
          <EmptyState
            avatar="running"
            title={copy.noPlanTitle}
            body={copy.noPlanBody}
            action={<Button label="Create a plan" onPress={newPlan} />}
          />
        ))}

      {view.status === 'pending' && video && plan && (
        <>
          <WorkoutCard
            avatar={CARD_AVATARS[seed % CARD_AVATARS.length]}
            label={`Video ${view.index + 1} of ${plan.videos.length}`}
            title={video.title ?? 'Today’s workout'}
            sub={[video.channel, formatDuration(video.durationSec)].filter(Boolean).join(' · ')}
            youtubeId={video.youtubeId}
            resumePct={
              view.session && view.session.durationSec
                ? Math.floor((view.session.watchedSec / view.session.durationSec) * 100)
                : 0
            }
            onStart={play}
          />
          <Button label="Rest today" variant="outline" icon="moon" onPress={markRestToday} style={{ marginTop: space.sm }} />
        </>
      )}

      {view.status === 'rest' && (
        <Card style={styles.stateCard}>
          <Avatar name="yoga" size={190} />
          <Text style={[text.h2, styles.center]}>{copy.restTitle}</Text>
          <Text style={[text.body, styles.center, { color: colors.muted }]}>{copy.restBody(seed)}</Text>
          {video && <Button label="Work out anyway" variant="outline" onPress={play} style={styles.fullButton} />}
          {view.isManualRest && <Button label="Undo rest day" variant="text" onPress={undoRestToday} />}
        </Card>
      )}

      {view.status === 'done' && (
        <Card style={styles.stateCard}>
          <Avatar name="thumbs_up" size={190} />
          <Text style={[text.h2, styles.center]}>{copy.doneTitle}</Text>
          <Text style={[text.body, styles.center, { color: colors.muted }]}>{copy.doneBody(seed)}</Text>
          {video && <Button label="Bonus workout" variant="outline" icon="plus" onPress={play} style={styles.fullButton} />}
          {view.planJustCompleted && <Button label="Create a new plan" onPress={newPlan} style={styles.fullButton} />}
        </Card>
      )}

      <Button
        label="Log other exercise"
        variant="text"
        icon="plus"
        onPress={() => router.push('/activity/new')}
        style={{ alignSelf: 'center', marginTop: space.sm }}
      />

      {plan && view.status !== 'no-plan' && (
        <Card style={{ marginTop: space.md }} onPress={() => router.navigate('/plan')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.sm }}>
            <Text style={[text.h3, { flex: 1 }]} numberOfLines={1}>
              {plan.name}
            </Text>
            <Text style={text.small}>
              {view.progress.done} / {view.progress.total}
            </Text>
          </View>
          <ProgressBar value={view.progress.total ? view.progress.done / view.progress.total : 0} />
        </Card>
      )}
    </Screen>
  );
}

function WorkoutCard({
  avatar,
  label,
  title,
  sub,
  youtubeId,
  resumePct,
  onStart,
}: {
  avatar: AvatarName;
  label: string;
  title: string;
  sub: string;
  youtubeId: string;
  resumePct: number;
  onStart: () => void;
}) {
  return (
    <Card dark style={{ marginTop: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={[text.label, { color: colors.mutedOnBlack, textTransform: 'uppercase', letterSpacing: 1.5 }]}>{label}</Text>
          <Text style={[text.h2, { color: colors.white, marginTop: space.xs }]} numberOfLines={3}>
            {title}
          </Text>
          {!!sub && <Text style={[text.small, { color: colors.mutedOnBlack, marginTop: space.xs }]}>{sub}</Text>}
        </View>
        <Avatar name={avatar} tone="white" size={84} />
      </View>
      <Image source={{ uri: thumbnailUrl(youtubeId) }} style={styles.thumb} contentFit="cover" />
      <Button
        variant="inverse"
        icon="play"
        label={resumePct > 0 ? `Resume ${resumePct}%` : 'Start'}
        onPress={onStart}
        style={{ marginTop: space.md }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row' },
  banner: { flexDirection: 'row', alignItems: 'center', marginTop: space.md, padding: space.md },
  stateCard: { alignItems: 'center', marginTop: space.md, backgroundColor: colors.white, gap: space.sm },
  center: { textAlign: 'center', marginTop: space.sm },
  fullButton: { alignSelf: 'stretch', marginTop: space.sm },
  thumb: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.tile, marginTop: space.md, backgroundColor: '#222' },
});
