/**
 * Fiche intervention — maquette HTML : adresse, « À faire sur place », équipe.
 * Seules les actions autorisées par RG01/RG04 sont affichées.
 */
import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card, SectionLabel } from '../components/Card';
import { Avatar } from '../components/Avatar';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { Intervention } from '../domain/models';
import { formatCreneau } from '../domain/format';
import { isModifiable, nextActions } from '../domain/statuts';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Intervention'>;

const TYPES: Record<Intervention['type'], string> = {
  entretien: 'Entretien',
  depannage: 'Dépannage',
  installation: 'Installation',
};

export function InterventionDetailScreen({ route, navigation }: Props) {
  const { interventions, changerStatut, session } = useApp();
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
  const nomClient = client ? `${client.prenom} ${client.nom}` : intervention.reference;
  const adresseComplete = adresse
    ? `${adresse.rue}${adresse.complement ? `, ${adresse.complement}` : ''}, ${adresse.codePostal} ${adresse.ville}`
    : '';
  const detailsAcces = [adresse?.etage, adresse?.digicode ? `digicode ${adresse.digicode}` : undefined].filter(
    (valeur): valeur is string => Boolean(valeur),
  );
  const actions = nextActions(intervention.statut);
  const peutAbsent = isModifiable(intervention.statut) && intervention.statut !== 'terminee';
  const photoAvant = intervention.photos?.some((p) => p.type === 'avant');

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

  const poursuivre = () => {
    if (intervention.statut === 'terminee') navigation.navigate('Recap', { id: intervention.id });
    else navigation.navigate('Photos', { id: intervention.id, type: photoAvant ? 'apres' : 'avant' });
  };

  const principale =
    intervention.statut === 'sur_place'
      ? { label: intervention.compteRendu ? 'Continuer l’intervention' : 'Je suis sur place', action: poursuivre }
      : intervention.statut === 'terminee'
        ? { label: 'Voir le récapitulatif', action: poursuivre }
        : null;

  return (
    <Screen
      titre={nomClient}
      sousTitre={`${TYPES[intervention.type]} · ${formatCreneau(intervention.creneauDebut)} – ${formatCreneau(intervention.creneauFin)}`}
      onRetour={() => navigation.goBack()}
      pied={
        <>
          {actions.map((action) => (
            <Button
              key={action.vers}
              label={action.label}
              onPress={() => changer(action.vers)}
              charge={enCours}
              aide={action.hint}
              testID={`action-${action.vers}`}
            />
          ))}
          {principale ? (
            <Button label={principale.label} onPress={principale.action} testID="action-principale" />
          ) : null}
          {peutAbsent ? (
            <View style={styles.ligneBoutons}>
              <Button
                label="Client absent"
                variante="secondary"
                onPress={() => navigation.navigate('ClientAbsent', { id: intervention.id })}
                style={styles.moitie}
              />
              <Button
                label="Signaler une panne"
                variante="secondary"
                onPress={() => navigation.navigate('SOS')}
                style={styles.moitie}
              />
            </View>
          ) : null}
        </>
      }
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}
      {info ? <Banner ton="info" texte={info} onFermer={() => setInfo(null)} /> : null}
      {intervention.statut === 'client_absent' ? (
        <Banner ton="erreur" texte="Client absent signalé. Le bureau replanifie le rendez-vous." />
      ) : null}

      <View style={styles.section}>
        <SectionLabel>Adresse</SectionLabel>
        <Pressable onLongPress={copierAdresse} accessibilityRole="button" accessibilityHint="Appui long pour copier">
          <Text style={styles.adresse}>{adresse?.rue ?? 'Adresse inconnue'}</Text>
          <Text style={styles.adresse}>
            {adresse
              ? `${adresse.codePostal} ${adresse.ville}${detailsAcces.length ? ` · ${detailsAcces.join(', ')}` : ''}`
              : ''}
          </Text>
        </Pressable>
        <View style={styles.ligneBoutons}>
          <Button label="Itinéraire" variante="secondary" onPress={itineraire} style={styles.moitie} />
          <Button label="Appeler" variante="secondary" onPress={appeler} desactive={!client?.telephone} style={styles.moitie} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionLabel>À faire sur place</SectionLabel>
        <Text style={styles.consignes}>{intervention.consignes}</Text>
      </View>

      {equipe.length > 0 ? (
        <View style={styles.section}>
          <SectionLabel>Équipe</SectionLabel>
          <Card>
            {equipe.map((membre) => {
              const technicien = membre.technicien;
              const nom = technicien ? `${technicien.prenom} ${technicien.nom}` : membre.technicienId;
              const vous = membre.technicienId === session?.technicien.id;
              return (
                <View key={`${membre.technicienId}-${membre.role}`} style={styles.membre}>
                  <Avatar prenom={technicien?.prenom ?? ''} nom={technicien?.nom ?? membre.technicienId} />
                  <View style={styles.membreTextes}>
                    <Text style={[font.title, { color: colors.text }]} numberOfLines={1}>
                      {vous ? `${nom} (vous)` : nom}
                    </Text>
                    <Text style={[font.caption, { color: colors.muted }]}>
                      {technicien ? 'Technicien' : 'Technicien'}
                    </Text>
                  </View>
                  <Text style={[font.caption, styles.role]}>
                    {membre.role === 'responsable' ? 'Responsable' : 'Assistant'}
                  </Text>
                </View>
              );
            })}
          </Card>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  adresse: {
    fontSize: 17,
    lineHeight: 25,
    color: colors.text,
  },
  consignes: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  ligneBoutons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  moitie: {
    flex: 1,
  },
  membre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 9,
  },
  membreTextes: {
    flex: 1,
    gap: 3,
  },
  role: {
    color: colors.muted,
  },
});
