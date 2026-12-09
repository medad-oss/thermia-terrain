# 03 — Diagramme d'activité : le parcours terrain

> Étape 3 · Thermia Terrain
> Source PlantUML : [`03-diagramme-activite.puml`](./03-diagramme-activite.puml)
> Couloirs : **Technicien · Application mobile · Stockage local (AsyncStorage) · API back-office**
> L'application et le stockage local sont regroupés ci-dessous pour rester lisible ; le PlantUML les distingue.

## 1. Diagramme (Mermaid)

```mermaid
flowchart TD
  START(["Début : le technicien ouvre l'appli"]) --> AUTH{"Déjà connecté et jeton valide ?"}
  AUTH -- "non" --> LOGIN["Saisie identifiant + code PIN"]
  LOGIN --> CHECK{"PIN correct ?"}
  CHECK -- "non" --> ERRLOG["Message d'erreur, nouvelle tentative"]
  ERRLOG --> LOGIN
  CHECK -- "oui" --> LOAD["Charger le cache local<br/>therma.interventions.cache"]
  AUTH -- "oui" --> LOAD

  LOAD --> NET{"Réseau ?"}
  NET -- "oui" --> APILIST["API GET /interventions<br/>technicienId + date"]
  APILIST --> LIST["Liste des interventions du jour"]
  NET -- "non" --> OFFLINE["Bandeau Hors ligne<br/>liste issue du cache"]
  OFFLINE --> LIST

  LIST --> OPEN["Ouvrir la fiche intervention"]
  OPEN --> STATE{"Statut = planifiee ?"}
  STATE -- "non" --> BLOCK["Message : intervention déjà clôturée<br/>RG01 - fin"]
  STATE -- "oui" --> GO["Technicien : Je pars"]

  GO --> SA["statut := en_route<br/>écriture locale"]
  SA --> SMS["Appel SMS simulé<br/>US04 - RG13"]
  SMS --> ROUTE{"Réseau ?"}
  ROUTE -- "oui" --> PATCH["API PATCH statut en_route"]
  ROUTE -- "non" --> QUEUE1["File de synchronisation : update"]
  PATCH --> ARRIVE["Sur place : statut := sur_place<br/>RG04"]
  QUEUE1 --> ARRIVE

  ARRIVE --> PRESENT{"Client présent ?"}
  PRESENT -- "non" --> ABSENT["Motif + commentaire<br/>photo recommandée - statut := client_absent - RG07"]
  ABSENT --> QUEUE2["Écriture en file"]
  QUEUE2 --> ENDABS(["Fin pour aujourd'hui<br/>replanification par le planificateur"])

  PRESENT -- "oui" --> PHOTOS["Photos avant et après<br/>stockage therma.photos"]
  PHOTOS --> REPORT["Saisie compte rendu<br/>et pièces utilisées"]
  REPORT --> R1{"Travaux >= 10 caractères<br/>et durée > 0 ?"}
  R1 -- "non" --> REPORT
  R1 -- "oui" --> SIGN["Signature client à l'écran"]

  SIGN --> S1{"Signature obtenue ?"}
  S1 -- "non" --> REFUS{"Client refuse ?"}
  REFUS -- "non" --> SIGN
  REFUS -- "oui" --> REFUSOK["Refus motivé enregistré<br/>RG06"]
  REFUSOK --> RECAP["Récapitulatif et validation"]
  S1 -- "oui" --> RECAP

  RECAP --> CLOSE["statut := terminee<br/>écriture locale + clientMutationId"]
  CLOSE --> SYNC{"Réseau ?"}
  SYNC -- "oui" --> PUT["API POST /sync<br/>mutation cloture"]
  PUT --> RES{"Réponse 200 (ou duplicate) ?"}
  RES -- "oui" --> OK["File : envoyée"]
  RES -- "non" --> RETRY["tentatives + 1 avec backoff"]
  RETRY --> MAX{"3 tentatives ?"}
  MAX -- "non" --> PUT
  MAX -- "oui" --> FAIL["File : échec puis quarantaine<br/>alerte sur l'écran de synchronisation"]
  SYNC -- "non" --> PENDING["File : en attente<br/>badge En attente"]

  OK --> NEXT{"Autres interventions ?"}
  FAIL --> NEXT
  PENDING --> NEXT
  NEXT -- "oui" --> LIST
  NEXT -- "non" --> SYNCSCREEN(["Écran File de synchronisation - fin"])
```

## 2. Lecture du parcours

| Étape | Couloir | Événement clé | Règle |
| --- | --- | --- | --- |
| Ouverture | Technicien / App | Connexion ou session locale | RG14 (jeton 12 h), RG02 (données filtrées) |
| Liste du jour | App / API | Lecture cache puis réseau | US11 (cache local), RG02 |
| Départ | App | `planifiee → en_route` | RG04 (transition), RG13 (SMS simulé une fois) |
| Arrivée | App | `en_route → sur_place` | RG04 (transition), RG08 (horodatage) |
| Client absent | App | `sur_place → client_absent` | RG07 (motif + commentaire, photo recommandée) |
| Compte rendu | App | validation locale | RG05 (≥ 10 caractères + durée réelle) |
| Photos | App / stockage | persistance privée | RG16 (10 photos, dossier privé) |
| Signature | Client | signature à l'écran | RG06 (signature ou refus motivé) |
| Clôture | App / stockage | `sur_place → terminee` | RG01 (état final), RG04 (transition), RG09 (idempotence) |
| Synchronisation | App / API | envoi de la file | RG09 (pas de doublon), RG10 (FIFO, 3 tentatives) |

## 3. Branches obligatoires du diagramme

| Branche demandée | Où elle apparaît | Ce qu'elle montre |
| --- | --- | --- |
| **Client absent** | `PRESENT -- non` | Statut `client_absent`, motif + commentaire (photo recommandée, RG07), sortie du parcours du jour. |
| **Hors ligne** | `NET -- non`, `ROUTE -- non`, `SYNC -- non` | Lecture du cache, écritures en file, aucun blocage du technicien. |
| **Signature manquante** | `S1 -- non` et `REFUS` | Retour à la signature, ou refus motivé qui autorise la clôture (RG06). |
| **Échec de synchronisation** | `RES -- non` et `MAX` | 3 tentatives, puis statut `echec` visible dans la file (RG10). |

## 4. Décisions de conception

- **Aucune étape bloquante à cause du réseau.** Le réseau n'apparaît jamais comme une condition d'arrêt : il ne change que le chemin d'écriture (directe ou file).
- **Les validations sont locales d'abord.** Un compte rendu trop court, une durée nulle ou une signature manquante sont refusés par l'application, sans appel serveur (RG05, RG06). Les photos, elles, ne bloquent pas (revue client #5).
- **L'échec de synchronisation ne perd pas la donnée.** L'intervention reste marquée « terminée localement » et la file garde le payload pour un rejeu manuel (US13, RG10).
