import { Text, View } from 'react-native';
import { CalendarMonth } from '@/components/CalendarMonth';
import { Card, ProgressBar, Screen, SectionHeader, StatTile } from '@/components/ui';
import { planProgress } from '@/lib/plan';
import { useActivePlan, useStats } from '@/store/selectors';
import { space, text } from '@/theme/tokens';

export default function ProgressScreen() {
  const stats = useStats();
  const plan = useActivePlan();
  const progress = planProgress(plan);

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

      <SectionHeader title="Calendar" />
      <CalendarMonth />
    </Screen>
  );
}
