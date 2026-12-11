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

const FONDS: Record<Variante, { fond: string; texte: string; bordure?: string }> = {
  primary: { fond: colors.primary, texte: colors.surface },
  secondary: { fond: colors.surface, texte: colors.primary, bordure: colors.primary },
  danger: { fond: colors.danger, texte: colors.surface },
  dangerOutline: { fond: colors.surface, texte: colors.dangerText, bordure: colors.danger },
  ghost: { fond: 'transparent', texte: colors.primary },
};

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
  const palette = FONDS[variante];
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
          backgroundColor: desactive ? colors.disabled : palette.fond,
          borderColor: palette.bordure ?? 'transparent',
          borderWidth: palette.bordure ? 2 : 0,
          opacity: pressed && !inactif ? 0.85 : 1,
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
              size={24}
              color={desactive ? colors.disabledText : palette.texte}
              style={styles.icone}
            />
          ) : null}
          <Text
            style={[font.bodyStrong, { color: desactive ? colors.disabledText : palette.texte, textAlign: 'center' }]}
            numberOfLines={2}
          >
            {charge ? 'Envoi…' : label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touch.button,
    borderRadius: radius.button,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icone: {
    marginRight: 8,
  },
});
