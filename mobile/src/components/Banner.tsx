import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme';

type Ton = 'info' | 'succes' | 'attention' | 'erreur';

const PALETTES: Record<Ton, { fond: string; texte: string; icone: keyof typeof Ionicons.glyphMap }> = {
  info: { fond: colors.infoBg, texte: colors.primary, icone: 'information-circle' },
  succes: { fond: colors.successBg, texte: colors.successText, icone: 'checkmark-circle' },
  attention: { fond: colors.offlineBg, texte: colors.warningText, icone: 'alert-circle' },
  erreur: { fond: colors.dangerBg, texte: colors.dangerText, icone: 'close-circle' },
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
  const palette = PALETTES[ton];
  return (
    <View
      style={[styles.banniere, { backgroundColor: palette.fond }]}
      accessibilityRole={ton === 'erreur' ? 'alert' : 'text'}
      accessibilityLiveRegion="polite"
    >
      <Ionicons name={palette.icone} size={22} color={palette.texte} />
      <Text style={[styles.texte, { color: palette.texte }]}>{texte}</Text>
      {onFermer ? (
        <Pressable onPress={onFermer} accessibilityRole="button" accessibilityLabel="Fermer le message" hitSlop={12}>
          <Ionicons name="close" size={22} color={palette.texte} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banniere: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: 8,
  },
  texte: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
  },
});
