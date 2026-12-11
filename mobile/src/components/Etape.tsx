import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../theme';

export const TOTAL_ETAPES = 5;

/** En-tête d'étape du parcours de clôture : « Étape 1 sur 5 · Obligatoire ». */
export function Etape({
  numero,
  titre,
  detail,
  obligatoire = false,
}: {
  numero: number;
  titre: string;
  detail?: string;
  obligatoire?: boolean;
}) {
  const libelle = `Étape ${numero} sur ${TOTAL_ETAPES}${obligatoire ? ' · Obligatoire' : ''}`;

  return (
    <View style={styles.bloc} accessible accessibilityLabel={`${libelle}. ${titre}`}>
      <View style={styles.barre}>
        {Array.from({ length: TOTAL_ETAPES }).map((_, index) => (
          <View key={index} style={[styles.segment, index < numero && styles.segmentActif]} />
        ))}
      </View>
      <Text style={[font.caption, styles.libelle]}>{libelle}</Text>
      <Text style={[font.display, styles.titre]}>{titre}</Text>
      {detail ? <Text style={[font.meta, styles.detail]}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    gap: spacing.xs,
  },
  barre: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: spacing.sm,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  segmentActif: {
    backgroundColor: colors.primary,
  },
  libelle: {
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  titre: {
    color: colors.text,
  },
  detail: {
    color: colors.muted,
  },
});
