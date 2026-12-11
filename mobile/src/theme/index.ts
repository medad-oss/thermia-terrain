/**
 * Thème Thermia Terrain — maquette HTML « thernia-terrain.html ».
 * Une seule source de vérité pour les couleurs, espacements et tailles tactiles.
 *
 * jetons : bg #FAF7F2 · surface #FFFFFF · texte #111827 · muted #5F564B
 *          border #E3E6EB · primaire #0F4C81 · bandeau #1F2937
 * capsules : en route #DCE8F4/#1F4E79 · à faire #E9E3D8/#4A433A · en attente #F0EEE9/#625B50
 */
import { TextStyle } from 'react-native';

export const colors = {
  // Marque et neutres (maquette)
  primary: '#0F4C81',
  text: '#111827',
  muted: '#5F564B',
  border: '#E3E6EB',
  background: '#FAF7F2',
  surface: '#FFFFFF',
  banner: '#1F2937',

  // Capsules de statut (maquette)
  todo: '#4A433A',
  todoTint: '#E9E3D8',
  route: '#1F4E79',
  routeTint: '#DCE8F4',
  place: '#92400E',
  placeTint: '#FFF1DC',
  done: '#166534',
  doneTint: '#E3F5E9',
  absent: '#B42318',
  absentTint: '#FDE8E8',
  pending: '#625B50',
  pendingTint: '#F0EEE9',

  // Alias utilisés par les écrans et les composants
  mutedSmall: '#5F564B',
  action: '#0F4C81',
  actionBg: '#DCE8F4',
  success: '#166534',
  successText: '#166534',
  successBg: '#E3F5E9',
  warning: '#92400E',
  warningText: '#92400E',
  offlineBg: '#FFF1DC',
  danger: '#B42318',
  dangerText: '#B42318',
  dangerBg: '#FDE8E8',
  infoBg: '#DCE8F4',
  disabled: '#E9E3D8',
  disabledText: '#625B50',
  scrim: 'rgba(15, 76, 129, 0.45)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const radius = {
  card: 20,
  button: 28,
  pill: 999,
  field: 16,
} as const;

/** Zones tactiles de la maquette : 48 px minimum, boutons à 56 px. */
export const touch = {
  min: 48,
  button: 56,
  gap: 8,
} as const;

/**
 * Typographie de la maquette (police Inter) :
 *   titre d'écran 30 · nom de client 18 · sous-titre 16 · corps 17 · détail 15 · note 13.
 */
export const font: Record<
  'display' | 'title' | 'subtitle' | 'body' | 'bodyStrong' | 'button' | 'meta' | 'caption' | 'huge',
  TextStyle
> = {
  display: { fontSize: 30, fontWeight: '700', lineHeight: 37, letterSpacing: -0.7 },
  title: { fontSize: 18, fontWeight: '700', lineHeight: 24 },
  subtitle: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  body: { fontSize: 17, fontWeight: '400', lineHeight: 24 },
  bodyStrong: { fontSize: 17, fontWeight: '700', lineHeight: 24 },
  button: { fontSize: 17, fontWeight: '600', lineHeight: 22 },
  meta: { fontSize: 15, fontWeight: '400', lineHeight: 22 },
  caption: { fontSize: 13, fontWeight: '400', lineHeight: 18 },
  huge: { fontSize: 32, fontWeight: '700', lineHeight: 40, letterSpacing: -0.7 },
};

export const shadow = {
  card: {
    shadowColor: '#0F1729',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  button: {
    shadowColor: '#0F1729',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
} as const;
