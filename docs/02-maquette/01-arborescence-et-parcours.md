# Étape 2.1 — Arborescence et parcours

**Projet :** Thermia Terrain — application mobile des techniciens
**Version :** 1.0 (après revue client du 12/03/2026 — voir `05-revue-client.md`)
**Périmètre :** application mobile uniquement. Le back-office planificateur est simulé par l'API factice.

---

## 1. Carte des écrans

Navigation en **pile** (stack) : pas de barre d'onglets. Deux icônes permanentes dans la barre du haut donnent accès à la **file de synchronisation** et à l'**aide**. Ce choix réduit les risques d'erreur pour un utilisateur peu à l'aise avec le numérique : un seul chemin possible pour faire avancer une intervention.

```mermaid
flowchart TD
    A[S0 · Écran de démarrage<br/>vérification du jeton] -->|jeton valide| C[S2 · Liste des interventions du jour]
    A -->|pas de jeton| B[S1 · Connexion<br/>matricule + code à 4 chiffres]

    B -->|identifiants OK| C
    B -->|erreur| B1[État · Identifiants refusés]

    C --> C1[État · Liste vide]
    C --> C2[État · Hors ligne<br/>bannière + données en cache]
    C --> D[S3 · Fiche intervention]

    D -->|Je pars| D1[Statut : En route]
    D -->|Je suis sur place| D2[Statut : Sur place]
    D -->|Client absent| E[S4 · Signaler un client absent]
    D -->|Appeler le client| EXT1((Téléphone))

    E -->|Confirmer| E1[Statut : Client absent]
    E1 --> C

    D2 --> F[S5 · Compte rendu et pièces]
    F --> F1[Bloc · Pièces utilisées<br/>recherche + quantité]
    F --> G[S6 · Photos]
    G --> G1[État · Appareil photo / galerie]
    H[S7 · Signature client] --> G
    G --> H
    F --> H
    H --> H1[État · Signature illisible<br/>Recommencer]
    H --> I[S8 · Récapitulatif avant clôture]

    I -->|Terminer l'intervention| J{Connecté ?}
    J -->|oui| J1[Envoi API]
    J1 -->|succès| K[S9 · Clôture réussie<br/>Statut : Terminée]
    J1 -->|échec| L[S10 · File de synchronisation]
    J -->|non| L

    L -->|Réessayer| L1[État · Synchronisation en cours]
    L1 -->|succès| K
    L1 -->|échec| L2[État · Échec<br/>motif + réessayer]
    L2 --> L

    K --> C
    C --> M[S11 · Aide et paramètres]
    C --> N[S10 · File de synchronisation]

    style C fill:#E7F0FF,stroke:#0F2A43
    style D fill:#FFF1EA,stroke:#FF6B35
    style L fill:#FFF4E0,stroke:#F2A93B
    style K fill:#E7F6EE,stroke:#1E9E6A
    style E1 fill:#FBE9E9,stroke:#D64545
```

---

## 2. Parcours principal — « je démarre ma journée → je termine ma dernière intervention »

Hypothèse : Daniel, technicien, 5 interventions planifiées, réseau disponible le matin, coupure réseau dans une chaufferie l'après-midi.

| # | Écran | Action du technicien | Statut de l'intervention | Trace locale / API |
|---|---|---|---|---|
| 1 | S1 Connexion | Saisit le matricule `T-018`, puis le code à 4 chiffres | — | Jeton stocké, cache purgé et rechargé |
| 2 | S2 Liste du jour | Ouvre l'appli : 5 interventions, triées par heure | — | `GET /interventions?technicienId=T-018&date=…` |
| 3 | S2 Liste | Touche la carte de 08:00 — Mme Dubois | `planifiee` | — |
| 4 | S3 Fiche | Lit l'adresse, le digicode, les consignes. Touche **Appeler le client** si besoin | `planifiee` | — |
| 5 | S3 Fiche | Touche **Je pars** (bouton orange, pleine largeur) | `en_route` | Écriture locale immédiate + `PATCH /interventions/412` |
| 6 | S3 Fiche | Arrive, touche **Je suis sur place** | `sur_place` | Idem |
| 7 | S5 Compte rendu | Saisit les travaux réalisés, les observations, la durée réelle | `sur_place` | Brouillon sauvegardé à chaque frappe (debounce 400 ms) |
| 8 | S5 Compte rendu | Ajoute 2 joints de brûleur et 1 filtre gaz (recherche par nom) | `sur_place` | Ligne `piece_utilisee` locale |
| 9 | S6 Photos | Prend 1 photo « avant », 2 photos « après » | `sur_place` | Fichiers copiés dans le dossier documentaire de l'appli |
| 10 | S7 Signature | Fait signer Mme Dubois, contrôle la lisibilité, valide | `sur_place` | Image PNG + nom du signataire + horodatage |
| 11 | S8 Récapitulatif | Relit la synthèse (4 contrôles verts), touche **Terminer l'intervention** | `terminee` (local) | Élément ajouté à la file si hors ligne |
| 12 | S9 Clôture réussie | Voit la confirmation, revient à la liste | `terminee` (serveur) | `POST /interventions/412/cloture` puis vidage de la file |

Le parcours fait **12 écrans vus, 4 statuts touchés, 3 appuis maximum** entre la liste et le premier changement de statut.

---

## 3. Parcours secondaires

### 3.1 Client absent

1. S3 Fiche → bouton **Client absent** (secondaire, contour rouge).
2. S4 Signaler un client absent : motif obligatoire (client absent sans nouvelle / accès impossible / adresse erronée / refus d'accès), photo de la porte ou du lieu **facultative**, commentaire libre.
3. **Confirmer** → statut `client_absent`, l'intervention quitte la liste du jour et passe dans « Traitées ».
4. Retour à S2 avec un message de confirmation. Le planificateur est prévenu côté back-office (hors périmètre de l'appli).

### 3.2 Hors ligne puis synchronisation

1. Perte du réseau détectée (`NetInfo`) : bannière ambre persistante « Hors ligne — vos saisies sont enregistrées », icône nuage barré dans la barre du haut.
2. Toutes les actions (statut, compte rendu, pièces, photos, signature) s'écrivent d'abord en local (`AsyncStorage`), puis partent dans la file d'attente.
3. S8 Récapitulatif affiche un encart ambre : « Hors ligne — la clôture sera envoyée au retour du réseau ».
4. **Terminer l'intervention** → S9 Clôture réussie, variante « En attente d'envoi (1 élément) ». Retour à la liste : l'intervention apparaît dans « Traitées » avec un badge « à envoyer ».
5. Retour du réseau : la file se vide automatiquement à l'ouverture de l'appli et toutes les 60 s. Bandeau vert « Synchronisation terminée — 4 éléments envoyés ».

### 3.3 Échec de synchronisation

1. Un élément échoue (jeton expiré, 409 conflit, 500).
2. L'élément passe en **échec** avec un motif lisible : « Session expirée, reconnectez-vous » ou « Intervention modifiée par le bureau ».
3. L'écran S10 File de synchronisation affiche 3 sections : **En attente**, **En cours**, **Échec**. Chaque échec a un bouton **Réessayer** (56 px) et un texte d'aide.
4. 3 échecs consécutifs → l'élément est mis en « à traiter par le bureau » et l'appli propose d'appeler le support. Les données restent sur le téléphone, rien n'est supprimé.

### 3.4 Reprise après fermeture de l'application

À la réouverture : jeton lu, cache affiché tout de suite (liste « du jour » en mémoire), puis rafraîchissement réseau en arrière-plan. Un brouillon de compte rendu non clôturé est restauré à l'identique.

---

## 4. Inventaire des écrans

| Réf. | Écran | Objectif | User stories couvertes | Éléments clés |
|---|---|---|---|---|
| S0 | Démarrage | Restaurer la session | US01 | Logo, indicateur de chargement, pas d'écran blanc |
| S1 | Connexion | Identifier le technicien | US01 | Matricule, code à 4 chiffres, bouton unique, numéro du support |
| S2 | Liste des interventions du jour | Voir sa journée en un coup d'œil | US02, US11, US15 | Cartes heure / client / ville / type / badge statut, compteur, tirer pour actualiser, états vide / hors ligne |
| S3 | Fiche intervention | Tout ce qu'il faut pour intervenir | US03, US04, US05, US16 | Adresse + digicode + étage, **Appeler** et **Itinéraire** (56 px), consignes, équipement, historique, bouton de statut pleine largeur |
| S4 | Signaler un client absent | Tracer l'absence proprement | US14 | 4 motifs, photo facultative, commentaire, confirmation explicite |
| S5 | Compte rendu et pièces | Décrire le travail fait | US06, US07 | Zone de texte 6 lignes, durée réelle, recherche de pièce, quantités, prix masqués |
| S6 | Photos | Prouver l'état du matériel | US08 | 3 catégories (avant / après / plaque), appareil photo + galerie, suppression, compteur |
| S7 | Signature client | Recueillir l'accord du client | US09 | Zone de signature plein écran, nom du signataire, **Recommencer**, **Valider**, refus motivé |
| S8 | Récapitulatif avant clôture | Éviter une clôture incomplète | US10 | 4 contrôles (compte rendu, pièces, photos, signature), alerte hors ligne, gros bouton orange |
| S9 | Clôture réussie | Confirmer et rassurer | US10, US12 | Vérification verte, « en attente d'envoi » si hors ligne, retour liste |
| S10 | File de synchronisation | Comprendre et débloquer les envois | US12, US13 | 3 sections, horodatage, motif d'échec, **Réessayer**, aide |
| S11 | Aide et paramètres | Dépanner seul | US13 | Aide en 3 étapes, appeler le support, version, se déconnecter, vider le cache |
| E1 | Liste vide | Éviter l'écran blanc | US02 | Message, heure du dernier rafraîchissement, bouton **Actualiser** |
| E2 | Identifiants refusés | Corriger sans bloquer | US01 | Message rouge, 5 essais max, lien support |
| E3 | Synchronisation en cours | Montrer que ça travaille | US12 | Barre de progression, éléments un par un |
| E4 | Échec de synchronisation | Ne rien perdre | US13 | Motif, **Réessayer**, « vos données restent sur le téléphone » |
| E4 | Échec de synchronisation | Ne rien perdre | US16 | Motif, **Réessayer**, « vos données restent sur le téléphone » |

Les identifiants `USxx` renvoient au backlog de l'étape 1 (`docs/01-analyse/`).

---

## 5. Règles de navigation

- **Un seul bouton primaire par écran**, en bas, pleine largeur, 64 px de haut.
- Le retour arrière (flèche de la barre ou geste système) est toujours disponible, sauf pendant la signature (évite une perte de tracé).
- Un brouillon n'est jamais perdu : quitter S5 sans valider conserve la saisie et affiche « Brouillon enregistré ».
- Le statut ne peut qu'avancer : l'appli n'affiche que l'action suivante autorisée (voir RG de l'étape 1). Aucun menu de statut.
- La liste du jour est la seule racine : tout écran de fin ramène à S2.
- Le bandeau hors ligne est **global** (visible sur tous les écrans) et ne se ferme pas.

---

## 6. Liens avec les autres livrables

- Maquettes : `03-wireframes-basse-fidelite.html` et `04-maquette-haute-fidelite.html`.
- Retours client intégrés : `05-revue-client.md`.
- Charte : `02-charte-graphique.md`.
- Diagrammes UML correspondants : cas d'utilisation, activité (branches client absent et hors ligne), états-transitions de l'intervention.
