/**
 * S10 — File de synchronisation (US12, US13).
 * Vocabulaire simple validé avec Daniel : « envois en attente », pas « éléments ».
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

  const reference = (mutation: Mutation) =>
    interventions.find((i) => i.id === mutation.interventionId)?.reference ?? mutation.interventionId;

  return (
    <Screen
      titre="Envois"
      sousTitre={`${enAttente.length} en attente · ${echecs.length} à vérifier`}
      pied={
        <Button
          label={synchronisation ? 'Synchronisation…' : 'Synchroniser maintenant'}
          icone="sync-outline"
          onPress={() => void synchroniser()}
          charge={synchronisation}
          desactive={!enLigne || queue.length === 0}
          aide={!enLigne ? 'Sans réseau, les envois attendent' : 'Envoie tous les éléments en attente'}
        />
      }
    >
      {!enLigne ? (
        <Banner
          ton="attention"
          texte="Pas de réseau. Vos données restent sur le téléphone. Vous pouvez continuer à travailler."
        />
      ) : null}
      {echecs.length > 0 ? (
        <Banner
          ton="erreur"
          texte="Un envoi a échoué. Rien n’est perdu : appuyez sur « Réessayer ». Si cela continue, appelez le bureau."
        />
      ) : null}

      {queue.length === 0 ? (
        <EmptyState
          icone="cloud-done-outline"
          titre="Tout est envoyé"
          message="Aucun envoi en attente. Votre travail est bien arrivé au bureau."
        />
      ) : null}

      {enAttente.length > 0 ? (
        <View style={styles.section}>
          <Text style={[font.subtitle, styles.titreSection]}>En attente d’envoi</Text>
          {enAttente.map((mutation) => (
            <Card key={mutation.id} style={styles.item}>
              <View style={styles.ligne}>
                <Ionicons
                  name={mutation.statut === 'en_cours' ? 'sync-outline' : 'time-outline'}
                  size={24}
                  color={mutation.statut === 'en_cours' ? colors.primary : colors.warningText}
                />
                <View style={styles.textes}>
                  <Text style={[font.bodyStrong, { color: colors.primary }]}>{mutation.label}</Text>
                  <Text style={[font.caption, { color: colors.mutedSmall }]}>
                    {reference(mutation)} · enregistré à {formatHeure(mutation.creeLe)}
                    {mutation.tentatives > 0 ? ` · ${mutation.tentatives} tentative(s)` : ''}
                  </Text>
                  {mutation.derniereErreur ? (
                    <Text style={[font.caption, { color: colors.warningText }]}>{mutation.derniereErreur}</Text>
                  ) : null}
                </View>
              </View>
            </Card>
          ))}
        </View>
      ) : null}

      {echecs.length > 0 ? (
        <View style={styles.section}>
          <Text style={[font.subtitle, styles.titreSection]}>À vérifier</Text>
          {echecs.map((mutation) => (
            <Card key={mutation.id} style={{ ...styles.item, borderColor: colors.danger, borderWidth: 1 }}>
              <View style={styles.ligne}>
                <Ionicons name="alert-circle" size={24} color={colors.danger} />
                <View style={styles.textes}>
                  <Text style={[font.bodyStrong, { color: colors.primary }]}>{mutation.label}</Text>
                  <Text style={[font.caption, { color: colors.mutedSmall }]}>{reference(mutation)}</Text>
                  <Text style={[font.caption, { color: colors.dangerText }]}>
                    {mutation.derniereErreur ?? 'Envoi refusé par le serveur.'}
                  </Text>
                </View>
              </View>
              <Button
                label="Réessayer"
                variante="secondary"
                icone="refresh-outline"
                onPress={() => void relancer(mutation.id)}
                desactive={!enLigne}
                style={styles.bouton}
                aide="Remet cet envoi dans la file"
              />
            </Card>
          ))}
        </View>
      ) : null}

      {derniereSynchro ? (
        <Text style={[font.caption, styles.pied]}>Dernier envoi réussi à {formatHeure(derniereSynchro)}.</Text>
      ) : null}
      <Text style={[font.caption, styles.pied]}>
        Vous pouvez continuer à travailler pendant l’envoi. Rien n’est supprimé tant que le serveur n’a pas répondu.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  titreSection: {
    color: colors.primary,
  },
  item: {
    gap: spacing.md,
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
  bouton: {
    minHeight: 56,
  },
  pied: {
    color: colors.mutedSmall,
    textAlign: 'center',
  },
});
