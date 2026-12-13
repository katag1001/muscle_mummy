import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Button, Card, IconButton, Screen, SectionHeader } from '@/components/ui';
import { formatTime, parseTime } from '@/lib/dates';
import { ensurePermission, getPermissionStatus, listScheduled, sendTestNotification } from '@/services/notifications';
import { useStore } from '@/store/store';
import { colors, radius, space, text } from '@/theme/tokens';

// Monday-first chips; values are JS weekdays (0 = Sun).
const DAYS = [
  { label: 'M', value: 1 },
  { label: 'T', value: 2 },
  { label: 'W', value: 3 },
  { label: 'T', value: 4 },
  { label: 'F', value: 5 },
  { label: 'S', value: 6 },
  { label: 'S', value: 0 },
];

export default function SettingsScreen() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const [perm, setPerm] = useState<string>('…');

  useFocusEffect(
    useCallback(() => {
      getPermissionStatus().then(setPerm);
    }, [])
  );

  const toggleDay = (d: number) =>
    updateSettings({
      restWeekdays: settings.restWeekdays.includes(d)
        ? settings.restWeekdays.filter((x) => x !== d)
        : [...settings.restWeekdays, d],
    });

  const sendTest = async () => {
    const ok = await sendTestNotification();
    setPerm(await getPermissionStatus());
    Alert.alert(
      ok ? 'On its way' : 'Notifications are off',
      ok ? 'A sample reminder will pop up in 10 seconds. Lock your phone to see it like the real thing.' : 'Allow notifications first.'
    );
  };

  const showUpcoming = async () => {
    const list = await listScheduled();
    Alert.alert(
      `${list.length} reminder${list.length === 1 ? '' : 's'} scheduled`,
      list.length ? list.slice(0, 10).join('\n') + (list.length > 10 ? `\n…and ${list.length - 10} more` : '') : 'None yet. Do you have an active plan and notifications allowed?'
    );
  };

  const confirmReset = () =>
    Alert.alert('Reset all progress?', 'This deletes your plans, streaks, minutes and history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () =>
          Alert.alert('Are you sure?', 'This can’t be undone.', [
            { text: 'Keep everything', style: 'cancel' },
            { text: 'Yes, reset', style: 'destructive', onPress: () => useStore.getState().resetAll() },
          ]),
      },
    ]);

  return (
    <Screen dense title="Settings" avatar="yoga">
      <SectionHeader dense title="Rest days" />
      <Card style={styles.card}>
        <Text style={[text.small, { marginBottom: space.sm }]}>Every week on these days. No reminders, streak stays safe.</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {DAYS.map((d) => {
            const on = settings.restWeekdays.includes(d.value);
            return (
              <Pressable
                key={d.value}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => toggleDay(d.value)}
                style={[styles.chip, on && { backgroundColor: colors.black }]}
              >
                <Text style={[text.h3, { color: on ? colors.white : colors.black }]}>{d.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <SectionHeader dense title="Reminders" />
      <Card style={styles.card}>
        <TimeRow label="Daily reminder" value={settings.reminderTime} onChange={(t) => updateSettings({ reminderTime: t })} />
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={text.h3}>Evening nudge</Text>
            <Text style={text.small}>Only if you haven’t worked out yet</Text>
          </View>
          <Switch
            value={settings.nudgeEnabled}
            onValueChange={(v) => updateSettings({ nudgeEnabled: v })}
            trackColor={{ true: colors.black, false: colors.border }}
            thumbColor={colors.white}
          />
        </View>
        {settings.nudgeEnabled && (
          <>
            <View style={styles.divider} />
            <TimeRow label="Nudge time" value={settings.nudgeTime} onChange={(t) => updateSettings({ nudgeTime: t })} />
          </>
        )}
        <View style={styles.divider} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={text.h3}>Notifications</Text>
            <Text style={text.small}>
              {perm === 'granted' ? 'Allowed' : perm === 'denied' ? 'Blocked. Turn them on in phone settings.' : 'Not set up yet'}
            </Text>
          </View>
          {perm !== 'granted' && (
            <Button
              label={perm === 'denied' ? 'Open' : 'Allow'}
              variant="outline"
              style={{ height: 40 }}
              onPress={async () => {
                if (perm === 'denied') Linking.openSettings();
                else setPerm((await ensurePermission()) ? 'granted' : await getPermissionStatus());
              }}
            />
          )}
        </View>
        <View style={styles.divider} />
        <View style={[styles.row, { gap: space.sm, paddingVertical: space.xs }]}>
          <Button label="Test" variant="outline" icon="bell" style={{ flex: 1, height: 40 }} onPress={sendTest} />
          <Button label="Upcoming" variant="outline" icon="list" style={{ flex: 1, height: 40 }} onPress={showUpcoming} />
        </View>
      </Card>

      <Button label="Reset all progress" variant="outline" onPress={confirmReset} style={{ marginTop: space.md }} />
    </Screen>
  );
}

function TimeRow({ label, value, onChange }: { label: string; value: string; onChange: (t: string) => void }) {
  const { hour, minute } = parseTime(value);
  const set = (h: number, m: number) => onChange(formatTime((h + 24) % 24, (m + 60) % 60));
  return (
    <View style={styles.row}>
      <Text style={[text.h3, { flex: 1 }]}>{label}</Text>
      <View style={styles.stepper}>
        <IconButton name="minus" size={16} label="Earlier hour" onPress={() => set(hour - 1, minute)} />
        <Text style={[text.h3, { width: 28, textAlign: 'center' }]}>{String(hour).padStart(2, '0')}</Text>
        <IconButton name="plus" size={16} label="Later hour" onPress={() => set(hour + 1, minute)} />
      </View>
      <Text style={[text.h3, { marginHorizontal: 4 }]}>:</Text>
      <View style={styles.stepper}>
        <IconButton name="minus" size={16} label="Earlier minutes" onPress={() => set(hour, minute - 15)} />
        <Text style={[text.h3, { width: 28, textAlign: 'center' }]}>{String(minute).padStart(2, '0')}</Text>
        <IconButton name="plus" size={16} label="Later minutes" onPress={() => set(hour, minute + 15)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: space.md, paddingHorizontal: space.md },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: space.xs },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  chip: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
