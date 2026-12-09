import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { allValid, LinkChecklist } from '@/components/LinkChecklist';
import { TextField } from '@/components/TextField';
import { Button, Screen } from '@/components/ui';
import { splitLinks } from '@/lib/youtube';
import { ensurePermission } from '@/services/notifications';
import { useStore } from '@/store/store';
import { space, text } from '@/theme/tokens';

export default function LinksScreen() {
  const create = useStore((s) => s.createPlanFromLinks);
  const [name, setName] = useState('');
  const [raw, setRaw] = useState('');
  const lines = splitLinks(raw);
  const valid = allValid(lines);

  const save = () => {
    create(name || 'My plan', lines);
    router.dismissTo('/');
    void ensurePermission();
  };

  return (
    <Screen title="Paste links" onBack={() => router.back()}>
      <TextField label="Plan name" placeholder="e.g. 30-Day Pilates" value={name} onChangeText={setName} autoCapitalize="sentences" />
      <TextField
        label="YouTube links, one per line, in order"
        placeholder={'https://www.youtube.com/watch?v=…\nhttps://youtu.be/…'}
        multiline
        value={raw}
        onChangeText={setRaw}
      />
      <LinkChecklist lines={lines} />
      {lines.length > 0 && !valid && (
        <Text style={[text.small, { marginBottom: space.md }]}>Fix or remove the links marked ✗ to save.</Text>
      )}
      <Button label={`Save plan${lines.length ? ` (${lines.length})` : ''}`} disabled={!valid} onPress={save} />
    </Screen>
  );
}
