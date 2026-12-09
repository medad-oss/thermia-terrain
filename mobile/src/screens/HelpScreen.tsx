/** S11 — Aide et paramètres : débloquer seul, appeler le support, se déconnecter. */
import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { InfoRow, SectionCard } from '../components/Card';
import { useApp } from '../store/AppContext';
import { API_BASE_URL } from '../services/config';
import type { RootStackParamList } from '../navigation/types';
import { colors, font, spacing } from '../theme';

const SUPPORT = '0148203310';

export function HelpScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { session, deconnexion, purgerCache, enAttente, enLigne } = useApp();

  const appelerSupport = async () => {
    const url = `tel:${SUPPORT}`;
    const ok = await Linking.canOpenURL(url);
    if (ok) await Linking.openURL(url);
    else Alert.alert('Support', `Appelez le bureau au ${SUPPORT}.`);
  };

  const confirmerDeconnexion = () => {
    Alert.alert('Se déconnecter ?', 'Vos envois en attente restent sur le téléphone.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: () => void deconnexion() },
    ]);
  };

  const confirmerPurge = () => {
    Alert.alert(
      'Vider les données de la journée ?',
      'Les interventions enregistrées sur le téléphone seront effacées, puis rechargées depuis le bureau.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Vider',
          style: 'destructive',
          onPress: () => void purgerCache(),
        },
      ],
    );
  };

  return (
    <Screen
      titre="Aide"
      sousTitre="En cas de doute, appelez le bureau."
      onRetour={navigation.canGoBack() ? () => navigation.goBack() : undefined}
      raccourcis={false}
    >
      <SectionCard titre="Les 3 gestes essentiels" icone="help-buoy-outline">
        <View style={styles.etape}>
          <Text style={styles.numero}>1</Text>
          <Text style={[font.body, styles.etapeTexte]}>J’ouvre la fiche du rendez-vous et j’appuie sur « Je pars ».</Text>
        </View>
        <View style={styles.etape}>
          <Text style={styles.numero}>2</Text>
          <Text style={[font.body, styles.etapeTexte]}>Sur place : « Je suis sur place », puis compte rendu, photos, signature.</Text>
        </View>
        <View style={styles.etape}>
          <Text style={styles.numero}>3</Text>
          <Text style={[font.body, styles.etapeTexte]}>Je vérifie le récapitulatif et j’appuie sur « Terminer l’intervention ».</Text>
        </View>
      </SectionCard>

      <SectionCard titre="Problème d’envoi" icone="cloud-offline-outline">
        <Text style={[font.body, { color: colors.primary }]}>
          Sans réseau, tout est enregistré sur le téléphone. L’envoi repart tout seul quand le réseau revient. Vous pouvez
          continuer à travailler.
        </Text>
        <InfoRow etiquette="Envois en attente" valeur={`${enAttente}`} />
        <InfoRow etiquette="Réseau" valeur={enLigne ? 'Disponible' : 'Absent'} />
      </SectionCard>

      <SectionCard titre="Mon compte" icone="person-circle-outline">
        <InfoRow
          etiquette="Technicien"
          valeur={session ? `${session.technicien.prenom} ${session.technicien.nom}` : undefined}
        />
        <InfoRow etiquette="Matricule" valeur={session?.technicien.id} />
        <InfoRow etiquette="Session" valeur={session ? new Date(session.expiresAt).toLocaleString('fr-FR') : undefined} />
      </SectionCard>

      <Button label="Appeler le bureau" icone="call-outline" variante="secondary" onPress={appelerSupport} />
      <Button label="Vider les données de la journée" icone="trash-outline" variante="ghost" onPress={confirmerPurge} />
      <Button label="Se déconnecter" icone="log-out-outline" variante="dangerOutline" onPress={confirmerDeconnexion} />

      <SectionCard titre="À propos" icone="information-circle-outline">
        <InfoRow etiquette="Application" valeur="Thermia Terrain" />
        <InfoRow etiquette="Version" valeur={Constants.expoConfig?.version ?? '1.0.0'} />
        <InfoRow etiquette="Serveur" valeur={API_BASE_URL} />
        <Text style={[font.caption, { color: colors.mutedSmall }]}>
          Les SMS au client sont simulés dans cette version. Aucun message réel n’est envoyé.
        </Text>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  etape: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  numero: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    color: colors.surface,
    textAlign: 'center',
    lineHeight: 32,
    fontSize: 18,
    fontWeight: '700',
  },
  etapeTexte: {
    flex: 1,
    color: colors.primary,
  },
});
