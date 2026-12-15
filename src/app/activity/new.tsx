import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DatePickerMonth } from '@/components/DatePickerMonth';
import { TextField } from '@/components/TextField';
import { Button, Card, Screen, SectionHeader } from '@/components/ui';
import { ACTIVITY_TYPES, MINUTE_PRESETS, parseMinutes } from '@/lib/activities';
import { addDaysKey, fromDateKey } from '@/lib/dates';
import { useToday } from '@/store/selectors';
import { MAX_ACTIVITY_MINUTES, useStore } from '@/store/store';
import type { ActivityType, DateKey } from '@/store/types';
import { colors, radius, space, text } from '@/theme/tokens';

export default function LogActivityScreen() {
  const today = useToday();
  const logActivity = useStore((s) => s.logActivity);
  const [type, setType] = useState<ActivityType | null>(null);
  const [minutesText, setMinutesText] = useState('');
  const [name, setName] = useState('');
  const [when, setWhen] = useState<'today' | 'pick'>('today');
  const [picked, setPicked] = useState<DateKey>(() => addDaysKey(today, -1));

  const minutes = parseMinutes(minutesText);
  const tooLong = minutes !== null && minutes > MAX_ACTIVITY_MINUTES;
  const canSave = type !== null && minutes !== null && !tooLong;

  const save = () => {
    if (!canSave) return;
    const date = when === 'today' ? today : picked;
    if (!logActivity({ type, minutes, date, name })) return;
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
              <View style={styles.typeContent}>
                <Feather name={t.icon} size={18} color={on ? colors.white : colors.black} />
                <Text style={[text.h3, styles.typeLabel, { color: on ? colors.white : colors.black }]}>{t.label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {type === 'other' && (
        <View style={{ marginTop: space.md }}>
          <TextField
            label="What was it?"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Paddleboarding"
            autoCapitalize="sentences"
            maxLength={40}
          />
        </View>
      )}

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
        {(['today', 'pick'] as const).map((w) => {
          const on = when === w;
          return (
            <Pressable
              key={w}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setWhen(w)}
              style={[styles.segmentItem, on && styles.on]}
            >
              {w === 'pick' && (
                <Feather name="calendar" size={14} color={on ? colors.white : colors.black} style={{ marginRight: space.xs }} />
              )}
              <Text style={[text.h3, { fontSize: 14, color: on ? colors.white : colors.black }]}>
                {w === 'today' ? 'Today' : on ? format(fromDateKey(picked), 'EEE d MMM') : 'Pick a date'}
              </Text>
            </Pressable>
          );
        })}
      </Card>
      {when === 'pick' && (
        <View style={{ marginTop: space.md }}>
          <DatePickerMonth value={picked} maxDate={today} onChange={setPicked} />
        </View>
      )}

      <Button label="Save" icon="check" onPress={save} disabled={!canSave} style={{ marginTop: space.lg }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  typeChip: {
    width: '23%',
    flexGrow: 1,
    paddingVertical: space.md,
    paddingHorizontal: space.xs,
    borderRadius: radius.tile,
    borderWidth: 1.5,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** Icon + label as one block, so the tile's padding is equal above and below. */
  typeContent: { alignItems: 'center', gap: space.xs },
  typeLabel: { fontSize: 14, lineHeight: 18, includeFontPadding: false, textAlignVertical: 'center' },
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
  segmentItem: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
