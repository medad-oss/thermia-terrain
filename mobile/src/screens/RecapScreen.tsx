/**
 * Étape 5 — récapitulatif avant clôture (US10).
 * Contrôles : compte rendu (RG05), photos (2 obligatoires), signature (RG06).
 * La clôture hors ligne est acceptée : elle part dans la file de synchronisation.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card } from '../components/Card';
import { CheckRow } from '../components/CheckRow';
import { Etape } from '../components/Etape';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { CompteRendu } from '../domain/models';
import { validateCloture, validatePhotos, isModifiable, isReportValid } from '../domain/rules';
import { formatCreneau, formatDuree, formatHeure } from '../domain/format';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Recap'>;

export function RecapScreen({ route, navigation }: Props) {
  const { interventions, chargerBrouillon, cloturer, enLigne, queue } = useApp();
  const intervention = interventions.find((i) => i.id === route.params.id);
  const [compteRendu, setCompteRendu] = useState<CompteRendu | null>(null);
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let actif = true;
    (async () => {
      if (!intervention) return;
      if (intervention.compteRendu) {
        setCompteRendu(intervention.compteRendu);
        return;
      }
      const brouillon = await chargerBrouillon(intervention.id);
      if (!actif || !brouillon) return;
      setCompteRendu({
        travauxRealises: brouillon.travauxRealises,
        observations: brouillon.observations,
        dureeReelleMin: brouillon.dureeReelleMin,
        dateRedaction: brouillon.enregistreLe,
        lignes: brouillon.lignes.map((l) => ({ ...l, id: l.pieceId })),
      });
    })();
    return () => {
      actif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.params.id]);

  if (!intervention) {
    return (
      <Screen titre="Récapitulatif" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const signature = intervention.signature;
  const photos = intervention.photos ?? [];
  const photoAvant = photos.find((p) => p.type === 'avant');
  const photoApres = photos.find((p) => p.type === 'apres');
  const manques = [...validateCloture({ compteRendu, signature }), ...validatePhotos(photos)];
  const dejaTerminee = intervention.statut === 'terminee';
  const modifiable = isModifiable(intervention.statut);
  const rapportOk = compteRendu ? isReportValid(compteRendu.travauxRealises, compteRendu.dureeReelleMin) : false;
  const enAttenteIci = queue.filter((m) => m.interventionId === intervention.id && m.statut !== 'echec').length;
  const signatureOk = !!signature && (signature.refus ? (signature.motifRefus ?? '').length >= 10 : signature.imageBase64.length > 0);

  const terminer = async () => {
    if (!compteRendu || !signature) return;
    setErreur(null);
    setCharge(true);
    try {
      await cloturer(intervention.id, compteRendu, signature);
      navigation.replace('Success', { id: intervention.id, enAttente: enAttenteIci + 1 });
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Clôture impossible.');
    } finally {
      setCharge(false);
    }
  };

  const client = intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : intervention.reference;
  const pieces = compteRendu?.lignes.length ?? 0;

  return (
    <Screen
      titre="Récapitulatif"
      sousTitre={`${client} · ${formatCreneau(intervention.creneauDebut)}`}
      onRetour={() => navigation.goBack()}
      pied={
        !dejaTerminee && modifiable ? (
          <>
            <Button
              label="Terminer l’intervention"
              icone="checkmark-circle-outline"
              onPress={terminer}
              desactive={manques.length > 0}
              charge={charge}
              aide={manques.length > 0 ? manques[0].message : 'Enregistre la clôture et envoie le dossier au bureau'}
              testID="terminer-intervention"
            />
            {manques.length > 0 ? (
              <Text style={[font.caption, styles.bloque]}>{manques[0].message}</Text>
            ) : null}
            <Button
              label="Modifier"
              variante="secondary"
              icone="create-outline"
              onPress={() => navigation.navigate('Report', { id: intervention.id })}
            />
          </>
        ) : (
          <Button
            label="Retour à mes interventions"
            icone="list-outline"
            onPress={() => navigation.popTo('Today')}
          />
        )
      }
    >
      <Etape numero={5} titre="Récapitulatif" detail={`${client} · ${formatCreneau(intervention.creneauDebut)}`} />

      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}
      {!enLigne ? (
        <Banner
          ton="attention"
          texte="Hors ligne : la clôture sera envoyée au retour du réseau. Vous pouvez rendre le téléphone au client, rien ne sera perdu."
        />
      ) : null}
      {dejaTerminee ? (
        <Banner ton="succes" texte="Cette intervention est déjà clôturée. Les informations sont en lecture seule." />
      ) : null}

      <Card>
        <CheckRow
          ok={!!photoAvant}
          label="Photo avant"
          detail={photoAvant ? `Prise à ${formatHeure(photoAvant.priseLe)}` : 'Obligatoire : prenez la photo avant.'}
          onPress={() => navigation.navigate('Photos', { id: intervention.id, type: 'avant' })}
        />
        <CheckRow
          ok={rapportOk}
          label="Compte rendu"
          detail={
            rapportOk
              ? `${pieces} pièce${pieces > 1 ? 's' : ''} · ${formatDuree(compteRendu?.dureeReelleMin ?? 0)}`
              : 'Travaux réalisés (10 caractères) et durée réelle obligatoires.'
          }
          onPress={() => navigation.navigate('Report', { id: intervention.id })}
        />
        <CheckRow
          ok={!!photoApres}
          label="Photo après"
          detail={photoApres ? `Prise à ${formatHeure(photoApres.priseLe)}` : 'Obligatoire : prenez la photo après.'}
          onPress={() => navigation.navigate('Photos', { id: intervention.id, type: 'apres' })}
        />
        <CheckRow
          ok={signatureOk}
          label="Signature"
          detail={
            !signature
              ? 'Signature obligatoire (ou refus motivé).'
              : signature.refus
                ? `Refus motivé par ${signature.nomSignataire}.`
                : `${signature.nomSignataire}, signée à ${formatHeure(signature.signeeLe)}.`
          }
          onPress={() => navigation.navigate('Signature', { id: intervention.id })}
        />
      </Card>

      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
        <Text style={[font.caption, styles.noteTexte]}>
          Une fois terminée, l’intervention ne peut plus être modifiée. Le planificateur la valide, puis le client reçoit
          son bon par mail.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bloque: {
    color: colors.dangerText,
    textAlign: 'center',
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
