export const colors = {
  bg: '#FBF7F4',
  card: '#FFFFFF',
  ink: '#2A2230',
  muted: '#857B88',
  faint: '#B9AFB8',
  border: '#EFE7E3',
  primary: '#D9776A',
  primaryDark: '#B85E53',
  primarySoft: '#FBE9E5',
  sage: '#7FA48F',
  sageSoft: '#E7F0EA',
  lilac: '#EDE6F5',
} as const;

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const type = {
  display: { fontSize: 30, fontWeight: '700' as const, letterSpacing: -0.6, color: colors.ink },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3, color: colors.ink },
  h3: { fontSize: 17, fontWeight: '600' as const, color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
  small: { fontSize: 13, lineHeight: 18, color: colors.muted },
  caption: { fontSize: 11, letterSpacing: 0.6, fontWeight: '600' as const, color: colors.muted, textTransform: 'uppercase' as const },
};

export const shadow = {
  shadowColor: '#5A3A3A',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
} as const;
