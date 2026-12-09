import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { TextField } from '@/components/TextField';
import { Button, Card, Screen, SectionHeader } from '@/components/ui';
import { VideoRow } from '@/components/VideoRow';
import { fetchVideoMeta, type VideoMeta } from '@/lib/oembed';
import { parseYouTubeId, thumbnailUrl } from '@/lib/youtube';
import { useStore } from '@/store/store';
import { colors, radius, space, text } from '@/theme/tokens';

export default function SwapScreen() {
  const { slotId } = useLocalSearchParams<{ slotId: string }>();
  const plan = useStore((s) => s.plans.find((p) => p.videos.some((v) => v.slotId === slotId)));
  const index = plan?.videos.findIndex((v) => v.slotId === slotId) ?? -1;
  const video = plan?.videos[index];

  const [url, setUrl] = useState('');
  const id = parseYouTubeId(url);
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [loading, setLoading] = useState(false);

  // Live preview of the new link's title.
  useEffect(() => {
    setMeta(null);
    if (!id) return;
    let cancelled = false;
    setLoading(true);
    const t = setTimeout(() => {
      fetchVideoMeta(id).then((m) => {
        if (!cancelled) {
          setMeta(m);
          setLoading(false);
        }
      });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
      setLoading(false);
    };
  }, [id]);

  if (!plan || !video) {
    return (
      <Screen title="Swap video" onBack={() => router.back()}>
        <Text style={text.body}>This video isn’t in a plan anymore.</Text>
      </Screen>
    );
  }

  const save = () => {
    if (!id) return;
    const st = useStore.getState();
    st.swapVideo(plan.id, slotId, url);
    if (meta) st.setVideoMeta(id, meta);
    router.back();
  };

  return (
    <Screen title="Swap video" onBack={() => router.back()}>
      <SectionHeader title="Current" />
      <VideoRow video={video} index={index} state={video.completedOn ? 'done' : 'upcoming'} />

      <SectionHeader title="New link" />
      <TextField label="YouTube link" placeholder="https://www.youtube.com/watch?v=…" value={url} onChangeText={setUrl} />
      {url.length > 0 && !id && <Text style={[text.small, { marginBottom: space.md }]}>That doesn’t look like a YouTube link.</Text>}

      {id && (
        <Card style={{ marginBottom: space.md, padding: space.md }}>
          <Image source={{ uri: thumbnailUrl(id) }} style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: radius.tile, backgroundColor: colors.border }} />
          <View style={{ marginTop: space.sm, minHeight: 40, justifyContent: 'center' }}>
            {loading ? (
              <ActivityIndicator color={colors.black} />
            ) : (
              <>
                <Text style={text.h3}>{meta?.title ?? 'Title will load later'}</Text>
                {!!meta?.channel && <Text style={text.small}>{meta.channel}</Text>}
              </>
            )}
          </View>
        </Card>
      )}

      {video.completedOn && (
        <Text style={[text.small, { marginBottom: space.md }]}>This video is already done. It stays done; the new link is what plays on a rewatch.</Text>
      )}
      <Button label="Save swap" disabled={!id} onPress={save} />
    </Screen>
  );
}
