export const colors = {
  background: '#0A0E1A',
  surface: '#131A2A',
  surfaceLight: '#1B2438',
  border: '#232D45',
  primary: '#22C55E',
  primarySoft: 'rgba(34, 197, 94, 0.14)',
  secondary: '#8B5CF6',
  secondarySoft: 'rgba(139, 92, 246, 0.16)',
  blue: '#3B82F6',
  text: '#F4F6FB',
  textSecondary: '#94A0B8',
  textMuted: '#5D6A85',
  income: '#22C55E',
  expense: '#F43F5E',
  expenseSoft: 'rgba(244, 63, 94, 0.14)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.14)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  round: 999,
};

export const typography = {
  hero: { fontSize: 36, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: '700', color: colors.text },
  h3: { fontSize: 16, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, fontWeight: '500', color: colors.text },
  caption: { fontSize: 13, fontWeight: '500', color: colors.textSecondary },
  small: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
};

export const navigationTheme = {
  dark: true,
  colors: {
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.expense,
  },
  fonts: {
    regular: { fontFamily: 'System', fontWeight: '400' },
    medium: { fontFamily: 'System', fontWeight: '500' },
    bold: { fontFamily: 'System', fontWeight: '700' },
    heavy: { fontFamily: 'System', fontWeight: '800' },
  },
};
