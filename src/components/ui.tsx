import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, space, text } from '@/theme/tokens';
import { avatarSources, type AvatarName } from './avatarSources';

export type IconName = keyof typeof Feather.glyphMap;

const HEADER_AVATAR = 64;

/** Grey page with safe-area padding, optional big title and scrolling. */
export function Screen({
  title,
  right,
  children,
  scroll = true,
  padded = true,
  onBack,
  dense,
  avatar,
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  onBack?: () => void;
  /** Less bottom padding, for pages that should fit without scrolling. */
  dense?: boolean;
  /** Avatar shown at the top right; the same size on every page. */
  avatar?: AvatarName;
}) {
  const insets = useSafeAreaInsets();
  const header = (title || onBack || right || avatar) && (
    <View style={styles.header}>
      {onBack && <IconButton name="arrow-left" onPress={onBack} label="Back" />}
      {title ? <Text style={[text.title, { flex: 1 }]}>{title}</Text> : <View style={{ flex: 1 }} />}
      {right}
      {avatar && <Avatar name={avatar} size={HEADER_AVATAR} />}
    </View>
  );
  const pad = { paddingHorizontal: padded ? space.lg : 0, paddingTop: insets.top + space.md };
  if (!scroll)
    return (
      <View style={[styles.screen, pad]}>
        {header}
        {children}
      </View>
    );
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[pad, { paddingBottom: dense ? space.lg : space.xl * 3 }]}
      keyboardShouldPersistTaps="handled"
    >
      {header}
      {children}
    </ScrollView>
  );
}

type ButtonVariant = 'primary' | 'outline' | 'text' | 'inverse';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const fg =
    variant === 'primary' ? colors.white : variant === 'inverse' ? colors.black : colors.black;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: colors.black },
        variant === 'inverse' && { backgroundColor: colors.white },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.black },
        variant === 'text' && { height: 40, paddingHorizontal: space.sm },
        (disabled || loading) && { opacity: 0.35 },
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Feather name={icon} size={16} color={fg} style={{ marginRight: space.sm }} />}
          <Text style={[text.button, { color: fg }, variant === 'text' && styles.textButton]}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({
  name,
  onPress,
  label,
  dark,
  size = 20,
  disabled,
}: {
  name: IconName;
  onPress: () => void;
  label: string;
  dark?: boolean;
  size?: number;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: dark ? colors.black : colors.card },
        disabled && { opacity: 0.3 },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Feather name={name} size={size} color={dark ? colors.white : colors.black} />
    </Pressable>
  );
}

export function Card({
  dark,
  children,
  style,
  onPress,
}: {
  dark?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const body = [styles.card, { backgroundColor: dark ? colors.black : colors.card }, style];
  if (!onPress) return <View style={body}>{children}</View>;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [body, pressed && { opacity: 0.8 }]}>
      {children}
    </Pressable>
  );
}

export function StatTile({
  label,
  value,
  icon,
  dark,
  style,
}: {
  label: string;
  value: string | number;
  icon: IconName;
  dark?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const fg = dark ? colors.white : colors.black;
  return (
    <View style={[styles.tile, { backgroundColor: dark ? colors.black : colors.card }, style]}>
      <View style={styles.row}>
        <View style={[styles.tileIcon, { backgroundColor: dark ? colors.white : colors.white }]}>
          <Feather name={icon} size={14} color={colors.black} />
        </View>
        <Text style={[text.small, { color: dark ? colors.mutedOnBlack : colors.muted, marginLeft: space.sm, flex: 1 }]}>
          {label}
        </Text>
      </View>
      <Text style={[text.big, { color: fg, marginTop: space.sm }]}>{value}</Text>
    </View>
  );
}

export function Avatar({
  name,
  tone = 'black',
  size = 160,
  style,
}: {
  name: AvatarName;
  tone?: 'black' | 'white';
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Image source={avatarSources[tone][name]} style={{ width: size, height: size }} contentFit="contain" />
    </View>
  );
}

export function EmptyState({
  avatar,
  title,
  body,
  action,
}: {
  avatar: AvatarName;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Avatar name={avatar} size={200} />
      <Text style={[text.h2, { textAlign: 'center', marginTop: space.md }]}>{title}</Text>
      {body && <Text style={[text.body, { color: colors.muted, textAlign: 'center', marginTop: space.sm }]}>{body}</Text>}
      {action && <View style={{ marginTop: space.lg, alignSelf: 'stretch' }}>{action}</View>}
    </View>
  );
}

export function SectionHeader({ title, right, dense }: { title: string; right?: ReactNode; dense?: boolean }) {
  return (
    <View style={[styles.row, { marginTop: dense ? space.md : space.lg, marginBottom: space.sm }]}>
      <Text style={[text.h3, { flex: 1 }]}>{title}</Text>
      {right}
    </View>
  );
}

export function ProgressBar({ value, dark }: { value: number; dark?: boolean }) {
  return (
    <View style={[styles.barTrack, { backgroundColor: dark ? '#333' : colors.border }]}>
      <View
        style={[
          styles.barFill,
          { width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`, backgroundColor: dark ? colors.white : colors.black },
        ]}
      />
    </View>
  );
}

export const T = ({ style, children, ...rest }: { style?: StyleProp<TextStyle>; children: ReactNode; numberOfLines?: number }) => (
  <Text style={[text.body, style]} {...rest}>
    {children}
  </Text>
);

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md, gap: space.md, minHeight: HEADER_AVATAR },
  row: { flexDirection: 'row', alignItems: 'center' },
  button: {
    height: 54,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButton: { textDecorationLine: 'underline', letterSpacing: 1 },
  iconButton: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: radius.card, padding: space.lg },
  tile: { borderRadius: radius.tile, padding: space.md, flex: 1 },
  tileIcon: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingVertical: space.xl },
  barTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
});
