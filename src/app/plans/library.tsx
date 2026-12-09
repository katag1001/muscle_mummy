import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Card, Screen } from '@/components/ui';
import { ensurePermission } from '@/services/notifications';
import { PLAN_TEMPLATES, useStore } from '@/store/store';
import { space, text } from '@/theme/tokens';

export default function LibraryScreen() {
  const create = useStore((s) => s.createPlanFromTemplate);

  const choose = (id: string) => {
    if (!create(id)) return;
    router.dismissTo('/');
    void ensurePermission();
  };

  return (
    <Screen title="Library" onBack={() => router.back()}>
      {PLAN_TEMPLATES.map((t) => (
        <Card key={t.id} onPress={() => choose(t.id)} style={{ marginBottom: space.sm, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={text.h3}>{t.name}</Text>
            <Text style={[text.small, { marginTop: 2 }]}>
              {t.videos.length} video{t.videos.length === 1 ? '' : 's'}
            </Text>
          </View>
          <Feather name="chevron-right" size={20} />
        </Card>
      ))}
    </Screen>
  );
}
