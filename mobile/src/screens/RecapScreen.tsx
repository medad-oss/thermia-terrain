/**
 * S8 — Récapitulatif avant clôture (US10).
 * Contrôles : compte rendu (RG05), signature (RG06), photos et pièces (informatifs).
 * La clôture hors ligne est acceptée : elle part dans la file de synchronisation.
 */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card, InfoRow, SectionCard } from '../components/Card';
import { CheckRow } from '../components/CheckRow';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { CompteRendu } from '../domain/models';
import { validateCloture, validatePhotos, isModifiable, isReportValid } from '../domain/rules';
import { formatDuree, formatHeure } from '../domain/format';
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
  const photoAvant = photos.some((p) => p.type === 'avant');
  const photoApres = photos.some((p) => p.type === 'apres');
  // 2 photos obligatoires : une avant l'intervention, une après.
  const manques = [...validateCloture({ compteRendu, signature }), ...validatePhotos(photos)];
  const dejaTerminee = intervention.statut === 'terminee';
  const modifiable = isModifiable(intervention.statut);
  const rapportOk = compteRendu ? isReportValid(compteRendu.travauxRealises, compteRendu.dureeReelleMin) : false;
  const enAttenteIci = queue.filter((m) => m.interventionId === intervention.id && m.statut !== 'echec').length;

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

  return (
    <Screen
      titre="Récapitulatif"
      sousTitre={intervention.reference}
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
              aide={
                manques.length > 0
                  ? manques[0].message
                  : 'Enregistre la clôture et envoie le dossier au bureau'
              }
              testID="terminer-intervention"
            />
            {manques.length > 0 ? (
              <Text style={[font.caption, styles.bloque]}>{manques[0].message}</Text>
            ) : null}
          </>
        ) : undefined
      }
    >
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
      {!dejaTerminee && enAttenteIci > 0 ? (
        <Banner ton="info" texte={`${enAttenteIci} envoi(s) en attente pour cette intervention.`} />
      ) : null}

      <SectionCard titre="Contrôles avant clôture" icone="shield-checkmark-outline">
        <CheckRow
          ok={rapportOk}
          label="Compte rendu"
          detail={
            rapportOk
              ? `${compteRendu?.travauxRealises.length ?? 0} caractères, durée ${formatDuree(compteRendu?.dureeReelleMin ?? 0)}.`
              : 'Travaux réalisés (10 caractères) et durée réelle obligatoires.'
          }
          onPress={() => navigation.navigate('Report', { id: intervention.id })}
        />
        <CheckRow
          ok={photoAvant && photoApres}
          label="Photos avant et après"
          detail={
            photoAvant && photoApres
              ? `${photos.length} photo(s) rattachée(s), dont une avant et une après.`
              : `Obligatoire : ${photoAvant ? 'photo avant prise' : 'photo avant manquante'} · ${photoApres ? 'photo après prise' : 'photo après manquante'}.`
          }
          onPress={() => navigation.navigate('Photos', { id: intervention.id })}
        />
        <CheckRow
          ok={(compteRendu?.lignes.length ?? 0) > 0}
          attention={(compteRendu?.lignes.length ?? 0) === 0}
          label="Pièces utilisées"
          detail={
            (compteRendu?.lignes.length ?? 0) > 0
              ? `${compteRendu?.lignes.length} ligne(s) de pièces.`
              : 'Facultatif : aucune pièce déclarée.'
          }
          onPress={() => navigation.navigate('Report', { id: intervention.id })}
        />
        <CheckRow
          ok={
            !!signature &&
            (signature.refus ? (signature.motifRefus ?? '').length >= 10 : signature.imageBase64.length > 0)
          }
          label="Signature du client"
          detail={
            !signature
              ? 'Signature obligatoire (ou refus motivé).'
              : signature.refus
                ? `Refus motivé par ${signature.nomSignataire}.`
                : `Signée par ${signature.nomSignataire} à ${formatHeure(signature.signeeLe)}.`
          }
          onPress={() => navigation.navigate('Signature', { id: intervention.id })}
        />
      </SectionCard>

      <SectionCard titre="Résumé de l’intervention" icone="document-text-outline">
        <InfoRow etiquette="Client" valeur={intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : undefined} />
        <InfoRow
          etiquette="Adresse"
          valeur={
            intervention.adresse
              ? `${intervention.adresse.rue}, ${intervention.adresse.codePostal} ${intervention.adresse.ville}`
              : undefined
          }
        />
        <InfoRow etiquette="Créneau" valeur={`${intervention.creneauDebut} – ${intervention.creneauFin}`} />
        <InfoRow etiquette="Travaux" valeur={compteRendu?.travauxRealises} />
        <InfoRow etiquette="Observations" valeur={compteRendu?.observations || undefined} />
        <InfoRow etiquette="Durée réelle" valeur={formatDuree(compteRendu?.dureeReelleMin ?? 0)} />
      </SectionCard>

      {compteRendu && compteRendu.lignes.length > 0 ? (
        <SectionCard titre="Pièces utilisées" icone="cube-outline">
          {compteRendu.lignes.map((ligne) => (
            <Card key={ligne.pieceId} style={styles.piece}>
              <Text style={[font.body, { color: colors.primary }]}>{ligne.designation}</Text>
              <Text style={[font.caption, { color: colors.mutedSmall }]}>
                {ligne.reference} · quantité {ligne.quantite}
              </Text>
            </Card>
          ))}
          <Text style={[font.caption, { color: colors.mutedSmall, marginTop: spacing.sm }]}>
            Aucun prix n’est affiché dans l’application : la facturation est faite par le bureau.
          </Text>
        </SectionCard>
      ) : null}

      <SectionCard titre="Notification client" icone="chatbubble-ellipses-outline">
        {intervention.notificationEnvoyee ? (
          <InfoRow
            etiquette="Message « en route »"
            valeur={`Simulé à ${formatHeure(intervention.notificationEnvoyeeLe ?? '')}`}
          />
        ) : (
          <Text style={[font.meta, { color: colors.mutedSmall }]}>
            Aucun message « en route » envoyé pour cette intervention.
          </Text>
        )}
        <Text style={[font.caption, { color: colors.mutedSmall }]}>
          Envoi simulé : aucun SMS réel n’est émis dans cette version (hors périmètre).
        </Text>
      </SectionCard>

      <View style={styles.note}>
        <Ionicons name="lock-closed-outline" size={18} color={colors.mutedSmall} />
        <Text style={[font.caption, styles.noteTexte]}>
          Après la clôture, l’intervention ne peut plus être modifiée par le technicien (RG01). Une correction passe par le bureau.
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
  piece: {
    padding: spacing.md,
    gap: 2,
    marginBottom: spacing.sm,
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
