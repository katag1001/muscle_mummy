import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { applyUpdate, useOtaUpdates } from '@/hooks/useOtaUpdates';
import { colors, radius, space, text } from '@/theme/tokens';

/** Floating pill shown once an over-the-air update has downloaded. Tap to restart into it. */
export function UpdateBanner() {
  const pending = useOtaUpdates();
  const insets = useSafeAreaInsets();
  if (!pending) return null;

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { paddingTop: insets.top + space.sm }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Update ready. Tap to restart."
        onPress={applyUpdate}
        style={({ pressed }) => [styles.pill, pressed && { opacity: 0.8 }]}
      >
        <Feather name="refresh-cw" size={16} color={colors.white} />
        <View style={{ marginLeft: space.sm }}>
          <Text style={[text.h3, { color: colors.white, fontSize: 15 }]}>Fresh update ready</Text>
          <Text style={[text.small, { color: colors.mutedOnBlack }]}>Tap to restart</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.black,
    borderRadius: radius.pill,
    paddingVertical: space.sm,
    paddingHorizontal: space.md,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 6,
  },
});
