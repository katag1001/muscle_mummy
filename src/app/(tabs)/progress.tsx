import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { Alert, Text, View } from 'react-native';
import { CalendarMonth } from '@/components/CalendarMonth';
import { Card, IconButton, ProgressBar, Screen, SectionHeader, StatTile } from '@/components/ui';
import { activityMeta } from '@/lib/activities';
import { fromDateKey } from '@/lib/dates';
import { planProgress } from '@/lib/plan';
import { useActivePlan, useRecentActivities, useStats } from '@/store/selectors';
import { useStore } from '@/store/store';
import type { Activity } from '@/store/types';
import { colors, space, text } from '@/theme/tokens';

export default function ProgressScreen() {
  const stats = useStats();
  const plan = useActivePlan();
  const progress = planProgress(plan);
  const activities = useRecentActivities();

  return (
    <Screen title="Progress" avatar="kettle_bell">
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <StatTile dark icon="zap" label="Current streak" value={stats.currentStreak} />
        <StatTile icon="award" label="Best streak" value={stats.bestStreak} />
      </View>
      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
        <StatTile icon="clock" label="Total minutes" value={stats.totalMinutes} />
        <StatTile icon="check-circle" label="Workouts" value={stats.workoutsCompleted} />
      </View>

      {plan && (
        <>
          <SectionHeader title="Plan" />
          <Card>
            <View style={{ flexDirection: 'row', marginBottom: space.sm }}>
              <Text style={[text.h3, { flex: 1 }]} numberOfLines={1}>
                {plan.name}
              </Text>
              <Text style={text.small}>
                {progress.done} / {progress.total}
              </Text>
            </View>
            <ProgressBar value={progress.total ? progress.done / progress.total : 0} />
          </Card>
        </>
      )}

      <SectionHeader
        title="Other exercise"
        right={<IconButton name="plus" label="Log other exercise" onPress={() => router.push('/activity/new')} />}
      />
      {activities.length === 0 ? (
        <Card>
          <Text style={text.small}>Walks, swims, classes… log anything outside your plan and it adds to your total minutes.</Text>
        </Card>
      ) : (
        <Card style={{ paddingVertical: space.sm }}>
          {activities.map((a, i) => (
            <ActivityRow key={a.id} activity={a} divider={i > 0} />
          ))}
        </Card>
      )}

      <SectionHeader title="Calendar" />
      <CalendarMonth />
    </Screen>
  );
}

function ActivityRow({ activity, divider }: { activity: Activity; divider: boolean }) {
  const removeActivity = useStore((s) => s.removeActivity);
  const meta = activityMeta(activity.type);
  const confirmRemove = () =>
    Alert.alert('Remove this entry?', `${meta.label}, ${activity.minutes} min will come off your total.`, [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeActivity(activity.id) },
    ]);
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, gap: space.md },
        divider && { borderTopWidth: 1, borderTopColor: colors.border },
      ]}
    >
      <Feather name={meta.icon} size={20} color={colors.black} />
      <View style={{ flex: 1 }}>
        <Text style={text.h3}>
          {meta.label} · {activity.minutes} min
        </Text>
        <Text style={text.small} numberOfLines={1}>
          {[format(fromDateKey(activity.date), 'EEE d MMM'), activity.note].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <IconButton name="trash-2" size={16} label={`Remove ${meta.label}`} onPress={confirmRemove} />
    </View>
  );
}
