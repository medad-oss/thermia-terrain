/**
 * Onglet SOS — joindre le planificateur en cas de panne ou de client absent.
 * La position part une seule fois : aucun suivi en continu de la position.
 * Envoi hors ligne possible : le message rejoint la file de synchronisation.
 */
import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Field } from '../components/Field';
import { Card, InfoRow, SectionCard } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../store/AppContext';
import { PLANIFICATEUR, formaterTelephone } from '../services/bureau';
import { positionActuelle } from '../services/localisation';
import { colors, font, radius, spacing } from '../theme';

const MIN_MESSAGE = 5;

export function SosScreen() {
  const { interventions, envoyerSos, enLigne, enAttente } = useApp();
  const candidates = interventions.filter((i) => i.statut !== 'terminee' && i.statut !== 'client_absent');
  const [interventionId, setInterventionId] = useState<string | null>(candidates[0]?.id ?? null);
  const [message, setMessage] = useState('');
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!interventionId && candidates[0]) setInterventionId(candidates[0].id);
  }, [candidates, interventionId]);

  const choisie = interventions.find((i) => i.id === interventionId);
  const adresse = choisie?.adresse
    ? `${choisie.adresse.rue}, ${choisie.adresse.codePostal} ${choisie.adresse.ville}`
    : 'Adresse du rendez-vous en cours';

  const appeler = async () => {
    const url = `tel:${PLANIFICATEUR.telephone.replace(/\s/g, '')}`;
    const ok = await Linking.canOpenURL(url);
    if (ok) await Linking.openURL(url);
    else setErreur(`Appelez le bureau au ${formaterTelephone(PLANIFICATEUR.telephone)}.`);
  };

  const envoyer = async () => {
    setErreur(null);
    setInfo(null);
    if (!choisie) {
      setErreur('Choisissez d’abord le rendez-vous concerné.');
      return;
    }
    if (message.trim().length < MIN_MESSAGE) {
      setErreur('Décrivez le problème en quelques mots.');
      return;
    }
    setCharge(true);
    try {
      const position = await positionActuelle();
      await envoyerSos(choisie.id, 'panne', message.trim(), position);
      setInfo(
        position
          ? 'Position et message enregistrés. Le planificateur les reçoit dès que le réseau est disponible.'
          : 'Message enregistré, sans coordonnées GPS : le planificateur utilise l’adresse du rendez-vous.',
      );
      setMessage('');
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Envoi impossible.');
    } finally {
      setCharge(false);
    }
  };

  return (
    <Screen titre="Signaler une panne" sousTitre="Planificateur de garde" raccourcis={false}>
      {!enLigne ? (
        <Banner
          ton="attention"
          texte="Pas de réseau : appuyez sur « Appeler le planificateur ». Le message écrit partira au retour du réseau."
        />
      ) : null}
      {info ? <Banner ton="succes" texte={info} onFermer={() => setInfo(null)} /> : null}
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}

      <Card style={styles.plannificateur}>
        <View style={styles.lignePlannificateur}>
          <View style={styles.avatar}>
            <Ionicons name="headset-outline" size={26} color={colors.surface} />
          </View>
          <View style={styles.textes}>
            <Text style={[font.subtitle, { color: colors.primary }]}>
              {PLANIFICATEUR.prenom} {PLANIFICATEUR.nom}
            </Text>
            <Text style={[font.caption, { color: colors.mutedSmall }]}>{PLANIFICATEUR.role}</Text>
            <Text style={[font.body, { color: colors.primary }]}>{formaterTelephone(PLANIFICATEUR.telephone)}</Text>
          </View>
        </View>
        <Button label="Appeler le planificateur" icone="call-outline" onPress={appeler} />
      </Card>

      <SectionCard titre="Client absent" icone="person-remove-outline">
        <Text style={[font.body, { color: colors.primary }]}>
          Personne ne répond ? Appelez le planificateur : il prend l’intervention en charge et fixe un nouveau rendez-vous
          avec le client. Déclarez ensuite l’absence sur la fiche du rendez-vous.
        </Text>
        <Button
          label="Appeler le planificateur"
          variante="secondary"
          icone="call-outline"
          onPress={appeler}
        />
      </SectionCard>

      <SectionCard titre="Signaler une panne" icone="construct-outline">
        <Text style={[font.body, { color: colors.primary }]}>
          Votre position est envoyée une seule fois, avec votre message. Il n’y a aucun suivi en continu.
        </Text>

        {candidates.length === 0 ? (
          <EmptyState
            icone="checkmark-done-outline"
            titre="Aucun rendez-vous ouvert"
            message="Tous vos rendez-vous du jour sont terminés. Appelez le planificateur pour signaler une panne."
          />
        ) : (
          <>
            <Text style={[font.meta, { color: colors.mutedSmall }]}>Rendez-vous concerné</Text>
            <View style={styles.choix}>
              {candidates.map((iv) => {
                const actif = iv.id === interventionId;
                return (
                  <Text
                    key={iv.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: actif }}
                    onPress={() => setInterventionId(iv.id)}
                    style={[
                      font.meta,
                      styles.option,
                      actif && { backgroundColor: colors.primary, color: colors.surface, borderColor: colors.primary },
                    ]}
                  >
                    {iv.creneauDebut} · {iv.client ? `${iv.client.prenom} ${iv.client.nom}` : iv.reference}
                  </Text>
                );
              })}
            </View>

            <InfoRow etiquette="Position utilisée" valeur={adresse} />

            <Field
              label="Que se passe-t-il ?"
              valeur={message}
              onChangeText={setMessage}
              placeholder="Ex. : camion en panne, je ne peux pas rejoindre le rendez-vous."
              multiligne
              nombreLignes={4}
              aide="Un seul envoi : aucune position n’est transmise en continu."
            />

            <Button
              label="Envoyer ma position"
              icone="navigate-outline"
              onPress={envoyer}
              charge={charge}
              desactive={!choisie || message.trim().length < MIN_MESSAGE}
              aide="Envoie le message et la position actuelle au planificateur"
            />
            <Button label="Annuler" variante="ghost" onPress={() => setMessage('')} />
            {enAttente > 0 ? (
              <Text style={[font.caption, { color: colors.mutedSmall }]}>
                {enAttente} envoi(s) déjà en attente sur ce téléphone. Voir l’onglet Synchronisation.
              </Text>
            ) : null}
          </>
        )}
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plannificateur: {
    gap: spacing.md,
  },
  lignePlannificateur: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textes: {
    flex: 1,
    gap: 2,
  },
  choix: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.primary,
    overflow: 'hidden',
  },
});
