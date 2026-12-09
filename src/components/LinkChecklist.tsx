import { Feather } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { parseYouTubeId } from '@/lib/youtube';
import { colors, space, text } from '@/theme/tokens';

/** Shows each pasted line with ✓ (valid YouTube link) or ✗. */
export function LinkChecklist({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <View style={{ marginBottom: space.md }}>
      {lines.map((l, i) => {
        const ok = parseYouTubeId(l) !== null;
        return (
          <View key={`${i}-${l}`} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                backgroundColor: ok ? colors.black : colors.white,
                borderWidth: ok ? 0 : 1.5,
                borderColor: colors.black,
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: space.sm,
              }}
            >
              <Feather name={ok ? 'check' : 'x'} size={12} color={ok ? colors.white : colors.black} />
            </View>
            <Text style={[text.small, { flex: 1, color: ok ? colors.black : colors.muted }]} numberOfLines={1}>
              {i + 1}. {l}
            </Text>
            {!ok && <Text style={[text.small, { color: colors.black, fontFamily: 'DMSans_700Bold' }]}>Not a YouTube link</Text>}
          </View>
        );
      })}
    </View>
  );
}

export const allValid = (lines: string[]) => lines.length > 0 && lines.every((l) => parseYouTubeId(l) !== null);
