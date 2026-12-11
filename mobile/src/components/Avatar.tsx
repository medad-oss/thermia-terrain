import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/** Pastille d'initiales : « DM » pour Daniel Moreau. */
export function initiales(prenom: string, nom: string): string {
  const premiere = prenom.trim().charAt(0);
  const seconde = nom.trim().charAt(0);
  return `${premiere}${seconde}`.toUpperCase() || '?';
}

export function Avatar({
  prenom,
  nom,
  secondaire = false,
  taille = 40,
}: {
  prenom: string;
  nom: string;
  secondaire?: boolean;
  taille?: number;
}) {
  return (
    <View
      style={[
        styles.pastille,
        { width: taille, height: taille, borderRadius: taille / 2 },
        secondaire && styles.secondaire,
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[styles.texte, { fontSize: taille * 0.36 }, secondaire && styles.texteSecondaire]}>
        {initiales(prenom, nom)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pastille: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaire: {
    backgroundColor: colors.actionBg,
  },
  texte: {
    color: colors.surface,
    fontWeight: '700',
  },
  texteSecondaire: {
    color: colors.primary,
  },
});
