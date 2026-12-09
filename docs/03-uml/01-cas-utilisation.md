# 01 — Diagramme de cas d'utilisation

> Étape 3 · Thermia Terrain · Application mobile du technicien (MVP)
> Source PlantUML : [`01-cas-utilisation.puml`](./01-cas-utilisation.puml) — version Mermaid lisible sur GitHub ci-dessous.

## 1. Acteurs

| Acteur | Type | Rôle | Utilise l'appli mobile ? |
| --- | --- | --- | --- |
| **Technicien** | Principal | Réalise les interventions, saisit le terrain, fait signer. | Oui — utilisateur unique de l'appli |
| **Planificateur** | Secondaire | Crée et affecte les interventions dans le back-office simulé ; suit l'avancement. | Non — passe par l'API / json-server |
| **Client** | Secondaire | Reçoit le technicien, lit le récapitulatif, signe sur le téléphone. | Non — il agit sur l'écran du technicien |
| **Système de notification SMS** | Secondaire (externe) | Prévient le client du passage du technicien. | Non — appel **simulé** (US04, RG13) |
| **API back-office (json-server)** | Secondaire (système) | Fournit et reçoit les données : interventions, pièces, écritures. | Non — consommée par l'appli |

## 2. Diagramme (rendu Mermaid)

```mermaid
flowchart LR
  TEC(["Technicien"])
  PLA(["Planificateur<br/>back-office simulé"])
  CLI(["Client"])
  SMS(["Système de notification SMS<br/>externe - simulé"])
  API(["API back-office<br/>json-server"])

  subgraph SYS["Thermia Terrain - application mobile du technicien (MVP)"]
    UC01(["US01 Se connecter"])
    UC02(["US02 Consulter les interventions du jour"])
    UC03(["US03 Consulter la fiche d'une intervention"])
    UC04(["US04 Démarrer le trajet"])
    UC05(["US05 Signaler l'arrivée sur place"])
    UC11(["US14 Signaler un client absent"])
    UC06(["US06 Saisir le compte rendu"])
    UC07(["US07 Ajouter les pièces utilisées"])
    UC08(["US08 Prendre une photo"])
    UC09(["US09 Faire signer le client"])
    UC10(["US10 Clôturer l'intervention"])
    UC12(["US11 et US12 Travailler hors ligne"])
    UC13(["US13 Synchroniser les données"])
    UC15(["US15 Consulter mes interventions terminées"])
    UC16(["Se déconnecter"])
  end

  TEC --> UC01
  TEC --> UC02
  TEC --> UC03
  TEC --> UC04
  TEC --> UC05
  TEC --> UC11
  TEC --> UC06
  TEC --> UC07
  TEC --> UC08
  TEC --> UC09
  TEC --> UC10
  TEC --> UC13
  TEC --> UC15
  TEC --> UC16

  CLI --> UC09
  SMS --> UC04
  PLA --> UC02
  API --> UC02
  API --> UC13
  API --> UC15

  UC10 -.->|include| UC06
  UC10 -.->|include| UC09
  UC09 -.->|include| UC03
  UC02 -.->|include| UC12
  UC13 -.->|include| UC12
  UC10 -.->|include| UC13

  UC08 -.->|extend| UC10
  UC11 -.->|extend| UC05
  UC13 -.->|extend| UC02
  UC01 -.->|extend| UC12
```

## 3. Justification des relations `include` et `extend`

Chaque relation est justifiée par un besoin explicite du message de Karim ou par une règle de gestion.

### Relations `<<include>>` (comportement toujours exécuté)

| Cas de base | Cas inclus | Justification |
| --- | --- | --- |
| UC10 — Clôturer une intervention | UC06 — Saisir le compte rendu | RG05 : aucune clôture sans travaux réalisés (≥ 10 caractères) ni durée réelle. Le compte rendu fait partie de la clôture, il n'est pas optionnel. |
| UC10 — Clôturer une intervention | UC09 — Faire signer le client | RG06 : le client signe le bon sur l'écran, ou refuse avec un motif. C'est la preuve d'exécution. |
| UC09 — Faire signer le client | UC03 — Consulter la fiche d'une intervention | Le nom du signataire et l'adresse sont relus depuis la fiche pour vérifier l'identité du signataire avant signature. |
| UC02 — Consulter les interventions du jour | UC12 — Travailler hors ligne | Si le réseau est absent, la lecture se fait obligatoirement dans le cache local (US11). Cas systématique en chaufferie ou en cave. |
| UC13 — Synchroniser les données | UC12 — Travailler hors ligne | La synchronisation n'existe que parce que les écritures sont d'abord stockées localement (US12, RG09). |
| UC10 — Clôturer une intervention | UC13 — Synchroniser les données | Une clôture hors ligne déclenche l'entrée en file de synchronisation : la file fait partie de la clôture dégradée (RG09, RG10). |

### Relations `<<extend>>` (comportement conditionnel)

| Cas de base | Cas étendant | Condition | Justification |
| --- | --- | --- | --- |
| UC10 — Clôturer une intervention | UC08 — Prendre une photo | Le technicien ajoute des photos (avant, après, plaque) pendant la clôture. | Les photos ne bloquent pas la clôture (revue client #5) : elles enrichissent le dossier, dans la limite de 10 (RG16). |
| UC05 — Signaler l'arrivée sur place | UC11 — Signaler un client absent | Le client est absent à l'arrivée. | Parcours alternatif du même moment : le technicien est sur place, mais l'intervention ne peut pas se faire (RG07 : motif + commentaire, photo recommandée). |
| UC02 — Consulter les interventions du jour | UC13 — Synchroniser les données | Le réseau revient pendant la consultation. | La synchronisation se déclenche automatiquement quand la connectivité revient (NetInfo). Elle ne fait pas partie de la consultation nominale (RG10). |
| UC01 — Se connecter | UC12 — Travailler hors ligne | Le jeton de session est encore valide et les données sont en cache. | Le technicien ouvre l'appli en chaufferie sans réseau : il entre par une session locale déjà ouverte (RG14). |

> Pourquoi `UC04 — Démarrer le trajet` appelle le système SMS mais ne l'inclut pas : l'envoi réel du SMS est **hors périmètre**. L'appli simule l'appel une seule fois (US04, RG13) : un cas d'utilisation « Envoyer le SMS » est déclaré **à l'extérieur de la frontière du système**, porté par l'acteur externe.

## 4. Périmètre du MVP

| Dans le périmètre (MVP) | Hors périmètre (v1+) |
| --- | --- |
| Connexion du technicien (identifiant + code PIN, jeton) | Gestion des comptes et mots de passe oubliés |
| Liste des interventions du jour et fiche détaillée | Création / affectation d'interventions (rôle planificateur) |
| Changement de statut : en route, sur place, terminé, client absent | Réouverture d'une intervention clôturée |
| Compte rendu et pièces utilisées | Gestion des stocks et commande de pièces |
| Photos (avant / après / plaque / autre) | Facturation, devis, paiement en ligne |
| Signature client sur écran | Envoi réel du PDF au client (Could, non retenu au MVP) |
| File de synchronisation et mode hors ligne | Back-office web des planificateurs |
| Appel SMS simulé | Envoi réel de SMS (prestataire externe) |
| Historique de mes interventions traitées (US15, lecture) | Analyse statistique et tableaux de bord |

## 5. Points de vigilance

- **Le planificateur n'est pas un utilisateur de l'appli.** Il est représenté pour montrer l'origine des données et la destination des écritures (via l'API). Toute évolution back-office reste hors MVP.
- **Le client n'est pas authentifié.** Il signe sur le téléphone du technicien : c'est une signature « au nom du client », horodatée, sans compte.
- **Le système SMS est représenté hors frontière** pour éviter de laisser croire que l'application gère un vrai envoi.
