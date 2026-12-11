import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STATUT_ICONS, STATUT_LABELS } from '../domain/statuts';
import type { Statut } from '../domain/models';
import { colors, radius, spacing } from '../theme';

/** Couleurs de statut exactes de la charte : fond clair + texte foncé contrasté. */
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
      style={[styles.badge, { backgroundColor: palette.fond, paddingVertical: petit ? 2 : 4 }]}
      accessible
      accessibilityLabel={`Statut : ${STATUT_LABELS[statut]}`}
    >
      <Ionicons name={STATUT_ICONS[statut] as keyof typeof Ionicons.glyphMap} size={16} color={palette.texte} />
      <Text style={[styles.label, { color: palette.texte }]} numberOfLines={1}>
        {STATUT_LABELS[statut]}
      </Text>
    </View>
  );
}

export function EnAttenteBadge({ nombre }: { nombre: number }) {
  return (
    <View style={[styles.badge, { backgroundColor: colors.placeTint }]} accessible accessibilityLabel={`${nombre} envoi(s) en attente`}>
      <Ionicons name="cloud-upload-outline" size={16} color={colors.place} />
      <Text style={[styles.label, { color: colors.place }]}>À envoyer ({nombre})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    gap: 4,
    minHeight: 28,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
