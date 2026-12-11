/**
 * S3 — Fiche intervention (US03, US04, US05, US16).
 * Seules les actions autorisées par RG01/RG04 sont affichées.
 */
import React, { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card, InfoRow, SectionCard } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { PhotoThumb } from '../components/PhotoThumb';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { Intervention } from '../domain/models';
import { formatCreneau, formatDuree, formatHeure } from '../domain/format';
import { isModifiable, nextActions } from '../domain/statuts';
import { colors, font, radius, spacing, touch } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Intervention'>;

const TYPES: Record<Intervention['type'], string> = {
  entretien: 'Entretien',
  depannage: 'Dépannage',
  installation: 'Installation',
};

export function InterventionDetailScreen({ route, navigation }: Props) {
  const { interventions, queue, changerStatut, enLigne, session } = useApp();
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  const intervention = interventions.find((i) => i.id === route.params.id);

  if (!intervention) {
    return (
      <Screen titre="Intervention" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable. Revenez à la liste et actualisez." />
      </Screen>
    );
  }

  const client = intervention.client;
  const adresse = intervention.adresse;
  const enAttente = queue.some((m) => m.interventionId === intervention.id && m.statut !== 'echec');
  const actions = nextActions(intervention.statut);
  const peutAbsent = isModifiable(intervention.statut) && intervention.statut !== 'terminee';
  const adresseComplete = adresse
    ? `${adresse.rue}${adresse.complement ? `, ${adresse.complement}` : ''}, ${adresse.codePostal} ${adresse.ville}`
    : '';
  // Un seul responsable, des assistants éventuels. Sans équipe serveur : le technicien connecté est responsable.
  const equipe =
    intervention.equipe && intervention.equipe.length > 0
      ? intervention.equipe
      : session
        ? [{ technicienId: session.technicien.id, role: 'responsable' as const, technicien: session.technicien }]
        : [];

  const changer = async (vers: Parameters<typeof changerStatut>[1]) => {
    setErreur(null);
    setEnCours(true);
    try {
      await changerStatut(intervention.id, vers);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Action impossible.');
    } finally {
      setEnCours(false);
    }
  };

  const appeler = async () => {
    if (!client?.telephone) return;
    const url = `tel:${client.telephone.replace(/\s/g, '')}`;
    const ok = await Linking.canOpenURL(url);
    if (ok) await Linking.openURL(url);
    else setErreur('Appel impossible sur cet appareil.');
  };

  const itineraire = async () => {
    if (!adresseComplete) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(adresseComplete)}`;
    await Linking.openURL(url);
  };

  const copierAdresse = async () => {
    if (!adresseComplete) return;
    await Clipboard.setStringAsync(adresseComplete);
    setInfo('Adresse copiée. Collez-la dans Waze ou Google Maps.');
  };

  const reprendre = () => {
    if (intervention.statut === 'sur_place') navigation.navigate('Report', { id: intervention.id });
    else if (intervention.statut === 'terminee') navigation.navigate('Recap', { id: intervention.id });
  };

  return (
    <Screen
      titre={intervention.reference}
      sousTitre={client ? `${client.prenom} ${client.nom}` : undefined}
      onRetour={() => navigation.goBack()}
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}
      {info ? <Banner ton="info" texte={info} onFermer={() => setInfo(null)} /> : null}

      <View style={styles.statutLigne}>
        <StatusBadge statut={intervention.statut} />
        {enAttente ? (
          <View style={styles.envoi}>
            <Ionicons name="cloud-upload-outline" size={16} color={colors.warningText} />
            <Text style={[font.caption, { color: colors.warningText }]}>Envoi en attente</Text>
          </View>
        ) : null}
      </View>

      {intervention.statut === 'terminee' ? (
        <Banner ton="succes" texte="Intervention terminée. Consultation seule : aucune modification n’est possible (RG01)." />
      ) : null}
      {intervention.statut === 'client_absent' ? (
        <Banner ton="erreur" texte="Client absent signalé. Le bureau replanifie le rendez-vous." />
      ) : null}
      {!enLigne && isModifiable(intervention.statut) ? (
        <Banner ton="attention" texte="Hors ligne : vous pouvez continuer, tout sera envoyé au retour du réseau." />
      ) : null}

      <SectionCard titre="Rendez-vous" icone="time-outline">
        <InfoRow etiquette="Créneau" valeur={`${formatCreneau(intervention.creneauDebut)} – ${formatCreneau(intervention.creneauFin)}`} accent />
        <InfoRow etiquette="Type" valeur={TYPES[intervention.type]} />
        <InfoRow etiquette="Durée prévue" valeur={formatDuree(intervention.dureeEstimeeMin)} />
        <InfoRow etiquette="Priorité" valeur={intervention.priorite === 'haute' ? 'Haute (urgent)' : 'Normale'} />
      </SectionCard>

      <SectionCard titre="Adresse et accès" icone="location-outline">
        <Pressable onLongPress={copierAdresse} accessibilityRole="button" accessibilityHint="Appui long pour copier l’adresse">
          <Text style={[font.title, { color: colors.primary }]}>
            {adresse?.rue ?? 'Adresse inconnue'}
          </Text>
          {adresse?.complement ? <Text style={[font.body, { color: colors.primary }]}>{adresse.complement}</Text> : null}
          <Text style={[font.body, { color: colors.mutedSmall }]}>
            {adresse ? `${adresse.codePostal} ${adresse.ville}` : ''}
          </Text>
        </Pressable>

        {adresse?.digicode ? (
          <View style={styles.pastilleAcces} accessible accessibilityLabel={`Digicode ${adresse.digicode}`}>
            <Text style={[font.caption, { color: colors.primary }]}>DIGICODE</Text>
            <Text style={[font.huge, { color: colors.primary, letterSpacing: 4 }]}>{adresse.digicode}</Text>
          </View>
        ) : null}

        <InfoRow etiquette="Étage" valeur={adresse?.etage} />
        <InfoRow etiquette="Accès" valeur={adresse?.acces} />

        <View style={styles.boutonsLigne}>
          <Button
            label="Appeler"
            variante="secondary"
            icone="call-outline"
            onPress={appeler}
            desactive={!client?.telephone}
            style={styles.boutonMoitie}
            aide="Appelle le client depuis le téléphone"
          />
          <Button
            label="Itinéraire"
            variante="secondary"
            icone="navigate-outline"
            onPress={itineraire}
            desactive={!adresseComplete}
            style={styles.boutonMoitie}
            aide="Ouvre l’application de cartes"
          />
        </View>
        <Text style={[font.caption, { color: colors.mutedSmall, textAlign: 'center' }]}>
          Appui long sur l’adresse pour la copier.
        </Text>
      </SectionCard>

      <SectionCard titre="Ce qu’il faut faire" icone="clipboard-outline">
        <Text style={[font.body, { color: colors.primary }]}>{intervention.consignes}</Text>
      </SectionCard>

      {intervention.equipement ? (
        <SectionCard titre="Équipement" icone="construct-outline">
          <Text style={[font.subtitle, { color: colors.primary }]}>
            {intervention.equipement.type} {intervention.equipement.marque}
          </Text>
          <InfoRow etiquette="Modèle" valeur={intervention.equipement.modele} />
          <InfoRow etiquette="Numéro de série" valeur={intervention.equipement.numeroSerie} />
          <InfoRow
            etiquette="Installation"
            valeur={intervention.equipement.anneeInstallation ? `${intervention.equipement.anneeInstallation}` : undefined}
          />
        </SectionCard>
      ) : null}

      {equipe.length > 0 ? (
        <SectionCard titre="Équipe" icone="people-outline">
          {equipe.map((membre) => {
            const nom = membre.technicien
              ? `${membre.technicien.prenom} ${membre.technicien.nom}`
              : membre.technicienId;
            const vous = membre.technicienId === session?.technicien.id;
            return (
              <InfoRow
                key={`${membre.technicienId}-${membre.role}`}
                etiquette={membre.role === 'responsable' ? 'Responsable' : 'Assistant'}
                valeur={vous ? `${nom} (vous)` : nom}
              />
            );
          })}
        </SectionCard>
      ) : null}

      {client ? (
        <SectionCard titre="Client" icone="person-outline">
          <InfoRow etiquette="Nom" valeur={`${client.prenom} ${client.nom}`} />
          <InfoRow etiquette="Téléphone" valeur={client.telephone} />
          <InfoRow etiquette="Type" valeur={client.typeClient === 'syndic' ? 'Syndic' : 'Particulier'} />
        </SectionCard>
      ) : null}

      {intervention.compteRendu ? (
        <SectionCard titre="Compte rendu" icone="document-text-outline">
          <InfoRow etiquette="Travaux" valeur={intervention.compteRendu.travauxRealises} />
          <InfoRow etiquette="Observations" valeur={intervention.compteRendu.observations || undefined} />
          <InfoRow etiquette="Durée réelle" valeur={formatDuree(intervention.compteRendu.dureeReelleMin)} />
          {intervention.compteRendu.lignes.length > 0 ? (
            <View style={styles.pieces}>
              <Text style={[font.meta, { color: colors.mutedSmall }]}>Pièces utilisées</Text>
              {intervention.compteRendu.lignes.map((l) => (
                <Text key={l.id} style={[font.body, { color: colors.primary }]}>
                  {l.quantite} × {l.designation} ({l.reference})
                </Text>
              ))}
            </View>
          ) : null}
        </SectionCard>
      ) : null}

      {intervention.photos && intervention.photos.length > 0 ? (
        <SectionCard titre={`Photos (${intervention.photos.length})`} icone="images-outline">
          <View style={styles.grille}>
            {intervention.photos.map((p) => (
              <PhotoThumb key={p.id} photo={p} />
            ))}
          </View>
        </SectionCard>
      ) : null}

      {intervention.signature && !intervention.signature.refus ? (
        <SectionCard titre="Signature du client" icone="create-outline">
          <Image
            source={{ uri: `data:image/png;base64,${intervention.signature.imageBase64}` }}
            style={styles.signature}
            resizeMode="contain"
            accessibilityLabel="Signature du client"
          />
          <InfoRow etiquette="Signataire" valeur={intervention.signature.nomSignataire} />
          <InfoRow etiquette="Signée le" valeur={formatHeure(intervention.signature.signeeLe)} />
        </SectionCard>
      ) : null}

      {intervention.signature?.refus ? (
        <SectionCard titre="Signature du client" icone="alert-circle-outline">
          <InfoRow etiquette="Statut" valeur="Le client a refusé de signer" />
          <InfoRow etiquette="Motif" valeur={intervention.signature.motifRefus} />
        </SectionCard>
      ) : null}

      {intervention.historique && intervention.historique.length > 0 ? (
        <SectionCard titre="Historique" icone="time-outline">
          {intervention.historique.map((e, index) => (
            <Text key={`${e.statut}-${index}`} style={[font.meta, { color: colors.primary }]}>
              {formatHeure(e.horodatageLocal)} — {e.statut}
            </Text>
          ))}
        </SectionCard>
      ) : null}

      {intervention.notificationEnvoyee ? (
        <View style={styles.note}>
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.mutedSmall} />
          <Text style={[font.caption, { color: colors.mutedSmall, flex: 1 }]}>
            Message au client simulé {intervention.notificationEnvoyeeLe ? `à ${formatHeure(intervention.notificationEnvoyeeLe)}` : ''} (aucun SMS réel).
          </Text>
        </View>
      ) : null}

      {intervention.statut === 'sur_place' || intervention.statut === 'terminee' ? (
        <Card style={styles.reprise}>
          <Text style={[font.meta, { color: colors.mutedSmall }]}>Compte rendu, photos et signature</Text>
          <Button
            label={intervention.statut === 'terminee' ? 'Voir le récapitulatif' : 'Saisir le compte rendu'}
            variante="secondary"
            icone="document-text-outline"
            onPress={reprendre}
          />
        </Card>
      ) : null}

      {actions.length > 0 || peutAbsent ? (
        <View style={styles.actionsPied}>
          {actions.map((action) => (
            <Button
              key={action.vers}
              label={action.label}
              icone={action.vers === 'en_route' ? 'car-outline' : 'hammer-outline'}
              onPress={() => changer(action.vers)}
              charge={enCours}
              aide={action.hint}
              testID={`action-${action.vers}`}
            />
          ))}
          {peutAbsent ? (
            <>
              <Button
                label="Client absent"
                variante="dangerOutline"
                icone="person-remove-outline"
                onPress={() => navigation.navigate('ClientAbsent', { id: intervention.id })}
                aide="Signaler que le client est absent"
              />
              <Button
                label="Signaler une panne"
                variante="ghost"
                icone="alert-circle-outline"
                onPress={() => navigation.navigate('SOS')}
                aide="Ouvre l’onglet SOS pour joindre le planificateur"
              />
            </>
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statutLigne: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  envoi: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pastilleAcces: {
    backgroundColor: colors.actionBg,
    borderRadius: radius.card,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  boutonsLigne: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  boutonMoitie: {
    flex: 1,
    minHeight: touch.min,
  },
  grille: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  pieces: {
    gap: 4,
    marginTop: spacing.sm,
  },
  signature: {
    width: '100%',
    height: 120,
    backgroundColor: colors.background,
    borderRadius: radius.card,
    marginBottom: spacing.sm,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  reprise: {
    gap: spacing.md,
  },
  actionsPied: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});
