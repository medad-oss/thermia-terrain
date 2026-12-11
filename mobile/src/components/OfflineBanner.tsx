import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { colors, radius, spacing } from '../theme';

/** Bandeau global de la maquette : bandeau sombre, jamais fermable. */
export function OfflineBanner() {
  const { enLigne, synchronisation, enAttente } = useApp();

  if (enLigne && !synchronisation) return null;

  if (!enLigne) {
    return (
      <View style={styles.banniere} accessibilityRole="alert">
        <Ionicons name="cloud-offline-outline" size={22} color={colors.surface} />
        <Text style={styles.texte}>
          Hors ligne. L’envoi reprendra tout seul au retour du réseau.
          {enAttente > 0 ? ` ${enAttente} en attente.` : ''}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.banniere} accessibilityRole="alert">
      <Ionicons name="sync-outline" size={22} color={colors.surface} />
      <Text style={styles.texte}>Synchronisation en cours…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banniere: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.banner,
    borderRadius: radius.field,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.sm,
  },
  texte: {
    flex: 1,
    color: colors.surface,
    fontSize: 15,
    lineHeight: 21,
  },
});
