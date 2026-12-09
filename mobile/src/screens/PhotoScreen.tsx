/**
 * S6 — Photos (US08). Appareil photo ou galerie, copie dans le dossier privé (RG16).
 * Limite de 10 photos par intervention, suppression possible.
 */
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { EmptyState } from '../components/EmptyState';
import { PhotoThumb } from '../components/PhotoThumb';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { TypePhoto } from '../domain/models';
import { MAX_PHOTOS, isModifiable } from '../domain/rules';
import { conserverPhoto, demanderPermission, prendrePhoto } from '../services/photos';
import { colors, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Photos'>;

const TYPES: { valeur: TypePhoto; label: string }[] = [
  { valeur: 'avant', label: 'Avant' },
  { valeur: 'apres', label: 'Après' },
  { valeur: 'plaque', label: 'Plaque' },
  { valeur: 'autre', label: 'Autre' },
];

export function PhotoScreen({ route, navigation }: Props) {
  const { interventions, ajouterPhoto, retirerPhoto } = useApp();
  const [type, setType] = useState<TypePhoto>('avant');
  const [erreur, setErreur] = useState<string | null>(null);
  const [charge, setCharge] = useState(false);

  const intervention = interventions.find((i) => i.id === route.params.id);

  if (!intervention) {
    return (
      <Screen titre="Photos" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const photos = intervention.photos ?? [];
  const modifiable = isModifiable(intervention.statut);
  const plein = photos.length >= MAX_PHOTOS;

  const ajouter = async (source: 'camera' | 'galerie') => {
    setErreur(null);
    if (plein) {
      setErreur(`Maximum ${MAX_PHOTOS} photos par intervention.`);
      return;
    }
    setCharge(true);
    try {
      const autorise = await demanderPermission(source);
      if (!autorise) {
        setErreur(
          source === 'camera'
            ? 'Accès à l’appareil photo refusé. Autorisez-le dans les réglages du téléphone, ou choisissez la galerie.'
            : 'Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.',
        );
        return;
      }
      const choisie = await prendrePhoto(source);
      if (!choisie) return;
      const id = `ph_${Date.now()}`;
      const uri = await conserverPhoto(choisie.uri, id);
      await ajouterPhoto(intervention.id, {
        id,
        uri,
        type,
        priseLe: new Date().toISOString(),
        synchronisee: false,
      });
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Photo non enregistrée.');
    } finally {
      setCharge(false);
    }
  };

  const supprimer = async (photoId: string) => {
    const photo = photos.find((p) => p.id === photoId);
    if (!photo) return;
    await retirerPhoto(intervention.id, photo);
  };

  return (
    <Screen
      titre="Photos"
      sousTitre={`${photos.length}/${MAX_PHOTOS} photo(s)`}
      onRetour={() => navigation.goBack()}
      pied={
        <Button
          label="Continuer vers la signature"
          icone="create-outline"
          onPress={() => navigation.navigate('Signature', { id: intervention.id })}
          aide="Les photos ne bloquent pas la clôture"
        />
      }
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}
      {!modifiable ? (
        <Banner ton="info" texte="Intervention terminée : les photos sont en lecture seule." />
      ) : null}

      <Text style={[font.subtitle, { color: colors.primary }]}>Type de photo</Text>
      <View style={styles.types}>
        {TYPES.map((t) => {
          const actif = type === t.valeur;
          return (
            <Pressable
              key={t.valeur}
              onPress={() => setType(t.valeur)}
              accessibilityRole="radio"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={`Photo de type ${t.label}`}
              style={[styles.type, actif && styles.typeActif]}
            >
              <Text style={[font.bodyStrong, { color: actif ? colors.surface : colors.primary }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {modifiable ? (
        <View style={styles.boutons}>
          <Button
            label="Prendre une photo"
            icone="camera-outline"
            onPress={() => ajouter('camera')}
            charge={charge}
            desactive={plein}
            aide="Ouvre l’appareil photo"
          />
          <Button
            label="Choisir dans la galerie"
            variante="secondary"
            icone="images-outline"
            onPress={() => ajouter('galerie')}
            desactive={plein}
          />
        </View>
      ) : null}

      {photos.length === 0 ? (
        <EmptyState
          icone="images-outline"
          titre="Aucune photo"
          message="Prenez au moins une photo de l’état du matériel. Les photos restent dans l’application, pas dans votre galerie."
        />
      ) : (
        <View style={styles.grille}>
          {photos.map((photo) => (
            <PhotoThumb
              key={photo.id}
              photo={photo}
              onSupprimer={modifiable ? () => supprimer(photo.id) : undefined}
            />
          ))}
        </View>
      )}

      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={18} color={colors.mutedSmall} />
        <Text style={[font.caption, styles.noteTexte]}>
          Les photos sont stockées dans l’espace privé de l’application ({MAX_PHOTOS} maximum), puis envoyées au bureau.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  type: {
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  typeActif: {
    backgroundColor: colors.primary,
  },
  boutons: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    marginTop: spacing.md,
  },
  noteTexte: {
    color: colors.mutedSmall,
    flex: 1,
  },
});
