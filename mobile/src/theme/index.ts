/**
 * Thème Thermia Terrain — charte « Charte et composants » (Figma / PDF).
 * Une seule source de vérité pour les couleurs, espacements et tailles tactiles.
 *
 * Couleurs de marque et neutres :
 *   primary #0F4C81 · text #111827 · muted #5B6472 · border #E3E6EB
 *   bg #F5F6F8 · surface #FFFFFF · banner #1F2937
 * Couleurs de statut :
 *   à faire #475467 / #EEF0F3 · en route #1E40AF / #E6EEFF
 *   sur place #92400E / #FFF1DC · terminée #166534 / #E3F5E9
 *   client absent #B42318 / #FDE8E8
 */
import { TextStyle } from 'react-native';

export const colors = {
  // Marque et neutres (charte)
  primary: '#0F4C81',
  text: '#111827',
  muted: '#5B6472',
  border: '#E3E6EB',
  background: '#F5F6F8',
  surface: '#FFFFFF',
  banner: '#1F2937',

  // Statuts d'intervention (charte)
  todo: '#475467',
  todoTint: '#EEF0F3',
  route: '#1E40AF',
  routeTint: '#E6EEFF',
  place: '#92400E',
  placeTint: '#FFF1DC',
  done: '#166534',
  doneTint: '#E3F5E9',
  absent: '#B42318',
  absentTint: '#FDE8E8',

  // Alias utilisés par les écrans et les composants
  mutedSmall: '#5B6472',
  action: '#0F4C81',
  actionBg: '#E6EEFF',
  success: '#166534',
  successText: '#166534',
  successBg: '#E3F5E9',
  warning: '#92400E',
  warningText: '#92400E',
  offlineBg: '#FFF1DC',
  danger: '#B42318',
  dangerText: '#B42318',
  dangerBg: '#FDE8E8',
  infoBg: '#E6EEFF',
  disabled: '#C9CED6',
  disabledText: '#5B6472',
  scrim: 'rgba(15, 76, 129, 0.45)',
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

/** Zones tactiles de la charte : 48 px minimum, boutons et champs à 56 px. */
export const touch = {
  min: 48,
  button: 56,
  gap: 16,
} as const;

/**
 * Typographie de la charte (police Inter) :
 *   titre d'écran 30 · titre de carte 19 · corps 17 · secondaire 15 · légende 13.
 */
export const font: Record<'display' | 'title' | 'subtitle' | 'body' | 'bodyStrong' | 'meta' | 'caption' | 'huge', TextStyle> = {
  display: { fontSize: 30, fontWeight: '700', lineHeight: 36 },
  title: { fontSize: 19, fontWeight: '600', lineHeight: 25 },
  subtitle: { fontSize: 17, fontWeight: '600', lineHeight: 23 },
  body: { fontSize: 17, fontWeight: '400', lineHeight: 23 },
  bodyStrong: { fontSize: 17, fontWeight: '700', lineHeight: 23 },
  meta: { fontSize: 15, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 13, fontWeight: '500', lineHeight: 18 },
  huge: { fontSize: 30, fontWeight: '700', lineHeight: 36 },
};

export const shadow = {
  card: {
    shadowColor: '#0F4C81',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
} as const;
