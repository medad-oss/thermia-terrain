/** S9 — Clôture réussie : rassure et indique si l'envoi est en attente. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card } from '../components/Card';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { formatCreneau } from '../domain/format';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Success'>;

export function SuccessScreen({ route, navigation }: Props) {
  const { interventions, enLigne, enAttente } = useApp();
  const intervention = interventions.find((i) => i.id === route.params.id);
  const attente = enAttente > 0 ? enAttente : route.params.enAttente;

  return (
    <Screen
      titre="Intervention clôturée"
      raccourcis={false}
      pied={
        <>
          <Button
            label="Retour à ma journée"
            icone="list-outline"
            onPress={() => navigation.popTo('Today')}
            testID="retour-journee"
          />
          {attente > 0 ? (
            <Button
              label={`Voir les envois en attente (${attente})`}
              variante="secondary"
              icone="cloud-upload-outline"
              onPress={() => navigation.navigate('SyncQueue')}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.entete}>
        <Ionicons name="checkmark-circle" size={88} color={colors.success} />
        <Text style={[font.huge, styles.titre]}>C’est terminé</Text>
        <Text style={[font.body, styles.sousTitre]}>
          {intervention?.reference ?? 'Intervention'} ·{' '}
          {intervention?.client ? `${intervention.client.prenom} ${intervention.client.nom}` : ''}
        </Text>
        {intervention ? (
          <Text style={[font.meta, { color: colors.mutedSmall }]}>
            Créneau {formatCreneau(intervention.creneauDebut)} – {formatCreneau(intervention.creneauFin)}
          </Text>
        ) : null}
      </View>

      {attente > 0 || !enLigne ? (
        <Banner
          ton="attention"
          texte={`Hors ligne ou envoi en cours : ${attente} envoi(s) sont enregistrés sur le téléphone. Ils partiront au retour du réseau. Vous pouvez continuer votre journée.`}
        />
      ) : (
        <Banner ton="succes" texte="Le dossier est envoyé au bureau. Le client peut recevoir son bon d’intervention." />
      )}

      <Card style={styles.recap}>
        <Text style={[font.subtitle, { color: colors.primary }]}>Et maintenant ?</Text>
        <Text style={[font.body, { color: colors.primary }]}>
          Votre intervention apparaît dans « Traitées » sur la liste du jour. Aucun papier à rapporter au bureau.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  entete: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  titre: {
    color: colors.primary,
  },
  sousTitre: {
    color: colors.mutedSmall,
    textAlign: 'center',
  },
  recap: {
    gap: spacing.sm,
  },
});
