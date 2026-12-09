import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { allValid, LinkChecklist } from '@/components/LinkChecklist';
import { TextField } from '@/components/TextField';
import { Button, EmptyState, IconButton, Screen, SectionHeader } from '@/components/ui';
import { VideoRow } from '@/components/VideoRow';
import { useMetaBackfill } from '@/hooks/useMetaBackfill';
import { nextVideoIndex } from '@/lib/plan';
import { splitLinks } from '@/lib/youtube';
import { useActivePlan } from '@/store/selectors';
import { useStore } from '@/store/store';
import { space, text } from '@/theme/tokens';

export default function EditPlanScreen() {
  const plan = useActivePlan();
  useMetaBackfill(plan);
  const { renamePlan, moveVideo, removeVideo, addVideos } = useStore.getState();
  const [name, setName] = useState(plan?.name ?? '');
  const [raw, setRaw] = useState('');
  const lines = splitLinks(raw);

  if (!plan) {
    return (
      <Screen title="Edit plan" onBack={() => router.back()}>
        <EmptyState avatar="tired" title="No plan to edit" />
      </Screen>
    );
  }

  const next = nextVideoIndex(plan);
  const confirmDelete = (slotId: string, title: string) =>
    Alert.alert('Remove video?', title, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeVideo(plan.id, slotId) },
    ]);

  return (
    <Screen title="Edit plan" onBack={() => router.back()}>
      <TextField
        label="Plan name"
        value={name}
        onChangeText={setName}
        onBlur={() => renamePlan(plan.id, name)}
        onSubmitEditing={() => renamePlan(plan.id, name)}
        autoCapitalize="sentences"
      />

      <SectionHeader title={`Videos (${plan.videos.length})`} />
      {plan.videos.map((v, i) => (
        <View key={v.slotId}>
          <VideoRow
            video={v}
            index={i}
            state={v.completedOn ? 'done' : i === next ? 'next' : 'upcoming'}
            onPress={() => router.push({ pathname: '/plans/swap/[slotId]', params: { slotId: v.slotId } })}
          />
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm, marginTop: -4, marginBottom: space.md }}>
            <IconButton name="arrow-up" label="Move up" disabled={i === 0} onPress={() => moveVideo(plan.id, v.slotId, i - 1)} />
            <IconButton
              name="arrow-down"
              label="Move down"
              disabled={i === plan.videos.length - 1}
              onPress={() => moveVideo(plan.id, v.slotId, i + 1)}
            />
            <IconButton
              name="refresh-cw"
              label="Swap link"
              onPress={() => router.push({ pathname: '/plans/swap/[slotId]', params: { slotId: v.slotId } })}
            />
            <IconButton name="trash-2" label="Remove" onPress={() => confirmDelete(v.slotId, v.title ?? v.url)} />
          </View>
        </View>
      ))}

      <SectionHeader title="Add videos" />
      <TextField label="YouTube links, one per line" multiline value={raw} onChangeText={setRaw} placeholder="https://youtu.be/…" />
      <LinkChecklist lines={lines} />
      <Button
        label="Add to end of plan"
        icon="plus"
        disabled={!allValid(lines)}
        onPress={() => {
          addVideos(plan.id, lines);
          setRaw('');
        }}
      />
      <Text style={[text.small, { marginTop: space.lg }]}>
        Today’s workout is always the first unfinished video in this order.
      </Text>
    </Screen>
  );
}
