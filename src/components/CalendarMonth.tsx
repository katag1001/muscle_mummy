import { format } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fromDateKey } from '@/lib/dates';
import { useCalendarMonth, useToday, type CalendarCell } from '@/store/selectors';
import { colors, radius, space, text } from '@/theme/tokens';
import { IconButton } from './ui';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function CalendarMonth() {
  const today = fromDateKey(useToday());
  const [ym, setYm] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const cells = useCalendarMonth(ym.y, ym.m);
  const shift = (n: number) =>
    setYm(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  return (
    <View>
      <View style={styles.head}>
        <Text style={[text.h3, { flex: 1 }]}>{format(new Date(ym.y, ym.m, 1), 'MMMM yyyy')}</Text>
        <IconButton name="chevron-left" label="Previous month" onPress={() => shift(-1)} />
        <View style={{ width: space.sm }} />
        <IconButton name="chevron-right" label="Next month" onPress={() => shift(1)} />
      </View>
      <View style={styles.grid}>
        {WEEKDAYS.map((d, i) => (
          <View key={`h${i}`} style={styles.cell}>
            <Text style={[text.small, { fontSize: 12 }]}>{d}</Text>
          </View>
        ))}
        {cells.map((c) => (
          <Day key={c.date} cell={c} />
        ))}
      </View>
      <View style={styles.legend}>
        <Legend kind="done" label="Done" />
        <Legend kind="rest" label="Rest" />
        <Legend kind="missed" label="Missed" />
      </View>
    </View>
  );
}

function Day({ cell }: { cell: CalendarCell }) {
  const s = dayStyle(cell.kind);
  return (
    <View style={styles.cell}>
      <View style={[styles.dot, s.box, cell.isToday && cell.kind === 'today' && styles.todayRing, !cell.inMonth && { opacity: 0.3 }]}>
        <Text style={[text.small, { fontSize: 13 }, s.text]}>{cell.day}</Text>
        {cell.kind === 'missed' && <View style={styles.missedDot} />}
      </View>
    </View>
  );
}

function dayStyle(kind: CalendarCell['kind']) {
  switch (kind) {
    case 'done':
      return { box: { backgroundColor: colors.black }, text: { color: colors.white, fontFamily: 'DMSans_700Bold' } };
    case 'rest':
      return { box: { borderWidth: 1.5, borderColor: colors.black }, text: { color: colors.black } };
    case 'missed':
      return { box: {}, text: { color: colors.muted } };
    case 'today':
      return { box: {}, text: { color: colors.black, fontFamily: 'DMSans_700Bold' } };
    case 'future':
      return { box: {}, text: { color: colors.black } };
    default:
      return { box: {}, text: { color: colors.muted } };
  }
}

function Legend({ kind, label }: { kind: CalendarCell['kind']; label: string }) {
  const s = dayStyle(kind);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: space.md }}>
      <View style={[{ width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }, s.box]}>
        {kind === 'missed' && <View style={[styles.missedDot, { position: 'relative', bottom: 0 }]} />}
      </View>
      <Text style={[text.small, { marginLeft: 6 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.card, borderRadius: radius.card, padding: space.sm },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  todayRing: { borderWidth: 1.5, borderColor: colors.black, borderStyle: 'dashed' },
  missedDot: { position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2, backgroundColor: colors.black },
  legend: { flexDirection: 'row', marginTop: space.sm },
});
