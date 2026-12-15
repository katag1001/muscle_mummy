import { format } from 'date-fns';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { addDaysKey, fromDateKey, toDateKey } from '@/lib/dates';
import type { DateKey } from '@/store/types';
import { colors, radius, space, text } from '@/theme/tokens';
import { IconButton } from './ui';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Month grid (Monday first) for picking a day. Days after maxDate can't be picked. */
export function DatePickerMonth({
  value,
  maxDate,
  onChange,
}: {
  value: DateKey;
  maxDate: DateKey;
  onChange: (date: DateKey) => void;
}) {
  const start = fromDateKey(value);
  const max = fromDateKey(maxDate);
  const [ym, setYm] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const atMaxMonth = ym.y === max.getFullYear() && ym.m === max.getMonth();
  const shift = (n: number) =>
    setYm(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const first = new Date(ym.y, ym.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(ym.y, ym.m + 1, 0).getDate();
  const firstKey = toDateKey(first);
  const cells: (DateKey | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => addDaysKey(firstKey, i)),
  ];

  return (
    <View>
      <View style={styles.head}>
        <Text style={[text.h3, { flex: 1 }]}>{format(first, 'MMMM yyyy')}</Text>
        <IconButton name="chevron-left" label="Previous month" onPress={() => shift(-1)} />
        <View style={{ width: space.sm }} />
        <IconButton name="chevron-right" label="Next month" onPress={() => shift(1)} disabled={atMaxMonth} />
      </View>
      <View style={styles.grid}>
        {WEEKDAYS.map((d, i) => (
          <View key={`h${i}`} style={styles.cell}>
            <Text style={[text.small, { fontSize: 12 }]}>{d}</Text>
          </View>
        ))}
        {cells.map((date, i) => {
          if (!date) return <View key={`e${i}`} style={styles.cell} />;
          const selected = date === value;
          const disabled = date > maxDate;
          const isToday = date === maxDate;
          return (
            <View key={date} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={format(fromDateKey(date), 'EEEE d MMMM')}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => onChange(date)}
                hitSlop={2}
                style={({ pressed }) => [
                  styles.day,
                  isToday && !selected && styles.todayRing,
                  selected && { backgroundColor: colors.black },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  style={[
                    text.small,
                    { fontSize: 13, color: disabled ? colors.border : colors.black },
                    selected && { color: colors.white, fontFamily: 'DMSans_700Bold' },
                  ]}
                >
                  {fromDateKey(date).getDate()}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.card, borderRadius: radius.card, padding: space.sm },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  todayRing: { borderWidth: 1.5, borderColor: colors.black, borderStyle: 'dashed' },
});
