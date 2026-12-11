import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

type Ton = 'info' | 'succes' | 'attention' | 'erreur';

/** Bandeau sombre de la maquette : fond #1F2937, texte blanc, rayon 16. */
const ICONES: Record<Ton, keyof typeof Ionicons.glyphMap> = {
  info: 'information-circle-outline',
  succes: 'checkmark-circle-outline',
  attention: 'alert-circle-outline',
  erreur: 'close-circle-outline',
};

export function Banner({
  ton = 'info',
  texte,
  onFermer,
}: {
  ton?: Ton;
  texte: string;
  onFermer?: () => void;
}) {
  return (
    <View
      style={styles.banniere}
      accessibilityRole={ton === 'erreur' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
    >
      <Ionicons name={ICONES[ton]} size={22} color={colors.surface} />
      <Text style={styles.texte}>{texte}</Text>
      {onFermer ? (
        <Pressable onPress={onFermer} accessibilityRole="button" accessibilityLabel="Fermer le message" hitSlop={12}>
          <Ionicons name="close" size={20} color={colors.surface} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banniere: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.field,
    backgroundColor: colors.banner,
  },
  texte: {
    flex: 1,
    color: colors.surface,
    fontSize: 15,
    lineHeight: 21,
  },
});
