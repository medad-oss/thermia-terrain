/**
 * S1 — Connexion (US01). Matricule + code à 4 chiffres.
 * RG15 : verrouillage 5 minutes après 5 codes erronés. La première connexion exige le réseau.
 */
import React, { useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Banner } from '../components/Banner';
import { useApp } from '../store/AppContext';
import { AuthError } from '../services/auth';
import { API_BASE_URL } from '../services/config';
import { colors, font, radius, spacing } from '../theme';

export function LoginScreen() {
  const { connexion } = useApp();
  const [identifiant, setIdentifiant] = useState('');
  const [code, setCode] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [charge, setCharge] = useState(false);

  const valider = async () => {
    setErreur(null);
    if (identifiant.trim().length === 0) {
      setErreur('Saisissez votre matricule (exemple : T-018).');
      return;
    }
    if (!/^\d{4}$/.test(code)) {
      setErreur('Le code doit contenir 4 chiffres.');
      return;
    }
    setCharge(true);
    try {
      await connexion(identifiant, code);
    } catch (error) {
      setCode('');
      if (error instanceof AuthError) {
        setErreur(error.message);
      } else {
        setErreur(error instanceof Error ? error.message : 'Connexion impossible.');
      }
    } finally {
      setCharge(false);
    }
  };

  const remplirDemo = () => {
    setIdentifiant('T-018');
    setCode('1842');
    setErreur(null);
  };

  return (
    <Screen titre="Connexion" raccourcis={false}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.entete}>
          <Ionicons name="flame" size={56} color={colors.action} />
          <Text style={styles.marque}>Thermia Terrain</Text>
          <Text style={[font.meta, styles.slogan]}>
            Connectez-vous pour voir vos interventions du jour.
          </Text>
        </View>

        <View style={styles.carte}>
          <Field
            label="Matricule"
            valeur={identifiant}
            onChangeText={setIdentifiant}
            placeholder="T-018"
            aide="Le matricule figure sur votre badge."
            autoFocus
            testID="champ-matricule"
          />
          <Field
            label="Code à 4 chiffres"
            valeur={code}
            onChangeText={setCode}
            placeholder="••••"
            clavier="number-pad"
            securise
            maxLength={4}
            testID="champ-code"
          />

          {erreur ? <Banner ton="erreur" texte={erreur} /> : null}

          <Button
            label="Se connecter"
            onPress={valider}
            charge={charge}
            icone="log-in-outline"
            testID="bouton-connexion"
          />
          <Button label="Remplir le compte de démonstration" onPress={remplirDemo} variante="ghost" />
          <Button
            label="Appeler le bureau"
            onPress={() => void Linking.openURL('tel:0148203310')}
            variante="secondary"
            icone="call-outline"
          />

          <Text style={[font.caption, styles.demo]}>
            Démonstration : matricule T-018, code 1842. Bureau : 01 48 20 33 10.
          </Text>
        </View>

        <Text style={[font.caption, styles.api]} numberOfLines={2}>
          Serveur : {API_BASE_URL}
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  entete: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  marque: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },
  slogan: {
    color: colors.mutedSmall,
    textAlign: 'center',
  },
  carte: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  demo: {
    color: colors.mutedSmall,
    textAlign: 'center',
  },
  api: {
    color: colors.mutedSmall,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
