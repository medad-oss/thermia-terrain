import React, { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { RootStackParamList } from '../navigation/types';
import { useApp } from '../store/AppContext';
import { colors, font, radius, shadow, spacing, touch } from '../theme';
import { OfflineBanner } from './OfflineBanner';

interface Props {
  titre: string;
  sousTitre?: string;
  onRetour?: () => void;
  children: ReactNode;
  pied?: ReactNode;
  defilant?: boolean;
  rafraichissement?: boolean;
  onRafraichir?: () => void;
  raccourcis?: boolean;
  chargement?: boolean;
}

/**
 * Coque commune de la maquette : en-tête sur fond crème, titre 30 px,
 * bouton retour rond, bandeau hors ligne, pied d'action sans bordure.
 */
export function Screen({
  titre,
  sousTitre,
  onRetour,
  children,
  pied,
  defilant = true,
  rafraichissement = false,
  onRafraichir,
  raccourcis = true,
  chargement = false,
}: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { enAttente, synchronisation } = useApp();
  const insets = useSafeAreaInsets();
  // Dans un onglet, la barre du bas gère déjà la zone sûre : pas de marge en double.
  const dansOnglets = Boolean(navigation.getParent());
  const margeBas = dansOnglets ? spacing.lg : insets.bottom + spacing.lg;

  return (
    <View style={styles.ecran}>
      <View style={[styles.entete, { paddingTop: insets.top + spacing.sm }]}>
        {onRetour ? (
          <Pressable
            onPress={onRetour}
            accessibilityRole="button"
            accessibilityLabel="Retour"
            hitSlop={8}
            style={styles.retour}
          >
            <Ionicons name="chevron-back" size={24} color={colors.primary} />
          </Pressable>
        ) : null}

        <View style={styles.enteteLigne}>
          <View style={styles.enteteTextes}>
            <Text style={[font.display, styles.titre]} numberOfLines={2}>
              {titre}
            </Text>
            {sousTitre ? (
              <Text style={[font.subtitle, styles.sousTitre]} numberOfLines={2}>
                {sousTitre}
              </Text>
            ) : null}
          </View>

          {raccourcis ? (
            <Pressable
              onPress={() => navigation.navigate('Synchronisation')}
              accessibilityRole="button"
              accessibilityLabel={
                enAttente > 0 ? `Synchronisation, ${enAttente} envoi(s) en attente` : 'Synchronisation'
              }
              style={styles.rond}
            >
              <Ionicons name={synchronisation ? 'sync' : 'sync-outline'} size={22} color={colors.primary} />
              {enAttente > 0 ? (
                <View style={styles.pastille}>
                  <Text style={styles.pastilleTexte}>{enAttente > 9 ? '9+' : enAttente}</Text>
                </View>
              ) : null}
            </Pressable>
          ) : null}
        </View>
      </View>

      <OfflineBanner />

      {chargement ? (
        <View style={styles.chargement}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[font.body, styles.chargementTexte]}>Chargement de votre journée…</Text>
        </View>
      ) : defilant ? (
        <ScrollView
          style={styles.contenu}
          contentContainerStyle={styles.contenuInterne}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRafraichir ? (
              <RefreshControl
                refreshing={rafraichissement}
                onRefresh={onRafraichir}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.contenu, styles.contenuInterne]}>{children}</View>
      )}

      {pied ? (
        <View style={[styles.pied, { paddingBottom: margeBas }]}>{pied}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: colors.background,
  },
  entete: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 14,
  },
  enteteLigne: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  enteteTextes: {
    flex: 1,
    gap: 7,
  },
  titre: {
    color: colors.text,
  },
  sousTitre: {
    color: colors.muted,
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 22,
  },
  retour: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
    ...shadow.button,
  },
  rond: {
    width: touch.min,
    height: touch.min,
    borderRadius: touch.min / 2,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.button,
  },
  pastille: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  pastilleTexte: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '700',
  },
  contenu: {
    flex: 1,
  },
  contenuInterne: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xs,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  pied: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  chargement: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  chargementTexte: {
    color: colors.muted,
  },
});
