# Étape 1.4 — Backlog de user stories

**Application :** Thermia Terrain (mobile React Native / Expo, TypeScript)
**Référence :** compte rendu d'entretien du 24/11/2026, décisions D01 à D14
**Priorisation :** MoSCoW (Must / Should / Could / Won't). Les « Won't » de la V1 figurent en fin de document.

Écrans de référence : **E1** Connexion · **E2** Liste du jour · **E3** Fiche intervention · **E4** Compte rendu & pièces · **E5** Photos · **E6** Signature · **E7** Récapitulatif · **E8** File de synchronisation · **E9** Client absent · **E10** États vides / hors ligne / erreur.

---

## 1. Tableau du backlog

| ID | Rôle | User story | MoSCoW | Palier | Écrans |
|---|---|---|---|---|---|
| US01 | Technicien | En tant que technicien, je veux me connecter avec mon identifiant et un code PIN à 4 chiffres, afin d'accéder à ma journée sans retenir un mot de passe compliqué. | Must | 2 | E1 |
| US02 | Technicien | En tant que technicien, je veux voir la liste de mes interventions du jour triées par créneau, afin de savoir où aller et dans quel ordre. | Must | 2 | E2 |
| US03 | Technicien | En tant que technicien, je veux consulter la fiche détaillée d'une intervention (client, adresse, accès, équipement, consignes), afin de préparer mon arrivée sans appeler le bureau. | Must | 2 | E3 |
| US04 | Technicien | En tant que technicien, je veux déclarer « En route » en un appui, afin de prévenir le client et le planificateur de mon départ. | Must | 2 | E3 |
| US05 | Technicien | En tant que technicien, je veux déclarer « Sur place » à mon arrivée, afin que le planificateur suive l'avancement en temps réel. | Must | 2 | E3 |
| US06 | Technicien | En tant que technicien, je veux saisir le compte rendu (travaux réalisés, observations, durée), afin de ne plus recopier le bon papier le vendredi. | Must | 3 | E4 |
| US07 | Technicien | En tant que technicien, je veux ajouter les pièces utilisées depuis le catalogue, afin que la facturation soit exacte et sans ressaisie. | Must | 3 | E4 |
| US08 | Technicien | En tant que technicien, je veux prendre des photos du chantier (avant / après / plaque signalétique), afin de garder une preuve fiable en cas de litige. | Must | 3 | E5 |
| US09 | Technicien | En tant que technicien, je veux faire signer le client sur l'écran, afin d'obtenir une preuve d'exécution sans papier. | Must | 3 | E6 |
| US10 | Technicien | En tant que technicien, je veux vérifier un récapitulatif puis clôturer l'intervention, afin d'envoyer au bureau un dossier complet en une fois. | Must | 3 | E7 |
| US11 | Technicien | En tant que technicien, je veux consulter ma journée et mes fiches sans réseau, afin de travailler dans les caves et chaufferies. | Must | 4 | E2, E3 |
| US12 | Technicien | En tant que technicien, je veux saisir mon compte rendu hors ligne et voir les éléments en attente d'envoi, afin de ne rien perdre et de savoir où j'en suis. | Must | 4 | E4, E7, E8 |
| US13 | Technicien | En tant que technicien, je veux voir et relancer les éléments dont l'envoi a échoué, afin de résoudre un problème sans appeler le bureau. | Should | 4 | E8 |
| US14 | Technicien | En tant que technicien, je veux déclarer un client absent avec un motif, une photo de la porte (recommandée) et un commentaire, afin que le rendez-vous soit replanifié et non facturé. | Must | 2 | E9 |
| US15 | Technicien | En tant que technicien, je veux revoir mes interventions terminées de la journée, afin de montrer la preuve au client ou de vérifier un oubli. | Should | 2 | E2, E3 |
| US16 | Technicien | En tant que technicien, je veux appeler le client en un geste depuis la fiche, afin de le prévenir quand je suis en retard ou que je ne trouve pas l'adresse. | Could | 2 | E3 |

**Total : 16 user stories — 13 Must, 2 Should, 1 Could.**

---

## 2. Critères d'acceptation (Gherkin)

### US01 — Connexion par identifiant et code PIN
**AC1**
- **Étant donné** que je suis sur l'écran de connexion et que j'ai saisi un identifiant connu et le bon code PIN,
- **Quand** j'appuie sur « Se connecter »,
- **Alors** l'application ouvre la liste de mes interventions du jour et affiche mon prénom.

**AC2**
- **Étant donné** que j'ai saisi un code PIN erroné,
- **Quand** je valide,
- **Alors** un message clair s'affiche (« Code incorrect. 2 essais restants ») et le champ est vidé, sans révéler quel identifiant existe.

**AC3**
- **Étant donné** que le réseau est absent au moment de la connexion,
- **Quand** je valide mes identifiants,
- **Alors** un message explique que la première connexion nécessite le réseau et je ne peux pas entrer.

### US02 — Liste des interventions du jour
**AC1**
- **Étant donné** que je suis connecté avec une journée de 6 interventions,
- **Quand** j'ouvre l'application,
- **Alors** les 6 interventions s'affichent triées par heure de début, avec heure, nom du client, ville et badge de statut.

**AC2**
- **Étant donné** que je n'ai aucune intervention planifiée,
- **Quand** j'ouvre la liste,
- **Alors** un état vide s'affiche avec un message bienveillant et le bouton « Rafraîchir ».

**AC3**
- **Étant donné** que le back-office ajoute une intervention en cours de journée,
- **Quand** je rafraîchis la liste ou reviens sur l'application,
- **Alors** la nouvelle intervention apparaît avec le badge « Nouveau ».

### US03 — Fiche intervention détaillée
**AC1**
- **Étant donné** que j'appuie sur une intervention de la liste,
- **Quand** la fiche s'ouvre,
- **Alors** je vois le nom du client, son téléphone, l'adresse complète, l'étage, le digicode, le type d'équipement et les consignes.

**AC2**
- **Étant donné** que la fiche contient un accès particulier (code portail, chien, gardien),
- **Quand** je la consulte,
- **Alors** ces informations sont visibles sans défilement supplémentaire, dans un encadré « Accès ».

**AC3**
- **Étant donné** que l'intervention a déjà été clôturée par le bureau,
- **Quand** j'ouvre la fiche,
- **Alors** la fiche s'affiche en lecture seule et les boutons de statut sont désactivés avec une explication.

### US04 — Déclarer « En route »
**AC1**
- **Étant donné** une intervention au statut « Planifiée »,
- **Quand** j'appuie sur le bouton « Je pars »,
- **Alors** le statut passe à « En route », l'heure de départ est enregistrée et une confirmation s'affiche.

**AC2**
- **Étant donné** que le statut « En route » vient d'être appliqué,
- **Quand** l'action est enregistrée,
- **Alors** l'application déclenche l'envoi simulé du message client et journalise cet appel, sans envoyer de SMS réel.

**AC3**
- **Étant donné** que je suis hors ligne,
- **Quand** j'appuie sur « Je pars »,
- **Alors** le statut change localement et l'action est ajoutée à la file de synchronisation.

### US05 — Déclarer « Sur place »
**AC1**
- **Étant donné** une intervention au statut « En route »,
- **Quand** j'appuie sur « Je suis sur place »,
- **Alors** le statut passe à « Sur place » et l'heure d'arrivée est enregistrée.

**AC2**
- **Étant donné** une intervention au statut « Planifiée »,
- **Quand** j'ouvre la fiche,
- **Alors** le bouton « Je suis sur place » n'est pas proposé : seuls les statuts autorisés sont affichés.

### US06 — Saisie du compte rendu
**AC1**
- **Étant donné** que je suis sur l'écran de compte rendu,
- **Quand** je saisis au moins 10 caractères de travaux réalisés et une durée,
- **Alors** la saisie est enregistrée automatiquement sur le téléphone et le bouton « Continuer » devient actif.

**AC2**
- **Étant donné** que le champ « Travaux réalisés » est vide ou trop court,
- **Quand** j'essaie de continuer,
- **Alors** le champ est signalé et je ne peux pas atteindre le récapitulatif.

**AC3**
- **Étant donné** que je quitte l'écran sans valider,
- **Quand** je reviens,
- **Alors** mon texte et ma durée sont toujours là.

### US07 — Pièces utilisées
**AC1**
- **Étant donné** que je suis sur le compte rendu,
- **Quand** j'ajoute la pièce « Circulateur Grundfos UPM3 » avec la quantité 1,
- **Alors** la ligne apparaît avec la référence, la désignation et la quantité, sans prix modifiable.

**AC2**
- **Étant donné** une pièce déjà ajoutée,
- **Quand** j'augmente la quantité à 3,
- **Alors** la liste affiche 3 unités et le total des lignes est mis à jour.

**AC3**
- **Étant donné** une quantité à 0,
- **Quand** je valide,
- **Alors** la ligne est supprimée et aucune pièce à quantité nulle n'est envoyée.

### US08 — Photos du chantier
**AC1**
- **Étant donné** que je suis sur l'écran photos,
- **Quand** j'appuie sur « Ajouter une photo » et choisis l'appareil photo,
- **Alors** la photo est enregistrée dans le dossier de l'application, rattachée à l'intervention avec son type (avant / après / plaque / autre) et son horodatage.

**AC2**
- **Étant donné** que j'ai déjà 10 photos,
- **Quand** j'essaie d'en ajouter une onzième,
- **Alors** un message m'indique la limite et le bouton est désactivé.

**AC3**
- **Étant donné** que je refuse l'autorisation d'accès à l'appareil photo,
- **Quand** j'appuie sur « Ajouter une photo »,
- **Alors** un message explique comment autoriser l'accès, sans bloquer le reste de l'intervention.

### US09 — Signature du client
**AC1**
- **Étant donné** que je suis sur l'écran de signature,
- **Quand** le client signe puis appuie sur « Valider la signature »,
- **Alors** l'image de la signature, le nom du signataire et l'horodatage sont enregistrés avec l'intervention.

**AC2**
- **Étant donné** que la zone de signature est vide,
- **Quand** j'appuie sur « Valider »,
- **Alors** une demande de signature s'affiche et je ne peux pas valider.

**AC3**
- **Étant donné** que le client refuse de signer,
- **Quand** je coche « Le client refuse de signer » et saisis un motif,
- **Alors** la mention de refus est enregistrée et la clôture reste possible.

### US10 — Récapitulatif et clôture
**AC1**
- **Étant donné** que le compte rendu, les pièces et la signature sont renseignés,
- **Quand** j'ouvre le récapitulatif puis appuie sur « Terminer l'intervention »,
- **Alors** le statut passe à « Terminée », l'heure de clôture est enregistrée et la fiche devient non modifiable.

**AC2**
- **Étant donné** qu'il manque la signature (et qu'aucun refus n'est déclaré),
- **Quand** j'appuie sur « Terminer l'intervention »,
- **Alors** la clôture est bloquée et un message indique précisément l'élément manquant.

**AC3**
- **Étant donné** une intervention terminée,
- **Quand** je rouvre la fiche,
- **Alors** aucun champ n'est modifiable et le bandeau « Intervention terminée » est affiché.

### US11 — Consultation hors ligne
**AC1**
- **Étant donné** que j'ai ouvert l'application connecté au réseau,
- **Quand** je perds le réseau et rouvre la liste,
- **Alors** mes interventions du jour restent visibles avec un bandeau « Hors ligne ».

**AC2**
- **Étant donné** que je n'ai jamais synchronisé mes données sur ce téléphone,
- **Quand** j'ouvre l'application hors ligne,
- **Alors** l'état vide explique qu'une première connexion au réseau est nécessaire.

### US12 — Saisie hors ligne et file de synchronisation
**AC1**
- **Étant donné** que je termine une intervention hors ligne,
- **Quand** je valide la clôture,
- **Alors** l'intervention est enregistrée localement, marquée « À envoyer » et le compteur de la file augmente.

**AC2**
- **Étant donné** que 3 éléments sont en attente et que le réseau revient,
- **Quand** l'application détecte le réseau,
- **Alors** elle envoie automatiquement les éléments dans l'ordre, met à jour le compteur et affiche « Tout est envoyé ».

**AC3**
- **Étant donné** qu'un élément a déjà été envoyé,
- **Quand** la synchronisation le rejoue (nouvel essai après coupure),
- **Alors** aucun doublon n'est créé sur le serveur grâce au `clientMutationId`.

### US13 — Échecs de synchronisation
**AC1**
- **Étant donné** qu'un élément est en échec pour une raison métier (intervention déjà clôturée),
- **Quand** j'ouvre la file de synchronisation,
- **Alors** l'élément est marqué « À vérifier » avec un message compréhensible et un bouton « Réessayer ».

**AC2**
- **Étant donné** un élément en échec réseau,
- **Quand** le réseau revient,
- **Alors** l'application réessaie automatiquement trois fois avec un délai croissant, puis affiche l'état d'échec.

### US14 — Client absent
**AC1**
- **Étant donné** une intervention au statut « Sur place »,
- **Quand** j'appuie sur « Client absent », je choisis un motif et j'ajoute un commentaire (une photo de la porte est recommandée),
- **Alors** le statut passe à « Client absent » et l'intervention est signalée au back-office pour replanification.

**AC2**
- **Étant donné** que je déclare un client absent sans photo ni commentaire,
- **Quand** je valide,
- **Alors** la validation est bloquée avec un message indiquant les deux éléments obligatoires.

**AC3**
- **Étant donné** une intervention au statut « Client absent »,
- **Quand** je la facture ou la clôture,
- **Alors** cela est impossible : le statut est final côté technicien.

### US15 — Revoir les interventions terminées
**AC1**
- **Étant donné** que j'ai terminé 2 interventions aujourd'hui,
- **Quand** j'ouvre la liste et choisis le filtre « Terminées »,
- **Alors** seules ces 2 interventions s'affichent, en lecture seule.

**AC2**
- **Étant donné** une intervention terminée,
- **Quand** j'ouvre son récapitulatif,
- **Alors** je vois la signature, les photos et les pièces enregistrées, sans possibilité de modification.

### US16 — Appeler le client
**AC1**
- **Étant donné** que la fiche affiche le numéro du client,
- **Quand** j'appuie sur « Appeler le client »,
- **Alors** l'application de téléphone s'ouvre avec le numéro prérempli.

**AC2**
- **Étant donné** que le numéro du client est absent de la fiche,
- **Quand** j'ouvre l'intervention,
- **Alors** le bouton d'appel est masqué.

---

## 3. Synthèse MoSCoW

| Priorité | Nombre | User stories |
|---|---|---|
| **Must** | 13 | US01, US02, US03, US04, US05, US06, US07, US08, US09, US10, US11, US12, US14 |
| **Should** | 2 | US13, US15 |
| **Could** | 1 | US16 |
| **Won't (V1)** | — | Facturation, stock, back-office, PDF, SMS réel, géolocalisation continue, multi-jours, paiement |

**Must livrés par palier :** palier 2 = US01, US02, US03, US04, US05, US14, US15 · palier 3 = US06, US07, US08, US09, US10 · palier 4 = US11, US12, US13 · bonus palier 5 = US16 et durcissement sécurité.

## 4. Matrice de couverture US → RG → écran

| US | Règles associées | Écran(s) | Palier |
|---|---|---|---|
| US01 | RG14, RG15 | E1 | 2 |
| US02 | RG02, RG03 | E2, E10 | 2 |
| US03 | RG02 | E3 | 2 |
| US04 | RG04, RG13 | E3 | 2 |
| US05 | RG04 | E3 | 2 |
| US06 | RG05, RG12 | E4 | 3 |
| US07 | RG11, RG12 | E4 | 3 |
| US08 | RG16 | E5 | 3 |
| US09 | RG05, RG06 | E6 | 3 |
| US10 | RG01, RG04, RG05 | E7 | 3 |
| US11 | RG02, RG16 | E2, E3, E10 | 4 |
| US12 | RG08, RG09, RG10 | E4, E7, E8 | 4 |
| US13 | RG10 | E8 | 4 |
| US14 | RG04, RG07 | E9 | 2 |
| US15 | RG01 | E2, E3 | 2 |
| US16 | RG02 | E3 | 2 |

## 5. Definition of Ready (une US peut entrer en sprint si…)

- Elle est rédigée au format « En tant que…, je veux…, afin de… » et rattachée à un palier.
- Elle possède au moins 2 critères d'acceptation en Gherkin, validés par le chef de projet.
- Ses règles de gestion et ses écrans de maquette sont identifiés.
- Ses dépendances techniques sont connues (API, permission, bibliothèque).
- Elle tient dans un sprint (pas de US « parapluie »).

## 6. Definition of Done (une US est terminée si…)

- Le code est en TypeScript strict, sans erreur de compilation ni de lint.
- Les critères d'acceptation sont vérifiés manuellement sur Android et, si disponible, sur iOS.
- Les états vide, hors ligne, chargement et erreur sont traités.
- Les zones tactiles font au moins 56 × 56 px et les libellés sont explicites.
- Aucun composant d'écran n'appelle directement l'API : le service de données est utilisé.
- La revue de code est faite et la branche est fusionnée avec un message de commit explicite.
- Le README est mis à jour si le lancement ou la configuration change.
