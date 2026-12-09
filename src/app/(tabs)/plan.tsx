import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { Button, Card, EmptyState, IconButton, ProgressBar, Screen, SectionHeader } from '@/components/ui';
import { VideoRow } from '@/components/VideoRow';
import { useMetaBackfill } from '@/hooks/useMetaBackfill';
import { copy } from '@/lib/copy';
import { nextVideoIndex, planProgress } from '@/lib/plan';
import { useActivePlan } from '@/store/selectors';
import type { PlanVideo } from '@/store/types';
import { colors, space, text } from '@/theme/tokens';

export default function PlanScreen() {
  const plan = useActivePlan();
  useMetaBackfill(plan);

  if (!plan) {
    return (
      <Screen title="Plan" avatar="skipping">
        <EmptyState
          avatar="kettle_bell"
          title={copy.noPlanTitle}
          body={copy.noPlanBody}
          action={<Button label="Create a plan" onPress={() => router.push('/plans/new')} />}
        />
      </Screen>
    );
  }

  const progress = planProgress(plan);
  const next = nextVideoIndex(plan);

  const openVideo = (v: PlanVideo, i: number) => {
    const play = () => router.push({ pathname: '/player/[slotId]', params: { slotId: v.slotId } });
    const swap = () => router.push({ pathname: '/plans/swap/[slotId]', params: { slotId: v.slotId } });
    Alert.alert(v.title ?? `Video ${i + 1}`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Swap link', onPress: swap },
      { text: v.completedOn ? 'Rewatch' : 'Play', onPress: play },
    ]);
  };

  return (
    <Screen title="Plan" avatar="skipping">
      <Card dark>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={[text.label, { flex: 1, color: colors.mutedOnBlack, textTransform: 'uppercase', letterSpacing: 1.5 }]}>
            {plan.completedAt ? 'Completed' : 'Active plan'}
          </Text>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <IconButton name="edit-2" label="Edit plan" onPress={() => router.push('/plans/edit')} />
            <IconButton name="plus" label="New plan" onPress={() => router.push('/plans/new')} />
          </View>
        </View>
        <Text style={[text.h2, { color: colors.white, marginTop: space.xs, marginBottom: space.md }]}>{plan.name}</Text>
        <ProgressBar dark value={progress.total ? progress.done / progress.total : 0} />
        <Text style={[text.small, { color: colors.mutedOnBlack, marginTop: space.sm }]}>
          {progress.done} of {progress.total} videos done
        </Text>
      </Card>

      <SectionHeader title="Videos" right={<Text style={text.small}>Tap to play or swap</Text>} />
      {plan.videos.length === 0 && <Text style={text.small}>No videos yet. Tap the pencil to add some.</Text>}
      {plan.videos.map((v, i) => (
        <VideoRow
          key={v.slotId}
          video={v}
          index={i}
          state={v.completedOn ? 'done' : i === next ? 'next' : 'upcoming'}
          onPress={() => openVideo(v, i)}
        />
      ))}
    </Screen>
  );
}
