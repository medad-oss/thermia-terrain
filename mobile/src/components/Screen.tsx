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
import { colors, font, spacing, touch } from '../theme';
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

/** Coque commune : en-tête bleu nuit, bandeau hors ligne global, pied d'action. */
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
        <View style={styles.enteteLigne}>
          {onRetour ? (
            <Pressable
              onPress={onRetour}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              hitSlop={8}
              style={styles.iconeBouton}
            >
              <Ionicons name="chevron-back" size={28} color={colors.surface} />
            </Pressable>
          ) : (
            <View style={styles.logo}>
              <Ionicons name="flame" size={22} color={colors.surface} />
              <Text style={styles.logoTexte}>Thermia</Text>
            </View>
          )}

          <View style={styles.enteteTextes}>
            <Text style={styles.titre} numberOfLines={1}>
              {titre}
            </Text>
            {sousTitre ? (
              <Text style={styles.sousTitre} numberOfLines={1}>
                {sousTitre}
              </Text>
            ) : null}
          </View>

          {raccourcis ? (
            <View style={styles.actions}>
              <Pressable
                onPress={() => navigation.navigate('Synchronisation')}
                accessibilityRole="button"
                accessibilityLabel={enAttente > 0 ? `Onglet synchronisation, ${enAttente} envoi(s) en attente` : 'Onglet synchronisation'}
                style={styles.iconeBouton}
              >
                <Ionicons
                  name={synchronisation ? 'sync' : 'cloud-upload-outline'}
                  size={26}
                  color={colors.surface}
                />
                {enAttente > 0 ? (
                  <View style={styles.pastille}>
                    <Text style={styles.pastilleTexte}>{enAttente > 9 ? '9+' : enAttente}</Text>
                  </View>
                ) : null}
              </Pressable>
              <Pressable
                onPress={() => navigation.navigate('Compte')}
                accessibilityRole="button"
                accessibilityLabel="Onglet compte"
                style={styles.iconeBouton}
              >
                <Ionicons name="help-circle-outline" size={26} color={colors.surface} />
              </Pressable>
            </View>
          ) : (
            <View style={styles.actions} />
          )}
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
          contentContainerStyle={[styles.contenuInterne, { paddingBottom: pied ? spacing.xl : spacing.xxl }]}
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
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  enteteLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touch.min,
    gap: spacing.sm,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 88,
  },
  logoTexte: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '700',
  },
  enteteTextes: {
    flex: 1,
  },
  titre: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '700',
  },
  sousTitre: {
    color: '#D7E3F0',
    fontSize: 14,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
    minWidth: 88,
    justifyContent: 'flex-end',
  },
  iconeBouton: {
    minWidth: touch.min,
    minHeight: touch.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pastille: {
    position: 'absolute',
    top: 6,
    right: 4,
    backgroundColor: colors.surface,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  pastilleTexte: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  contenu: {
    flex: 1,
  },
  contenuInterne: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  pied: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  chargement: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  chargementTexte: {
    color: colors.mutedSmall,
  },
});
