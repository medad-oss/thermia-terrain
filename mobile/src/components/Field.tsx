import React from 'react';
import { KeyboardTypeOptions, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, font, radius, spacing, touch } from '../theme';

interface Props {
  label: string;
  valeur: string;
  onChangeText: (texte: string) => void;
  placeholder?: string;
  multiligne?: boolean;
  nombreLignes?: number;
  clavier?: KeyboardTypeOptions;
  securise?: boolean;
  maxLength?: number;
  erreur?: string;
  aide?: string;
  autoFocus?: boolean;
  testID?: string;
  editable?: boolean;
}

/** Champ de la maquette : libellé 15 px gris, cadre blanc rayon 16, texte 17 px. */
export function Field({
  label,
  valeur,
  onChangeText,
  placeholder,
  multiligne = false,
  nombreLignes = 4,
  clavier,
  securise,
  maxLength,
  erreur,
  aide,
  autoFocus,
  testID,
  editable = true,
}: Props) {
  return (
    <View style={styles.conteneur}>
      <Text style={[font.meta, styles.label]}>{label}</Text>
      <TextInput
        value={valeur}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiligne}
        numberOfLines={multiligne ? nombreLignes : 1}
        keyboardType={clavier}
        secureTextEntry={securise}
        maxLength={maxLength}
        autoFocus={autoFocus}
        editable={editable}
        testID={testID}
        accessibilityLabel={label}
        accessibilityHint={aide ?? erreur}
        style={[
          styles.champ,
          multiligne && styles.champMultiligne,
          !editable && { backgroundColor: colors.background },
          erreur ? { borderColor: colors.danger, borderWidth: 2 } : null,
        ]}
      />
      {erreur ? (
        <Text style={[font.caption, styles.erreur]} accessibilityLiveRegion="polite">
          {erreur}
        </Text>
      ) : aide ? (
        <Text style={[font.caption, styles.aide]}>{aide}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    gap: 6,
  },
  label: {
    color: colors.muted,
    fontWeight: '500',
  },
  champ: {
    minHeight: touch.button,
    borderRadius: radius.field,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 17,
    color: colors.text,
  },
  champMultiligne: {
    minHeight: 100,
    textAlignVertical: 'top',
    lineHeight: 24,
  },
  aide: {
    color: colors.muted,
  },
  erreur: {
    color: colors.danger,
    fontWeight: '600',
  },
});
