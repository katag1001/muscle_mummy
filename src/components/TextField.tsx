import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, radius, space, text } from '@/theme/tokens';

/** Rounded input with a small floating label, as in the reference designs. */
export function TextField({ label, multiline, style, ...rest }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={[text.small, styles.label]}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        multiline={multiline}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, multiline && styles.multi, style]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginLeft: space.md, marginBottom: 4, fontSize: 12 },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
    paddingVertical: 14,
    fontFamily: 'DMSans_400Regular',
    fontSize: 15,
    color: colors.black,
  },
  multi: { minHeight: 140, textAlignVertical: 'top' },
});
