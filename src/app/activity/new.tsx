import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { TextField } from '@/components/TextField';
import { Button, Card, Screen, SectionHeader } from '@/components/ui';
import { ACTIVITY_TYPES, MINUTE_PRESETS, parseMinutes } from '@/lib/activities';
import { addDaysKey } from '@/lib/dates';
import { useToday } from '@/store/selectors';
import { MAX_ACTIVITY_MINUTES, useStore } from '@/store/store';
import type { ActivityType } from '@/store/types';
import { colors, radius, space, text } from '@/theme/tokens';

export default function LogActivityScreen() {
  const today = useToday();
  const logActivity = useStore((s) => s.logActivity);
  const [type, setType] = useState<ActivityType | null>(null);
  const [minutesText, setMinutesText] = useState('');
  const [day, setDay] = useState<'today' | 'yesterday'>('today');
  const [note, setNote] = useState('');

  const minutes = parseMinutes(minutesText);
  const tooLong = minutes !== null && minutes > MAX_ACTIVITY_MINUTES;
  const canSave = type !== null && minutes !== null && !tooLong;

  const save = () => {
    if (!canSave) return;
    const date = day === 'today' ? today : addDaysKey(today, -1);
    if (!logActivity({ type, minutes, date, note })) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.back();
  };

  return (
    <Screen title="Other exercise" onBack={() => router.back()}>
      <Text style={[text.small, { marginBottom: space.sm }]}>
        Did something outside your plan? Log it and the minutes go on your total.
      </Text>

      <SectionHeader dense title="What did you do?" />
      <View style={styles.wrap}>
        {ACTIVITY_TYPES.map((t) => {
          const on = type === t.type;
          return (
            <Pressable
              key={t.type}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t.label}
              onPress={() => setType(t.type)}
              style={[styles.typeChip, on && styles.on]}
            >
              <Feather name={t.icon} size={18} color={on ? colors.white : colors.black} />
              <Text style={[text.h3, { fontSize: 14, color: on ? colors.white : colors.black }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader dense title="How long?" />
      <View style={[styles.wrap, { marginBottom: space.md }]}>
        {MINUTE_PRESETS.map((m) => {
          const on = minutes === m;
          return (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={`${m} minutes`}
              onPress={() => setMinutesText(String(m))}
              style={[styles.pill, on && styles.on]}
            >
              <Text style={[text.h3, { fontSize: 14, color: on ? colors.white : colors.black }]}>{m} min</Text>
            </Pressable>
          );
        })}
      </View>
      <TextField
        label="Minutes"
        value={minutesText}
        onChangeText={setMinutesText}
        keyboardType="number-pad"
        placeholder="e.g. 40"
        maxLength={3}
      />
      {tooLong && (
        <Text style={[text.small, { marginTop: -space.sm, marginBottom: space.md }]}>
          That’s a lot! Keep it to {MAX_ACTIVITY_MINUTES} minutes or less per entry.
        </Text>
      )}

      <SectionHeader dense title="When?" />
      <Card style={styles.segment}>
        {(['today', 'yesterday'] as const).map((d) => {
          const on = day === d;
          return (
            <Pressable
              key={d}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setDay(d)}
              style={[styles.segmentItem, on && styles.on]}
            >
              <Text style={[text.h3, { fontSize: 14, color: on ? colors.white : colors.black }]}>
                {d === 'today' ? 'Today' : 'Yesterday'}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      <View style={{ marginTop: space.md }}>
        <TextField
          label="Note (optional)"
          value={note}
          onChangeText={setNote}
          placeholder="e.g. Park walk with the pram"
          autoCapitalize="sentences"
          maxLength={120}
        />
      </View>

      <Button label="Save" icon="check" onPress={save} disabled={!canSave} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  typeChip: {
    width: '23%',
    flexGrow: 1,
    aspectRatio: 1,
    borderRadius: radius.tile,
    borderWidth: 1.5,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  pill: {
    flexGrow: 1,
    height: 44,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  on: { backgroundColor: colors.black },
  segment: { flexDirection: 'row', padding: space.xs, gap: space.xs },
  segmentItem: { flex: 1, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
