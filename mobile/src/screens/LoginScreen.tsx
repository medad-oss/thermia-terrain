/**
 * S1 — Connexion (US01). Maquette HTML : marque, deux champs, bouton pilule.
 * RG15 : verrouillage 5 minutes après 5 codes erronés. La première connexion exige le réseau.
 */
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Field } from '../components/Field';
import { Banner } from '../components/Banner';
import { useApp } from '../store/AppContext';
import { AuthError } from '../services/auth';
import { colors, font, spacing, radius } from '../theme';

export function LoginScreen() {
  const { connexion } = useApp();
  const insets = useSafeAreaInsets();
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

  return (
    <View style={[styles.ecran, { paddingTop: insets.top + 44 }]}>
      <KeyboardAvoidingView
        style={styles.corps}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.marque}>
          <View style={styles.logo}>
            <Text style={styles.logoTexte}>T</Text>
          </View>
          <View style={styles.marqueTextes}>
            <Text style={[font.display, { color: colors.text }]}>Thermia Terrain</Text>
            <Text style={styles.intro}>Connectez-vous pour voir vos interventions du jour.</Text>
          </View>
        </View>

        <View style={styles.champs}>
          <Field
            label="Matricule"
            valeur={identifiant}
            onChangeText={setIdentifiant}
            placeholder="T-018"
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
        </View>
      </KeyboardAvoidingView>

      <View style={[styles.pied, { paddingBottom: Math.max(28, insets.bottom + 16) }]}>
        <Button label="Se connecter" onPress={valider} charge={charge} testID="bouton-connexion" />
        <Text style={[font.caption, styles.demo]}>Démonstration : T-018 · code 1842</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: colors.background,
  },
  corps: {
    flex: 1,
  },
  marque: {
    paddingHorizontal: spacing.xl,
    gap: 18,
    marginBottom: spacing.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTexte: {
    color: colors.surface,
    fontSize: 38,
    fontWeight: '700',
    lineHeight: 44,
  },
  marqueTextes: {
    gap: 7,
  },
  intro: {
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  champs: {
    paddingHorizontal: spacing.xl,
    gap: 18,
  },
  pied: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  demo: {
    color: colors.muted,
    textAlign: 'center',
    borderRadius: radius.pill,
  },
});
