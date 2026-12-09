import React from 'react';
import {
  KeyboardTypeOptions,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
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
      <Text style={[font.subtitle, styles.label]}>{label}</Text>
      <TextInput
        value={valeur}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedSmall}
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
          multiligne && { minHeight: 132, textAlignVertical: 'top', paddingTop: spacing.md },
          !editable && { backgroundColor: colors.background, color: colors.mutedSmall },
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
    gap: spacing.sm,
  },
  label: {
    color: colors.primary,
  },
  champ: {
    minHeight: touch.min,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 18,
    color: colors.primary,
  },
  aide: {
    color: colors.mutedSmall,
  },
  erreur: {
    color: colors.dangerText,
    fontWeight: '600',
  },
});
