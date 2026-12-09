# 07 — Cohérence conception / code : table de traçabilité

> Étape 3 · Thermia Terrain
> Cette table relie chaque user story au cas d'utilisation, à l'écran de la maquette, aux règles de gestion et au fichier React Native qui l'implémente.
> Elle sert de **liste de contrôle** à l'étape 4 : si un fichier n'existe pas ou ne porte pas la règle, la conception n'est pas respectée.
> Références : `docs/01-analyse/04-backlog-user-stories.md` (US01 → US16) et `docs/01-analyse/05-regles-de-gestion.md` (RG01 → RG16).

## 1. Traçabilité des user stories

| US | User story (résumé) | Priorité | Écran(s) maquette | Cas d'utilisation | Règles | Fichier(s) React Native |
| --- | --- | --- | --- | --- | --- | --- |
| **US01** | Me connecter avec mon identifiant et un code PIN à 4 chiffres afin d'accéder à ma journée. | Must | S1 Connexion | UC01 | RG14, RG15 | `src/screens/LoginScreen.tsx`, `src/services/auth.ts`, `src/store/AppContext.tsx` |
| **US02** | Voir la liste de mes interventions du jour triées par créneau afin de savoir où aller et dans quel ordre. | Must | S2 Liste du jour, E1 | UC02 | RG02, RG14 | `src/screens/TodayScreen.tsx`, `src/components/InterventionCard.tsx`, `src/services/api.ts`, `src/store/AppContext.tsx` |
| **US03** | Consulter la fiche détaillée (client, adresse, accès, équipement, consignes) afin de préparer mon arrivée. | Must | S3 Fiche intervention | UC03 | RG02, RG16 | `src/screens/InterventionDetailScreen.tsx`, `src/components/Card.tsx`, `src/domain/models.ts` |
| **US04** | Déclarer « En route » en un appui afin de prévenir le client et le planificateur de mon départ. | Must | S3 Fiche (bouton « Je pars ») | UC04 | RG04, RG08, RG13 | `src/screens/InterventionDetailScreen.tsx`, `src/domain/statuts.ts`, `src/services/notifications.ts`, `src/store/AppContext.tsx` |
| **US05** | Déclarer « Sur place » à mon arrivée afin que le planificateur suive l'avancement. | Must | S3 Fiche (bouton « Je suis sur place ») | UC05 | RG04, RG08 | `src/screens/InterventionDetailScreen.tsx`, `src/domain/rules.ts`, `src/domain/statuts.ts` |
| **US06** | Saisir le compte rendu (travaux, observations, durée) afin de ne plus recopier le bon papier. | Must | S5 Compte rendu et pièces | UC06 | RG05, RG12 | `src/screens/ReportScreen.tsx`, `src/domain/rules.ts`, `src/services/storage.ts` (`draftStore`) |
| **US07** | Ajouter les pièces utilisées depuis le catalogue, avec leur quantité, afin que la facturation soit exacte. | Must | S5 Compte rendu et pièces | UC07 | RG11, RG12 | `src/screens/ReportScreen.tsx`, `src/domain/rules.ts`, `src/services/api.ts` (`/pieces`) |
| **US08** | Prendre des photos du chantier (avant / après / plaque) afin de garder une preuve en cas de litige. | Must | S6 Photos | UC08 (extend UC10) | RG16 | `src/screens/PhotoScreen.tsx`, `src/services/photos.ts`, `src/components/PhotoThumb.tsx` |
| **US09** | Faire signer le client sur l'écran afin d'obtenir une preuve d'exécution. | Must | S7 Signature client | UC09 | RG06 | `src/screens/SignatureScreen.tsx`, `src/domain/rules.ts` |
| **US10** | Vérifier un récapitulatif puis clôturer afin d'envoyer au bureau un dossier complet. | Must | S8 Récapitulatif, S9 Clôture réussie | UC10 | RG01, RG04, RG05, RG06 | `src/screens/RecapScreen.tsx`, `src/screens/SuccessScreen.tsx`, `src/domain/rules.ts`, `src/store/AppContext.tsx` |
| **US11** | Consulter ma journée et mes fiches sans réseau afin de travailler dans les caves et chaufferies. | Must | S2 Liste (état hors ligne), S3 | UC02 (include UC12) | RG02, RG09 | `src/screens/TodayScreen.tsx`, `src/services/storage.ts` (`cacheStore`), `src/store/AppContext.tsx` |
| **US12** | Saisir mon compte rendu hors ligne et voir les éléments en attente d'envoi afin de ne rien perdre. | Must | S5, S8, S10, S9 | UC12, UC13 | RG08, RG09, RG10 | `src/domain/file.ts`, `src/services/sync.ts`, `src/store/AppContext.tsx`, `src/components/OfflineBanner.tsx` |
| **US13** | Voir et relancer les éléments dont l'envoi a échoué afin de résoudre le problème sans appeler le bureau. | Should | S10 File de synchronisation, E4 | UC13 | RG09, RG10 | `src/screens/SyncQueueScreen.tsx`, `src/domain/file.ts` (`traiterFile`, `relancerMutation`) |
| **US14** | Déclarer un client absent avec un motif et un commentaire afin que le rendez-vous soit replanifié et non facturé. | Must | S4 Client absent | UC11 (extend UC05) | RG04, RG07 | `src/screens/ClientAbsentScreen.tsx`, `src/domain/rules.ts` (`validateAbsence`) |
| **US15** | Revoir mes interventions terminées de la journée afin de montrer la preuve au client ou de vérifier un oubli. | Should | S2 Liste (section « Traitées »), S3 | UC02, UC03 | RG01, RG02 | `src/screens/TodayScreen.tsx`, `src/screens/InterventionDetailScreen.tsx` (lecture seule) |
| **US16** | Appeler le client en un geste depuis la fiche afin de le prévenir en cas de retard. | Could | S3 Fiche (bouton « Appeler ») | UC03 | RG02 | `src/screens/InterventionDetailScreen.tsx` (`Linking`, `expo-clipboard`) |

**Répartition MoSCoW** : 13 Must (US01 → US12 et US14), 2 Should (US13, US15), 1 Could (US16) — identique au backlog de l'étape 1.

## 2. Traçabilité des règles de gestion

| RG | Règle (résumé) | Où elle s'applique | Fichier(s) | Test / preuve |
| --- | --- | --- | --- | --- |
| **RG01** | Une intervention terminée n'est plus modifiable par le technicien. | Boutons masqués, gardes et transitions vides, refus serveur `409` | `src/domain/statuts.ts` (`isModifiable`, `TRANSITIONS`), `src/domain/rules.ts`, `api/server.js` | `domain/__tests__/statuts.test.ts`, `rules.test.ts` |
| **RG02** | Seul le technicien affecté peut consulter et modifier une intervention. | Filtrage `GET /journee`, contrôle `403` sur `/interventions/:id` et `/sync` | `src/services/api.ts`, `src/store/AppContext.tsx`, `api/server.js` | test API bout en bout (403) |
| **RG03** | Le technicien ne crée ni ne supprime d'intervention. | Aucune route ni bouton de création ; `405` sur `POST /interventions` | `api/server.js`, `src/navigation/RootNavigator.tsx` | test API bout en bout (405) |
| **RG04** | Seules les transitions listées sont autorisées. | Table unique des transitions, côté app et côté serveur | `src/domain/statuts.ts` (`TRANSITIONS`, `canTransition`), `api/server.js` | `statuts.test.ts`, test API (409) |
| **RG05** | La clôture exige des travaux réalisés ≥ 10 caractères et une durée réelle > 0. | Validation du récapitulatif et du compte rendu | `src/domain/rules.ts` (`validateCloture`, `isReportValid`), `src/screens/RecapScreen.tsx`, `src/screens/ReportScreen.tsx` | `rules.test.ts` |
| **RG06** | La clôture exige une signature, ou un refus motivé (nom + motif ≥ 10 caractères). | Écran signature et récapitulatif | `src/domain/rules.ts` (`validateCloture`), `src/screens/SignatureScreen.tsx`, `src/screens/RecapScreen.tsx` | `rules.test.ts` |
| **RG07** | « Client absent » exige un motif et un commentaire ≥ 5 caractères ; la photo de porte est recommandée. | Écran client absent et validation serveur | `src/domain/rules.ts` (`validateAbsence`), `src/screens/ClientAbsentScreen.tsx`, `api/server.js` | `rules.test.ts` |
| **RG08** | Chaque changement de statut est horodaté sur le téléphone, puis réconcilié avec l'heure serveur. | Historique de l'intervention (`horodatageLocal`, `horodatageServeur`) | `src/domain/models.ts`, `src/store/AppContext.tsx`, `api/server.js` | test API (historique renvoyé) |
| **RG09** | Chaque mutation porte un `clientMutationId` unique : la rejouer ne crée pas de doublon. | Création de mutation et endpoint `/sync` | `src/domain/file.ts` (`creerMutation`), `api/server.js` (`mutations`) | `file.test.ts`, test API (rejeu `duplicate: true`) |
| **RG10** | File traitée en FIFO ; 3 tentatives sur erreur réseau ; erreur métier en quarantaine sans bloquer la suite. | Traitement de la file et écran de synchronisation | `src/domain/file.ts` (`traiterFile`, `MAX_TENTATIVES`), `src/services/sync.ts`, `src/screens/SyncQueueScreen.tsx` | `file.test.ts` |
| **RG11** | Pièces issues du catalogue, quantité entière > 0, prix non modifiable ni affiché. | Saisie des pièces | `src/domain/rules.ts` (`validateQuantite`, `ajouterOuMettreAJourLigne`), `src/screens/ReportScreen.tsx` | `rules.test.ts` |
| **RG12** | Un seul compte rendu par intervention, modifiable tant qu'elle n'est pas terminée. | Brouillon local écrasé par `interventionId`, champs verrouillés après clôture | `src/services/storage.ts` (`draftStore`), `src/screens/ReportScreen.tsx`, `src/domain/rules.ts` | `rules.test.ts` (`isReportValid`) |
| **RG13** | « En route » déclenche une notification client simulée, une seule fois. | Drapeau `notificationEnvoyee` avant l'appel simulé | `src/services/notifications.ts`, `src/store/AppContext.tsx`, `api/server.js` (`/notifications`) | test API (notification journalisée) |
| **RG14** | Le jeton expire au bout de 12 heures ; l'application déconnecte alors le technicien. | Restauration de session et en-tête `Authorization` | `src/services/auth.ts` (`SESSION_DUREE_MS`, `isSessionValid`), `src/services/api.ts` | test API (401 sans jeton) |
| **RG15** | Après 5 codes PIN erronés, le compte est verrouillé 5 minutes. | Écran de connexion, compteur local | `src/services/auth.ts` (`MAX_ESSAIS`, `VERROU_MS`), `src/screens/LoginScreen.tsx` | test API (401 sur PIN faux) + contrôle manuel |
| **RG16** | Photos dans le dossier privé de l'application, 10 par intervention, purge 7 jours après synchronisation. | Prise de photo, copie dans `documentDirectory`, limite d'affichage | `src/services/photos.ts` (`MAX_PHOTOS`, `conserverPhoto`), `src/screens/PhotoScreen.tsx` | contrôle manuel sur téléphone |

## 3. Traçabilité écran par écran

| Écran maquette | Route de navigation | Composants réutilisés | Données lues / écrites | États couverts |
| --- | --- | --- | --- | --- |
| S1 Connexion | `Login` | `Screen`, `Field`, `Button`, `Banner` | `POST /auth/login`, `therma.session` | chargement, PIN refusé, verrouillage, serveur injoignable |
| S2 Liste du jour | `Today` | `Screen`, `InterventionCard`, `StatusBadge`, `OfflineBanner`, `EmptyState` | cache `therma.interventions.cache` + `GET /journee` | chargement, vide, hors ligne, erreur, envois en attente |
| S3 Fiche intervention | `Intervention` | `SectionCard`, `InfoRow`, `StatusBadge`, `Button`, `Banner` | lecture cache, mutations de statut via `POST /sync` | les 5 statuts, envoi en attente, lecture seule |
| S5 Compte rendu et pièces | `Report` | `Field`, `Stepper`, `Card`, `Screen` | brouillon local, `pieces` du cache, `GET /pieces` | brouillon, validation, hors ligne, lecture seule |
| S6 Photos | `Photos` | `PhotoThumb`, `Button`, `EmptyState`, `Banner` | `therma.photos` (système de fichiers) + mutation `photo` | vide, permission refusée, limite de 10, erreur d'enregistrement |
| S7 Signature client | `Signature` | `SignatureCanvas`, `Field`, `Button` | mutation `signature` + cache | vide, refus motivé, signature existante, fallback web |
| S8 Récapitulatif | `Recap` | `CheckRow`, `SectionCard`, `InfoRow`, `Button` | brouillon + cache + mutation `cloture` | prêt, contrôles manquants, hors ligne, déjà terminée |
| S9 Clôture réussie | `Success` | `Button`, `Banner`, `Card` | file locale + cache | envoyé, en attente d'envoi |
| S4 Client absent | `ClientAbsent` | `ReasonPicker` (Pressables), `Field`, `Button`, `Banner` | mutation `client_absent` | motif manquant, commentaire trop court, photo facultative |
| S10 File de synchronisation | `SyncQueue` | `Card`, `EmptyState`, `Banner`, `Button` | `therma.sync.queue` | vide, en attente, en cours, échec, hors ligne |
| S11 Aide et paramètres | `Help` | `SectionCard`, `InfoRow`, `Button` | `therma.session`, `therma.sync.queue`, purge du cache | session expirée, déconnexion, purge |

## 4. Traçabilité des services et du stockage

| Élément | Rôle | Diagramme de référence |
| --- | --- | --- |
| `src/services/api.ts` | Appels HTTP vers json-server, jeton, `AbortController`, `/sync` | 06 (séquence) |
| `src/services/config.ts` | Résolution de l'URL de l'API (env, Expo Go, émulateur) | 06 |
| `src/services/storage.ts` | Clés AsyncStorage : cache, file, session, brouillons, pièces | 06, 04 (`FileSynchronisation`) |
| `src/services/sync.ts` | Envoyeur API de la file, branchement sur `POST /sync` | 06, 03 (activité) |
| `src/domain/file.ts` | Logique pure de la file : FIFO, 3 tentatives, quarantaine, idempotence | 03, 06 |
| `src/services/auth.ts` | Vérification du PIN, verrouillage, jeton et expiration 12 h | 01 (UC01), RG14/RG15 |
| `src/services/notifications.ts` | Construction et trace de la notification simulée | 01 (acteur SMS), RG13 |
| `src/services/photos.ts` | Permission, copie dans le dossier privé, base64, suppression | 04 (`Photo`), RG16 |
| `src/store/AppContext.tsx` | État global : session, journée, file, connectivité, messages | 03, 06 |
| `src/domain/statuts.ts` | Statuts et table des transitions autorisées | 05 (états-transitions) |
| `src/domain/models.ts` | Types TypeScript alignés sur le diagramme de classes | 04 (classes) |
| `src/domain/rules.ts` | Gardes métier RG01, RG04 à RG07, RG11, RG12 | 02 (fiches), 05 |
| `therma.interventions.cache` | Cache des interventions du jour | 06 |
| `therma.sync.queue` | File des écritures hors ligne | 06 |
| `therma.session` | Jeton et identité du technicien | 01 (UC01) |
| `therma.draft.<id>` | Brouillon du compte rendu, restauré à la réouverture | 02 (fiche UC10) |
| `therma.pieces.cache` | Catalogue des pièces disponible hors ligne | 02 (fiche UC10) |

## 5. Écarts assumés entre la conception et le code

| Écart | Raison | Impact |
| --- | --- | --- |
| La connexion vérifie le PIN auprès de `POST /auth/login` et le serveur signe un jeton HMAC, sans vrai fournisseur d'identité. | L'API est factice et le back-office est hors périmètre. | Aucun sur le parcours ; le jeton est stocké dans `therma.session` et expire en 12 h (RG14). |
| Les écritures passent toutes par un seul endpoint `POST /sync` au lieu de `PATCH`/`PUT` REST. | Permet la file FIFO, l'idempotence et le hors-ligne avec un seul chemin de code. | Le serveur applique la même validation métier qu'une API REST ; la mutation porte son type. |
| Les photos partent en base64 dans la mutation `photo`. | json-server ne gère pas les fichiers. | Payload plus lourd ; qualité réduite à 35 % avant envoi. |
| Le PDF du bon n'est pas généré, et le SMS est une trace locale. | Hors périmètre MVP (décisions D10 et questions Q18). | Le récapitulatif à l'écran fait foi ; l'étiquette « simulé » est affichée. |
| La purge des photos à 7 jours n'est pas planifiée. | Pas de tâche de fond dans l'API factice. | RG16 est appliquée à la main sur la démonstration et documentée. |
| L'écran de signature utilise une signature de démonstration sur le web. | `react-native-signature-canvas` dépend d'une WebView native. | Le parcours reste testable dans le navigateur ; la signature réelle est disponible sur Android et iOS. |

---

## Note de cohérence

Ce document a été écrit avant la version finale du backlog. Les tableaux des sections 1 et 2 ont été réécrits et tous les renvois `USxx` / `RGxx` ont été réalignés sur `docs/01-analyse/04-backlog-user-stories.md` (US01 → US16 : 13 Must, 2 Should, 1 Could) et `docs/01-analyse/05-regles-de-gestion.md` (RG01 → RG16). Les chemins de fichiers sont ceux réellement livrés dans `mobile/`.
