# Étape 1.2 — Compte rendu d'entretien client

| | |
|---|---|
| **Projet** | Thermia Terrain — application mobile technicien |
| **Date** | 24 novembre 2026, 9 h 00 – 10 h 30 |
| **Lieu** | Visioconférence (enregistrement autorisé, notes partagées) |
| **Client** | Karim Benali — directeur des opérations, Thermia Services |
| **Équipe projet** | Chef de projet, développeur mobile, designer UI/UX, référent qualité/RGPD |
| **Objet** | Cadrage du besoin, périmètre de la V1, contraintes terrain et données personnelles |

**Contexte rappelé par le client :** 28 techniciens, 3 planificateurs, environ 9 000 interventions par an, Seine-Saint-Denis. Aujourd'hui : planning par SMS la veille, bon papier en trois exemplaires, dépôt au bureau le vendredi, ressaisie manuelle, photos sur les téléphones personnels. Résultat : factures en retard de 10 à 15 jours, bons perdus, clients sans information d'arrivée, aucune preuve fiable en cas de litige.

---

## 1. Réponses aux questions

### Thème 1 — Métier & processus

**Q01 — Qui crée et affecte les interventions ?**
Les 3 planificateurs créent les interventions dans le back-office web à partir des demandes reçues par téléphone et par e-mail. Ils affectent un technicien en fonction de la zone et de la compétence. **Le technicien ne crée jamais d'intervention** : il peut seulement proposer une replanification via un commentaire. La V1 ne comporte donc aucun écran de création côté mobile.

**Q02 — Volume et durée.**
Entre 4 et 8 interventions par technicien et par jour, 45 à 90 minutes chacune. Les journées d'été sont plus chargées (entretiens de chaudières). La liste du jour dépasse rarement 10 lignes : un simple tri par créneau suffit, sans recherche complexe.

**Q03 — Intervention sur plusieurs jours.**
Cela arrive pour les installations de pompes à chaleur (2 à 3 jours). Pour la V1, une intervention = une journée : à la fin de la journée, le technicien clôture la partie réalisée et le planificateur crée une intervention de suite. Le commentaire de clôture doit permettre d'écrire « intervention à suivre ». La gestion multi-jours est reportée en V2.

**Q04 — Client absent.**
Cas fréquent (environ 5 % des rendez-vous). Le technicien sonne, attend 5 minutes, prend **une photo de la porte ou du logement (recommandée)**, choisit un motif, saisit un commentaire, puis déclare « Client absent ». L'intervention n'est pas facturée ; le planificateur la replanifie le lendemain depuis le back-office. Le technicien n'a pas à téléphoner au bureau : le statut suffit.

**Q05 — Bon en PDF.**
Oui, le client doit recevoir un bon en PDF, mais **la génération et l'envoi restent dans le back-office**, pas dans l'app mobile. L'app doit fournir tout le contenu nécessaire (compte rendu, pièces, photos, signature, horodatages). L'envoi du PDF est hors périmètre mobile.

**Q06 — Informations nécessaires à la facturation.**
Quatre éléments sont obligatoires : les **travaux réalisés** (texte libre, 10 caractères minimum), la **durée réelle**, les **pièces utilisées** (référence + quantité), et la **signature du client** (ou la mention de refus). Sans ces quatre éléments, la facture ne peut pas être émise : la clôture doit donc les exiger.

**Q07 — Pièces utilisées.**
Il existe un catalogue de pièces avec référence et prix. Aujourd'hui les techniciens écrivent la référence à la main, avec des erreurs. L'app doit proposer une **liste de pièces issues du catalogue** avec une quantité, sans permettre de modifier le prix. La gestion de stock est hors périmètre.

### Thème 2 — Utilisateurs & usage terrain

**Q08 — Population et niveau numérique.**
28 techniciens, de 23 à 58 ans. Environ un tiers est peu à l'aise avec le numérique : certains n'utilisent que l'appel et les SMS. Tous lisent le français ; plusieurs techniciens sont d'origine étrangère et préfèrent des phrases courtes et des icônes. Conclusion : **une action principale par écran**, des libellés en français simple, des icônes avec texte, pas de menu caché.

**Q09 — Conditions d'usage.**
Gants de protection obligatoires pour la plupart des interventions, mains parfois sales ou mouillées, caves et chaufferies sombres, utilisation debout, parfois sous la pluie. Le client insiste : « si ça demande de viser un petit bouton, ils abandonneront ». Décision : **zones tactiles de 56 × 56 px minimum** (au-dessus des 48 px demandés), contraste élevé, boutons pleine largeur en bas d'écran.

**Q10 — Téléphones et forfait.**
Téléphones **professionnels** fournis par l'entreprise (Android majoritaire, quelques iPhone). Forfait data 20 Go. Les photos ne doivent **pas** aller dans la galerie personnelle ni dans le cloud personnel. L'app peut donc stocker ses photos dans son propre dossier et les purger après synchronisation.

**Q11 — Suivi de position.**
Le besoin réel est de savoir **où en est chaque intervention** (planifiée, en route, sur place, terminée), pas de tracer le trajet. **Pas de géolocalisation continue.** L'horodatage des changements de statut suffit. Cela évite une donnée personnelle lourde et un sujet RGPD/CSE.

### Thème 3 — Contraintes techniques

**Q12 — Zones sans réseau.**
Chaufferies en sous-sol, caves, parkings, parfois des journées entières sans data. Le technicien doit pouvoir **consulter sa journée, saisir le compte rendu, prendre des photos et faire signer** sans réseau. La synchronisation se fait au retour du réseau, automatiquement, avec un indicateur visible.

**Q13 — Parc et compatibilité.**
Android 8 à 15, quelques iPhone sous iOS 15 et 16. Écrans de 5,5 à 6,7 pouces ; certains appareils d'entrée de gamme ont peu de mémoire. Référence de maquette : **390 × 844 px**. Plancher retenu : **Android 8+ / iOS 15+**.

**Q14 — Changements de planning en cours de journée.**
Oui, environ 2 à 3 fois par jour et par technicien : urgences, désistements, réaffectations. L'app doit rafraîchir la liste à l'ouverture et au retour au premier plan, signaler les nouvelles interventions et retirer celles qui ont été annulées, sans perdre la saisie en cours.

**Q15 — Échec de synchronisation.**
Si le serveur refuse une donnée (intervention déjà clôturée par le bureau, pièce supprimée), il ne faut pas bloquer les autres envois. Décision : **file de synchronisation visible**, réessai automatique sur les erreurs réseau, mise en quarantaine des erreurs métier avec un message compréhensible et une alerte au planificateur.

### Thème 4 — Données & RGPD

**Q16 — Données personnelles et durées.**
Données traitées : identité et coordonnées du client, adresse du logement, contenu de l'intervention, photos du chantier, signature, identité du technicien. Décisions : pas de géolocalisation, pas de données de santé, pas de contenu personnel du téléphone. Conservation : **photos 5 ans, signatures et bons 10 ans** (valeur probatoire et garantie décennale), coordonnées client tant que le contrat est actif puis 3 ans. Le référent RGPD valide les durées avant la mise en production.

**Q17 — Photos.**
Elles montrent l'équipement, la plaque signalétique, les tuyaux, parfois l'intérieur du logement. Le technicien doit demander l'accord oral du client et **éviter de cadrer des personnes ou des documents personnels**. Les photos ne sont visibles que par les techniciens affectés et le back-office. Droit d'accès et d'effacement : traité par le back-office, l'app n'a pas d'écran dédié.

**Q18 — Signature.**
La signature est une preuve d'exécution : elle est stockée comme **image + nom du signataire + horodatage**, rattachée à l'intervention. Conservation 10 ans. Si le client refuse de signer, le technicien coche « signature refusée », saisit un motif et le nom de la personne rencontrée ; la clôture reste possible avec cette mention.

### Thème 5 — Planning & délais

**Q19 — Délai et périmètre.**
Mise en service visée : **avril 2027** (printemps). Périmètre V1 = les 4 premiers paliers : consultation, statuts, compte rendu/photos/signature, hors ligne. La connexion par jeton et les tests automatisés sont traités en bonus si le planning le permet. Pas de facturation, pas de stock, pas de back-office, pas de paiement.

**Q20 — Formation et succès.**
Formation sur site en 30 minutes, une demi-journée par équipe, avec un technicien « référent » par agence. Indicateurs de succès : factures émises en **moins de 48 h** après l'intervention (aujourd'hui 10 à 15 jours), moins de 1 % de bons perdus, baisse des appels « où est le technicien ? ».

---

## 2. Décisions actées

| # | Décision | Conséquence sur le projet |
|---|---|---|
| D01 | Les interventions sont créées et affectées uniquement par les planificateurs (back-office simulé). | Aucun écran de création côté mobile ; le technicien est en lecture + mise à jour de statut. |
| D02 | Statuts retenus : `planifiee`, `en_route`, `sur_place`, `terminee`, `client_absent`. | Ces cinq valeurs sont la référence pour l'app, l'API et les diagrammes. |
| D03 | Client absent = statut dédié + motif + commentaire obligatoire, photo de la porte recommandée ; replanification par le back-office. | Écran dédié et règle de gestion associée ; pas de facturation dans ce cas. |
| D04 | Une intervention = une journée pour la V1 ; le multi-jours est reporté en V2. | Modèle de données simple, une seule date d'intervention. |
| D05 | Le bon PDF est généré et envoyé par le back-office, hors périmètre mobile. | L'app fournit les données et la signature, pas le document. |
| D06 | Les pièces viennent d'un catalogue (référence, désignation, prix non modifiable). | Écran de sélection avec quantité, pas de saisie libre de prix. |
| D07 | Connexion par identifiant technicien + code PIN à 4 chiffres, jeton renvoyé par l'API. | Écran de connexion simple, stockage sécurisé du jeton. |
| D08 | Mode hors ligne complet : cache local + file de synchronisation idempotente. | Palier 4 prioritaire, écran de file de synchronisation. |
| D09 | Pas de géolocalisation continue ; seuls les changements de statut sont horodatés. | Aucune permission de localisation demandée. |
| D10 | Notification client simulée au passage « en route » (aucun SMS réel envoyé). | Fonction d'appel factice journalisée, pas de passerelle SMS. |
| D11 | Zones tactiles ≥ 56 × 56 px, contraste WCAG AA, texte redimensionnable, pas de gestes complexes. | Charte graphique et composants imposés dès la maquette. |
| D12 | Durées de conservation : photos 5 ans, signature et bon 10 ans, coordonnées client 3 ans après la fin du contrat. | À confirmer par le référent RGPD avant mise en production. |
| D13 | V1 livrée pour avril 2027, paliers 1 à 4 obligatoires, palier 5 en bonus. | Découpage des sprints et du backlog par palier. |
| D14 | Téléphones professionnels uniquement ; photos stockées dans l'app, purgées après synchronisation. | Pas d'accès à la galerie personnelle, purge locale prévue. |

## 3. Points explicitement hors périmètre

- Facturation, devis et paiement en ligne.
- Gestion des stocks et réapprovisionnement des pièces.
- Back-office web des planificateurs (simulé par une API factice, pas développé).
- Envoi réel des SMS et e-mails au client (appel simulé et journalisé).
- Génération et envoi du bon au format PDF.
- Géolocalisation et suivi de trajet en temps réel.
- Multi-jours, interventions à plusieurs techniciens, contrats d'entretien et rappels.
- Gestion des droits RGPD en libre-service pour le client final.
- Version web et tablette.

## 4. Risques identifiés

| # | Risque | Impact | Probabilité | Mitigation |
|---|---|---|---|---|
| R01 | Rejet par les techniciens peu à l'aise avec le numérique | Adoption nulle, retour au papier | Moyenne | Personas Daniel, zones 56 px, une action par écran, formation 30 min, technicien référent. |
| R02 | Perte de données hors ligne (crash, batterie vide, désinstallation) | Perte de preuve, non-facturation | Moyenne | Écriture immédiate en local, file persistée, reprise après redémarrage, tests de coupure. |
| R03 | Conflit de synchronisation (bureau et technicien modifient la même intervention) | Statut incohérent, doublons | Moyenne | `clientMutationId` idempotent, horodatage serveur, mise en quarantaine et alerte planificateur. |
| R04 | Photos trop lourdes ou nombreuses | Stockage saturé, synchronisation lente | Élevée | Compression, maximum 10 photos, suppression locale après envoi confirmé. |
| R05 | Non-conformité RGPD (photos, signature, durée de conservation) | Sanction, perte de confiance | Faible | Minimisation, durées documentées, validation du référent RGPD, information du client. |
| R06 | API factice trop éloignée de l'API réelle | Reprise coûteuse en V2 | Moyenne | Contrat d'API documenté, service d'accès isolé dans `services/api.ts`, un seul point à remplacer. |
| R07 | Planning trop court avant avril 2027 | Livraison partielle | Moyenne | Paliers 1 à 4 obligatoires, palier 5 bonus, périmètre MoSCoW gelé après cet entretien. |
| R08 | Panne de la passerelle SMS (ou coût) | Client non prévenu | Faible | SMS simulé en V1, décision d'intégration reportée avec suivi réel des coûts. |

## 5. Prochaines étapes

1. Validation de ce compte rendu par Karim Benali (sous 48 h).
2. Rédaction du backlog et des règles de gestion, puis maquette basse fidélité.
3. Revue client de la maquette (10 minutes) et intégration des retours.
4. Diagrammes UML, puis développement par paliers.
