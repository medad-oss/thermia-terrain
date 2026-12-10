/**
 * Thème Thermia Terrain — aligné sur docs/02-maquette 10-12-2026/02-charte-graphique.md
 * Une seule source de vérité pour les couleurs, espacements et tailles tactiles.
 */
import { TextStyle } from 'react-native';

export const colors = {
  primary: '#0F2A43',
  action: '#FF6B35',
  success: '#1E9E6A',
  successText: '#0B6444',
  warning: '#F2A93B',
  warningText: '#7A4A00',
  danger: '#D64545',
  dangerText: '#A32020',
  muted: '#6B7A8C',
  mutedSmall: '#56657A',
  background: '#F4F6F8',
  surface: '#FFFFFF',
  border: '#DCE3EA',
  disabled: '#C7CFD8',
  disabledText: '#56657A',
  offlineBg: '#FFF4E0',
  successBg: '#E7F6EE',
  dangerBg: '#FBE9E9',
  infoBg: '#E7F0FF',
  actionBg: '#FFF1EA',
  scrim: 'rgba(15, 42, 67, 0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  card: 12,
  button: 8,
  pill: 999,
  field: 8,
} as const;

/** Zone tactile minimale : 56 px pour l'usage avec des gants (spec : 48). */
export const touch = {
  min: 56,
  button: 64,
  gap: 8,
} as const;

export const font: Record<'display' | 'title' | 'subtitle' | 'body' | 'bodyStrong' | 'meta' | 'caption' | 'huge', TextStyle> = {
  display: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  title: { fontSize: 20, fontWeight: '700', lineHeight: 25 },
  subtitle: { fontSize: 18, fontWeight: '600', lineHeight: 23 },
  body: { fontSize: 18, fontWeight: '400', lineHeight: 25 },
  bodyStrong: { fontSize: 18, fontWeight: '700', lineHeight: 25 },
  meta: { fontSize: 16, fontWeight: '400', lineHeight: 22 },
  caption: { fontSize: 14, fontWeight: '400', lineHeight: 19 },
  huge: { fontSize: 32, fontWeight: '700', lineHeight: 38 },
};

export const shadow = {
  card: {
    shadowColor: '#0F2A43',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
} as const;
