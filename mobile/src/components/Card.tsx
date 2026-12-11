import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, shadow, spacing } from '../theme';

/** Carte blanche de la maquette : rayon 20, padding 16, ombre douce. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.carte, style]}>{children}</View>;
}

/** Libellé de section de la maquette : 15 px, gris chaud. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={[font.meta, styles.label]} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function SectionCard({
  titre,
  icone,
  children,
  action,
}: {
  titre: string;
  icone?: keyof typeof Ionicons.glyphMap;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.enteteLabel}>
        {icone ? <Ionicons name={icone} size={18} color={colors.muted} /> : null}
        <SectionLabel>{titre}</SectionLabel>
        {action}
      </View>
      <Card>{children}</Card>
    </View>
  );
}

export function InfoRow({
  etiquette,
  valeur,
  accent = false,
}: {
  etiquette: string;
  valeur?: string | null;
  accent?: boolean;
}) {
  if (!valeur) return null;
  return (
    <View style={styles.ligne} accessible accessibilityLabel={`${etiquette} : ${valeur}`}>
      <Text style={[font.meta, styles.etiquette]}>{etiquette}</Text>
      <Text style={[accent ? font.bodyStrong : font.body, styles.valeur, accent && { color: colors.text }]}>
        {valeur}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadow.card,
  },
  section: {
    gap: spacing.sm,
  },
  enteteLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    color: colors.muted,
    fontWeight: '500',
    flex: 1,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: 6,
  },
  etiquette: {
    color: colors.muted,
    flexShrink: 1,
  },
  valeur: {
    color: colors.text,
    flex: 1.4,
    textAlign: 'right',
  },
});
