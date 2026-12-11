/**
 * Onglet Synchronisation — file d'envoi (US12, US13).
 * Trois états : hors ligne (en attente), en cours, échec avec nouvelle tentative.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { useApp } from '../store/AppContext';
import type { Mutation } from '../domain/models';
import { formatHeure } from '../domain/format';
import { colors, font, spacing } from '../theme';

export function SyncQueueScreen() {
  const { queue, interventions, enLigne, synchronisation, synchroniser, relancer, derniereSynchro } = useApp();

  const enAttente = queue.filter((m) => m.statut === 'en_attente' || m.statut === 'en_cours');
  const echecs = queue.filter((m) => m.statut === 'echec');
  const total = queue.length;

  const client = (mutation: Mutation) => {
    const intervention = interventions.find((i) => i.id === mutation.interventionId);
    const nom = intervention?.client?.nom;
    return nom ?? intervention?.reference ?? mutation.interventionId;
  };

  const sousTitre =
    total === 0
      ? 'Tout est envoyé'
      : `${total} élément${total > 1 ? 's' : ''} à envoyer`;

  return (
    <Screen
      titre="Synchronisation"
      sousTitre={sousTitre}
      pied={
        <Button
          label={synchronisation ? 'Synchronisation en cours…' : 'Synchroniser maintenant'}
          icone="sync-outline"
          onPress={() => void synchroniser()}
          charge={synchronisation}
          desactive={!enLigne || queue.length === 0}
          aide={!enLigne ? 'Sans réseau, les envois attendent' : 'Envoie tous les éléments en attente'}
        />
      }
    >
      {!enLigne ? (
        <Banner ton="attention" texte="Hors ligne. L’envoi reprendra tout seul au retour du réseau." />
      ) : null}
      {enLigne && synchronisation ? (
        <Banner
          ton="info"
          texte={`Réseau retrouvé · Synchronisation en cours · ${Math.max(0, total - enAttente.length)} sur ${total}`}
        />
      ) : null}
      {echecs.length > 0 ? (
        <Banner
          ton="erreur"
          texte="Un envoi a échoué. Vos données restent sur le téléphone : appuyez sur « Réessayer maintenant »."
        />
      ) : null}

      {total === 0 ? (
        <EmptyState
          icone="cloud-done-outline"
          titre="Tout est envoyé"
          message="Aucun envoi en attente. Votre travail est bien arrivé au bureau."
        />
      ) : null}

      {enAttente.map((mutation) => (
        <Card key={mutation.id} style={styles.item}>
          <View style={styles.ligne}>
            <Ionicons
              name={mutation.statut === 'en_cours' ? 'sync-outline' : 'time-outline'}
              size={24}
              color={mutation.statut === 'en_cours' ? colors.primary : colors.place}
            />
            <View style={styles.textes}>
              <Text style={[font.bodyStrong, { color: colors.text }]}>
                {client(mutation)} · {mutation.label}
              </Text>
              <Text style={[font.caption, { color: colors.muted }]}>
                Enregistré à {formatHeure(mutation.creeLe)}
                {mutation.tentatives > 0 ? ` · ${mutation.tentatives} tentative(s)` : ''}
              </Text>
              {mutation.derniereErreur ? (
                <Text style={[font.caption, { color: colors.warningText }]}>{mutation.derniereErreur}</Text>
              ) : null}
            </View>
            <Text style={[font.caption, { color: mutation.statut === 'en_cours' ? colors.primary : colors.place }]}>
              {mutation.statut === 'en_cours' ? 'Envoi en cours' : 'En attente'}
            </Text>
          </View>
        </Card>
      ))}

      {echecs.map((mutation) => (
        <Card key={mutation.id} style={[styles.item, styles.echec]}>
          <View style={styles.ligne}>
            <Ionicons name="alert-circle" size={24} color={colors.danger} />
            <View style={styles.textes}>
              <Text style={[font.bodyStrong, { color: colors.text }]}>
                {client(mutation)} · {mutation.label}
              </Text>
              <Text style={[font.caption, { color: colors.dangerText }]}>
                {mutation.derniereErreur ?? 'Envoi refusé par le serveur.'}
              </Text>
            </View>
            <Text style={[font.caption, { color: colors.dangerText }]}>Échec</Text>
          </View>
          <Button
            label="Réessayer maintenant"
            variante="secondary"
            icone="refresh-outline"
            onPress={() => void relancer(mutation.id)}
            desactive={!enLigne}
            aide="Remet cet envoi dans la file"
          />
        </Card>
      ))}

      <Text style={[font.caption, styles.pied]}>Vous pouvez quitter cet écran, l’envoi continue.</Text>
      <Text style={[font.caption, styles.pied]}>
        Vos données restent sur ce téléphone tant qu’elles ne sont pas envoyées.
      </Text>
      {derniereSynchro ? (
        <Text style={[font.caption, styles.pied]}>
          Dernière synchronisation réussie : {formatHeure(derniereSynchro)}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: {
    gap: spacing.md,
  },
  echec: {
    borderColor: colors.danger,
    borderWidth: 1,
  },
  ligne: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  textes: {
    flex: 1,
    gap: 2,
  },
  pied: {
    color: colors.muted,
    textAlign: 'center',
  },
});
