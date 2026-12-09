import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDuration } from '@/lib/dates';
import { thumbnailUrl } from '@/lib/youtube';
import type { PlanVideo } from '@/store/types';
import { colors, radius, space, text } from '@/theme/tokens';

export function VideoRow({
  video,
  index,
  state,
  onPress,
  right,
}: {
  video: PlanVideo;
  index: number;
  state: 'done' | 'next' | 'upcoming';
  onPress?: () => void;
  right?: ReactNode;
}) {
  const isNext = state === 'next';
  const fg = isNext ? colors.white : colors.black;
  const sub = isNext ? colors.mutedOnBlack : colors.muted;
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: isNext ? colors.black : colors.card },
        pressed && { opacity: 0.8 },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: isNext ? colors.white : state === 'done' ? colors.black : colors.white }]}>
        {state === 'done' ? (
          <Feather name="check" size={14} color={colors.white} />
        ) : isNext ? (
          <Feather name="play" size={13} color={colors.black} />
        ) : (
          <Text style={[text.small, { color: colors.black, fontSize: 12 }]}>{index + 1}</Text>
        )}
      </View>
      <Image source={{ uri: thumbnailUrl(video.youtubeId) }} style={styles.thumb} contentFit="cover" />
      <View style={{ flex: 1, marginLeft: space.sm }}>
        <Text style={[text.h3, { color: fg, fontSize: 15 }]} numberOfLines={2}>
          {video.title ?? video.url}
        </Text>
        <Text style={[text.small, { color: sub, marginTop: 2 }]} numberOfLines={1}>
          {[video.channel, formatDuration(video.durationSec)].filter(Boolean).join(' · ') || `Video ${index + 1}`}
        </Text>
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.tile,
    padding: space.sm,
    paddingRight: space.md,
    marginBottom: space.sm,
  },
  badge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: space.sm },
  thumb: { width: 72, height: 44, borderRadius: 8, backgroundColor: colors.border },
});
