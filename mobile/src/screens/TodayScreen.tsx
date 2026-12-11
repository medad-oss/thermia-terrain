/**
 * S2 — Liste des interventions du jour (US02, US11, US15).
 * États : chargement, vide, hors ligne (cache), erreur réseau.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Banner } from '../components/Banner';
import { EmptyState } from '../components/EmptyState';
import { InterventionCard } from '../components/InterventionCard';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { formatDateLongue, depuis, todayISO } from '../domain/format';
import { isEnCours, isTerminal } from '../domain/statuts';
import type { Intervention } from '../domain/models';
import { colors, font, spacing } from '../theme';

export function TodayScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    interventions,
    session,
    rafraichir,
    derniereMaj,
    enAttente,
    queue,
    message,
    erreur,
    enLigne,
    pret,
    viderMessage,
  } = useApp();
  const [rafraichissement, setRafraichissement] = useState(false);

  const actualiser = useCallback(async () => {
    setRafraichissement(true);
    await rafraichir(false);
    setRafraichissement(false);
  }, [rafraichir]);

  const { enCours, aFaire, traitees } = useMemo(() => {
    const triees = [...interventions].sort((a, b) => a.creneauDebut.localeCompare(b.creneauDebut));
    return {
      enCours: triees.filter((i) => isEnCours(i.statut)),
      aFaire: triees.filter((i) => i.statut === 'planifiee'),
      traitees: triees.filter((i) => isTerminal(i.statut)),
    };
  }, [interventions]);

  const aDesEnvois = (intervention: Intervention) =>
    queue.some((m) => m.interventionId === intervention.id && m.statut !== 'echec');

  const ouvrir = (id: string) => navigation.navigate('Intervention', { id });

  const prenom = session?.technicien.prenom ?? '';
  const nombre = interventions.length;

  return (
    <Screen
      titre="Aujourd’hui"
      sousTitre={`${formatDateLongue(todayISO())} · ${nombre} intervention${nombre > 1 ? 's' : ''}`}
      rafraichissement={rafraichissement}
      onRafraichir={actualiser}
      chargement={!pret && interventions.length === 0}
    >
      {message ? <Banner ton="succes" texte={message} onFermer={viderMessage} /> : null}
      {erreur ? <Banner ton="attention" texte={erreur} onFermer={viderMessage} /> : null}

      <View style={styles.entete}>
        <Text style={[font.meta, { color: colors.mutedSmall }]}>
          Bonjour {prenom}. {enAttente > 0 ? `${enAttente} envoi(s) en attente.` : 'Tout est à jour.'}
        </Text>
        <Text style={[font.caption, { color: colors.mutedSmall }]}>
          {derniereMaj ? `Actualisé ${depuis(derniereMaj)}` : enLigne ? '' : 'Données enregistrées sur le téléphone'}
        </Text>
      </View>

      {nombre === 0 ? (
        <EmptyState
          icone="calendar-outline"
          titre="Aucune intervention aujourd’hui"
          message="Votre planning est vide pour cette journée. Actualisez si le bureau vient de vous affecter un rendez-vous."
          actionLabel="Actualiser"
          onAction={actualiser}
        />
      ) : null}

      {enCours.length > 0 ? (
        <View style={styles.section}>
          <Text style={[font.subtitle, styles.sectionTitre]}>En cours</Text>
          {enCours.map((i) => (
            <InterventionCard key={i.id} intervention={i} onPress={() => ouvrir(i.id)} aEnvoyer={aDesEnvois(i)} />
          ))}
        </View>
      ) : null}

      {aFaire.length > 0 ? (
        <View style={styles.section}>
          <Text style={[font.subtitle, styles.sectionTitre]}>À faire</Text>
          {aFaire.map((i) => (
            <InterventionCard key={i.id} intervention={i} onPress={() => ouvrir(i.id)} aEnvoyer={aDesEnvois(i)} />
          ))}
        </View>
      ) : null}

      {traitees.length > 0 ? (
        <View style={styles.section}>
          <Text style={[font.subtitle, styles.sectionTitre]}>Traitées</Text>
          {traitees.map((i) => (
            <InterventionCard key={i.id} intervention={i} onPress={() => ouvrir(i.id)} aEnvoyer={aDesEnvois(i)} />
          ))}
        </View>
      ) : null}

      <Text style={[font.caption, styles.pied]}>
        Tirez vers le bas pour actualiser. Vos saisies sont conservées même sans réseau.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  entete: {
    gap: 2,
  },
  section: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  sectionTitre: {
    color: colors.primary,
  },
  pied: {
    color: colors.mutedSmall,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
