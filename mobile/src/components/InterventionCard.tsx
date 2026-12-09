import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Intervention } from '../domain/models';
import { colors, font, radius, shadow, spacing } from '../theme';
import { StatusBadge } from './StatusBadge';
import { formatCreneau } from '../domain/format';

const TYPES: Record<Intervention['type'], string> = {
  entretien: 'Entretien',
  depannage: 'Dépannage',
  installation: 'Installation',
};

export function InterventionCard({
  intervention,
  onPress,
  aEnvoyer = false,
}: {
  intervention: Intervention;
  onPress: () => void;
  aEnvoyer?: boolean;
}) {
  const client = intervention.client;
  const nom = client ? `${client.prenom} ${client.nom}` : `Client ${intervention.clientId}`;
  const ville = intervention.adresse?.ville ?? '';
  const heure = `${formatCreneau(intervention.creneauDebut)} – ${formatCreneau(intervention.creneauFin)}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${heure}, ${nom}, ${ville}, ${TYPES[intervention.type]}`}
      accessibilityHint="Ouvre la fiche de l’intervention"
      style={({ pressed }) => [styles.carte, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.haut}>
        <Text style={[font.meta, styles.heure]}>{heure}</Text>
        <StatusBadge statut={intervention.statut} petit />
      </View>

      <Text style={[font.title, styles.nom]} numberOfLines={1}>
        {nom}
      </Text>

      <View style={styles.bas}>
        <Ionicons name="location-outline" size={18} color={colors.mutedSmall} />
        <Text style={[font.meta, styles.meta]} numberOfLines={1}>
          {ville} · {TYPES[intervention.type]}
        </Text>
        {intervention.priorite === 'haute' ? (
          <View style={styles.priorite}>
            <Ionicons name="alert-circle" size={14} color={colors.dangerText} />
            <Text style={[font.caption, { color: colors.dangerText, fontWeight: '600' }]}>Urgent</Text>
          </View>
        ) : null}
      </View>

      {aEnvoyer ? (
        <View style={styles.envoi}>
          <Ionicons name="cloud-upload-outline" size={16} color={colors.warningText} />
          <Text style={[font.caption, { color: colors.warningText }]}>Envoi en attente</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: 6,
    minHeight: 112,
    ...shadow.card,
  },
  haut: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heure: {
    color: colors.mutedSmall,
    fontWeight: '600',
  },
  nom: {
    color: colors.primary,
  },
  bas: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    color: colors.mutedSmall,
    flexShrink: 1,
  },
  priorite: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginLeft: 'auto',
  },
  envoi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
});
