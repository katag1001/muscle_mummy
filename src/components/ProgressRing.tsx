import { Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { COMPLETE_RATIO } from '@/lib/watchTracking';
import { colors, text } from '@/theme/tokens';

/** Watched-% ring with a tick mark at the 90% completion point. */
export function ProgressRing({ value, size = 150, label }: { value: number; size?: number; label?: string }) {
  const stroke = 10;
  const r = (size - stroke) / 2 - 6;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  const center = size / 2;
  // 90% tick: angle measured clockwise from 12 o'clock.
  const angle = COMPLETE_RATIO * 2 * Math.PI - Math.PI / 2;
  const inner = r - stroke;
  const outer = r + stroke;
  const done = v >= COMPLETE_RATIO;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={center} cy={center} r={r} stroke={colors.card} strokeWidth={stroke} fill="none" />
        <Circle
          cx={center}
          cy={center}
          r={r}
          stroke={colors.black}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - v)}
          transform={`rotate(-90 ${center} ${center})`}
        />
        <Line
          x1={center + inner * Math.cos(angle)}
          y1={center + inner * Math.sin(angle)}
          x2={center + outer * Math.cos(angle)}
          y2={center + outer * Math.sin(angle)}
          stroke={done ? colors.white : colors.black}
          strokeWidth={3}
          strokeLinecap="round"
        />
      </Svg>
      <Text style={[text.big, { fontSize: 32 }]}>{Math.floor(v * 100)}%</Text>
      <Text style={text.small}>{label ?? (done ? 'complete!' : 'of 90% goal')}</Text>
    </View>
  );
}
