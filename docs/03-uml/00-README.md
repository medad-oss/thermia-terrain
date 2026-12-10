# Étape 3 — Diagrammes UML · Thermia Terrain

Sources des diagrammes du MVP, versionnées avec le projet (PlantUML + Mermaid).
Chaque diagramme est cohérent avec la maquette (`docs/02-maquette 10-12-2026/`) et le backlog (`docs/01-analyse/`).

| Fichier | Diagramme | Ce qu'il montre |
| --- | --- | --- |
| [`01-cas-utilisation.md`](./01-cas-utilisation.md) / [`.puml`](./01-cas-utilisation.puml) | Cas d'utilisation | 5 acteurs, 16 cas du MVP, `include` et `extend` justifiés, périmètre in/out. |
| [`02-fiches-descriptives-cas.md`](./02-fiches-descriptives-cas.md) | Fiches descriptives | « Clôturer une intervention » et « Synchroniser les données » : pré/postconditions, scénarios, variantes, exceptions, RG. |
| [`03-diagramme-activite.md`](./03-diagramme-activite.md) / [`.puml`](./03-diagramme-activite.puml) | Activité | Parcours terrain en 4 couloirs, branches client absent / hors ligne / signature manquante / échec de synchro. |
| [`04-diagramme-classes.md`](./04-diagramme-classes.md) / [`.puml`](./04-diagramme-classes.puml) | Classes | 13 entités, 5 énumérations, multiplicités, glossaire et notes de conception. |
| [`05-diagramme-etats-transitions.md`](./05-diagramme-etats-transitions.md) / [`.puml`](./05-diagramme-etats-transitions.puml) | États-transitions | 5 statuts, 10 transitions, gardes, actions, transitions interdites. |
| [`06-diagramme-sequence.md`](./06-diagramme-sequence.md) / [`.puml`](./06-diagramme-sequence.puml) | Séquence | Clôture hors ligne puis synchronisation : cache local, file `therma.sync.queue`, `POST /sync`, idempotence, 3 tentatives, photos et signature en base64. |
| [`07-coherence-conception-code.md`](./07-coherence-conception-code.md) | Traçabilité | US01 → US16 vers écran, cas d'utilisation, règle et fichier React Native ; écarts assumés. |

## Conventions

- **Statuts** : `planifiee`, `en_route`, `sur_place`, `terminee`, `client_absent`.
- **Clés locales (AsyncStorage)** : `therma.session`, `therma.interventions.cache`, `therma.pieces.cache`, `therma.sync.queue`, `therma.draft.<id>`, `therma.login.attempts`, `therma.last.sync`.
- **API** : json-server sur `http://localhost:3000`. Routes utilisées : `POST /auth/login`, `GET /journee?date=`, `GET /interventions/:id`, `GET /pieces`, `POST /sync`, `GET /health`.
- **Écritures** : un seul endpoint `POST /sync`, qui reçoit un lot de mutations typées (`statut`, `photo`, `signature`, `cloture`, `client_absent`) et répond un résultat par mutation (`200`, `409`, `4xx`).
- **Rendu des PlantUML** : `plantuml -tsvg docs/03-uml/*.puml`, ou l'extension PlantUML de VS Code, ou [plantuml.com/plantuml](https://www.plantuml.com/plantuml/uml/).
- Les versions Mermaid sont incluses dans les `.md` pour une lecture directe sur GitHub.

## Légende des règles de gestion

Référence unique : `docs/01-analyse/05-regles-de-gestion.md`.

- **RG01** — une intervention terminée n'est plus modifiable par le technicien.
- **RG02** — seul le technicien affecté peut consulter et modifier une intervention.
- **RG03** — le technicien ne crée ni ne supprime d'intervention.
- **RG04** — seules les transitions de statut listées sont autorisées.
- **RG05** — la clôture exige des travaux réalisés ≥ 10 caractères et une durée réelle > 0.
- **RG06** — la clôture exige une signature, ou un refus motivé (nom + motif ≥ 10 caractères).
- **RG07** — « Client absent » exige un motif et un commentaire ≥ 5 caractères ; la photo de la porte est recommandée.
- **RG08** — chaque changement de statut est horodaté côté téléphone, puis réconcilié avec l'heure serveur.
- **RG09** — chaque mutation porte un `clientMutationId` unique : la rejouer ne crée pas de doublon.
- **RG10** — file traitée en FIFO, 3 tentatives sur erreur réseau, quarantaine sur erreur métier sans bloquer la suite.
- **RG11** — pièces issues du catalogue, quantité entière de 1 à 99, prix ni modifiable ni affiché.
- **RG12** — un seul compte rendu par intervention, modifiable jusqu'à la clôture.
- **RG13** — « En route » déclenche une notification client simulée, une seule fois par intervention.
- **RG14** — le jeton de session expire au bout de 12 heures.
- **RG15** — après 5 codes PIN erronés, le compte est verrouillé 5 minutes.
- **RG16** — photos dans l'espace privé de l'application, 10 maximum, purgées 7 jours après synchronisation.

## Note de cohérence

Les diagrammes 04 et 06 ont été réalignés sur cette légende et sur le code livré (`mobile/`) : `clientMutationId` est porté par la mutation (RG09), les tentatives et la quarantaine relèvent de RG10, les pièces de RG11, l'unicité du compte rendu de RG12.
