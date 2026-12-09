# Étape 1.5 — Règles de gestion

Les règles de gestion sont la référence unique pour l'application mobile, l'API factice et, plus tard, le back-office. Elles sont numérotées et citées dans le backlog (matrice de couverture) et dans les tests.

Statuts : `planifiee` · `en_route` · `sur_place` · `terminee` · `client_absent`.
Libellés affichés : Planifiée · En route · Sur place · Terminée · Client absent.

Légende « Appliquée dans » : **App** = application mobile, **API** = API factice / contrôle serveur, **BO** = back-office (hors périmètre, simulé).

---

## Synthèse

| # | Règle | Appliquée dans |
|---|---|---|
| RG01 | Une intervention terminée ne peut plus être modifiée par le technicien. | App + API |
| RG02 | Seul le technicien affecté peut consulter et modifier une intervention. | App + API |
| RG03 | Le technicien ne crée ni ne supprime d'intervention : il met seulement à jour le statut et le contenu terrain. | App + API |
| RG04 | Seules les transitions de statut listées sont autorisées. | App + API |
| RG05 | La clôture exige un compte rendu (travaux réalisés ≥ 10 caractères) et une durée réelle. | App + API |
| RG06 | La clôture exige une signature, ou une mention de refus motivée. | App + API |
| RG07 | Le statut « Client absent » exige un motif et un commentaire (≥ 5 caractères) ; une photo de la porte est recommandée. | App + API |
| RG08 | Chaque changement de statut est horodaté côté téléphone, puis réconcilié avec l'heure serveur à la synchronisation. | App + API |
| RG09 | Toute mutation envoyée porte un `clientMutationId` unique : la rejouer ne crée pas de doublon. | App + API |
| RG10 | La file de synchronisation est traitée en FIFO ; une erreur métier (4xx) met l'élément en quarantaine sans bloquer la suite. | App |
| RG11 | Les pièces viennent du catalogue ; la quantité est strictement positive et le prix n'est pas modifiable. | App + API |
| RG12 | Une intervention possède au plus un compte rendu ; il reste modifiable tant que l'intervention n'est pas terminée. | App + API |
| RG13 | Le passage « En route » déclenche une notification client simulée, une seule fois par intervention. | App |
| RG14 | Le jeton de session expire au bout de 12 heures ; l'application déconnecte alors le technicien. | App + API |
| RG15 | Après 5 codes PIN erronés, le compte est verrouillé 5 minutes. | App + API |
| RG16 | Les photos sont stockées dans le dossier de l'application (jamais dans la galerie), limitées à 10 par intervention et purgées du téléphone 7 jours après synchronisation. | App + API |

---

## Détail des règles

### RG01 — Intervention terminée non modifiable
Une intervention au statut `terminee` ne peut plus être modifiée par le technicien : ni statut, ni compte rendu, ni pièces, ni photos, ni signature.
**Justification :** la clôture vaut preuve contractuelle et déclenche la facturation. Toute modification après coup rendrait le litige insoluble et la facture contestable.
**Application :** l'app affiche un bandeau « Intervention terminée » et désactive tous les champs ; l'API refuse toute mise à jour du contenu si `statut = terminee` (HTTP 409).
**Exception :** seul le back-office peut corriger, avec trace d'audit (hors périmètre mobile).

### RG02 — Accès limité au technicien affecté
Un technicien ne voit que les interventions où `technicienId` correspond à son identifiant. Il ne peut ni lire ni modifier les autres.
**Justification :** les fiches contiennent l'adresse du domicile, le digicode et le téléphone du client : données personnelles sensibles. Le moindre accès large serait une violation RGPD et un risque de sécurité.
**Application :** filtrage dans le service de données, vérification du jeton côté API (403 sinon).

### RG03 — Pas de création côté technicien
Les interventions sont créées et affectées par les planificateurs. L'app mobile n'expose aucun écran de création ni de suppression.
**Justification :** décision D01. Le planning est la responsabilité du bureau ; une création sauvage casserait la facturation et le suivi.
**Application :** pas d'écran, pas de méthode `create` dans le service ; l'API renvoie 405 sur `POST /interventions` avec le jeton technicien.

### RG04 — Transitions de statut autorisées
| De | Vers | Événement |
|---|---|---|
| `planifiee` | `en_route` | Le technicien appuie sur « Je pars » |
| `planifiee` | `client_absent` | Le technicien constate l'absence sans déplacement possible |
| `en_route` | `sur_place` | Le technicien appuie sur « Je suis sur place » |
| `en_route` | `client_absent` | Absence constatée à l'arrivée |
| `sur_place` | `terminee` | Clôture validée (récapitulatif) |
| `sur_place` | `client_absent` | Personne ne peut ouvrir / signer |
| `terminee` | — | Statut final (RG01) |
| `client_absent` | — | Statut final côté technicien ; replanification par le BO |

Toute autre transition est refusée (HTTP 409).
**Justification :** sans machine à états, un technicien pourrait « terminer » une intervention jamais commencée, ou repasser une intervention terminée en « en route ». Le suivi temps réel des planificateurs perdrait tout sens.
**Application :** fonction unique de validation des transitions, partagée par l'app et testée unitairement ; API refusant les transitions illégales.

### RG05 — Contenu minimal de clôture
La clôture exige : travaux réalisés (≥ 10 caractères), observations facultatives, durée réelle > 0. Sans cela, pas de clôture.
**Justification :** ce sont les quatre éléments nécessaires à la facturation (Q06). Un compte rendu vide provoque une facture contestée et un retour au téléphone.
**Application :** validation du formulaire, bouton « Terminer » désactivé avec la liste des manques ; contrôle serveur identique.

### RG06 — Signature ou refus motivé
La clôture exige soit une signature (image + nom du signataire + horodatage), soit la case « Le client refuse de signer » avec un motif et le nom de la personne rencontrée.
**Justification :** la signature est la preuve d'exécution (Q18). Mais un client peut refuser : bloquer la clôture forcerait le technicien à ne rien saisir et à revenir au papier.
**Application :** écran de signature, validation croisée avant clôture ; API vérifiant la présence d'une signature ou d'un motif de refus.

### RG07 — Conditions du statut « Client absent »
Le statut `client_absent` exige : un motif choisi dans une liste (4 motifs) et un commentaire (≥ 5 caractères). Une photo de la porte ou du logement est **recommandée mais facultative** : la revue client du 12/03/2026 a refusé de bloquer un technicien qui n'a pas d'appareil photo disponible. L'intervention n'est ni facturée ni clôturée ; le back-office la replanifie.
**Justification :** décision D03. Sans statut dédié, l'intervention resterait « en route » indéfiniment. Le motif et le commentaire suffisent à tracer l'absence ; la photo renforce la preuve sans devenir une condition de blocage.
**Application :** écran dédié, photo facultative prise à l'appareil photo (jamais dans la galerie), puis contrôle serveur du motif et du commentaire.

### RG08 — Horodatage et heure serveur
Chaque événement (départ, arrivée, clôture, absence) enregistre l'heure du téléphone (`horodatageLocal`). À la synchronisation, l'API renvoie son heure (`horodatageServeur`) et l'app conserve les deux.
**Justification :** l'heure d'un téléphone peut être fausse (fuseau, réglage manuel). En cas de litige, c'est l'heure serveur qui fait foi, mais l'heure locale explique un décalage.
**Application :** modèle d'événement avec les deux champs ; l'app n'écrase jamais l'heure serveur.

### RG09 — Idempotence des mutations
Chaque mutation (changement de statut, compte rendu, photo, signature) porte un `clientMutationId` (UUID généré sur le téléphone). Si l'API reçoit deux fois le même identifiant, elle renvoie le résultat du premier envoi sans rien recréer.
**Justification :** hors ligne, un envoi peut réussir côté serveur mais échouer côté téléphone (coupure après réception). Sans idempotence, le technicien créerait des doublons de photos ou de pièces.
**Application :** génération à la création de l'élément de file ; contrôle dans l'API factice ; test unitaire dédié.

### RG10 — Ordre et quarantaine de la file
La file est traitée dans l'ordre d'ajout (FIFO). Une erreur réseau ou 5xx déclenche un réessai (3 tentatives, délai croissant). Une erreur métier (400, 403, 404, 409) place l'élément en quarantaine « À vérifier » sans bloquer les suivants.
**Justification :** un élément bloqué ne doit pas empêcher l'envoi des 10 autres. Mais une erreur métier ne se résout pas en réessayant : il faut une action humaine.
**Application :** service de synchronisation ; écran E8 affichant l'état par élément et le bouton « Réessayer ».

### RG11 — Pièces issues du catalogue
Le technicien choisit une pièce dans le catalogue (référence, désignation, unité). La quantité est un entier strictement positif. Le prix unitaire est affiché à titre indicatif et n'est pas modifiable.
**Justification :** les erreurs de référence manuelle empêchent la facturation (Q07) ; un prix modifiable sur le terrain ouvrirait la porte à des écarts non tracés.
**Application :** sélecteur de pièces, quantité contrôlée (1 à 99), ligne à 0 supprimée ; API refusant un prix différent du catalogue.

### RG12 — Un seul compte rendu, modifiable jusqu'à la clôture
Une intervention possède au plus un compte rendu (relation 1–1). Le technicien peut le modifier autant de fois qu'il veut tant que le statut n'est pas `terminee`.
**Justification :** un seul compte rendu évite les versions contradictoires ; la modification avant clôture est nécessaire (oubli, erreur de saisie).
**Application :** upsert local et serveur sur `interventionId` ; refus après clôture (RG01).

### RG13 — Notification client simulée, une seule fois
Le premier passage au statut `en_route` déclenche un appel simulé au service de notification (message « Votre technicien est en route »). L'appel est journalisé localement. Aucun SMS réel n'est envoyé.
**Justification :** décision D10 et hors périmètre. Un envoi multiple agacerait le client et fausserait la démonstration.
**Application :** drapeau `notificationEnvoyee` sur l'intervention, testé avant l'appel ; service `notifications.ts` avec fonction factice.

### RG14 — Expiration de la session
Le jeton de session expire au bout de 12 heures. À l'expiration, l'application efface le jeton, conserve les données locales et renvoie le technicien à l'écran de connexion avec un message.
**Justification :** un téléphone perdu ou volé ne doit pas donner accès aux adresses des clients indéfiniment. 12 heures couvrent une journée de travail, pas une nuit.
**Application :** stockage sécurisé avec date d'expiration ; contrôle au démarrage et au retour au premier plan ; réponse 401 de l'API traitée.

### RG15 — Verrouillage après échecs de connexion
Après 5 codes PIN erronés consécutifs, le compte est verrouillé pendant 5 minutes. Le compteur est remis à zéro après une connexion réussie. Le message indique le temps restant, sans révéler si l'identifiant existe.
**Justification :** un PIN à 4 chiffres ne représente que 10 000 combinaisons : sans verrouillage, il se devine en quelques minutes.
**Application :** compteur local + contrôle API ; message d'erreur neutre.

### RG16 — Stockage et purge des photos
Les photos sont enregistrées dans le dossier privé de l'application, jamais dans la galerie. Maximum 10 photos par intervention, compressées à 1,5 Mo maximum chacune. Après synchronisation confirmée, elles restent consultables 7 jours sur le téléphone puis sont supprimées (le serveur les conserve 5 ans).
**Justification :** décisions D14 et Q16. Les photos sur le téléphone personnel posent un problème RGPD et saturent le stockage. La purge évite d'accumuler des images de logements pendant des années.
**Application :** `expo-image-picker` avec copie dans `FileSystem.documentDirectory`, contrôle du nombre, tâche de purge au démarrage ; API supprimant les fichiers après envoi.

---

## Matrice règle → user story

| Règle | User stories concernées |
|---|---|
| RG01 | US10, US15 |
| RG02 | US02, US03, US11, US16 |
| RG03 | US02 |
| RG04 | US04, US05, US10, US14 |
| RG05 | US06, US10 |
| RG06 | US09, US10 |
| RG07 | US14 |
| RG08 | US12 |
| RG09 | US12 |
| RG10 | US12, US13 |
| RG11 | US07 |
| RG12 | US06, US07 |
| RG13 | US04 |
| RG14 | US01 |
| RG15 | US01 |
| RG16 | US03, US08, US11 |
