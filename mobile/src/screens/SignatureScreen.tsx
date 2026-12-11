/**
 * S7 — Signature client (US09). Signature obligatoire, ou refus motivé (RG06).
 * « Effacer » et « Recommencer » sont visibles et larges (revue client #7).
 */
import React, { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Field } from '../components/Field';
import { SectionCard } from '../components/Card';
import { Etape } from '../components/Etape';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import { isModifiable } from '../domain/rules';
import { colors, font, radius, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Signature'>;

// Image 1×1 transparente : permet de tester l'écran sur le web (pas de WebView native).
const SIGNATURE_DEMO =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

const SignatureCanvas =
  Platform.OS === 'web' ? null : require('react-native-signature-canvas').default;

export function SignatureScreen({ route, navigation }: Props) {
  const { interventions, enregistrerSignature } = useApp();
  const ref = useRef<any>(null);
  const [nom, setNom] = useState('');
  const [aDessine, setADessine] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [refus, setRefus] = useState(false);
  const [motif, setMotif] = useState('');
  const [charge, setCharge] = useState(false);

  const intervention = interventions.find((i) => i.id === route.params.id);
  const client = intervention?.client;

  if (!intervention) {
    return (
      <Screen titre="Signature" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const modifiable = isModifiable(intervention.statut);
  const nomDefaut = client ? `${client.prenom} ${client.nom}` : '';
  const signatureExistante = intervention.signature;

  const enregistrer = async (imageBase64: string) => {
    setCharge(true);
    setErreur(null);
    try {
      const signature = {
        id: `sig_${Date.now()}`,
        imageBase64,
        nomSignataire: nom.trim() || nomDefaut,
        signeeLe: new Date().toISOString(),
        refus: false,
      };
      await enregistrerSignature(intervention.id, signature);
      navigation.navigate('Recap', { id: intervention.id });
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Signature non enregistrée.');
    } finally {
      setCharge(false);
    }
  };

  const valider = () => {
    setErreur(null);
    if (nom.trim().length === 0) {
      setErreur('Indiquez le nom de la personne qui signe.');
      return;
    }
    if (!aDessine) {
      setErreur('Le cadre de signature est vide. Faites signer le client.');
      return;
    }
    if (Platform.OS === 'web' || !ref.current) {
      void enregistrer(SIGNATURE_DEMO);
      return;
    }
    ref.current.readSignature();
  };

  const enregistrerRefus = async () => {
    setErreur(null);
    if (nom.trim().length === 0) {
      setErreur('Indiquez le nom de la personne rencontrée.');
      return;
    }
    if (motif.trim().length < 10) {
      setErreur('Expliquez le refus (au moins 10 caractères).');
      return;
    }
    setCharge(true);
    try {
      await enregistrerSignature(intervention.id, {
        id: `sig_${Date.now()}`,
        imageBase64: '',
        nomSignataire: nom.trim(),
        signeeLe: new Date().toISOString(),
        refus: true,
        motifRefus: motif.trim(),
      });
      navigation.navigate('Recap', { id: intervention.id });
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Refus non enregistré.');
    } finally {
      setCharge(false);
    }
  };

  const effacer = () => {
    ref.current?.clearSignature();
    setADessine(false);
  };

  return (
    <Screen
      titre="Signature du client"
      sousTitre={nomDefaut ? `Client : ${nomDefaut}` : undefined}
      onRetour={() => navigation.goBack()}
      pied={
        signatureExistante ? (
          <Button
            label="Continuer vers le récapitulatif"
            icone="arrow-forward-circle-outline"
            onPress={() => navigation.navigate('Recap', { id: intervention.id })}
            testID="signature-continuer"
          />
        ) : (
          <Button
            label={refus ? 'Enregistrer le refus' : 'Valider la signature'}
            icone={refus ? 'alert-circle-outline' : 'checkmark-circle-outline'}
            onPress={refus ? enregistrerRefus : valider}
            desactive={!modifiable || charge}
            charge={charge}
            testID="valider-signature"
          />
        )
      }
    >
      {erreur ? <Banner ton="erreur" texte={erreur} onFermer={() => setErreur(null)} /> : null}

      <Etape numero={4} titre="Signature du client" detail="Signez ici avec le doigt" />

      {!modifiable ? <Banner ton="info" texte="Intervention terminée : la signature est en lecture seule." /> : null}
      {signatureExistante && !signatureExistante.refus ? (
        <Banner ton="succes" texte={`Signature déjà recueillie le ${new Date(signatureExistante.signeeLe).toLocaleString('fr-FR')}.`} />
      ) : null}

      <SectionCard titre="Personne qui signe" icone="person-outline">
        <Field
          label="Nom du signataire"
          valeur={nom}
          onChangeText={setNom}
          placeholder={nomDefaut || 'Exemple : Mme Dubois'}
          editable={modifiable && !refus}
          aide="Le client ou la personne présente sur place."
        />
      </SectionCard>

      <SectionCard titre={refus ? 'Refus de signature' : 'Faites signer le client'} icone="create-outline">
        {refus ? (
          <Field
            label="Motif du refus"
            valeur={motif}
            onChangeText={setMotif}
            placeholder="Exemple : le client demande à signer le bon papier du bureau."
            multiligne
            nombreLignes={3}
            aide="10 caractères minimum. Le bureau sera prévenu."
          />
        ) : (
          <>
            <View style={styles.cadre}>
              {SignatureCanvas ? (
                <SignatureCanvas
                  ref={ref}
                  onOK={(data: string) => enregistrer(data.replace(/^data:image\/png;base64,/, ''))}
                  onEmpty={() => setErreur('La signature est vide. Demandez au client de signer à nouveau.')}
                  onEnd={() => setADessine(true)}
                  onBegin={() => setADessine(true)}
                  autoClear={false}
                  descriptionText=""
                  clearText="Effacer"
                  confirmText="Valider"
                  webStyle=".m-signature-pad--footer {display: none;} .m-signature-pad {box-shadow:none; border:none;} body,html {background:#FFFFFF;}"
                />
              ) : (
                <View style={styles.webFallback}>
                  <Ionicons name="create-outline" size={40} color={colors.muted} />
                  <Text style={[font.meta, styles.webTexte]}>
                    La signature tactile est disponible sur téléphone. Sur le web, utilisez la signature de démonstration.
                  </Text>
                  <Button
                    label="Utiliser la signature de démonstration"
                    variante="secondary"
                    onPress={() => setADessine(true)}
                  />
                </View>
              )}
            </View>

            <View style={styles.boutonsSignature}>
              <Button label="Effacer" variante="ghost" icone="backspace-outline" onPress={effacer} style={styles.moitie} />
              <Button
                label="Recommencer"
                variante="secondary"
                icone="refresh-outline"
                onPress={effacer}
                style={styles.moitie}
              />
            </View>
            <Text style={[font.caption, { color: colors.mutedSmall }]}>
              Si le tracé est illisible, appuyez sur « Recommencer ».
            </Text>
          </>
        )}
      </SectionCard>

      {!refus ? (
        <Text style={[font.caption, { color: colors.muted }]}>
          Le client recevra son bon d’intervention par mail.
        </Text>
      ) : null}

      {!refus ? (
        <Button
          label="Le client refuse de signer"
          variante="ghost"
          icone="alert-circle-outline"
          onPress={() => setRefus(true)}
          desactive={!modifiable}
        />
      ) : (
        <Button label="Revenir à la signature" variante="ghost" onPress={() => setRefus(false)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cadre: {
    height: 260,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  webFallback: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  webTexte: {
    color: colors.mutedSmall,
    textAlign: 'center',
  },
  boutonsSignature: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  moitie: {
    flex: 1,
  },
});
