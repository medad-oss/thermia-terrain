import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, spacing } from '../theme';
import { Button } from './Button';

interface Props {
  icone?: keyof typeof Ionicons.glyphMap;
  titre: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icone = 'sunny-outline', titre, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.conteneur}>
      <View style={styles.rond}>
        <Ionicons name={icone} size={30} color={colors.primary} />
      </View>
      <Text style={[font.title, styles.titre]}>{titre}</Text>
      <Text style={[font.meta, styles.message]}>{message}</Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variante="secondary" style={styles.action} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.md,
  },
  rond: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titre: {
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    color: colors.muted,
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    marginTop: spacing.sm,
  },
});
