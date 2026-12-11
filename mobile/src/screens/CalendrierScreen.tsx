/**
 * Onglet Calendrier — interventions des jours à venir.
 * Hors ligne : la dernière liste connue reste affichée depuis le cache local.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Banner } from '../components/Banner';
import { EmptyState } from '../components/EmptyState';
import { InterventionCard } from '../components/InterventionCard';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { Intervention } from '../domain/models';
import { formatDateLongue, todayISO } from '../domain/format';
import { colors, font, spacing } from '../theme';

export function CalendrierScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { planning, rafraichirPlanning, enLigne, enAttente, queue } = useApp();
  const [rafraichissement, setRafraichissement] = useState(false);

  const actualiser = useCallback(async () => {
    setRafraichissement(true);
    await rafraichirPlanning();
    setRafraichissement(false);
  }, [rafraichirPlanning]);

  useFocusEffect(
    useCallback(() => {
      void rafraichirPlanning();
    }, [rafraichirPlanning]),
  );

  /** Regroupe les interventions par jour, dans l'ordre chronologique. */
  const jours = useMemo(() => {
    const triees = [...planning].sort(
      (a, b) => a.date.localeCompare(b.date) || a.creneauDebut.localeCompare(b.creneauDebut),
    );
    const groupes = new Map<string, Intervention[]>();
    triees.forEach((iv) => {
      const liste = groupes.get(iv.date) ?? [];
      liste.push(iv);
      groupes.set(iv.date, liste);
    });
    return [...groupes.entries()];
  }, [planning]);

  const nombre = planning.length;
  const aDesEnvois = (id: string) => queue.some((m) => m.interventionId === id && m.statut !== 'echec');

  return (
    <Screen
      titre="Calendrier"
      sousTitre={`${nombre} intervention${nombre > 1 ? 's' : ''} à venir`}
      rafraichissement={rafraichissement}
      onRafraichir={actualiser}
    >
      {!enLigne ? (
        <Banner
          ton="attention"
          texte="Hors ligne : le calendrier affiche la dernière liste reçue. Elle ne peut pas être actualisée pour le moment."
        />
      ) : null}
      {enAttente > 0 ? (
        <Banner ton="info" texte={`${enAttente} envoi(s) en attente. Ils partent tout seuls au retour du réseau.`} />
      ) : null}

      {nombre === 0 ? (
        <EmptyState
          icone="calendar-outline"
          titre="Aucune intervention à venir"
          message="Le bureau n’a rien planifié pour les prochains jours. Tirez l’écran vers le bas pour actualiser."
          actionLabel="Actualiser"
          onAction={actualiser}
        />
      ) : null}

      {jours.map(([date, liste]) => (
        <View key={date} style={styles.section}>
          <Text style={[font.subtitle, styles.titreJour]}>
            {date === todayISO() ? 'Aujourd’hui' : formatDateLongue(date)}
            {' · '}
            {liste.length} rendez-vous
          </Text>
          {liste.map((iv) => (
            <InterventionCard
              key={iv.id}
              intervention={iv}
              onPress={() => navigation.navigate('Intervention', { id: iv.id })}
              aEnvoyer={aDesEnvois(iv.id)}
            />
          ))}
        </View>
      ))}

      {nombre > 0 ? (
        <Text style={[font.caption, styles.pied]}>
          Seuls vos rendez-vous apparaissent. Une modification de planning arrive à l’actualisation suivante.
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  titreJour: {
    color: colors.primary,
  },
  pied: {
    color: colors.mutedSmall,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
