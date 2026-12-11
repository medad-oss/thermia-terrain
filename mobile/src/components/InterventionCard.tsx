import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Intervention } from '../domain/models';
import { colors, font, radius, shadow, spacing } from '../theme';
import { StatusBadge } from './StatusBadge';
import { formatCreneau } from '../domain/format';

const TYPES: Record<Intervention['type'], string> = {
  entretien: 'Entretien',
  depannage: 'Dépannage',
  installation: 'Installation',
};

/** Carte de la liste du jour : heure + capsule, nom 18 px, adresse, type. */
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
  const adresse = intervention.adresse;
  const heure = `${formatCreneau(intervention.creneauDebut)} – ${formatCreneau(intervention.creneauFin)}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${heure}, ${nom}, ${TYPES[intervention.type]}`}
      accessibilityHint="Ouvre la fiche de l’intervention"
      style={({ pressed }) => [styles.carte, pressed && { opacity: 0.9 }]}
    >
      <View style={styles.haut}>
        <Text style={[font.meta, styles.heure]}>{heure}</Text>
        <StatusBadge statut={intervention.statut} />
      </View>

      <Text style={[font.title, styles.nom]} numberOfLines={1}>
        {nom}
      </Text>
      {adresse ? (
        <Text style={[font.meta, styles.detail]} numberOfLines={1}>
          {adresse.rue}, {adresse.codePostal} {adresse.ville}
        </Text>
      ) : null}
      <Text style={[font.meta, styles.detail]}>{TYPES[intervention.type]}</Text>

      {aEnvoyer ? (
        <View style={styles.envoi}>
          <Text style={[font.caption, { color: colors.pending }]}>En attente d’envoi</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: 5,
    borderWidth: 1,
    borderColor: 'transparent',
    ...shadow.card,
  },
  haut: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 5,
  },
  heure: {
    color: colors.muted,
    fontWeight: '600',
  },
  nom: {
    color: colors.text,
  },
  detail: {
    color: colors.muted,
    lineHeight: 22,
  },
  envoi: {
    marginTop: 2,
  },
});
