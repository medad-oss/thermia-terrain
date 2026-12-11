/**
 * S5 — Compte rendu et pièces (US06, US07).
 * Sauvegarde locale automatique : quitter l'écran ne perd rien (US06 AC3).
 * Aucun prix n'est affiché (revue client #3).
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Etape } from '../components/Etape';
import { Field } from '../components/Field';
import { Card, SectionCard } from '../components/Card';
import { Stepper } from '../components/Stepper';
import { useApp } from '../store/AppContext';
import type { RootStackParamList } from '../navigation/types';
import type { LignePiece } from '../domain/models';
import { isReportValid, isModifiable, dureeEnMinutes } from '../domain/rules';
import { formatDuree } from '../domain/format';
import { colors, font, radius, spacing, touch } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Report'>;

const PHRASES = [
  'Entretien annuel complet effectué, appareil conforme.',
  'Dépannage effectué, appareil remis en service et testé.',
  'Pièce remplacée, contrôle d’étanchéité réalisé.',
  'Installation mise en service, réglages et explications au client.',
];

export function ReportScreen({ route, navigation }: Props) {
  const { interventions, pieces, chargerBrouillon, enregistrerBrouillon, enLigne } = useApp();
  const intervention = interventions.find((i) => i.id === route.params.id);

  const [travaux, setTravaux] = useState('');
  const [observations, setObservations] = useState('');
  const [duree, setDuree] = useState(60);
  const [lignes, setLignes] = useState<LignePiece[]>([]);
  const [recherche, setRecherche] = useState('');
  const [hydrate, setHydrate] = useState(false);
  const [enregistreLe, setEnregistreLe] = useState<Date | null>(null);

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
      }).then(() => setEnregistreLe(new Date()));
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
      .slice(0, 6);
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

  const changerQuantite = (pieceId: string, quantite: number) => {
    setLignes((actuelles) =>
      quantite <= 0
        ? actuelles.filter((l) => l.pieceId !== pieceId)
        : actuelles.map((l) => (l.pieceId === pieceId ? { ...l, quantite } : l)),
    );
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
      sousTitre={intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : undefined}
      onRetour={() => navigation.goBack()}
      pied={
        <Button
          label="Continuer"
          icone="arrow-forward"
          onPress={continuer}
          desactive={!valide || !modifiable}
          aide="Passe à la photo après"
          testID="continuer-photos"
        />
      }
    >
      <Etape
        numero={2}
        titre="Compte rendu"
        detail={intervention.client ? `${intervention.client.prenom} ${intervention.client.nom}` : undefined}
      />
      {!modifiable ? (
        <Banner ton="info" texte="Intervention terminée : le compte rendu est en lecture seule." />
      ) : null}
      {!enLigne ? (
        <Banner ton="attention" texte="Hors ligne : votre compte rendu est enregistré sur le téléphone." />
      ) : null}

      <SectionCard titre="Travaux réalisés" icone="construct-outline">
        <Field
          label="Ce que vous avez fait"
          valeur={travaux}
          onChangeText={setTravaux}
          placeholder="Exemple : entretien annuel de la chaudière, nettoyage du brûleur…"
          multiligne
          nombreLignes={5}
          editable={modifiable}
          aide={`${travaux.trim().length}/${10} caractères minimum.`}
        />
        <View style={styles.phrases}>
          {PHRASES.map((phrase) => (
            <Pressable
              key={phrase}
              onPress={() => setTravaux((t) => (t.trim().length ? `${t.trim()} ${phrase}` : phrase))}
              disabled={!modifiable}
              accessibilityRole="button"
              accessibilityLabel={`Insérer : ${phrase}`}
              style={({ pressed }) => [styles.phrase, pressed && { opacity: 0.75 }]}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <Text style={[font.caption, styles.phraseTexte]}>{phrase}</Text>
            </Pressable>
          ))}
        </View>
      </SectionCard>

      <SectionCard titre="Observations" icone="chatbox-ellipses-outline">
        <Field
          label="Remarques pour le bureau (facultatif)"
          valeur={observations}
          onChangeText={setObservations}
          placeholder="Exemple : le client signale un bruit au démarrage."
          multiligne
          nombreLignes={3}
          editable={modifiable}
        />
      </SectionCard>

      <SectionCard titre="Durée réelle" icone="timer-outline">
        <Text style={[font.meta, { color: colors.muted }]}>
          Durée : {formatDuree(duree)}, calculée à partir du démarrage.
        </Text>
        <Stepper
          label="durée en minutes"
          valeur={duree}
          onChange={setDuree}
          min={15}
          max={600}
          pas={15}
          suffixe="min"
        />
      </SectionCard>

      <SectionCard titre="Pièces utilisées" icone="cube-outline">
        <Field
          label="Ajouter une pièce"
          valeur={recherche}
          onChangeText={setRecherche}
          placeholder="Nom ou référence (exemple : joint de brûleur)"
          editable={modifiable}
          aide="Tapez au moins 2 caractères."
        />
        {filtrees.map((piece) => (
          <Pressable
            key={piece.id}
            onPress={() => ajouterPiece(piece.id)}
            accessibilityRole="button"
            accessibilityLabel={`Ajouter ${piece.designation}`}
            style={({ pressed }) => [styles.resultat, pressed && { opacity: 0.75 }]}
          >
            <View style={styles.resultatTextes}>
              <Text style={[font.body, { color: colors.primary }]}>{piece.designation}</Text>
              <Text style={[font.caption, { color: colors.mutedSmall }]}>
                {piece.reference} · {piece.unite}
              </Text>
            </View>
            <Ionicons name="add-circle" size={28} color={colors.action} />
          </Pressable>
        ))}

        {lignes.length === 0 ? (
          <Text style={[font.meta, { color: colors.mutedSmall }]}>Aucune pièce ajoutée.</Text>
        ) : (
          lignes.map((ligne) => (
            <Card key={ligne.pieceId} style={styles.lignePiece}>
              <View style={styles.resultatTextes}>
                <Text style={[font.body, { color: colors.primary }]}>{ligne.designation}</Text>
                <Text style={[font.caption, { color: colors.mutedSmall }]}>
                  {ligne.reference} · {ligne.unite}
                </Text>
              </View>
              <Stepper
                label={`quantité de ${ligne.designation}`}
                valeur={ligne.quantite}
                onChange={(q) => changerQuantite(ligne.pieceId, q)}
                min={0}
                max={99}
              />
            </Card>
          ))
        )}
      </SectionCard>

      <Text style={[font.caption, { color: colors.mutedSmall, textAlign: 'center' }]}>
        {enregistreLe ? `Brouillon enregistré à ${enregistreLe.toLocaleTimeString('fr-FR').slice(0, 5)}.` : 'Brouillon enregistré automatiquement.'}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phrases: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  phrase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touch.min,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.button,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  phraseTexte: {
    flex: 1,
    color: colors.primary,
  },
  resultat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touch.min,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultatTextes: {
    flex: 1,
    gap: 2,
  },
  lignePiece: {
    gap: spacing.md,
    marginTop: spacing.sm,
    padding: spacing.md,
  },
});
