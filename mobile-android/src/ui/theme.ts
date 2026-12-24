export const colors = {
  background: '#07111F',
  surface: '#101D33',
  line: '#2B3D5B',
  text: '#F8FAFC',
  secondary: '#CBD5E1',
  muted: '#94A3B8',
  red: '#F87171',
  redDeep: '#DC2626',
  blue: '#60A5FA',
  warning: '#FCD34D',
} as const;

/** Keeps lines readable on tablets. */
export const contentStyle = {
  width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 32,
} as const;
