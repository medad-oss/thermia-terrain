# Étape 2.3 — Revue client de la maquette (10 minutes)

**Date :** 12 mars 2026, 9 h 00 — visioconférence
**Participants :** Karim Benali (directeur des opérations), Daniel Moreau (technicien, volontaire), l'équipe projet (2 personnes) — le formateur joue Karim.
**Support :** `04-maquette-haute-fidelite.html` projeté en partage d'écran, format 390 × 844.
**Objectif :** valider les écrans du MVP avant l'UML et le développement.

> **Note sur l'outil.** Figma n'était pas disponible dans l'environnement de travail. La maquette haute fidélité est donc livrée en **HTML/CSS cliquable** (`04-maquette-haute-fidelite.html`), auto-suffisante et utilisable hors ligne. Elle respecte le format 390 × 844, la charte et les états demandés, et peut être recopiée dans Figma sans travail de conception supplémentaire.

---

## 1. Déroulé de la revue (script)

| Temps | Séquence | Ce que l'on montre | Question posée |
|---|---|---|---|
| 0:00 – 1:00 | Rappel du cadre | Le périmètre MVP, l'appli du technicien uniquement | « On valide les écrans, pas encore la technique. » |
| 1:00 – 3:00 | Journée de Daniel | Connexion → liste → fiche → « Je pars » → « Sur place » | « Est-ce que Daniel trouve tout sans aide ? » |
| 3:00 – 5:00 | Travail sur place | Compte rendu, pièces, photos, signature | « Il manque une information ? » |
| 5:00 – 6:00 | Clôture | Récapitulatif, bouton « Terminer », écran de succès | « Qu'est-ce qui vous rassure à ce moment-là ? » |
| 6:00 – 7:30 | Cas difficiles | Client absent, hors ligne, file de synchronisation, échec | « Que fait Daniel si ça arrive ? » |
| 7:30 – 9:00 | Retours libres | — | « Qu'est-ce qu'on doit changer avant de coder ? » |
| 9:00 – 10:00 | Validation | Liste des décisions | « On peut passer à l'UML avec ces corrections ? » |

Règle de conduite : on ne défend pas la maquette. Chaque retour est noté, puis classé en **accepté**, **à trancher** ou **hors MVP**.

---

## 2. Retours reçus

### Karim Benali

1. **« Le client absent, c'est le cas qui nous coûte de l'argent. »** Aujourd'hui le bouton est un lien discret en bas de la fiche. Il veut un bouton visible, pleine largeur, atteignable en **2 appuis** depuis la liste, et jamais collé au bouton principal (risque de mauvaise manipulation).
2. **« L'adresse doit pouvoir être copiée et le client appelé d'un appui. »** Les techniciens utilisent Waze ou Google Maps, pas l'appli.
3. **« Ne mettez pas les prix. »** Le client voit l'écran pendant la signature. Les prix et le total relèvent de la facturation (hors périmètre).
4. **« Le planning n'est pas toujours juste. »** Il veut un bouton d'actualisation visible et l'heure de la dernière mise à jour.
5. **« Une intervention peut durer deux jours sur une installation. »** Il demande de ne pas bloquer la clôture si des photos manquent (elles peuvent arriver le lendemain) — mais la signature reste obligatoire.
6. **« Le SMS, on doit pouvoir vérifier qu'il est parti. »** Il veut la trace de l'envoi sur le récapitulatif.

### Daniel Moreau (technicien)

7. **« La signature, si c'est gribouillé, je fais comment ? »** Il veut un bouton **Recommencer** bien visible, et ne pas pouvoir valider un cadre vide.
8. **« La synchro, je ne comprends pas “3 éléments en attente”. »** Il préfère « 3 envois en attente » et une phrase qui dit qu'il peut continuer à travailler.
9. **« Le compte rendu, je n'ai pas envie d'écrire longtemps avec des gants. »** Il demande des phrases toutes faites à insérer (ex. « Entretien annuel complet effectué »).
10. **« Le digicode est petit. »** Il le veut en gros, avec le numéro d'étage, sur la fiche et pas seulement dans une note.
11. **« Si je me trompe de statut, je suis bloqué ? »** Question restée ouverte : l'appli interdit le retour en arrière (RG01). Décision : une correction passe par un appel au bureau, qui modifie côté back-office.

---

## 3. Décisions et impacts

| # | Retour | Décision | Impact |
|---|---|---|---|
| 1 | Client absent en 2 appuis, bouton large | **Accepté.** Bouton secondaire pleine largeur, 56 px, texte rouge, placé **sous** le bouton principal avec 16 px d'écart, sur la fiche | S3 Fiche, S4 Absent ; US14 ; RG07 ; critère « depuis la liste, 2 appuis » |
| 2 | Adresse copiable, appel direct | **Accepté.** Bouton **Appeler** (lien `tel:`) et appui long sur l'adresse = copier, avec retour visuel « Adresse copiée » | S3 ; US03 (adresse), US16 (appel) ; nouveau critère d'acceptation |
| 3 | Masquer les prix | **Accepté.** Nom + référence + quantité seulement. Pas de total. `prixUnitaire` reste côté serveur pour la facturation | S5 ; US07 ; aucun montant affiché dans l'appli (décision de revue) |
| 4 | Actualisation visible | **Accepté.** Heure de dernière mise à jour sous le titre + tirer pour actualiser + bouton dans l'état vide | S2, E1 ; US02 |
| 5 | Intervention sur deux jours | **Accepté pour la signature seulement.** Photos non bloquantes, compte rendu (travaux + durée) et signature obligatoires avant clôture. Le statut reste `sur_place` tant que la clôture n'est pas faite | S8 ; US10 ; RG05 et RG06 |
| 6 | Trace du SMS | **Accepté.** Le récapitulatif affiche l'heure d'envoi simulé et l'état (« envoyé ») | S8 ; US04 ; RG13 |
| 7 | Signature illisible | **Accepté.** Deux boutons **Effacer** et **Recommencer** de 56 px, sous le cadre ; « Valider » reste désactivé tant que le tracé est vide, avec un message si le tracé est trop court | S7 ; US09 ; RG06 |
| 8 | Vocabulaire de la synchro | **Accepté.** « 3 envois en attente », phrase « Vous pouvez continuer à travailler », une icône par état, aide en bas d'écran | S10, E3, E4 ; US13 ; RG10 ; critère de compréhension testé avec Daniel |
| 9 | Compte rendu plus rapide avec des gants | **Accepté (bonus, non bloquant).** 4 modèles de phrases insérables en un appui, sous le champ | S5 ; US06 |
| 10 | Digicode lisible | **Accepté.** Digicode et étage dans une pastille 18 px sous l'adresse, repris en haut de la fiche | S3 ; US03 ; charte : corps 18 px |
| 11 | Correction d'un statut erroné | **Hors appli.** Pas de retour arrière (RG01). Le bureau corrige ; l'appli affiche « Corrigée par le bureau » si le statut change côté serveur | S3, S10 ; US13 ; RG01 |

**Retours non retenus au MVP :** mode sombre, envoi réel de SMS, signature du client sur son propre téléphone, saisie des prix, photo obligatoire à chaque étape.

---

## 4. Ce que la revue a validé

- Le parcours principal en 3 appuis pour démarrer et 1 bouton par étape est compris par Daniel **sans explication**.
- Le bouton orange unique est jugé « évident » par les deux participants.
- Le bandeau hors ligne est jugé indispensable ; Karim demande qu'il ne soit jamais fermable.
- La liste sans prix et la fiche avec digicode correspondent au terrain.
- La maquette est **validée avec corrections** : l'UML et le développement peuvent commencer une fois les 10 retours ci-dessus appliqués.

---

## 5. Suivi

| Élément | État au 12/03/2026 |
|---|---|
| Maquette mise à jour (retours 1, 2, 3, 4, 6, 7, 8, 10) | Fait dans `04-maquette-haute-fidelite.html` |
| Retour 9 (phrases toutes faites) | Prévu au palier 3, non bloquant |
| Retour 5 (règles de clôture) | Reporté dans les règles de gestion RG05/RG06 |
| Validation formelle du client | Accord oral de Karim, à confirmer par écrit après l'UML |

---

## 6. Note de cohérence

Ce document a été rédigé avant la version finale du backlog. Tous les renvois `USxx` et `RGxx` ont été réalignés sur `docs/01-analyse/04-backlog-user-stories.md` (US01 → US16) et `docs/01-analyse/05-regles-de-gestion.md` (RG01 → RG16). Aucune décision produit n'a été modifiée : seuls les numéros de référence ont été corrigés.
