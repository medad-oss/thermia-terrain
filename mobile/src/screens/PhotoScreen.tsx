/**
 * Étapes 1 et 3 — photo avant / photo après (US08).
 * Les deux photos sont obligatoires : une avant l'intervention, une après.
 * L'appareil photo ou la galerie copie l'image dans le dossier privé (RG16).
 */
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Etape } from '../components/Etape';
import { PhotoThumb } from '../components/PhotoThumb';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { MAX_PHOTOS } from '../domain/rules';
import { formatHeure } from '../domain/format';
import { conserverPhoto, demanderPermission, prendrePhoto } from '../services/photos';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Photos'>;
type EtapePhoto = 'avant' | 'apres';

const CONSIGNES: Record<EtapePhoto, string> = {
  avant: 'Photographiez l’équipement avant d’intervenir. L’intervention démarre après cette photo.',
  apres: 'Photographiez l’équipement après l’intervention, avant de clôturer.',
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
      // « Reprendre la photo » remplace l'ancienne image du même type.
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
      sousTitre={intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : undefined}
      onRetour={() => navigation.goBack()}
      pied={
        <Button
          label="Continuer"
          icone="arrow-forward"
          onPress={continuer}
          desactive={!existante}
          aide={existante ? 'Passe à l’étape suivante' : 'Prenez la photo pour continuer'}
          testID={`continuer-${type}`}
        />
      }
    >
      <Etape numero={numero} titre={titre} detail={CONSIGNES[type]} obligatoire />

      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}

      {existante ? (
        <View style={styles.photo}>
          <PhotoThumb photo={existante} onSupprimer={() => void retirerPhoto(intervention.id, existante)} />
          <Text style={[font.meta, styles.meta]}>Photo prise à {formatHeure(existante.priseLe)}</Text>
        </View>
      ) : null}

      <View style={styles.boutons}>
        <Button
          label={existante ? 'Reprendre la photo' : 'Prendre la photo'}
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

      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
        <Text style={[font.caption, styles.noteTexte]}>
          Les photos restent dans l’espace privé de l’application ({MAX_PHOTOS} maximum), puis partent au bureau.
          Cette étape est obligatoire.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: {
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  meta: {
    color: colors.muted,
  },
  boutons: {
    gap: spacing.md,
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  noteTexte: {
    color: colors.muted,
    flex: 1,
  },
});
