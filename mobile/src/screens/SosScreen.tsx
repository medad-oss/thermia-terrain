/**
 * Onglet SOS — signaler une panne, maquette HTML : carte de position, une question,
 * deux boutons. La position part une seule fois : aucun suivi en continu.
 */
import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Field } from '../components/Field';
import { useApp } from '../store/AppContext';
import { PLANIFICATEUR, formaterTelephone } from '../services/bureau';
import { positionActuelle } from '../services/localisation';
import { colors, font, spacing } from '../theme';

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
  const adresse = choisie?.adresse ? `${choisie.adresse.rue}, ${choisie.adresse.ville}` : 'Adresse du rendez-vous';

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
      setErreur('Aucun rendez-vous ouvert : appelez le planificateur.');
      return;
    }
    if (message.trim().length < MIN_MESSAGE) {
      setErreur('Décrivez la panne en quelques mots.');
      return;
    }
    setCharge(true);
    try {
      const position = await positionActuelle();
      await envoyerSos(choisie.id, 'panne', message.trim(), position);
      setInfo('Signalement envoyé au planificateur.');
      setMessage('');
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Envoi impossible.');
    } finally {
      setCharge(false);
    }
  };

  return (
    <Screen
      titre="Signaler une panne"
      sousTitre="Envoyer ma position au planificateur"
      raccourcis={false}
      pied={
        <>
          <Button
            label="Envoyer ma position"
            onPress={envoyer}
            charge={charge}
            desactive={!choisie || message.trim().length < MIN_MESSAGE}
          />
          <Button label="Annuler" variante="ghost" onPress={() => setMessage('')} />
        </>
      }
    >
      {info ? <Banner ton="succes" texte={info} onFermer={() => setInfo(null)} /> : null}
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}
      {!enLigne ? (
        <Banner
          ton="attention"
          texte="Pas de réseau : le message partira au retour du réseau. Pour joindre tout de suite le planificateur, téléphonez."
        />
      ) : null}

      <View style={styles.carte}>
        <View style={styles.pin}>
          <Ionicons name="location" size={30} color={colors.primary} />
        </View>
        <Text style={[font.bodyStrong, styles.adresse]}>{adresse}</Text>
      </View>

      <Text style={[font.subtitle, styles.note]}>
        Votre position est envoyée une seule fois. Il n’y a aucun suivi en continu.
      </Text>

      <Field
        label="Que se passe-t-il ?"
        valeur={message}
        onChangeText={setMessage}
        placeholder="Décrivez la panne"
        multiligne
        nombreLignes={4}
      />

      <Button label="Appeler le planificateur" variante="secondary" onPress={appeler} />
      <Text style={[font.caption, styles.note]}>
        {PLANIFICATEUR.prenom} {PLANIFICATEUR.nom} · {formaterTelephone(PLANIFICATEUR.telephone)}
        {enAttente > 0 ? ` · ${enAttente} envoi(s) en attente` : ''}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  carte: {
    height: 240,
    borderRadius: 24,
    backgroundColor: colors.routeTint,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  pin: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adresse: {
    color: colors.text,
    textAlign: 'center',
  },
  note: {
    color: colors.muted,
    fontWeight: '400',
    textAlign: 'center',
  },
});
