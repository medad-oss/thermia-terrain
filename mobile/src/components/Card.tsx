import React, { ReactNode } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, font, radius, shadow, spacing } from '../theme';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.carte, style]}>{children}</View>;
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
    <Card>
      <View style={styles.entete}>
        {icone ? <Ionicons name={icone} size={22} color={colors.primary} /> : null}
        <Text style={[font.subtitle, styles.titre]}>{titre}</Text>
        {action}
      </View>
      {children}
    </Card>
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
      <Text style={[accent ? font.bodyStrong : font.body, styles.valeur, accent && { color: colors.primary }]}>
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
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  titre: {
    color: colors.primary,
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
    color: colors.mutedSmall,
    flexShrink: 1,
  },
  valeur: {
    color: colors.primary,
    flex: 1.4,
    textAlign: 'right',
  },
});
