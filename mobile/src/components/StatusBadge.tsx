import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STATUT_ICONS, STATUT_LABELS } from '../domain/statuts';
import type { Statut } from '../domain/models';
import { colors, radius } from '../theme';

/** Capsules de la maquette : fond clair + texte foncé, 14 px semi-gras. */
const PALETTES: Record<Statut, { fond: string; texte: string }> = {
  planifiee: { fond: colors.todoTint, texte: colors.todo },
  en_route: { fond: colors.routeTint, texte: colors.route },
  sur_place: { fond: colors.placeTint, texte: colors.place },
  terminee: { fond: colors.doneTint, texte: colors.done },
  client_absent: { fond: colors.absentTint, texte: colors.absent },
};

export function StatusBadge({ statut, petit = false }: { statut: Statut; petit?: boolean }) {
  const palette = PALETTES[statut];
  return (
    <View
      style={[styles.badge, { backgroundColor: palette.fond }]}
      accessible
      accessibilityLabel={`Statut : ${STATUT_LABELS[statut]}`}
    >
      <Ionicons name={STATUT_ICONS[statut] as keyof typeof Ionicons.glyphMap} size={14} color={palette.texte} />
      <Text style={[styles.label, { color: palette.texte, fontSize: petit ? 13 : 14 }]} numberOfLines={1}>
        {STATUT_LABELS[statut]}
      </Text>
    </View>
  );
}

export function EnAttenteBadge({ nombre }: { nombre: number }) {
  return (
    <View
      style={[styles.badge, { backgroundColor: colors.pendingTint }]}
      accessible
      accessibilityLabel={`${nombre} envoi(s) en attente`}
    >
      <Ionicons name="time-outline" size={14} color={colors.pending} />
      <Text style={[styles.label, { color: colors.pending }]}>En attente</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 5,
  },
  label: {
    fontWeight: '600',
  },
});
