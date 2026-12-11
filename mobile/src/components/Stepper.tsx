import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, spacing, touch } from '../theme';

interface Props {
  valeur: number;
  onChange: (valeur: number) => void;
  min?: number;
  max?: number;
  pas?: number;
  suffixe?: string;
  label: string;
}

/** Compteur à deux boutons ronds : utilisable avec des gants, sans clavier. */
export function Stepper({ valeur, onChange, min = 0, max = 99, pas = 1, suffixe, label }: Props) {
  const changer = (delta: number) => {
    const suivante = Math.min(max, Math.max(min, valeur + delta));
    onChange(suivante);
  };

  return (
    <View style={styles.conteneur} accessible accessibilityLabel={`${label} : ${valeur} ${suffixe ?? ''}`}>
      <Pressable
        onPress={() => changer(-pas)}
        disabled={valeur <= min}
        accessibilityRole="button"
        accessibilityLabel={`Diminuer ${label}`}
        style={({ pressed }) => [styles.bouton, valeur <= min && styles.inactif, pressed && { opacity: 0.8 }]}
      >
        <Ionicons name="remove" size={22} color={colors.primary} />
      </Pressable>
      <View style={styles.valeur}>
        <Text style={[font.bodyStrong, { color: colors.text }]}>{valeur}</Text>
        {suffixe ? <Text style={[font.caption, { color: colors.muted }]}>{suffixe}</Text> : null}
      </View>
      <Pressable
        onPress={() => changer(pas)}
        disabled={valeur >= max}
        accessibilityRole="button"
        accessibilityLabel={`Augmenter ${label}`}
        style={({ pressed }) => [styles.bouton, valeur >= max && styles.inactif, pressed && { opacity: 0.8 }]}
      >
        <Ionicons name="add" size={22} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  bouton: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  inactif: {
    opacity: 0.4,
  },
  valeur: {
    minWidth: 56,
    alignItems: 'center',
    gap: 0,
    borderRadius: radius.pill,
  },
});
