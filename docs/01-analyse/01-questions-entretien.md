# Étape 1.1 — Questions pour l'entretien client

**Projet :** Application mobile **Thermia Terrain**
**Client :** Thermia Services — Karim Benali, directeur des opérations
**Date de l'entretien :** 24 novembre 2026
**Durée prévue :** 1 h 30
**Support :** message initial de Karim (cahier des charges informel) + ces questions

Le message de Karim décrit un besoin réel mais incomplet : il ne dit pas qui crée les interventions, ce qui se passe quand le client est absent, combien de temps les données sont conservées, ni comment le technicien travaille vraiment avec ses gants. Les questions ci-dessous servent à lever ces zones floues **avant** de dessiner un écran.

Chaque question porte une ligne « Pourquoi » : elle indique la décision de conception qu'elle permet de prendre. Une question sans impact sur la conception est une question inutile.

---

## Thème 1 — Métier & processus

| # | Question | Pourquoi cette question |
|---|---|---|
| Q01 | Qui crée les interventions et qui les affecte aux techniciens ? Le technicien peut-il en créer une lui-même ? | Détermine si l'app mobile est en lecture seule sur le planning ou si elle doit proposer un écran de création. Cadre aussi les droits du rôle Technicien. |
| Q02 | Combien d'interventions un technicien traite-t-il par jour, et quelle est la durée moyenne ? | Fixe le volume de la liste du jour, le besoin de tri, la taille des écrans et les performances attendues (liste de 5 à 15 lignes). |
| Q03 | Une intervention peut-elle durer plusieurs jours (installation, pièce manquante) ? | Décide si le modèle de données et le cycle de vie doivent gérer une reprise le lendemain, ou si le MVP reste sur une intervention = une journée. |
| Q04 | Que fait le technicien quand le client est absent ou ne peut pas ouvrir ? | Détermine s'il faut un statut dédié, une preuve (photo de la porte), un commentaire obligatoire et qui replanifie. |
| Q05 | Le bon d'intervention doit-il être envoyé au client en PDF ? Si oui, par qui et quand ? | Évite de coder une génération de PDF dans l'app si le back-office s'en charge. Détermine aussi ce que la signature doit produire comme donnée. |
| Q06 | Quelles informations sont indispensables pour facturer sans ressaisie ? | Définit les champs obligatoires du compte rendu (travaux, durée, pièces) : ce sont les critères d'acceptation de la clôture. |
| Q07 | Comment les pièces utilisées sont-elles gérées aujourd'hui (stock, prix, références) ? | Décide entre une saisie libre (risque d'erreur) et un choix dans un catalogue fourni par le back-office. |

## Thème 2 — Utilisateurs & usage terrain

| # | Question | Pourquoi cette question |
|---|---|---|
| Q08 | Combien de techniciens utiliseront l'app, avec quel niveau numérique, et quelles langues lisent-ils ? | Dimensionne la formation, le niveau de simplification, la taille des textes et la nécessité d'icônes explicites. |
| Q09 | Dans quelles conditions le téléphone est-il utilisé : gants, froid, pluie, cave sombre, une main occupée ? | Justifie les zones tactiles de 56 px, les contrastes élevés, l'absence de gestes complexes et le mode « gros boutons ». |
| Q10 | Les techniciens utilisent-ils un téléphone professionnel ou personnel ? Quel forfait data ? | Décide qui administre l'appareil, si l'app peut stocker des photos localement, et si l'usage data doit être limité. |
| Q11 | Les planificateurs doivent-ils voir la position du technicien en continu ou seulement les changements de statut ? | Tranche une question RGPD majeure : géolocalisation continue = donnée sensible à justifier ; statut seul = suffisant pour le besoin exprimé. |

## Thème 3 — Contraintes techniques

| # | Question | Pourquoi cette question |
|---|---|---|
| Q12 | À quelle fréquence les techniciens sont-ils sans réseau, et pendant combien de temps ? | Fixe la profondeur du mode hors ligne : simple cache de lecture ou saisie complète avec file de synchronisation. |
| Q13 | Quel est le parc réel : modèles Android, versions d'iOS, taille d'écran, appareils anciens ? | Fixe le plancher de compatibilité (Android 8+, iOS 15+) et la résolution de référence des maquettes. |
| Q14 | Le planning peut-il changer en cours de journée (urgence, désistement, réaffectation) ? | Impose un rafraîchissement de la liste, une gestion des interventions retirées et un message clair au technicien. |
| Q15 | Que doit-il se passer si la synchronisation échoue ou entre en conflit avec le back-office ? | Détermine la stratégie de résolution (réessai, mise en quarantaine, alerte planificateur) et l'écran de file de synchronisation. |

## Thème 4 — Données & RGPD

| # | Question | Pourquoi cette question |
|---|---|---|
| Q16 | Quelles données personnelles sont stockées, où, et pendant combien de temps ? | Obligatoire pour la conformité : finalités, minimisation, durées de conservation par type de donnée. |
| Q17 | Les photos de chantier peuvent-elles montrer des personnes, des intérieurs, des documents ? Qui les consulte ? | Détermine les règles de prise de vue, l'information du client, les droits d'accès et d'effacement. |
| Q18 | La signature du client est-elle conservée comme preuve ? Combien de temps ? | Fixe le format de stockage (image + nom + horodatage) et la durée de conservation (valeur probatoire). |

## Thème 5 — Planning & délais

| # | Question | Pourquoi cette question |
|---|---|---|
| Q19 | Que signifie « première version pour le printemps » : date cible, périmètre minimal, budget ? | Permet de prioriser le backlog MoSCoW et de découper les 5 paliers de livraison. |
| Q20 | Qui forme les techniciens et comment mesure-t-on le succès de la V1 ? | Définit les indicateurs de succès (délai de facturation, bons perdus) et les livrables de conduite du changement. |

> Total : **20 questions**, réparties en 5 thèmes. Les réponses et les décisions prises figurent dans le compte rendu (`02-compte-rendu-entretien.md`).

---

## Questions de secours (si le temps manque)

Ces questions sont facultatives pour l'entretien du 24/11, mais utiles plus tard :

- Combien de bons papier sont perdus ou illisibles par mois aujourd'hui ?
- Le client reçoit-il un SMS de confirmation la veille, en plus du SMS « en route » ?
- Existe-t-il des interventions à plusieurs techniciens (renfort) ?
- Faut-il gérer les contrats d'entretien annuel et les rappels ?
