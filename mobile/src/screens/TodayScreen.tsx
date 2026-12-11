/**
 * Liste des interventions du jour (US02, US11, US15) — maquette HTML.
 * Une seule liste triée par heure, un état vide, bandeaux de message.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Banner } from '../components/Banner';
import { EmptyState } from '../components/EmptyState';
import { InterventionCard } from '../components/InterventionCard';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { formatDateLongueCapitalisee, todayISO } from '../domain/format';
import type { Intervention } from '../domain/models';
import { spacing } from '../theme';

export function TodayScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { interventions, rafraichir, queue, message, erreur, pret, viderMessage } = useApp();
  const [rafraichissement, setRafraichissement] = useState(false);

  const actualiser = useCallback(async () => {
    setRafraichissement(true);
    await rafraichir(false);
    setRafraichissement(false);
  }, [rafraichir]);

  const triees = useMemo(
    () => [...interventions].sort((a, b) => a.creneauDebut.localeCompare(b.creneauDebut)),
    [interventions],
  );

  const aDesEnvois = (intervention: Intervention) =>
    queue.some((m) => m.interventionId === intervention.id && m.statut !== 'echec');

  const ouvrir = (id: string) => navigation.navigate('Intervention', { id });
  const nombre = interventions.length;

  return (
    <Screen
      titre="Aujourd’hui"
      sousTitre={`${formatDateLongueCapitalisee(todayISO())} · ${nombre} intervention${nombre > 1 ? 's' : ''}`}
      rafraichissement={rafraichissement}
      onRafraichir={actualiser}
      chargement={!pret && interventions.length === 0}
    >
      {message ? <Banner ton="succes" texte={message} onFermer={viderMessage} /> : null}
      {erreur ? <Banner ton="attention" texte={erreur} onFermer={viderMessage} /> : null}

      {nombre === 0 ? (
        <EmptyState
          icone="calendar-outline"
          titre="Aucune intervention aujourd’hui"
          message="Le planning est mis à jour par le bureau. Il apparaîtra ici dès qu’il change."
          actionLabel="Actualiser"
          onAction={actualiser}
        />
      ) : (
        <View style={styles.liste}>
          {triees.map((i) => (
            <InterventionCard key={i.id} intervention={i} onPress={() => ouvrir(i.id)} aEnvoyer={aDesEnvois(i)} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  liste: {
    gap: spacing.md,
  },
});
