/**
 * Étape 2 — compte rendu et pièces (US06, US07), maquette HTML.
 * Sauvegarde locale automatique : quitter l'écran ne perd rien (US06 AC3).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card, SectionLabel } from '../components/Card';
import { Field } from '../components/Field';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { LignePiece } from '../domain/models';
import { isReportValid, isModifiable, dureeEnMinutes } from '../domain/rules';
import { colors, font, spacing } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Report'>;

export function ReportScreen({ route, navigation }: Props) {
  const { interventions, pieces, chargerBrouillon, enregistrerBrouillon, enLigne } = useApp();
  const intervention = interventions.find((i) => i.id === route.params.id);

  const [travaux, setTravaux] = useState('');
  const [observations, setObservations] = useState('');
  const [duree, setDuree] = useState(60);
  const [lignes, setLignes] = useState<LignePiece[]>([]);
  const [recherche, setRecherche] = useState('');
  const [hydrate, setHydrate] = useState(false);

  const modifiable = intervention ? isModifiable(intervention.statut) : false;

  // Restauration : brouillon local, sinon compte rendu existant, sinon durée calculée.
  useEffect(() => {
    let actif = true;
    (async () => {
      if (!intervention) return;
      const brouillon = await chargerBrouillon(intervention.id);
      if (!actif) return;
      if (brouillon) {
        setTravaux(brouillon.travauxRealises);
        setObservations(brouillon.observations);
        setDuree(brouillon.dureeReelleMin);
        setLignes(
          brouillon.lignes.map((l) => ({
            id: l.pieceId,
            pieceId: l.pieceId,
            reference: l.reference,
            designation: l.designation,
            unite: l.unite,
            quantite: l.quantite,
          })),
        );
      } else if (intervention.compteRendu) {
        setTravaux(intervention.compteRendu.travauxRealises);
        setObservations(intervention.compteRendu.observations);
        setDuree(intervention.compteRendu.dureeReelleMin);
        setLignes(intervention.compteRendu.lignes);
      } else {
        const arrivee = intervention.historique?.find((e) => e.statut === 'sur_place')?.horodatageLocal;
        const calculee = dureeEnMinutes(arrivee, new Date().toISOString());
        setDuree(calculee > 0 ? Math.max(15, Math.round(calculee / 15) * 15) : 60);
      }
      setHydrate(true);
    })();
    return () => {
      actif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.params.id]);

  // Sauvegarde automatique (debounce 400 ms) : brouillon local.
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!hydrate || !intervention || !modifiable) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void enregistrerBrouillon(intervention.id, {
        travauxRealises: travaux,
        observations,
        dureeReelleMin: duree,
        lignes: lignes.map((l) => ({
          pieceId: l.pieceId,
          reference: l.reference,
          designation: l.designation,
          unite: l.unite,
          quantite: l.quantite,
        })),
        enregistreLe: new Date().toISOString(),
      });
    }, 400);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [travaux, observations, duree, lignes, hydrate, intervention, modifiable, enregistrerBrouillon]);

  const filtrees = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    if (q.length < 2) return [];
    return pieces
      .filter((p) => p.designation.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q))
      .slice(0, 4);
  }, [pieces, recherche]);

  const ajouterPiece = (pieceId: string) => {
    const piece = pieces.find((p) => p.id === pieceId);
    if (!piece) return;
    setLignes((actuelles) => {
      const existante = actuelles.find((l) => l.pieceId === pieceId);
      if (existante) {
        return actuelles.map((l) =>
          l.pieceId === pieceId ? { ...l, quantite: Math.min(99, l.quantite + 1) } : l,
        );
      }
      return [
        ...actuelles,
        {
          id: piece.id,
          pieceId: piece.id,
          reference: piece.reference,
          designation: piece.designation,
          unite: piece.unite,
          quantite: 1,
        },
      ];
    });
    setRecherche('');
  };

  const retirerPiece = (pieceId: string) => {
    setLignes((actuelles) => actuelles.filter((l) => l.pieceId !== pieceId));
  };

  const continuer = async () => {
    if (!intervention) return;
    await enregistrerBrouillon(intervention.id, {
      travauxRealises: travaux,
      observations,
      dureeReelleMin: duree,
      lignes: lignes.map((l) => ({
        pieceId: l.pieceId,
        reference: l.reference,
        designation: l.designation,
        unite: l.unite,
        quantite: l.quantite,
      })),
      enregistreLe: new Date().toISOString(),
    });
    navigation.navigate('Photos', { id: intervention.id, type: 'apres' });
  };

  if (!intervention) {
    return (
      <Screen titre="Compte rendu" onRetour={() => navigation.goBack()}>
        <Banner ton="erreur" texte="Intervention introuvable." />
      </Screen>
    );
  }

  const valide = isReportValid(travaux, duree);

  return (
    <Screen
      titre="Compte rendu"
      sousTitre="Étape 2 sur 5"
      onRetour={() => navigation.goBack()}
      pied={
        <Button
          label="Enregistrer et continuer"
          onPress={continuer}
          desactive={!valide || !modifiable}
          testID="continuer-photos"
        />
      }
    >
      {!modifiable ? (
        <Banner ton="info" texte="Intervention terminée : le compte rendu est en lecture seule." />
      ) : null}
      {!enLigne ? <Banner ton="attention" texte="Hors ligne : votre compte rendu est enregistré sur le téléphone." /> : null}

      <Field
        label="Travaux réalisés"
        valeur={travaux}
        onChangeText={setTravaux}
        placeholder="Exemple : entretien annuel de la chaudière, remplacement des joints…"
        multiligne
        nombreLignes={5}
        editable={modifiable}
        aide={`${travaux.trim().length}/10 caractères minimum.`}
      />

      <Field
        label="Observations"
        valeur={observations}
        onChangeText={setObservations}
        placeholder="Facultatif"
        multiligne
        nombreLignes={3}
        editable={modifiable}
      />

      <View style={styles.section}>
        <SectionLabel>Pièces utilisées</SectionLabel>
        <Card>
          {lignes.length === 0 ? (
            <Text style={[font.meta, { color: colors.muted }]}>Aucune pièce ajoutée.</Text>
          ) : (
            lignes.map((ligne, index) => (
              <View key={ligne.pieceId}>
                {index > 0 ? <View style={styles.separateur} /> : null}
                <Pressable
                  onLongPress={() => retirerPiece(ligne.pieceId)}
                  accessibilityRole="button"
                  accessibilityLabel={`${ligne.designation}, quantité ${ligne.quantite}. Appui long pour retirer.`}
                  style={styles.piece}
                >
                  <Text style={[font.meta, { color: colors.text, flex: 1 }]}>{ligne.designation}</Text>
                  <Text style={[font.meta, { color: colors.text, fontWeight: '700' }]}>× {ligne.quantite}</Text>
                </Pressable>
              </View>
            ))
          )}
        </Card>

        {modifiable ? (
          <>
            <Field
              label="Ajouter une pièce"
              valeur={recherche}
              onChangeText={setRecherche}
              placeholder="Nom ou référence (exemple : joint de brûleur)"
              aide="Tapez au moins 2 caractères."
            />
            {filtrees.map((piece) => (
              <Pressable
                key={piece.id}
                onPress={() => ajouterPiece(piece.id)}
                accessibilityRole="button"
                accessibilityLabel={`Ajouter ${piece.designation}`}
                style={({ pressed }) => [styles.resultat, pressed && { opacity: 0.7 }]}
              >
                <Text style={[font.meta, { color: colors.text }]}>{piece.designation}</Text>
                <Text style={[font.caption, { color: colors.muted }]}>{piece.reference}</Text>
              </Pressable>
            ))}
          </>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  piece: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 40,
    paddingVertical: 6,
  },
  separateur: {
    height: 1,
    backgroundColor: colors.border,
  },
  resultat: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
});
