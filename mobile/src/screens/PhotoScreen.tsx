/**
 * Étapes 1 et 3 — photo avant / photo après (US08), présentation de la maquette :
 * grande zone photo, une seule action principale, note sous le bouton.
 */
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { MAX_PHOTOS } from '../domain/rules';
import { formatHeure } from '../domain/format';
import { conserverPhoto, demanderPermission, prendrePhoto } from '../services/photos';
import { colors, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Photos'>;
type EtapePhoto = 'avant' | 'apres';

const CONSIGNES: Record<EtapePhoto, string> = {
  avant: 'Photographiez l’équipement avant d’intervenir.',
  apres: 'Photographiez l’équipement après l’intervention.',
};

export function PhotoScreen({ route, navigation }: Props) {
  const { interventions, ajouterPhoto, retirerPhoto } = useApp();
  const [erreur, setErreur] = useState<string | null>(null);
  const [charge, setCharge] = useState(false);

  const intervention = interventions.find((i) => i.id === route.params.id);

  if (!intervention) {
    return (
      <Screen titre="Photo" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const photos = intervention.photos ?? [];
  const avant = photos.find((p) => p.type === 'avant');
  const apres = photos.find((p) => p.type === 'apres');
  const type: EtapePhoto = route.params.type ?? (avant ? 'apres' : 'avant');
  const existante = type === 'avant' ? avant : apres;
  const numero = type === 'avant' ? 1 : 3;
  const titre = type === 'avant' ? 'Photo avant' : 'Photo après';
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
            ? 'Accès à l’appareil photo refusé. Autorisez-le dans les réglages du téléphone.'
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
      if (existante) await retirerPhoto(intervention.id, existante);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Photo non enregistrée.');
    } finally {
      setCharge(false);
    }
  };

  const continuer = () => {
    if (type === 'avant') navigation.navigate('Report', { id: intervention.id });
    else navigation.navigate('Signature', { id: intervention.id });
  };

  return (
    <Screen
      titre={titre}
      sousTitre={`Étape ${numero} sur 5 · Obligatoire`}
      onRetour={() => navigation.goBack()}
      defilant={false}
      pied={
        <>
          {!existante ? (
            <Text style={[font.caption, styles.note]}>
              {type === 'avant'
                ? 'L’intervention démarre après cette photo.'
                : 'Cette photo prouve l’état du matériel à la fin.'}
            </Text>
          ) : null}
          {existante ? (
            <Button label="Continuer" onPress={continuer} testID={`continuer-${type}`} />
          ) : (
            <Button label="Prendre la photo" onPress={() => ajouter('camera')} charge={charge} desactive={plein} />
          )}
        </>
      }
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}

      <View style={styles.zone}>
        {existante ? (
          <>
            <Image
              source={{ uri: existante.uri }}
              style={styles.image}
              resizeMode="cover"
              accessibilityLabel={`Photo ${type === 'avant' ? 'avant' : 'après'}`}
            />
            <Text style={[font.meta, styles.meta]}>Photo prise à {formatHeure(existante.priseLe)}</Text>
            <Button label="Reprendre la photo" variante="ghost" onPress={() => ajouter('camera')} charge={charge} />
          </>
        ) : (
          <>
            <View style={styles.camera}>
              <Ionicons name="camera-outline" size={32} color={colors.primary} />
            </View>
            <Text style={[font.body, styles.consigne]}>{CONSIGNES[type]}</Text>
            <Button label="Choisir dans la galerie" variante="ghost" onPress={() => ajouter('galerie')} />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  zone: {
    flex: 1,
    minHeight: 300,
    backgroundColor: colors.todoTint,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    padding: spacing.xl,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: radius.card,
  },
  camera: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  consigne: {
    color: colors.muted,
    textAlign: 'center',
  },
  meta: {
    color: colors.muted,
  },
  note: {
    color: colors.muted,
    textAlign: 'center',
  },
});
