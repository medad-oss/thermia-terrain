/**
 * S4 — Signaler un client absent (US14). Le bouton est atteignable en 2 appuis
 * depuis la liste (revue client #1). Motif et commentaire obligatoires (RG07).
 */
import React, { useState } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Field } from '../components/Field';
import { Card, SectionCard } from '../components/Card';
import { PLANIFICATEUR, formaterTelephone } from '../services/bureau';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { Photo } from '../domain/models';
import { validateAbsence } from '../domain/rules';
import { formatCreneau } from '../domain/format';
import { conserverPhoto, demanderPermission, prendrePhoto } from '../services/photos';
import { colors, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ClientAbsent'>;

const MOTIFS = [
  'Client absent, personne ne répond',
  'Accès impossible (digicode, portail, gardien)',
  'Adresse erronée ou introuvable',
  'Le client refuse l’intervention',
];

export function ClientAbsentScreen({ route, navigation }: Props) {
  const { interventions, declarerAbsent } = useApp();
  const [motif, setMotif] = useState('');
  const [commentaire, setCommentaire] = useState('');
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [charge, setCharge] = useState(false);

  const intervention = interventions.find((i) => i.id === route.params.id);

  if (!intervention) {
    return (
      <Screen titre="Client absent" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const appelerPlanificateur = async () => {
    const ok = await Linking.canOpenURL(`tel:${PLANIFICATEUR.telephone.replace(/\s/g, '')}`);
    if (ok) await Linking.openURL(`tel:${PLANIFICATEUR.telephone.replace(/\s/g, '')}`);
    else setErreur(`Appelez le bureau au ${formaterTelephone(PLANIFICATEUR.telephone)}.`);
  };

  const ajouterPhotoPorte = async () => {
    setErreur(null);
    try {
      const autorise = await demanderPermission('camera');
      if (!autorise) {
        setErreur('Accès à l’appareil photo refusé. Vous pouvez confirmer sans photo.');
        return;
      }
      const choisie = await prendrePhoto('camera');
      if (!choisie) return;
      const id = `ph_${Date.now()}`;
      const uri = await conserverPhoto(choisie.uri, id);
      setPhoto({ id, uri, type: 'autre', priseLe: new Date().toISOString(), synchronisee: false });
    } catch {
      setErreur('Photo non enregistrée. Vous pouvez confirmer sans photo.');
    }
  };

  const confirmer = () => {
    const manques = validateAbsence(motif, commentaire);
    if (manques.length > 0) {
      setErreur(manques[0].message);
      return;
    }
    Alert.alert(
      'Confirmer l’absence ?',
      'Le bureau va replanifier le rendez-vous. Cette action est définitive dans l’application.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            setCharge(true);
            try {
              await declarerAbsent(intervention.id, {
                motif,
                commentaire,
                photo: photo ?? undefined,
              });
              navigation.popTo('Today');
            } catch (error) {
              setErreur(error instanceof Error ? error.message : 'Enregistrement impossible.');
            } finally {
              setCharge(false);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen
      titre="Client absent"
      sousTitre={`${intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : intervention.reference} · ${formatCreneau(intervention.creneauDebut)}`}
      onRetour={() => navigation.goBack()}
      pied={
        <Button
          label="Confirmer l’absence"
          variante="danger"
          icone="person-remove-outline"
          onPress={confirmer}
          charge={charge}
          testID="confirmer-absence"
        />
      }
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}

      <Card style={styles.planificateur}>
        <Text style={[font.body, { color: colors.text }]}>
          Appelez le planificateur. Il prend en charge l’intervention et convient d’un nouveau rendez-vous avec le client.
        </Text>
        <View style={styles.planificateurLigne}>
          <View style={styles.planificateurIcone}>
            <Ionicons name="headset-outline" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[font.caption, { color: colors.muted }]}>Planificateur de garde</Text>
            <Text style={[font.bodyStrong, { color: colors.text }]}>
              {PLANIFICATEUR.prenom} {PLANIFICATEUR.nom}
            </Text>
          </View>
        </View>
        <Button
          label="Appeler le planificateur"
          variante="secondary"
          icone="call-outline"
          onPress={appelerPlanificateur}
        />
      </Card>

      <SectionCard titre="Motif" icone="list-outline">
        {MOTIFS.map((option) => {
          const actif = motif === option;
          return (
            <Pressable
              key={option}
              onPress={() => setMotif(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={option}
              style={[styles.option, actif && styles.optionActive]}
            >
              <Ionicons
                name={actif ? 'radio-button-on' : 'radio-button-off'}
                size={26}
                color={actif ? colors.primary : colors.muted}
              />
              <Text style={[font.body, styles.optionTexte]}>{option}</Text>
            </Pressable>
          );
        })}
      </SectionCard>

      <SectionCard titre="Commentaire" icone="chatbox-outline">
        <Field
          label="Ce que vous avez constaté"
          valeur={commentaire}
          onChangeText={setCommentaire}
          placeholder="Exemple : sonnerie et appels sans réponse pendant 15 minutes."
          multiligne
          nombreLignes={3}
          aide="5 caractères minimum. Ce commentaire est visible par le bureau."
        />
      </SectionCard>

      <SectionCard titre="Photo de la porte (recommandée)" icone="camera-outline">
        {photo ? (
          <View style={styles.photoOk}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={[font.body, { color: colors.primary, flex: 1 }]}>Photo ajoutée.</Text>
            <Button label="Retirer" variante="ghost" onPress={() => setPhoto(null)} />
          </View>
        ) : (
          <Button label="Prendre une photo" variante="secondary" icone="camera-outline" onPress={ajouterPhotoPorte} />
        )}
        <Text style={[font.caption, { color: colors.mutedSmall }]}>
          Une photo aide le bureau en cas de contestation du client.
        </Text>
      </SectionCard>

      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={20} color={colors.mutedSmall} />
        <Text style={[font.caption, styles.noteTexte]}>
          L’intervention passera en « Client absent ». Seul le bureau peut la replanifier.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 56,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.button,
  },
  optionActive: {
    backgroundColor: colors.infoBg,
  },
  optionTexte: {
    color: colors.primary,
    flex: 1,
  },
  photoOk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  planificateur: {
    gap: spacing.md,
  },
  planificateurLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  planificateurIcone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.actionBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  noteTexte: {
    color: colors.mutedSmall,
    flex: 1,
  },
});
