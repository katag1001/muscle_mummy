import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AvatarName } from '@/components/avatarSources';
import { Avatar, Button, Card } from '@/components/ui';
import { copy } from '@/lib/copy';
import { milestoneFor } from '@/lib/milestones';
import { useStats } from '@/store/selectors';
import { useStore } from '@/store/store';
import type { CompletionKind } from '@/store/types';
import { colors, space, text } from '@/theme/tokens';

export default function CelebrationScreen() {
  const params = useLocalSearchParams<{ kind: CompletionKind; streak: string; minutes: string; milestone: string; planId: string }>();
  const insets = useSafeAreaInsets();
  const kind = params.kind ?? 'daily';
  const streak = Number(params.streak ?? 0);
  const minutes = Number(params.minutes ?? 0);
  const milestone = params.milestone ? milestoneFor(Number(params.milestone)) : null;
  const plan = useStore((s) => s.plans.find((p) => p.id === params.planId));
  const sessions = useStore((s) => s.sessions);
  const stats = useStats();

  const recap = useMemo(() => {
    if (kind !== 'plan' || !plan) return null;
    const planMinutes = Math.floor(sessions.filter((x) => x.planId === plan.id).reduce((a, x) => a + x.watchedSec, 0) / 60);
    return { videos: plan.videos.length, minutes: planMinutes, best: stats.bestStreak };
  }, [kind, plan, sessions, stats.bestStreak]);

  const avatar: AvatarName = kind === 'plan' ? 'lifting' : milestone ? milestone.avatar : 'celebrate';
  const [seed] = useState(() => Date.now());
  const headline =
    kind === 'plan' ? copy.celebratePlan : milestone ? milestone.headline : kind === 'extra' ? 'Bonus round! 💪' : copy.celebrateDaily(seed);

  // Spring pop for the avatar, then fade in the text.
  const scale = useSharedValue(0.6);
  const fade = useSharedValue(0);
  useEffect(() => {
    scale.value = withSpring(1, { damping: 7, stiffness: 140 });
    fade.value = withDelay(250, withTiming(1, { duration: 400 }));
  }, [scale, fade]);
  const avatarStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fade.value, transform: [{ translateY: (1 - fade.value) * 12 }] }));

  const done = () => router.dismissTo('/');

  // Android back button behaves like DONE.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      done();
      return true;
    });
    return () => sub.remove();
  }, []);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}>
      <View style={styles.center}>
        <Animated.View style={avatarStyle}>
          <Avatar name={avatar} size={260} />
        </Animated.View>
        <Animated.View style={[{ alignItems: 'center' }, fadeStyle]}>
          {milestone && <Text style={[text.label, { letterSpacing: 2, marginTop: space.md }]}>{milestone.days}-DAY STREAK</Text>}
          <Text style={[text.title, { textAlign: 'center', marginTop: space.sm }]}>{headline}</Text>
          {kind !== 'extra' && (
            <Text style={[text.h3, { marginTop: space.sm }]}>
              {streak} 🔥 streak · +{minutes} min
            </Text>
          )}
          {kind === 'extra' && <Text style={[text.h3, { marginTop: space.sm }]}>+{minutes} min · plan moves on</Text>}
          {recap && (
            <Card style={styles.recap}>
              <Recap label="Videos" value={recap.videos} />
              <Recap label="Minutes" value={recap.minutes} />
              <Recap label="Best streak" value={recap.best} />
            </Card>
          )}
        </Animated.View>
      </View>

      <Animated.View style={fadeStyle}>
        {kind === 'plan' ? (
          <>
            <Button label="Create a new plan" onPress={() => router.replace('/plans/new')} />
            <Button label="Later" variant="text" onPress={done} style={{ alignSelf: 'center', marginTop: space.sm }} />
          </>
        ) : (
          <Button label="Done" onPress={done} />
        )}
      </Animated.View>
    </View>
  );
}

function Recap({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={[text.big, { fontSize: 28 }]}>{value}</Text>
      <Text style={text.small}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white, paddingHorizontal: space.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  recap: { flexDirection: 'row', marginTop: space.lg, alignSelf: 'stretch', minWidth: 300 },
});
