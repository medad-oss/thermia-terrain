import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../store/AppContext';
import { colors, spacing } from '../theme';

/** Bandeau global, jamais fermable (validé en revue client). */
export function OfflineBanner() {
  const { enLigne, synchronisation, enAttente } = useApp();

  if (enLigne && !synchronisation) return null;

  if (!enLigne) {
    return (
      <View style={[styles.banniere, { backgroundColor: colors.offlineBg }]} accessibilityRole="alert">
        <Ionicons name="cloud-offline-outline" size={22} color={colors.warningText} />
        <Text style={styles.texte}>
          Hors ligne — vos saisies sont enregistrées sur le téléphone.
          {enAttente > 0 ? ` ${enAttente} envoi(s) en attente.` : ''}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.banniere, { backgroundColor: colors.infoBg }]} accessibilityRole="alert">
      <Ionicons name="sync-outline" size={22} color={colors.primary} />
      <Text style={[styles.texte, { color: colors.primary }]}>Synchronisation en cours…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banniere: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  texte: {
    flex: 1,
    fontSize: 16,
    lineHeight: 21,
    color: colors.warningText,
  },
});
