# Étape 1.6 — Exigences non fonctionnelles

Chaque exigence est mesurable et vérifiable. Elle s'applique à l'application mobile (Expo / React Native, TypeScript), à l'API factice et à la démonstration.

Environnement de référence : Android 8.0 sur téléphone d'entrée de gamme (2 Go de RAM), iOS 15 sur iPhone 11, écran 390 × 844 px, réseau 4G puis coupure simulée.

| # | Domaine | Exigence | Critère mesurable | Vérification |
|---|---|---|---|---|
| ENF01 | Hors ligne | L'app permet de consulter la journée, saisir un compte rendu, ajouter pièces et photos, faire signer et clôturer sans réseau. Les données sont mises en file et envoyées automatiquement au retour du réseau. | 100 % des actions du MVP réalisables en mode avion ; 0 perte de donnée après coupure ; envoi automatique en moins de 5 s après retour du réseau. | Test manuel en mode avion sur les 4 parcours, puis coupure pendant l'envoi ; vérification du compteur de file. |
| ENF02 | Accessibilité / gants | Toute action est utilisable avec des gants : zones tactiles ≥ 56 × 56 px (spec ≥ 48), espacement ≥ 8 px, contraste ≥ 4,5:1, texte redimensionnable jusqu'à 200 %, aucune action derrière un geste complexe, libellés explicites. | 0 cible < 56 px ; tous les textes ≥ 4,5:1 (vérif. outil) ; aucune fonction perdue à 200 % de taille de texte ; aucune action exigeant un appui long. | Audit de la maquette et de l'app (règle de mesure), test sur appareil avec gants d'hiver, test de taille de texte système à 200 %. |
| ENF03 | Sécurité | Jeton stocké dans un stockage sécurisé, jamais en clair dans AsyncStorage ; HTTPS obligatoire ; PIN jamais stocké en clair ; session expirée après 12 h ; verrouillage après 5 échecs. | Aucun secret lisible dans les fichiers locaux ; toute requête hors HTTPS refusée ; 401 traité en déconnexion ; 5 échecs → verrouillage. | Inspection du stockage (`expo-secure-store`), test de l'expiration, revue de code. |
| ENF04 | RGPD | Finalité limitée à l'exécution et à la preuve des interventions ; minimisation (pas de géolocalisation continue, pas de données de santé) ; durées de conservation définies ; droits d'accès et d'effacement traités par le back-office ; aucune donnée sur téléphone personnel. | Aucune permission de localisation demandée ; photos 5 ans, signature et bon 10 ans, coordonnées client 3 ans après fin de contrat ; aucune photo dans la galerie. | Revue des permissions du manifeste, vérification des durées côté API, validation par le référent RGPD. |
| ENF05 | Compatibilité | Fonctionne sur Android 8+ et iOS 15+, écrans de 5,5 à 6,7 pouces, maquette de référence 390 × 844. | Aucun écran tronqué ni chevauchement sur 360 × 640 et sur 390 × 844 ; build Android et iOS sans erreur. | Test sur émulateur 360 × 640, sur appareil Android réel et sur iOS si disponible. |
| ENF06 | Performance | Démarrage à froid < 3 s, affichage de la liste du jour < 1 s (données locales ou 4G), ouverture d'une fiche < 500 ms, appui sur un bouton réactif < 100 ms. | Mesures chronométrées sur l'appareil de référence ; aucune image > 1,5 Mo. | Mesure manuelle avec chronomètre, profil React Native, contrôle de la taille des images. |
| ENF07 | Maintenabilité | TypeScript strict, séparation écrans / composants / services de données, thème centralisé, règles métier pures et testables, lint sans erreur. | 0 erreur `tsc` ; 0 avertissement bloquant du lint ; aucune requête réseau dans un écran. | `npx tsc --noEmit`, `npm run lint`, revue d'architecture. |
| ENF08 | Robustesse / disponibilité | Aucune perte de saisie après crash, fermeture de l'app ou batterie vide ; l'app reste utilisable si l'API est indisponible ; reprise de la file au redémarrage. | Saisie retrouvée dans 100 % des cas après arrêt forcé ; app fonctionnelle sans API ; file rechargée au démarrage. | Test d'arrêt forcé pendant la saisie, test API coupée, redémarrage. |
| ENF09 | Simulation SMS | L'envoi réel de SMS est hors périmètre : l'app appelle une fonction simulée, journalise l'événement et affiche « Notification client simulée ». | 1 appel par intervention au premier passage « En route » ; 0 requête vers un opérateur SMS ; trace locale horodatée. | Test fonctionnel, journal de l'écran de démonstration, recherche d'appels réseau externes. |
| ENF10 | Observabilité | Journal local des actions sensibles (connexion, changement de statut, clôture, synchronisation, erreur) consultable dans l'écran de synchronisation ; erreurs de file visibles par le technicien et remontées au back-office. | 100 % des changements de statut journalisés ; erreur de file affichée avec un message compréhensible ; journal limité aux 200 derniers événements. | Inspection du journal après un parcours complet, test d'une erreur 409. |

---

## Détail des exigences clés

### ENF01 — Hors ligne (exigence structurante)
Le hors ligne n'est pas une option : les chaufferies et caves sont sans réseau (Q12). L'application suit le principe **local d'abord** :

1. Toute lecture vient d'abord du cache local ; le réseau rafraîchit ensuite.
2. Toute écriture est enregistrée localement et immédiatement visible, puis mise en file.
3. La file est persistée (AsyncStorage) et rejouée au démarrage, au retour du réseau et au retour au premier plan.
4. Un bandeau permanent indique l'état : « Hors ligne », « 3 éléments en attente », « Synchronisation… », « Tout est envoyé ».
5. Les mutations portent un `clientMutationId` pour rester idempotentes (RG09).
6. Les photos et signatures ne partent qu'après confirmation de l'enregistrement du contenu : l'ordre de la file est garanti.

Limites acceptées pour la V1 : pas de résolution automatique de conflit métier (mise en quarantaine + message), pas de synchronisation en arrière-plan quand l'app est fermée.

### ENF02 — Accessibilité et usage avec gants
- Cible tactile minimale **56 × 56 px** (au-delà des 48 px de la spécification), boutons principaux de 56 px de haut sur toute la largeur.
- Contraste texte/fond ≥ 4,5:1 ; badges de statut avec **texte + couleur + icône** (jamais la couleur seule).
- Texte de base 16 px, titres 20 à 28 px, mise à l'échelle système respectée jusqu'à 200 % sans perte de fonction.
- Libellés en français simple, orientés action ; pas d'icône seule sans texte.
- Pas de glisser-déposer, pas d'appui long obligatoire, pas de double-tap ; le bouton retour est toujours disponible.
- Les messages d'erreur disent quoi faire, pas seulement ce qui a échoué.
- Compatibilité lecteur d'écran : `accessibilityLabel` et `accessibilityRole` sur les boutons et les badges.

### ENF04 — RGPD en pratique
| Donnée | Finalité | Conservation | Base |
|---|---|---|---|
| Identité et coordonnées du client | Exécuter et prouver l'intervention, prévenir de l'arrivée | Contrat actif + 3 ans | Contrat |
| Adresse du logement | Se rendre sur place | Contrat actif + 3 ans | Contrat |
| Photos de chantier | Preuve de l'état avant/après | 5 ans | Intérêt légitime / preuve |
| Signature du client | Preuve d'exécution | 10 ans | Preuve (prescription) |
| Compte rendu et pièces | Facturation et garantie | 10 ans | Obligation comptable |
| Identité et actions du technicien | Suivi de l'activité et traçabilité | Durée du contrat + 1 an | Intérêt légitime |

Principes appliqués : minimisation (pas de géolocalisation continue, pas de données de santé, pas de contenu personnel), information du client au moment de la prise de vue et de la signature, pas de stockage sur téléphone personnel, purge locale après synchronisation, droits d'accès et d'effacement traités par le back-office.

### ENF06 — Budget de performance
| Action | Cible | Mesure |
|---|---|---|
| Démarrage à froid | < 3 s | chronomètre, appareil de référence |
| Liste du jour (cache) | < 1 s | chronomètre |
| Ouverture d'une fiche | < 500 ms | chronomètre |
| Enregistrement local d'un statut | < 100 ms | ressenti + journal |
| Envoi d'une mutation (hors photo) | < 2 s en 4G | journal de synchronisation |

## Traçabilité

| Exigence | User stories | Règles |
|---|---|---|
| ENF01 | US11, US12, US13 | RG08, RG09, RG10, RG16 |
| ENF02 | Toutes | RG04, RG07 |
| ENF03 | US01 | RG14, RG15 |
| ENF04 | US08, US09, US10 | RG16 |
| ENF05 | Toutes | — |
| ENF06 | US02, US03 | — |
| ENF07 | Toutes | — |
| ENF08 | US06, US12 | RG09, RG10 |
| ENF09 | US04 | RG13 |
| ENF10 | US12, US13 | RG10 |
