import type { TextStyle } from 'react-native';

export const colors = {
  black: '#111111',
  white: '#FFFFFF',
  bg: '#F4F4F4',
  card: '#E8E8E8',
  border: '#DDDDDD',
  muted: '#8A8A8A',
  mutedOnBlack: '#A8A8A8',
};

export const radius = { card: 20, tile: 16, pill: 999 };

export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const fonts = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  bold: 'DMSans_700Bold',
};

export const text = {
  title: { fontFamily: fonts.bold, fontSize: 34, color: colors.black, letterSpacing: -0.5 },
  h2: { fontFamily: fonts.bold, fontSize: 22, color: colors.black },
  h3: { fontFamily: fonts.bold, fontSize: 17, color: colors.black },
  body: { fontFamily: fonts.regular, fontSize: 15, color: colors.black, lineHeight: 21 },
  small: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },
  label: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted },
  button: { fontFamily: fonts.bold, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase' },
  big: { fontFamily: fonts.bold, fontSize: 40, color: colors.black, letterSpacing: -1 },
} satisfies Record<string, TextStyle>;
