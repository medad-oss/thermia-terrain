# 04 — Diagramme de classes (métier)

> Étape 3 · Thermia Terrain
> Source PlantUML : [`04-diagramme-classes.puml`](./04-diagramme-classes.puml)
> Ce modèle est la référence du dossier `mobile/src/domain/models.ts`.

## 1. Diagramme (Mermaid)

```mermaid
classDiagram
  class Technicien {
    +String id
    +String nom
    +String prenom
    +String telephone
    +String codePin
    +Boolean actif
    +interventionsDuJour(date)
  }
  class Intervention {
    +String id
    +String reference
    +LocalDate date
    +LocalTime creneauDebut
    +LocalTime creneauFin
    +TypeIntervention type
    +Priorite priorite
    +StatutIntervention statut
    +String consignes
    +Number dureeEstimeeMin
    +Number dureeReelleMin
    +Number version
  }
  class Client {
    +String id
    +String nom
    +String prenom
    +String telephone
    +String email
    +TypeClient typeClient
  }
  class Adresse {
    +String id
    +String rue
    +String complement
    +String codePostal
    +String ville
    +String digicode
    +String acces
    +lignesAffichage()
  }
  class Equipement {
    +String id
    +String type
    +String marque
    +String modele
    +String numeroSerie
    +Number anneeInstallation
  }
  class CompteRendu {
    +String id
    +String travauxRealises
    +String observations
    +Number dureeReelleMin
    +DateTime dateRedaction
    +estValide() Boolean
  }
  class LignePiece {
    +String id
    +Number quantite
    +Number prixUnitaire
    +montantLigne() Number
  }
  class Piece {
    +String id
    +String reference
    +String designation
    +String unite
  }
  class Photo {
    +String id
    +String uri {dossier privé therma-photos/, RG16}
    +TypePhoto type
    +DateTime priseLe
    +Boolean synchronisee
  }
  class Signature {
    +String id
    +String imageBase64
    +String nomSignataire
    +DateTime signeeLe
    +Boolean refus
    +String motifRefus
  }
  class FileSynchronisation {
    +String id
    +String clientMutationId
    +String entite
    +String entiteId
    +OperationSync operation
    +String payload
    +StatutSync statut
    +Number tentatives
    +DateTime creeLe
    +estRejouable() Boolean
  }
  class NotificationClient {
    +String id
    +Canal canal
    +StatutNotification statut
    +DateTime envoyeLe
  }
  class StatutIntervention {
    <<enumeration>>
    planifiee
    en_route
    sur_place
    terminee
    client_absent
  }
  class TypeIntervention {
    <<enumeration>>
    entretien
    depannage
    installation
  }
  class TypePhoto {
    <<enumeration>>
    avant
    apres
    plaque
    autre
  }
  class StatutSync {
    <<enumeration>>
    en_attente
    en_cours
    echec
    envoyee
  }
  class OperationSync {
    <<enumeration>>
    create
    update
  }

  Technicien "1" --> "0..*" Intervention : réalise
  Client "1" --> "0..*" Intervention : demande
  Client "1" --> "0..*" Equipement : possède
  Intervention "0..*" --> "1" Adresse : se déroule à
  Intervention "0..1" --> "1" Equipement : concerne
  Intervention "1" --> "1" CompteRendu : est clôturée par
  Intervention "1" --> "0..*" Photo : contient
  Intervention "1" --> "0..1" Signature : est validée par
  CompteRendu "1" --> "0..*" LignePiece : détaille
  Piece "1" --> "0..*" LignePiece : est utilisée dans
  Intervention "1" --> "0..*" FileSynchronisation : est tracée par
  Intervention "1" --> "0..*" NotificationClient : notifie

  Intervention ..> StatutIntervention
  Intervention ..> TypeIntervention
  Photo ..> TypePhoto
  FileSynchronisation ..> StatutSync
  FileSynchronisation ..> OperationSync
```

## 2. Glossaire

| Terme | Définition |
| --- | --- |
| **Intervention** | Visite planifiée chez un client pour un entretien, un dépannage ou une installation. Unité de travail de l'application. |
| **Référence** | Identifiant lisible par l'humain, du type `INT-2026-0142`. Sert sur le bon et au téléphone. |
| **Créneau** | Plage horaire annoncée au client (`creneauDebut` → `creneauFin`). |
| **Consignes** | Texte libre du planificateur : ce qu'il faut faire sur place (« bruit anormal, vérifier le circulateur »). |
| **Équipement** | Chaudière, pompe à chaleur ou climatisation installée à l'adresse. |
| **Compte rendu** | Texte des travaux réalisés et observations, rédigé sur place. |
| **Ligne de pièce** | Une pièce du catalogue utilisée avec sa quantité (1 à 99) et son prix unitaire au moment de l'intervention. Le prix reste côté serveur et n'est pas affiché dans l'application (RG11). |
| **Photo** | Image prise sur place, classée `avant`, `apres`, `plaque` (plaque signalétique) ou `autre`. |
| **Signature** | Trait du client capturé à l'écran, avec le nom du signataire et l'horodatage. En cas de refus, l'entité porte `refus = true` et le motif (RG06). |
| **File de synchronisation** | Journal local des écritures faites hors ligne, rejouées au retour du réseau. |
| **clientMutationId** | Identifiant unique généré par l'appli avant l'envoi, porté par la mutation. Il identifie une écriture et empêche la création de doublons (RG09). |
| **Notification client** | Trace de l'appel SMS simulé (« votre technicien est en route »). |

## 3. Notes de conception

### 3.1 Pourquoi `LignePiece` existe

Une intervention utilise plusieurs pièces, et une pièce (un filtre, un circulateur) est utilisée dans beaucoup d'interventions. C'est une relation **plusieurs-à-plusieurs** qui porte des données propres : la quantité, et le **prix unitaire au moment de l'intervention**. Si le tarif change au catalogue, les bons déjà signés ne doivent pas changer. `LignePiece` est donc une entité, pas une simple table de jointure. Conformément à RG11, la quantité est un entier de 1 à 99, la pièce vient du catalogue et le prix n'est ni modifiable ni affiché dans l'application.

### 3.2 Pourquoi `clientMutationId`

Le scénario critique du projet : le technicien clôture dans une chaufferie sans réseau, l'écriture part 20 minutes plus tard. Si le réseau coupe pendant l'envoi, l'appli ne sait pas si le serveur a reçu la requête. Sans identifiant d'écriture, un nouvel essai créerait une deuxième clôture, ou un doublon dans le journal.

`clientMutationId` (identifiant unique généré localement, RG09) rend l'écriture **idempotente** : le serveur garde chaque identifiant traité et, si le même arrive deux fois, renvoie `200` avec `duplicate: true` et le résultat du premier envoi. Un `409` ne signifie jamais « déjà reçu » : il signale un conflit réel (intervention déjà clôturée, transition refusée) et l'élément part en quarantaine (RG10). L'identifiant est porté par la mutation, pas par l'intervention ; `version` sur `Intervention` permet au back-office de détecter un conflit de version.

### 3.3 Pourquoi `CompteRendu` est une entité séparée

Trois raisons :

1. **Rédaction progressive** : le technicien commence le compte rendu avant d'avoir tout fini, et l'appli doit sauvegarder un brouillon hors ligne.
2. **Cycle de vie différent** : le compte rendu existe avant la clôture et peut ne pas encore satisfaire les conditions de clôture (RG05) sans que l'intervention change d'état ; il reste unique par intervention (RG12).
3. **Traçabilité** : `dateRedaction` et le texte restent lisibles même si la clôture échoue ou est contestée.

### 3.4 Pourquoi `FileSynchronisation` et `NotificationClient` ne sont pas des compositions

Ces deux entités sont des **journaux**. Elles sont liées à l'intervention par `entite` + `entiteId` (polymorphe) pour pouvoir :

- rejouer une écriture indépendamment du chargement complet de l'intervention ;
- purger le journal sans toucher au dossier métier (politique de rétention documentée dans les exigences RGPD, ENF05) ;
- journaliser plus tard d'autres entités (photo, signature) sans changer le modèle.

La cardinalité `1 → 0..*` est retenue plutôt que `1..*` du cahier des charges : une intervention créée en ligne et clôturée en ligne peut n'avoir **aucune** ligne de file. Le cas nominal (clôture hors ligne) en produit au moins une.

### 3.5 Contraintes portées par le modèle

| Contrainte | Portée |
| --- | --- |
| `travauxRealises` ≥ 10 caractères et `dureeReelleMin` > 0 | RG05, vérifiée par `CompteRendu.estValide()` |
| Signature présente, ou `refus = true` avec `motifRefus` ≥ 10 caractères | RG06, vérifiée avant la clôture |
| `quantite` entier de 1 à 99, pièce du catalogue, prix non modifiable | RG11 |
| Un seul compte rendu par intervention | RG12, cardinalité `1 → 1` côté modèle |
| Une seule signature par intervention (ou un refus motivé) | cardinalité `1 → 0..1`, RG06 |
| `clientMutationId` unique sur chaque mutation | RG09 |
| `tentatives` ≤ 3 avant quarantaine | RG10 |
| 10 photos maximum par intervention, dans l'espace privé | RG16 |
| `statut` limité à 5 valeurs | énumération `StatutIntervention` |
| Dates au format ISO 8601 | sérialisation JSON de l'API |

### 3.6 Ce que le modèle ne contient pas (et pourquoi)

- **Pas d'entité `Facture`** : la facturation est hors périmètre.
- **Pas d'entité `Stock`** : la gestion des stocks est hors périmètre ; `Piece` est un référentiel en lecture seule.
- **Pas de `Utilisateur` générique** : un seul rôle se connecte (le technicien). `Technicien` porte `codePin` et `actif`, et l'API filtre par `technicienId` (RG02).
- **Pas de table de session** : le jeton est simulé et conservé dans `therma.session`.
