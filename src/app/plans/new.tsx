import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import type { AvatarName } from '@/components/avatarSources';
import { Avatar, Card, Screen } from '@/components/ui';
import { useActivePlan } from '@/store/selectors';
import { colors, space, text } from '@/theme/tokens';

export default function NewPlanScreen() {
  const active = useActivePlan();
  const replacing = active && !active.completedAt;

  return (
    <Screen title="New plan" onBack={() => router.back()}>
      {replacing && (
        <Text style={[text.small, { marginBottom: space.md }]}>
          Heads up: starting a new plan replaces “{active.name}”. Your streak and minutes stay.
        </Text>
      )}
      <Choice
        dark
        avatar="lifting"
        title="From library"
        body="Pick a ready-made plan bundled with the app."
        onPress={() => router.push('/plans/library')}
      />
      <Choice
        avatar="boxing"
        title="Paste links"
        body="Name your plan and paste YouTube links in order."
        onPress={() => router.push('/plans/links')}
      />
    </Screen>
  );
}

function Choice({
  avatar,
  title,
  body,
  onPress,
  dark,
}: {
  avatar: AvatarName;
  title: string;
  body: string;
  onPress: () => void;
  dark?: boolean;
}) {
  const fg = dark ? colors.white : colors.black;
  return (
    <Card dark={dark} onPress={onPress} style={{ marginBottom: space.md, flexDirection: 'row', alignItems: 'center' }}>
      <Avatar name={avatar} tone={dark ? 'white' : 'black'} size={96} />
      <View style={{ flex: 1, marginLeft: space.md }}>
        <Text style={[text.h2, { color: fg }]}>{title}</Text>
        <Text style={[text.small, { color: dark ? colors.mutedOnBlack : colors.muted, marginTop: space.xs }]}>{body}</Text>
      </View>
      <Feather name="chevron-right" size={22} color={fg} />
    </Card>
  );
}
