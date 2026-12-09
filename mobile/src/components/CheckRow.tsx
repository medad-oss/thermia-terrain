import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, spacing, touch } from '../theme';

interface Props {
  ok: boolean;
  /** Contrôle facultatif : icône ambre, la clôture n'est pas bloquée. */
  attention?: boolean;
  label: string;
  detail: string;
  onPress?: () => void;
}

/** Contrôle du récapitulatif : couleur + icône + texte (jamais la couleur seule). */
export function CheckRow({ ok, attention = false, label, detail, onPress }: Props) {
  const couleur = ok ? colors.success : attention ? colors.warning : colors.danger;
  const contenu = (
    <>
      <Ionicons
        name={ok ? 'checkmark-circle' : attention ? 'alert-circle-outline' : 'alert-circle'}
        size={26}
        color={couleur}
      />
      <View style={styles.textes}>
        <Text style={[font.bodyStrong, { color: colors.primary }]}>{label}</Text>
        <Text style={[font.caption, { color: ok || attention ? colors.mutedSmall : colors.dangerText }]}>{detail}</Text>
      </View>
      {onPress ? <Ionicons name="chevron-forward" size={22} color={colors.muted} /> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.ligne} accessible accessibilityLabel={`${label} : ${ok ? 'validé' : 'à compléter'}. ${detail}`}>
        {contenu}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label} : ${ok ? 'validé' : 'à compléter'}. ${detail}`}
      style={({ pressed }) => [styles.ligne, pressed && { opacity: 0.7 }]}
    >
      {contenu}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touch.min,
    paddingVertical: spacing.xs,
  },
  textes: {
    flex: 1,
    gap: 2,
  },
});
