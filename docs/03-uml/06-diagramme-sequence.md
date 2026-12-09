# 06 — Diagramme de séquence : clôture hors ligne puis synchronisation

> Étape 3 · Thermia Terrain
> Source PlantUML : [`06-diagramme-sequence.puml`](./06-diagramme-sequence.puml)
> Participants : Technicien · Application mobile · AsyncStorage · Fichiers photos · NetInfo · API json-server
> Clés de stockage : `therma.session`, `therma.interventions.cache`, `therma.pieces.cache`, `therma.sync.queue`, `therma.draft.<id>`, `therma.last.sync`

## 1. Pourquoi ce scénario

C'est le scénario qui justifie toute l'architecture du projet. Le technicien travaille dans une chaufferie sans réseau, clôture l'intervention, puis retrouve le réseau dans la rue. Rien ne doit être perdu, et rien ne doit être créé deux fois.

Le scénario couvre : le contrôle des règles, l'écriture locale avant tout appel réseau, la mise en file typée, le retour du réseau, l'envoi par `POST /sync`, l'idempotence, le conflit métier et le rejeu après échec.

## 2. Diagramme principal (Mermaid)

Voir aussi le rendu PlantUML : [`06-diagramme-sequence.puml`](./06-diagramme-sequence.puml).

```mermaid
sequenceDiagram
  autonumber
  actor TEC as Technicien
  participant APP as Application mobile
  participant STO as AsyncStorage
  participant FS as Photos (file-system)
  participant NET as NetInfo
  participant API as API json-server

  rect rgb(255, 243, 236)
  Note over TEC,API: 1. Clôture dans la chaufferie, sans réseau
  TEC->>APP: Touche « Terminer l'intervention »
  APP->>APP: Contrôles locaux RG05 (travaux ≥ 10 car., durée > 0)<br/>et RG06 (signature ou refus motivé)
  alt une garde échoue
    APP-->>TEC: Message ciblé, retour à l'écran concerné
  else gardes satisfaites
    APP->>APP: creerMutation('cloture', clientMutationId) — RG09<br/>statut local = terminee
    APP->>STO: cache therma.interventions.cache (statut terminee)
    APP->>STO: push therma.sync.queue (type cloture, en_attente)
    APP->>STO: brouillon therma.draft.&lt;id&gt; effacé (RG12)
    APP-->>TEC: « Clôturée — en attente d'envoi »
  end
  end

  rect rgb(232, 246, 239)
  Note over TEC,API: 2. Retour du réseau : la file part dans l'ordre
  NET->>APP: isConnected = true (onReconnect)
  APP->>STO: lire therma.sync.queue
  loop Chaque mutation en attente, dans l'ordre FIFO (RG10)
    APP->>STO: statut = en_cours
    APP->>API: POST /sync {mutations:[{clientMutationId, type, payload}]}
    alt 200 OK, y compris duplicate: true
      API-->>APP: results[{status:200, intervention}]
      APP->>STO: mutation retirée de la file, cache consolidé
    else 409 conflit métier (RG01/RG04)
      API-->>APP: results[{status:409, message}]
      APP->>STO: statut = echec (quarantaine, RG10)
      APP-->>TEC: « Intervention modifiée par le bureau »
    else 400 / 403 / 404 erreur métier
      API-->>APP: results[{status:4xx, message}]
      APP->>STO: statut = echec (quarantaine, RG10)
    else 5xx ou timeout
      API-->>APP: 503 / pas de réponse
      APP->>STO: tentatives + 1, statut = en_attente
      alt tentatives = 3
        APP->>STO: statut = echec
        APP-->>TEC: alerte « À vérifier » sur l'écran de synchronisation
      end
    end
  end
  end

  rect rgb(231, 240, 255)
  Note over TEC,API: 3. Photos et signature : mutations distinctes, déjà en file
  APP->>FS: lire le fichier privé de la photo (expo-file-system)
  APP->>APP: mutation 'photo' avec base64 + métadonnées (RG16)
  APP->>APP: mutation 'signature' avant la mutation 'cloture' dans la file
  Note over APP,API: Les mutations partent ensemble, dans l'ordre de la file.
  end

  Note over TEC,API: 4. Fin : la file est vide, le cache est à jour, le badge « Envois » disparaît.
```

## 3. Variante : clôture avec réseau disponible

Le chemin de code est identique. L'écriture locale est faite **avant** l'appel réseau (hors-ligne d'abord), puis la file est vidée immédiatement. Si le réseau tombe pendant l'envoi, l'élément reste en attente : rien n'est perdu.

```mermaid
sequenceDiagram
  autonumber
  actor TEC as Technicien
  participant APP as Application mobile
  participant STO as AsyncStorage
  participant API as API json-server

  TEC->>APP: Valider la clôture
  APP->>APP: Contrôles RG05 / RG06
  APP->>STO: écriture locale (statut terminee) + file (mutation cloture, RG09)
  APP->>API: POST /sync {mutations:[cloture]}
  alt 200 OK (ou duplicate: true)
    API-->>APP: result 200 + intervention à jour
    APP->>STO: file vidée, cache consolidé
    APP-->>TEC: « Intervention clôturée »
  else 409 / 400 erreur métier
    API-->>APP: result 4xx
    APP->>STO: quarantaine (RG10)
    APP-->>TEC: « Clôturée localement, 1 envoi à vérifier »
  else 5xx ou timeout
    API-->>APP: pas de réponse
    APP->>STO: en_attente, tentatives + 1
    APP-->>TEC: « Clôturée — en attente d'envoi »
  end
```

## 4. Détail des appels

| Appel | Méthode / route | Corps | Réponses traitées |
| --- | --- | --- | --- |
| Connexion | `POST /auth/login` | `{technicienId, codePin}` | `200 {token, expiresAt, technicien}`, `401` |
| Lire la journée | `GET /journee?date=AAAA-MM-JJ` | — | `200 {interventions, pieces}`, `401`, erreur réseau → cache |
| Lire une fiche | `GET /interventions/:id` | — | `200`, `403` (autre technicien), `404` |
| Lire le catalogue | `GET /pieces` | — | `200` (mis en cache `therma.pieces.cache`) |
| Envoyer des mutations | `POST /sync` | `{mutations:[{clientMutationId, type, interventionId, payload, creeLe}]}` | `200 {results:[…]}`, `401` ; un statut par mutation |
| Santé de l'API | `GET /health` | — | `200 {ok:true}` |
| Notification client | *aucun appel sortant* | journalisée dans la mutation `statut` | trace locale + `notifications` côté API |

Types de mutation envoyés : `statut`, `client_absent`, `photo`, `signature`, `cloture`. Chaque mutation porte son `clientMutationId` (RG09) ; la réponse reprend cet identifiant, ce qui permet de traiter les résultats même si l'ordre du lot change.

## 5. Gestion des échecs

| Cas | Comportement | Conséquence pour le technicien |
| --- | --- | --- |
| Pas de réseau à la clôture | Écriture locale + file `en_attente` | Bandeau « En attente d'envoi », aucun blocage |
| Timeout de 8 s | `AbortController`, `tentatives++`, nouvel essai | La file affiche « nouvelle tentative » |
| `409` (déjà clôturée, transition refusée) | Quarantaine `echec`, pas de rejeu automatique (RG10) | Message « Intervention modifiée par le bureau » + « Réessayer » |
| Rejeu d'une mutation déjà reçue (même `clientMutationId`) | Le serveur répond `200` avec `duplicate: true`, jamais `409` (RG09) | Rien à faire, l'intervention est à jour |
| `400` / `403` / `404` | Quarantaine `echec` immédiate (RG10) | Le technicien corrige ou appelle le bureau |
| `5xx` ou réseau instable | `tentatives++` jusqu'à 3, puis quarantaine | L'écran de synchronisation propose « Réessayer » |
| `401` jeton expiré | Élément laissé en attente, reconnexion demandée (RG14) | Reconnexion, puis envoi automatique |
| Application tuée pendant l'envoi | L'élément reste dans la file (`en_cours` rejoué) | Rien n'est perdu, l'envoi reprend au démarrage |
| Stockage plein | L'écriture locale échoue sans planter : message explicite | Le technicien supprime des photos |

## 6. Règles couvertes

| Règle | Où elle s'applique dans la séquence |
| --- | --- |
| RG05 | Contrôle local avant l'écriture : travaux ≥ 10 caractères et durée réelle > 0 |
| RG06 | Contrôle local : signature ou refus motivé (nom + motif ≥ 10 caractères) |
| RG07 | Écran « Client absent » uniquement : motif + commentaire ≥ 5 caractères, photo recommandée |
| RG08 | `horodatageLocal` dans la mutation, `horodatageServeur` ajouté à la réception |
| RG09 | `clientMutationId` créé avant l'envoi ; rejeu sans doublon (`duplicate: true`) |
| RG10 | Ordre FIFO, 3 tentatives, quarantaine sur erreur métier sans bloquer la suite |
| RG12 | Un seul compte rendu : le brouillon local est effacé après clôture |
| RG16 | Photos dans l'espace privé, 10 maximum, 7 jours après synchronisation |
| RG01 | Aucune modification possible après `terminee`, côté app comme côté API |
| RG13 | Notification simulée journalisée dans la mutation « En route », une seule fois |
