# 05 — Diagramme d'états-transitions : cycle de vie d'une intervention

> Étape 3 · Thermia Terrain
> Source PlantUML : [`05-diagramme-etats-transitions.puml`](./05-diagramme-etats-transitions.puml)
> Implémentation : `mobile/src/domain/statuts.ts` (transitions autorisées) et `rules.ts` (gardes).

## 1. Diagramme (Mermaid)

```mermaid
stateDiagram-v2
  [*] --> planifiee : Création et affectation<br/>planificateur / back-office
  planifiee --> en_route : Je pars<br/>garde : technicien affecté<br/>horodatage + SMS simulé
  en_route --> sur_place : Sur place<br/>garde : statut en_route<br/>horodatage arrivée
  sur_place --> terminee : Clôturer<br/>garde : CR ≥ 10 car. + durée + signature (ou refus)
  sur_place --> client_absent : Client absent<br/>garde : motif + commentaire
  en_route --> client_absent : Client absent<br/>garde : constat à l'arrivée
  client_absent --> planifiee : Replanification<br/>back-office uniquement
  client_absent --> [*] : Annulation<br/>back-office uniquement
  terminee --> [*]

  note right of terminee
    État final côté technicien (RG01).
    Seul le back-office peut réouvrir.
  end note
  note right of client_absent
    Le technicien signale, le planificateur replanifie
    depuis le back-office (hors application).
  end note
```

## 2. États

| État | Couleur UI | Signification | Modifiable par le technicien ? |
| --- | --- | --- | --- |
| `planifiee` | Bleu nuit | Créée et affectée, pas encore commencée. | Oui (départ, absence) |
| `en_route` | Orange | Le technicien a quitté son point précédent, client prévenu (SMS simulé). | Oui (arrivée, absence) |
| `sur_place` | Orange foncé | Arrivée horodatée sur le site. | Oui (clôture, absence) |
| `terminee` | Vert | Bon signé, compte rendu et photos enregistrés. | **Non — état final (RG01)** |
| `client_absent` | Rouge | Passage constaté, intervention impossible, motif et commentaire enregistrés (photo recommandée). | Non : seule la replanification back-office en sort |

## 3. Table des transitions (événement / garde / action / règle)

| # | Source | Événement | Garde | Action | RG |
| --- | --- | --- | --- | --- | --- |
| T1 | *(initial)* | Création par le planificateur | client, adresse et technicien renseignés | Statut `planifiee`, référence attribuée ; l'appli mobile ne crée rien | RG03 |
| T2 | `planifiee` | « Je pars » | intervention affectée au technicien connecté ; statut = `planifiee` | Horodatage local du départ (RG08) ; statut `en_route` écrit localement puis envoyé à l'API ; notification client simulée une seule fois | RG04, RG08, RG13, RG09 |
| T3 | `en_route` | « Sur place » | statut = `en_route` | Horodatage d'arrivée ; statut `sur_place` | RG04, RG08 |
| T4 | `sur_place` | « Clôturer » | travaux réalisés ≥ 10 caractères et durée > 0 ; signature présente ou refus motivé ; `clientMutationId` généré. Les photos ne bloquent pas (RG16 : 10 max) | `dureeReelleMin` calculée ; statut `terminee` ; entrée `FileSynchronisation` (cloture) | RG05, RG06, RG09 |
| T5 | `sur_place` | « Client absent » | motif obligatoire ; commentaire ≥ 5 caractères ; photo recommandée | Statut `client_absent` ; écriture en file ; le planificateur replanifie côté back-office | RG07, RG09 |
| T6 | `en_route` | « Client absent » | motif + commentaire | Même traitement que T5, depuis le statut `en_route` (le technicien constate l'absence avant de « pointer ») | RG07, RG09 |
| T7 | `client_absent` | Replanification | acteur back-office uniquement | Nouvelle date/créneau ; statut `planifiee` ; l'historique du passage est conservé | hors application (back-office) |
| T8 | `client_absent` | Annulation | back-office uniquement | État final ; dossier conservé selon la politique RGPD (ENF) | conservation documentée (ENF) |
| T9 | `terminee` | — | aucune transition possible depuis l'appli mobile | refus de l'action, message « intervention clôturée » | **RG01** |
| T10 | `terminee` | Réouverture | back-office uniquement, motif obligatoire | Statut `planifiee`, nouvelle version (`version` + 1) | RG01 |

## 4. Transitions interdites (à tester)

| Transition refusée | Raison |
| --- | --- |
| `planifiee → sur_place` | Saut d'étape interdit par RG04 : le départ (« en route », RG13) puis l'arrivée horodatée (RG08) sont obligatoires. |
| `planifiee → terminee` | Clôture sans arrivée ni compte rendu. |
| `en_route → planifiee` | Retour en arrière côté technicien : seul le back-office peut replanifier. |
| `sur_place → en_route` | Double horodatage, incohérence de durée. |
| `terminee → sur_place` | Modification après clôture (RG01). |
| `client_absent → terminee` | Une absence n'est pas une intervention réalisée. |

## 5. Implémentation prévue

```ts
// mobile/src/domain/statuts.ts (extrait)
export type StatutIntervention =
  | 'planifiee' | 'en_route' | 'sur_place' | 'terminee' | 'client_absent';

export const TRANSITIONS: Record<StatutIntervention, StatutIntervention[]> = {
  planifiee:    ['en_route', 'client_absent'],
  en_route:     ['sur_place', 'client_absent'],
  sur_place:    ['terminee', 'client_absent'],
  terminee:     [],              // RG01 : état final côté technicien
  client_absent: [],             // replanification = back-office
};
```

## 6. Cohérence avec la maquette

- Chaque statut a une **pastille de couleur** et un **libellé texte** (accessibilité : ne pas coder l'information par la couleur seule).
- Le bouton d'action principal de la fiche change avec l'état : « Je pars » → « Sur place » → « Terminer l'intervention ».
- L'état `terminee` affiche un bandeau vert « Intervention clôturée » et masque tous les champs de saisie (RG01).
- L'état `client_absent` affiche un bandeau rouge et renvoie vers l'écran « Client absent » pour le motif, le commentaire et la photo recommandée.
