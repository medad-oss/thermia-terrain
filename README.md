# Thermia Terrain — application mobile des techniciens

Application React Native (Expo, TypeScript) pour les 28 techniciens de **Thermia Services** (PME de Seine-Saint-Denis, chauffage / pompes à chaleur / climatisation). Le technicien consulte sa journée, fait avancer le statut de chaque intervention, saisit son compte rendu, ajoute des pièces et des photos, fait signer le client — **même sans réseau** — puis clôture. Le back-office des planificateurs est simulé par une API factice.

Ce dépôt contient les quatre étapes du cas pratique CDA :

| Étape | Livrable | Emplacement |
| --- | --- | --- |
| 1 — Analyse | questions d'entretien, compte rendu, personas, backlog (16 US), 16 règles de gestion, exigences non fonctionnelles | [`docs/01-analyse/`](docs/01-analyse/) |
| 2 — Maquette | arborescence et parcours, charte, wireframes, maquette cliquable 390 × 844, revue client | [`docs/02-maquette 10-12-2026/`](docs/02-maquette%2010-12-2026/) |
| 3 — UML | cas d'utilisation, 2 fiches, activité, classes, états-transitions, séquence, traçabilité | [`docs/03-uml/`](docs/03-uml/) |
| 4 — Développement | application Expo + API json-server + tests | [`mobile/`](mobile/) · [`api/`](api/) |

---

## 1. Démarrage rapide

Prérequis : **Node 20+**, npm, l'application **Expo Go** sur le téléphone (Android ou iOS), et le téléphone sur le même réseau Wi-Fi que l'ordinateur.

### 1.1 API factice

```bash
cd api
npm install
npm start
```

L'API écoute sur `http://127.0.0.1:3000` (port modifiable avec `THERMIA_API_PORT`). Elle écoute aussi sur le réseau local (`0.0.0.0`, adresse modifiable avec `THERMIA_API_HOST`) : c'est indispensable pour que le téléphone la joigne. Au démarrage, elle affiche ses adresses locales, par exemple `http://192.168.1.25:3000`. Les dates du jeu de données sont **relatives au jour de lancement** : les interventions sont toujours « aujourd'hui », hier ou demain. Les données sont en mémoire : un redémarrage remet le jeu de démonstration à zéro.

Comptes de démonstration (matricule / code PIN) :

| Matricule | Technicien | Code PIN | Journée |
| --- | --- | --- | --- |
| `T-018` | Daniel Moreau | `1842` | 6 interventions aujourd'hui |
| `T-027` | Yanis Belkacem | `2718` | 3 interventions |
| `T-004` | Sophie Renard | `4004` | 2 interventions |
| `T-031` | Marc Lefeuvre | `3131` | 1 intervention |

Vérification rapide : `curl http://127.0.0.1:3000/health`.

### 1.2 Application mobile

```bash
cd mobile
npm install
npx expo start
```

Puis scanner le QR code avec Expo Go. L'application déduit l'adresse de l'API depuis le serveur Expo (même machine). Si le téléphone ne la trouve pas, forcer l'URL :

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.25:3000 npx expo start
```

Notes :
- **Émulateur Android** : l'URL par défaut est `http://10.0.2.2:3000`.
- **iOS Simulator** (macOS) : `http://127.0.0.1:3000`.
- La **première connexion nécessite le réseau** (le jeton vient de l'API). Ensuite, la journée et les saisies restent disponibles hors ligne.
- La signature tactile utilise `react-native-signature-canvas`. Sur le **web**, un bouton « signature de démonstration » remplace le pad (pas de WebView).
- **Connexion refusée sur le téléphone** : la ligne `Serveur : …` en bas de l'écran de connexion doit afficher l'adresse du poste sur le Wi-Fi (`http://192.168.x.x:3000`), jamais `127.0.0.1` ni `10.0.2.2`. Vérifier que l'API tourne et que le téléphone est sur le même réseau, puis forcer l'URL avec `EXPO_PUBLIC_API_URL`.

### 1.3 Tests

```bash
cd mobile
npm run typecheck   # TypeScript strict, 0 erreur
npm test            # 29 tests unitaires (domaine et file de synchronisation)
```

Le parcours complet de l'API (connexion, journées, règles de gestion, idempotence, clôture) a été vérifié avec un script de bout en bout (18 contrôles) : voir la section « Ce qui a été vérifié ».

---

## 2. Architecture

```
mobile/
├─ App.tsx                     fournisseurs (safe-area, contexte) + navigation
├─ src/
│  ├─ navigation/              RootNavigator, types de routes
│  ├─ screens/                 un écran = un fichier (S1 → S11)
│  ├─ components/              composants réutilisables (Button, Screen, StatusBadge…)
│  ├─ domain/                  modèles, statuts, règles RG, formatage, file (logique pure)
│  ├─ services/                API, stockage, auth, photos, notifications, sync
│  └─ store/AppContext.tsx     état global : session, journée, file, connectivité
api/
├─ server.js                   json-server + middlewares métier (/auth, /journee, /sync)
├─ db.json                     18 interventions, 12 clients, 12 pièces, 4 techniciens
└─ seed/signature-demo.png     signature du jeu de démonstration
docs/                          étapes 1 à 3 (sources PlantUML et Mermaid versionnées)
```

Principes respectés :
- **Séparation écrans / composants / services d'accès aux données** : aucun écran ne fait de `fetch` ni d'`AsyncStorage`.
- **Domaine sans dépendance React Native** : `domain/` est testable dans Node (29 tests).
- **Hors ligne d'abord** : on écrit en local, on empile une mutation, on envoie si le réseau est là.
- **Une seule source de vérité pour le thème** : `src/theme/index.ts` reprend la maquette HTML (fond crème, boutons pilule, cartes rayon 20).

---

## 3. Fonctionnalités par palier

| Palier | Contenu | État | Où |
| --- | --- | --- | --- |
| 1 | Projet Expo + TypeScript, navigation, écrans fidèles à la maquette | **Fait** | `App.tsx`, `src/navigation/`, `src/screens/`, `src/components/` |
| 2 | Liste et fiche branchées sur l'API, changement de statut, connexion | **Fait** | `services/api.ts`, `store/AppContext.tsx`, `TodayScreen`, `InterventionDetailScreen` |
| 3 | Compte rendu, pièces, photos, signature, récapitulatif | **Fait** | `ReportScreen`, `PhotoScreen`, `SignatureScreen`, `RecapScreen` |
| 4 | Hors ligne + file de synchronisation, conflits, réessai | **Fait** | `domain/file.ts`, `services/sync.ts`, `SyncQueueScreen`, `OfflineBanner` |
| 5 | Jeton (bonus demandé), tests unitaires, accessibilité vérifiée | **Fait pour le jeton et les tests** ; accessibilité appliquée dans le code, non testée avec un lecteur d'écran | `services/auth.ts`, `domain/__tests__/`, charte appliquée |

Écrans livrés : connexion, liste du jour (avec états vide / hors ligne / erreur), calendrier des jours à venir, SOS (planificateur de garde), fiche intervention, compte rendu & pièces, photos, signature (et refus motivé), récapitulatif, clôture réussie, client absent, file de synchronisation, compte, aide.

### 3.1 Mode hors ligne

1. Chaque action (statut, photo, signature, clôture, client absent) écrit **d'abord** dans `AsyncStorage` (`therma.interventions.cache`, `therma.draft.<id>`), puis crée une mutation dans `therma.sync.queue` (RG09).
2. Si le réseau est présent, la file part immédiatement ; sinon elle attend. Un bandeau ambre permanent indique l'état (jamais fermable, validé en revue).
3. Au retour du réseau (`@react-native-community/netinfo`), la file est rejouée dans l'ordre (RG10) : 3 tentatives avec backoff pour les erreurs réseau / 5xx ; erreur métier (400, 403, 404, 409) → quarantaine « À vérifier » avec bouton « Réessayer », sans bloquer les envois suivants.
4. Chaque mutation porte un `clientMutationId` : rejouer un envoi déjà reçu renvoie `duplicate: true` sans créer de doublon (RG09). Un `PUT` sur une intervention terminée renvoie `409` (RG01).

### 3.2 Barre de navigation du bas

Cinq rubriques, présentes sur tous les écrans connectés (`src/navigation/RootNavigator.tsx`, `@react-navigation/bottom-tabs`) :

| Onglet | Contenu | Écran |
| --- | --- | --- |
| Accueil | interventions du jour | `TodayScreen`, puis la fiche et tout le parcours de clôture |
| Calendrier | interventions des jours à venir | `CalendrierScreen` (`GET /planning`) |
| SOS | joindre le planificateur (client absent, panne) | `SosScreen` (`GET /planificateur`, mutation `sos`) |
| Synchronisation | dossiers en attente d'envoi, pastille du nombre | `SyncQueueScreen` |
| Compte | identité, réseau, envois, aide, déconnexion | `CompteScreen`, `HelpScreen` |

Chaque onglet garde sa propre pile : la fiche d'une intervention s'ouvre depuis Accueil **ou** depuis Calendrier, et la barre du bas reste visible.

Parcours de clôture en cinq étapes numérotées (`components/Etape.tsx`) : photo avant → compte rendu → photo après → signature → récapitulatif. Le bandeau « Étape N sur 5 » et la barre de progression suivent les maquettes.

Nouveautés fonctionnelles apportées avec les maquettes :

- **Équipe** : un technicien responsable et des assistants sont affichés sur la fiche (`equipe` dans `models.ts`, enrichi par l'API).
- **2 photos obligatoires** : une photo « avant » et une photo « après ». `validatePhotos` bloque « Continuer » et la clôture (`RecapScreen`) tant qu'il en manque une.
- **SOS** : message + position envoyés **une seule fois** au planificateur (`services/localisation.ts`). Aucun suivi en continu. Hors ligne, le message rejoint la file de synchronisation.
- **Client absent** : l'écran renvoie vers le planificateur, qui prend l'intervention en charge et fixe un nouveau rendez-vous.

---

## 4. Conception → code : correspondance

| Écran maquette | Route | Écran React Native |
| --- | --- | --- |
| S1 Connexion | `Login` | `LoginScreen.tsx` |
| S2 Liste du jour | `Today` | `TodayScreen.tsx` |
| S3 Fiche intervention | `Intervention` | `InterventionDetailScreen.tsx` |
| S4 Client absent | `ClientAbsent` | `ClientAbsentScreen.tsx` |
| Étape 1 — Photo avant | `Photos` (`type: 'avant'`) | `PhotoScreen.tsx` |
| Étape 2 — Compte rendu | `Report` | `ReportScreen.tsx` |
| Étape 3 — Photo après | `Photos` (`type: 'apres'`) | `PhotoScreen.tsx` |
| Étape 4 — Signature | `Signature` | `SignatureScreen.tsx` |
| Étape 5 — Récapitulatif | `Recap` | `RecapScreen.tsx` |
| S9 Clôture réussie | `Success` | `SuccessScreen.tsx` |
| S10 File de synchronisation | `SyncQueue` | `SyncQueueScreen.tsx` |
| S11 Aide | `Help` | `HelpScreen.tsx` |
| Calendrier (onglet) | `Calendrier` | `CalendrierScreen.tsx` |
| SOS (onglet) | `SOS` | `SosScreen.tsx` |
| Synchronisation (onglet) | `Synchronisation` | `SyncQueueScreen.tsx` |
| Compte (onglet) | `Compte` | `CompteScreen.tsx` |

Règles de gestion et fichiers qui les appliquent :

| Règle | Application dans le code |
| --- | --- |
| RG01 terminée non modifiable | `domain/statuts.ts` (`isModifiable`), API (`409`) |
| RG02 accès limité au technicien | `AppContext` (filtrage), API (`403`) |
| RG03 pas de création | aucune route de création, API (`405`) |
| RG04 transitions autorisées | `domain/statuts.ts` (`TRANSITIONS`), API (même table) |
| RG05 compte rendu ≥ 10 caractères + durée | `domain/rules.ts` (`validateCloture`, `isReportValid`) |
| RG06 signature ou refus motivé | `domain/rules.ts`, `SignatureScreen` |
| RG07 client absent : motif + commentaire | `domain/rules.ts`, `ClientAbsentScreen` |
| RG08 horodatage local + serveur | `historique` dans `models.ts`, `server.js` |
| RG09 idempotence | `domain/file.ts` (`clientMutationId`), `/sync` |
| RG10 FIFO, 3 essais, quarantaine | `domain/file.ts` (`traiterFile`), testé |
| RG11 pièces du catalogue | `domain/rules.ts` (`validateQuantite`), `ReportScreen` |
| RG12 un seul compte rendu | `ReportScreen` (brouillon unique), `RecapScreen` |
| RG13 notification simulée une fois | `services/notifications.ts`, drapeau `notificationEnvoyee` |
| RG14 jeton 12 h | `services/auth.ts` |
| RG15 verrouillage 5 min / 5 essais | `services/auth.ts` |
| RG16 photos privées, 10 max | `services/photos.ts` |
| 2 photos obligatoires (avant / après) | `domain/rules.ts` (`validatePhotos`), `PhotoScreen`, `RecapScreen` |
| Pas de suivi de position en continu | `services/localisation.ts` (une seule lecture), mutation `sos` |

Le détail complet (US → écran → cas d'utilisation → règle → fichier) est dans [`docs/03-uml/07-coherence-conception-code.md`](docs/03-uml/07-coherence-conception-code.md).

---

## 5. API factice

| Méthode | Chemin | Rôle |
| --- | --- | --- |
| `POST` | `/auth/login` | matricule + code PIN → jeton 12 h (HMAC) + technicien |
| `GET` | `/journee?date=AAAA-MM-JJ` | interventions du technicien connecté (jointure client / adresse / équipement / signature / photos) + catalogue de pièces |
| `GET` | `/planning?depuis=AAAA-MM-JJ` | interventions du technicien après cette date (onglet Calendrier) |
| `GET` | `/planificateur` | planificateur de garde : nom et téléphone (onglet SOS) |
| `GET` | `/interventions/:id` | fiche complète (403 si autre technicien) |
| `GET` | `/pieces` | catalogue des pièces |
| `POST` | `/sync` | lot de mutations idempotentes (`statut`, `photo`, `signature`, `cloture`, `client_absent`, `sos`) → un résultat par mutation |
| `GET` | `/health` | état du serveur |

`POST /interventions` renvoie volontairement `405` : la création est réservée au back-office (RG03). Les SMS sont **simulés** : l'appel est journalisé (`/notifications`) mais aucun message réel n'est envoyé.

---

## 6. Écarts assumés entre la conception et le code

| Écart | Raison | Impact |
| --- | --- | --- |
| **Figma n'était pas disponible** : la maquette haute fidélité livrée est un prototype HTML/CSS cliquable au format 390 × 844 | outil indisponible dans l'environnement de travail | Aucun sur le code : la charte et les écrans sont identiques ; le prototype se recopie dans Figma |
| Photos envoyées en **base64** avec la mutation, pas dans un stockage objet | json-server ne gère pas les fichiers | Payload plus lourd (qualité 35 %) ; suffisant pour la démonstration |
| La file envoie **une mutation par appel** `/sync` | permet un résultat et un message d'erreur par élément | Plus de requêtes qu'un envoi groupé ; la logique de lot existe côté API |
| Les données de l'API sont **en mémoire** | démonstration reproductible, dates relatives à aujourd'hui | Un redémarrage réinitialise le jeu de données |
| Le **PDF du bon** n'est pas généré | hors périmètre MVP, décision client (le bureau l'envoie) | Le récapitulatif à l'écran fait foi |
| La **purge des photos 7 jours après synchro** n'est pas planifiée | pas de tâche de fond dans Expo Go | Documentée (RG16) ; la suppression manuelle est possible |
| La signature sur **web** est une démonstration | `react-native-signature-canvas` s'appuie sur une WebView native | Sur téléphone, la signature réelle est utilisée |
| Le **verrouillage des 5 PIN** est local (AsyncStorage) | l'API factice ne gère pas les compteurs | Un téléphone réinstallé remet le compteur à zéro |

---

## 7. Accessibilité et RGPD

- Zones tactiles **≥ 56 × 56 px** (spec : 48), boutons pleine largeur de 64 px, écart ≥ 8 px : utilisables avec des gants.
- Corps de texte **17 px**, contrastes AA vérifiés dans la charte, information jamais portée par la couleur seule (couleur + icône + libellé).
- Chaque bouton et champ a un `accessibilityLabel` / `accessibilityHint` ; la taille de police système est respectée (pas de `maxFontSizeMultiplier` sous 1,3).
- Données personnelles : adresse, digicode et téléphone affichés uniquement au technicien affecté (RG02) ; les photos restent dans l'espace privé de l'application (RG16) ; aucune donnée de géolocalisation n'est stockée ; le jeton expire au bout de 12 h (RG14). Les durées de conservation (dossier 10 ans, photos 5 ans, signature 10 ans) sont dans [`docs/01-analyse/06-exigences-non-fonctionnelles.md`](docs/01-analyse/06-exigences-non-fonctionnelles.md).

---

## 8. Ce qui a été vérifié

- `npm run typecheck` : **0 erreur** (TypeScript strict).
- `npm test` : **29 tests passés** — cycle de vie et transitions, règles de clôture / signature / absence / pièces, file de synchronisation (ordre, erreurs réseau, 3 tentatives, quarantaine, réessai).
- API de bout en bout : **18 vérifications passées** — connexion, refus de PIN, protection des routes, 6 interventions du jour, fiche jointe, 403 sur l'intervention d'un autre technicien, 405 en création, `en_route` → `sur_place` → signature → clôture, idempotence d'un rejeu, transition illégale refusée, intervention terminée verrouillée, notification simulée journalisée.
- **Non vérifié** : l'application n'a pas été lancée sur un téléphone ni dans un émulateur pendant cette session. Les parcours visuels (maquette ↔ code), la prise de photo réelle et la signature tactile restent à contrôler sur un appareil avec `npx expo start`. Aucun test avec un lecteur d'écran n'a été fait.

---

## 9. Sources des diagrammes

Les sources sont versionnées et lisibles sans outil :

- PlantUML : `docs/03-uml/*.puml` (extension VS Code PlantUML ou plantuml.com).
- Mermaid : intégré dans les `.md` du même dossier (rendu GitHub).
- Maquettes : `docs/02-maquette 10-12-2026/03-wireframes-basse-fidelite.html` et `04-maquette-haute-fidelite.html` s'ouvrent par double-clic, sans réseau.

---

## 10. Dépôt Git

Le dépôt local est initialisé sur la branche `master`, avec un historique par étape :

| Commit | Contenu |
| --- | --- |
| `docs: analyse du besoin, personas, backlog et règles de gestion` | étape 1 |
| `docs: maquette 390x844, wireframes et revue client` | étape 2 |
| `docs: diagrammes UML et traçabilité conception-code` | étape 3 |
| `feat: application Expo TypeScript et API factice` | étape 4 |
| `docs: instructions de lancement et écarts assumés` | README |
| `fix: isoler le cache par technicien et gérer la session expirée` | correctifs |
| `docs: renommer le dossier maquette avec sa date et mettre à jour les liens` | livraison |

Pour publier sur GitHub : créer un dépôt **vide** nommé `thermia-terrain` (sans README ni .gitignore), puis :

```bash
git remote add origin https://github.com/<ton-compte>/thermia-terrain.git
git push -u origin master
```

Git Credential Manager est configuré : la première commande `git push` ouvre une fenêtre de connexion GitHub. Pour utiliser `main` au lieu de `master` : `git branch -M main` avant le `git push -u origin main`.
