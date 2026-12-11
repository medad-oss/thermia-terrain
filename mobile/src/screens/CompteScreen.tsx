/**
 * Onglet Compte — identité du technicien, aide, envois et déconnexion.
 * Reprend l'ancien écran Aide, avec la navigation par onglets.
 */
import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { InfoRow, SectionCard } from '../components/Card';
import { useApp } from '../store/AppContext';
import { API_BASE_URL } from '../services/config';
import { PLANIFICATEUR, formaterTelephone } from '../services/bureau';
import type { RootStackParamList } from '../navigation/types';
import { colors, font, spacing } from '../theme';

export function CompteScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { session, deconnexion, purgerCache, enAttente, enLigne, derniereSynchro, synchronisation } = useApp();

  const appeler = async () => {
    const url = `tel:${PLANIFICATEUR.telephone.replace(/\s/g, '')}`;
    const ok = await Linking.canOpenURL(url);
    if (!ok) return;
    await Linking.openURL(url);
  };

  const confirmerDeconnexion = () => {
    Alert.alert('Se déconnecter ?', 'Vos envois en attente restent sur le téléphone.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: () => void deconnexion() },
    ]);
  };

  const confirmerPurge = () => {
    Alert.alert(
      'Vider les données du téléphone ?',
      'Les interventions enregistrées seront effacées, puis rechargées depuis le bureau.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Vider', style: 'destructive', onPress: () => void purgerCache() },
      ],
    );
  };

  return (
    <Screen titre="Compte" sousTitre={session ? `${session.technicien.prenom} ${session.technicien.nom}` : undefined} raccourcis={false}>
      {!enLigne ? (
        <Banner ton="attention" texte="Hors ligne : vos saisies restent sur le téléphone et partiront au retour du réseau." />
      ) : null}

      <SectionCard titre="Mon compte" icone="person-circle-outline">
        <InfoRow etiquette="Technicien" valeur={session ? `${session.technicien.prenom} ${session.technicien.nom}` : undefined} />
        <InfoRow etiquette="Matricule" valeur={session?.technicien.id} />
        <InfoRow etiquette="Téléphone" valeur={session?.technicien.telephone} />
        <InfoRow etiquette="Session" valeur={session ? new Date(session.expiresAt).toLocaleString('fr-FR') : undefined} />
      </SectionCard>

      <SectionCard titre="Envois et réseau" icone="cloud-outline">
        <InfoRow etiquette="Réseau" valeur={enLigne ? 'Disponible' : 'Absent'} />
        <InfoRow etiquette="Envois en attente" valeur={`${enAttente}`} />
        <InfoRow etiquette="Synchronisation" valeur={synchronisation ? 'En cours' : 'Au repos'} />
        <InfoRow
          etiquette="Dernier envoi réussi"
          valeur={derniereSynchro ? new Date(derniereSynchro).toLocaleString('fr-FR') : undefined}
        />
        <Text style={[font.caption, { color: colors.mutedSmall }]}>
          La synchronisation démarre toute seule dès que le réseau revient : vous n’avez rien à faire.
        </Text>
      </SectionCard>

      <SectionCard titre="Bureau" icone="headset-outline">
        <InfoRow etiquette="Planificateur de garde" valeur={`${PLANIFICATEUR.prenom} ${PLANIFICATEUR.nom}`} />
        <InfoRow etiquette="Téléphone" valeur={formaterTelephone(PLANIFICATEUR.telephone)} />
        <Button label="Appeler le bureau" variante="secondary" icone="call-outline" onPress={appeler} />
      </SectionCard>

      <Button label="Aide et gestes essentiels" variante="secondary" icone="help-buoy-outline" onPress={() => navigation.navigate('Help')} />
      <Button label="Vider les données du téléphone" variante="ghost" icone="trash-outline" onPress={confirmerPurge} />
      <Button label="Se déconnecter" variante="dangerOutline" icone="log-out-outline" onPress={confirmerDeconnexion} />

      <SectionCard titre="À propos" icone="information-circle-outline">
        <InfoRow etiquette="Application" valeur="Thermia Terrain" />
        <InfoRow etiquette="Version" valeur={Constants.expoConfig?.version ?? '1.0.0'} />
        <InfoRow etiquette="Serveur" valeur={API_BASE_URL} />
        <View style={styles.note}>
          <Text style={[font.caption, { color: colors.mutedSmall, flex: 1 }]}>
            Les messages au client sont simulés dans cette version : aucun SMS ni e-mail réel n’est envoyé.
          </Text>
        </View>
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: {
    marginTop: spacing.sm,
  },
});
