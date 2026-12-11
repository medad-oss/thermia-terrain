/**
 * Onglet Synchronisation — maquette HTML : une liste de cartes, capsule « En attente »,
 * note de dernière synchronisation et bouton « Réessayer » dans le pied.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Button } from '../components/Button';
import { Banner } from '../components/Banner';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { EnAttenteBadge } from '../components/StatusBadge';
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
    return intervention?.client?.nom ?? intervention?.reference ?? mutation.interventionId;
  };

  const sousTitre = total === 0 ? 'Tout est envoyé' : `${total} élément${total > 1 ? 's' : ''} à envoyer`;

  return (
    <Screen
      titre="Synchronisation"
      sousTitre={sousTitre}
      raccourcis={false}
      pied={
        <>
          <Text style={[font.caption, styles.pied]}>
            {derniereSynchro
              ? `Dernière synchronisation réussie : ${formatHeure(derniereSynchro)}`
              : 'Aucune synchronisation réussie pour l’instant.'}
          </Text>
          <Button
            label={synchronisation ? 'Synchronisation en cours…' : 'Réessayer'}
            variante="secondary"
            onPress={() => void synchroniser()}
            charge={synchronisation}
            desactive={!enLigne || total === 0}
          />
        </>
      }
    >
      {!enLigne ? <Banner ton="attention" texte="Hors ligne. L’envoi reprendra tout seul au retour du réseau." /> : null}
      {echecs.length > 0 ? (
        <Banner ton="erreur" texte="Un envoi a échoué. Vos données restent sur le téléphone." />
      ) : null}
      {total === 0 ? (
        <EmptyState
          icone="cloud-done-outline"
          titre="Tout est envoyé"
          message="Aucun envoi en attente. Votre travail est bien arrivé au bureau."
        />
      ) : null}

      {enAttente.map((mutation) => (
        <Card key={mutation.id} style={styles.carte}>
          <View style={styles.textes}>
            <Text style={[font.meta, { color: colors.text, fontWeight: '700' }]}>
              {client(mutation)} · {mutation.label}
            </Text>
            <Text style={[font.caption, { color: colors.muted, marginTop: 5 }]}>
              Enregistré à {formatHeure(mutation.creeLe)}
              {mutation.tentatives > 0 ? ` · ${mutation.tentatives} tentative(s)` : ''}
            </Text>
            {mutation.derniereErreur ? (
              <Text style={[font.caption, { color: colors.muted, marginTop: 2 }]}>{mutation.derniereErreur}</Text>
            ) : null}
          </View>
          {mutation.statut === 'en_cours' ? (
            <Text style={[font.caption, { color: colors.primary }]}>Envoi en cours</Text>
          ) : (
            <EnAttenteBadge nombre={enAttente.length} />
          )}
        </Card>
      ))}

      {echecs.map((mutation) => (
        <Card key={mutation.id} style={styles.carte}>
          <View style={styles.textes}>
            <Text style={[font.meta, { color: colors.text, fontWeight: '700' }]}>
              {client(mutation)} · {mutation.label}
            </Text>
            <Text style={[font.caption, { color: colors.muted, marginTop: 5 }]}>
              {mutation.derniereErreur ?? 'Envoi refusé par le serveur.'}
            </Text>
          </View>
          <Button
            label="Réessayer"
            variante="ghost"
            onPress={() => void relancer(mutation.id)}
            desactive={!enLigne}
            style={styles.bouton}
          />
        </Card>
      ))}

      <Text style={[font.caption, styles.pied]}>Vos données restent sur ce téléphone tant qu’elles ne sont pas envoyées.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  textes: {
    flex: 1,
  },
  bouton: {
    minHeight: 40,
    paddingHorizontal: spacing.sm,
  },
  pied: {
    color: colors.muted,
    textAlign: 'center',
  },
});
