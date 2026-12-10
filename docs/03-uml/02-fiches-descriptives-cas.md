# 02 — Fiches descriptives de cas d'utilisation

> Étape 3 · Thermia Terrain
> Deux fiches détaillées : **UC10 — Clôturer une intervention** et **UC13 — Synchroniser les données**.
> Elles font référence aux règles de gestion RG01 → RG16 et aux écrans de la maquette (`docs/02-maquette 10-12-2026/`).

---

## Fiche 1 — UC10 · Clôturer une intervention

| Rubrique | Contenu |
| --- | --- |
| **Identifiant** | UC10 |
| **User stories** | US10 (Must), US06, US08, US09 (Must) |
| **Nom** | Clôturer une intervention |
| **Acteurs** | **Technicien** (principal) · **Client** (secondaire — signe à l'écran) · **API back-office** (secondaire — reçoit la clôture) |
| **Objectif** | Enregistrer la fin de l'intervention avec une preuve complète : travaux réalisés, pièces, photos et signature. |
| **Portée** | Application mobile — écran `RecapScreen`, avec les écrans `ReportScreen`, `PhotoScreen`, `SignatureScreen`. |
| **Fréquence** | ~35 fois par jour et par technicien (9 000 interventions/an, 28 techniciens), dont ~8 par jour. |
| **Criticité** | **Très haute** — c'est la source de la facturation. Une clôture perdue = une facture en retard, un litige sans preuve. |
| **Écrans de la maquette** | Fiche intervention → Compte rendu et pièces → Photos → Signature → Récapitulatif → Confirmation (ou file de synchronisation). |

### Préconditions

1. Le technicien est authentifié (jeton valide ou session locale non expirée, RG14).
2. L'intervention est affectée au technicien connecté (RG02) et son statut est `sur_place`.
3. Le cache local contient l'intervention et le référentiel des pièces.

### Postconditions

| Issue | Postcondition |
| --- | --- |
| **Succès (en ligne)** | Statut `terminee` sur le serveur ; compte rendu, lignes de pièces, photos et signature enregistrés ; `dureeReelleMin` calculée ; confirmation affichée ; l'intervention disparaît de la liste « à faire ». |
| **Succès (hors ligne)** | Statut `terminee` dans `therma.interventions.cache` ; une entrée `cloture` dans `therma.sync.queue` avec `clientMutationId` ; badge « En attente de synchronisation » ; la donnée n'est jamais perdue (RG09). |
| **Échec** | L'intervention reste `sur_place` ; la saisie est conservée en brouillon local ; un message explique le champ manquant. |

### Scénario nominal (en ligne)

1. Le technicien touche « Terminer l'intervention » sur l'écran récapitulatif.
2. L'application vérifie les règles locales : travaux réalisés ≥ 10 caractères et durée réelle > 0 (RG05), signature présente ou refus motivé (RG06). Les photos ne bloquent pas la clôture (revue client #5) et sont limitées à 10 (RG16).
3. L'application génère un `clientMutationId` unique (RG09) et calcule la durée réelle à partir de l'horodatage d'arrivée (RG08).
4. L'application écrit l'intervention clôturée dans `therma.interventions.cache` (horodatage local, RG08).
5. L'application envoie une mutation `cloture` à `POST /sync` avec le compte rendu, les lignes de pièces, la signature et le `clientMutationId`.
6. L'API répond `200` et renvoie l'intervention avec `version` incrémentée.
7. L'application marque l'intervention comme synchronisée et consolide le cache.
8. L'application affiche « Intervention clôturée » avec le récapitulatif du bon.
9. Le technicien revient à la liste du jour ; l'intervention n'apparaît plus dans « à faire ».
10. L'écran de synchronisation indique une file vide.

### Variantes et scénarios alternatifs

| # | Nom | Déclencheur | Déroulé | Fin |
| --- | --- | --- | --- | --- |
| **A1** | Client absent | Le client n'est pas là à l'arrivée | Le technicien quitte la clôture, choisit « Client absent », saisit un motif et un commentaire (RG07). | Statut `client_absent`. Pas de compte rendu, pas de signature. Le planificateur replanifie depuis le back-office (hors application). |
| **A2** | Signature refusée | Le client refuse de signer | L'application propose « Le client refuse de signer » avec nom et motif obligatoires (RG06). | La clôture reste possible avec la mention de refus ; le bureau en est informé. |
| **A3** | Clôture sans réseau | Pas de réseau dans la chaufferie | Étapes 1 à 4 identiques. À l'étape 5, l'application crée une entrée `en_attente` dans `therma.sync.queue`. | Confirmation « Clôturée, en attente de synchronisation ». Envoi différé (UC13). |
| **A4** | Doublon d'envoi | L'envoi a réussi mais la réponse s'est perdue | L'API reconnaît le `clientMutationId` déjà reçu et renvoie `200` avec `duplicate: true` (RG09). | Clôture considérée comme synchronisée, aucune donnée dupliquée. |
| **A5** | Trois échecs | Le serveur est indisponible | L'entrée passe `en_cours`, puis `en_attente` avec backoff, jusqu'à 3 tentatives (RG10). | Entrée `echec` + alerte sur l'écran de synchronisation, rejeu manuel possible. |
| **A6** | Photos absentes | Aucune photo prise | Aucun blocage : les photos sont facultatives (revue client #5). Le récapitulatif affiche le contrôle en ambre (RG16 : 10 photos maximum). | Clôture possible, le dossier est simplement moins documenté. |
| **A7** | Compte rendu trop court | 8 caractères saisis | Message « Décrivez les travaux réalisés (10 caractères minimum) » (RG05). | Retour à la saisie, brouillon conservé. |

### Exceptions

| # | Exception | Traitement |
| --- | --- | --- |
| E1 | Stockage local plein | Écriture refusée, message « Espace insuffisant : supprimez des photos », aucune clôture partielle. |
| E2 | Application fermée pendant la clôture | Au redémarrage, le brouillon est restauré ; si l'écriture locale est complète mais l'envoi non fait, l'entrée `en_cours` repasse `en_attente`. |
| E3 | Intervention déjà clôturée côté serveur | `409` « Intervention déjà clôturée » (RG01) → message « Intervention modifiée par le bureau », passage en `echec`, pas d'écrasement. |
| E4 | Signature illisible ou vide | L'écran de signature exige au moins 2 traits ; sinon « Signature incomplète ». |
| E5 | Jeton expiré pendant l'envoi | `401` → l'écriture reste en file, l'application demande la reconnexion ; aucun payload perdu. |
| E6 | Pièce retirée du référentiel | La ligne est conservée avec sa désignation et sa quantité au moment de la saisie ; aucun prix n'est affiché (RG11). |

### Règles de gestion liées

RG01 (état final), RG02 (technicien affecté), RG04 (transitions autorisées), RG05 (travaux ≥ 10 caractères + durée), RG06 (signature ou refus motivé), RG08 (horodatage local et serveur), RG09 (idempotence `clientMutationId`), RG10 (file, 3 tentatives, quarantaine), RG11 (pièces du catalogue), RG16 (photos, 10 maximum).

### Données manipulées

`Intervention` (statut, durée réelle, version, `clientMutationId`), `CompteRendu` (travaux, observations, durée, date), `LignePiece` (pièce, quantité), `Photo` (uri, type, `synchronisee`), `Signature` (image, nom, date, refus motivé), `FileSynchronisation` (entrée `cloture`), `NotificationClient` (trace de la notification simulée).

### Critères d'acceptation associés

- *Étant donné* une intervention `sur_place` avec compte rendu (travaux et durée) et signature (ou refus motivé), *quand* le technicien valide, *alors* le statut passe à `terminee` et une confirmation s'affiche en moins de 2 secondes.
- *Étant donné* l'absence de réseau, *quand* le technicien clôture, *alors* l'intervention est enregistrée localement et une entrée de synchronisation `en_attente` est créée.

---

## Fiche 2 — UC13 · Synchroniser les données

| Rubrique | Contenu |
| --- | --- |
| **Identifiant** | UC13 |
| **User stories** | US12 (Must), US13 (Should), US11 (Must — lecture hors ligne) |
| **Nom** | Synchroniser les données |
| **Acteurs** | **Technicien** (déclencheur indirect) · **Application mobile** (exécutant) · **API back-office** (secondaire) · **NetInfo** (système, détection réseau) |
| **Objectif** | Envoyer au back-office toutes les écritures faites hors ligne, sans perte ni doublon, et remettre le cache local à jour. |
| **Portée** | `mobile/src/services/sync.ts`, écran `SyncQueueScreen`. |
| **Fréquence** | Automatique à chaque retour du réseau, au démarrage de l'appli, et manuellement via « Synchroniser ». Plusieurs fois par jour. |
| **Criticité** | **Très haute** — une synchronisation qui échoue en silence retarde la facturation de 10 à 15 jours, le problème que le projet doit résoudre. |

### Préconditions

1. `therma.sync.queue` contient au moins une entrée au statut `en_attente` ou `echec`.
2. Le réseau est disponible (`NetInfo.isConnected === true`).
3. Le jeton de session est valide (RG14), sinon la reconnexion est demandée.

### Postconditions

| Issue | Postcondition |
| --- | --- |
| **Succès** | Toutes les entrées sont `envoyee` ; le cache local reflète les versions serveur ; les photos sont marquées `synchronisee` ; la file est purgée des entrées envoyées ; badge « Synchronisé ». |
| **Succès partiel** | Les entrées acceptées sont `envoyee`, les autres restent `en_attente` ou passent `echec` ; l'interface indique le nombre restant. |
| **Échec** | Aucune donnée perdue : les payloads restent dans la file avec leur compteur de tentatives ; l'utilisateur voit l'erreur et peut réessayer. |

### Scénario nominal

1. NetInfo signale le retour du réseau (ou le technicien touche « Synchroniser »).
2. L'application lit `therma.sync.queue` et conserve l'ordre FIFO d'ajout (`creeLe`, RG10).
3. Pour chaque entrée, l'application passe le statut à `en_cours`.
4. L'application envoie `POST /sync` avec une mutation typée : `statut`, `photo`, `signature` ou `cloture`, chacune portant son `clientMutationId` (RG09).
5. L'API répond `200` avec le résultat de chaque mutation (`intervention` à jour, ou `duplicate: true` pour un rejeu).
6. L'application retire l'entrée envoyée de la file, met à jour le cache avec la version serveur et les horodatages serveur (RG08).
7. L'application envoie les photos non synchronisées, une par une.
8. L'application affiche « Tout est synchronisé » et met à jour le badge de la liste du jour.

### Variantes et scénarios alternatifs

| # | Nom | Déclencheur | Déroulé | Fin |
| --- | --- | --- | --- | --- |
| **B1** | Retour du réseau | NetInfo `onReconnect` | Même déroulé, sans action du technicien. | File vide. |
| **B2** | Réseau instable | Coupure entre deux entrées | La boucle s'arrête sur l'erreur ; les entrées suivantes restent `en_attente`. | Reprise au prochain retour réseau, dans l'ordre. |
| **B3** | Doublon d'envoi | L'écriture était déjà arrivée | L'API renvoie `200` avec `duplicate: true` pour le même `clientMutationId` ; l'application marque l'entrée `envoyee` (RG09). | Pas de doublon créé. |
| **B4** | Trois échecs | Serveur indisponible | Trois tentatives, puis `echec` (RG10). | Alerte, bouton « Réessayer » sur l'entrée. |
| **B5** | Envoi d'une photo volumineuse | Photo lourde | Qualité réduite à 35 % à la prise de vue (RG16) et envoi du base64 dans la mutation. | Photo envoyée ou `echec` visible. |
| **B6** | Synchronisation manuelle | Le technicien touche « Synchroniser » | Même déroulé, avec un indicateur de progression. | Message final explicite. |
| **B7** | Aucune entrée | File vide | Message « Aucune donnée à synchroniser » et date de la dernière synchro. | Rien à envoyer. |

### Exceptions

| # | Exception | Traitement |
| --- | --- | --- |
| E1 | `401` non autorisé | Les entrées restent en file, l'application demande la reconnexion (aucune perte). |
| E2 | `400` validation | Entrée `echec`, pas de rejeu automatique, message qui pointe le champ fautif. |
| E3 | Application tuée pendant l'envoi | Au démarrage, les `en_cours` repassent `en_attente` : l'envoi est rejoué (idempotence grâce au `clientMutationId`). |
| E4 | Horloge du téléphone fausse | Les horodatages serveur (`updatedAt`, `horodatageServeur`) font foi ; l'écart est signalé à la synchronisation (RG08). |
| E5 | Cache corrompu | Le cache est vidé et rechargé depuis l'API ; la file est conservée car c'est elle qui porte les données non envoyées. |
| E6 | Téléphone éteint pendant plusieurs jours | La file persiste sur le disque ; un rappel s'affiche au démarrage si des entrées ont plus de 24 h. |

### Règles de gestion liées

RG02 (accès limité au technicien affecté), RG04 (transitions autorisées), RG08 (horodatage local et serveur), RG09 (idempotence `clientMutationId`, rejeu sans doublon), RG10 (ordre FIFO, 3 tentatives, quarantaine), RG14 (jeton de session), RG16 (photos, purge après synchronisation).

### Données manipulées

`FileSynchronisation` (statut, tentatives, `creeLe`), `Intervention` et `CompteRendu` (payload), `Photo` (`synchronisee`), `Signature` (`imageBase64`), cache `therma.interventions.cache`.

### Critères d'acceptation associés

- *Étant donné* trois clôtures faites hors ligne, *quand* le réseau revient, *alors* les trois écritures partent dans l'ordre et la file revient vide.
- *Étant donné* une réponse `200` avec `duplicate: true` pour le même `clientMutationId`, *quand* l'application la reçoit, *alors* elle marque l'entrée comme envoyée sans créer de doublon (RG09).
- *Étant donné* un serveur indisponible, *quand* trois tentatives échouent, *alors* l'entrée passe en `echec` et reste visible avec un bouton « Réessayer ».

---

## Cohérence avec les autres diagrammes

| Élément | Référence |
| --- | --- |
| Enchaînement clôture → file → envoi | `06-diagramme-sequence` |
| Effets sur les statuts | `05-diagramme-etats-transitions` (T4, RG01) |
| Données et multiplicités | `04-diagramme-classes` |
| Écrans et états visuels | `docs/02-maquette 10-12-2026/` (récapitulatif, file de synchronisation, bandeau hors ligne) |
| Traçabilité vers le code | `07-coherence-conception-code.md` |
