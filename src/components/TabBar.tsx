import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, space } from '@/theme/tokens';
import type { IconName } from './ui';

const ICONS: Record<string, IconName> = {
  index: 'home',
  plan: 'list',
  progress: 'bar-chart-2',
  settings: 'settings',
};

const LABELS: Record<string, string> = { index: 'Today', plan: 'Plan', progress: 'Progress', settings: 'Settings' };

/**
 * Props passed to a custom tab bar by Expo Router (SDK 58): it gets an `emitter`
 * and `navigateToTab(routeKey)` rather than a `navigation` object.
 */
type Props = {
  state: { index: number; routes: { key: string; name: string }[] };
  emitter: { emit: (e: { type: 'tabPress'; target: string; canPreventDefault: true }) => { defaultPrevented?: boolean } };
  navigateToTab: (routeKey: string) => void;
};

/** Outline icons; the active tab sits in a black circle. */
export function TabBar({ state, emitter, navigateToTab }: Props) {
  const insets = useSafeAreaInsets();
  const routes = state.routes.filter((r) => r.name in ICONS);
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      {routes.map((route) => {
        const focused = state.routes[state.index]?.key === route.key;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event?.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={LABELS[route.name]}
            onPress={onPress}
            style={styles.item}
          >
            <View style={[styles.circle, focused && { backgroundColor: colors.black }]}>
              <Feather name={ICONS[route.name]} size={20} color={focused ? colors.white : colors.black} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingTop: space.sm,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 8,
  },
  item: { flex: 1, alignItems: 'center' },
  circle: { width: 48, height: 48, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
