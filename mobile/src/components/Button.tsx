import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, touch } from '../theme';

type Variante = 'primary' | 'secondary' | 'danger' | 'dangerOutline' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variante?: Variante;
  icone?: keyof typeof Ionicons.glyphMap;
  charge?: boolean;
  desactive?: boolean;
  aide?: string;
  style?: ViewStyle;
  testID?: string;
}

const PALETTES: Record<Variante, { fond: string; texte: string; bordure?: string; hauteur: number }> = {
  primary: { fond: colors.primary, texte: colors.surface, hauteur: touch.button },
  secondary: { fond: colors.surface, texte: colors.primary, bordure: colors.primary, hauteur: touch.button },
  danger: { fond: colors.danger, texte: colors.surface, hauteur: touch.button },
  dangerOutline: { fond: colors.surface, texte: colors.danger, bordure: colors.danger, hauteur: touch.button },
  ghost: { fond: 'transparent', texte: colors.muted, hauteur: touch.min },
};

/** Bouton pilule de la maquette : 56 px, rayon 28, texte 17 px semi-gras. */
export function Button({
  label,
  onPress,
  variante = 'primary',
  icone,
  charge = false,
  desactive = false,
  aide,
  style,
  testID,
}: Props) {
  const palette = PALETTES[variante];
  const inactif = desactive || charge;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactif}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={aide}
      accessibilityState={{ disabled: inactif, busy: charge }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: palette.hauteur,
          backgroundColor: desactive ? colors.disabled : palette.fond,
          borderColor: palette.bordure ?? 'transparent',
          borderWidth: palette.bordure ? 2 : 0,
          opacity: pressed && !inactif ? 0.9 : 1,
        },
        style,
      ]}
    >
      {charge ? (
        <ActivityIndicator color={palette.texte} size="small" />
      ) : (
        <>
          {icone ? (
            <Ionicons
              name={icone}
              size={20}
              color={desactive ? colors.disabledText : palette.texte}
              style={styles.icone}
            />
          ) : null}
          <Text
            style={[font.button, { color: desactive ? colors.disabledText : palette.texte, textAlign: 'center' }]}
            numberOfLines={2}
          >
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.button,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icone: {
    marginRight: 8,
  },
});

