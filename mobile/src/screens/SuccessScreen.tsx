/** Étape finale — intervention terminée, en attente de validation par le planificateur. */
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
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Success'>;

export function SuccessScreen({ route, navigation }: Props) {
  const { interventions, enLigne, enAttente } = useApp();
  const intervention = interventions.find((i) => i.id === route.params.id);
  const attente = enAttente > 0 ? enAttente : route.params.enAttente;

  return (
    <Screen
      titre="Intervention terminée"
      raccourcis={false}
      pied={
        <>
          <Button
            label="Retour à mes interventions"
            icone="list-outline"
            onPress={() => navigation.popTo('Today')}
            testID="retour-journee"
          />
          {attente > 0 ? (
            <Button
              label={`Voir les envois en attente (${attente})`}
              variante="secondary"
              icone="cloud-upload-outline"
              onPress={() => navigation.navigate('Synchronisation')}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.entete}>
        <Ionicons name="checkmark-circle" size={88} color={colors.success} />
        <Text style={[font.display, styles.titre]}>Intervention terminée</Text>
        <Text style={[font.meta, styles.sousTitre]}>En attente de validation par le planificateur.</Text>
      </View>

      {attente > 0 || !enLigne ? (
        <Banner
          ton="attention"
          texte={`${attente} envoi(s) sont enregistrés sur le téléphone. Ils partiront au retour du réseau.`}
        />
      ) : (
        <Banner ton="succes" texte="Le dossier est envoyé au bureau. Le client reçoit son bon d’intervention par mail." />
      )}

      <Card style={styles.fichier}>
        <Ionicons name="document-text-outline" size={32} color={colors.primary} />
        <View style={styles.fichierTextes}>
          <Text style={[font.bodyStrong, { color: colors.text }]}>Compte rendu.pdf</Text>
          <Text style={[font.caption, { color: colors.muted }]}>
            PDF{intervention ? ` · ${intervention.reference}` : ''}
          </Text>
        </View>
      </Card>
      <Text style={[font.caption, styles.aide]}>
        Le PDF est produit par le bureau. Cette application mobile ne l’ouvre pas encore.
      </Text>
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
    color: colors.text,
    textAlign: 'center',
  },
  sousTitre: {
    color: colors.muted,
    textAlign: 'center',
  },
  fichier: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  fichierTextes: {
    flex: 1,
    gap: 2,
  },
  aide: {
    color: colors.muted,
    textAlign: 'center',
  },
});
