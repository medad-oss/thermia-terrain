# Étape 1.3 — Personas techniciens

Deux personas suffisent pour couvrir le parc : ils encadrent les âges, les usages numériques et les motivations. Ils servent de juge de paix pour chaque écran : « Daniel peut-il faire cela avec ses gants, en trois secondes ? »

---

## Persona 1 — Daniel, l'expérimenté qui ne veut pas d'un écran de plus

```
┌──────────────────────────────────────────────────────────────┐
│  [ photo non fournie ]                                       │
│  DANIEL MARTIN — 54 ans                                      │
│  Technicien chauffagiste, 22 ans d'ancienneté                │
│  Thermia Services — agence de Saint-Denis                    │
└──────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| **Âge / ancienneté** | 54 ans, 22 ans dans l'entreprise |
| **Matériel** | Android professionnel d'entrée de gamme, 6,1 pouces ; lunettes pour lire ; utilise l'appel et les SMS, jamais d'application métier |
| **Journée type** | 6 h 30 : départ du dépôt, 4 à 7 interventions. Il connaît la plupart de ses clients par leur prénom. Il note les pièces sur un carnet, puis recopie le soir sur le bon papier. |
| **Compétences** | Très fort techniquement, reconnu par les clients et les jeunes collègues. Lit le français sans difficulté, mais tape lentement, avec un seul doigt. |
| **Objectifs** | Finir sa tournée à l'heure, ne pas être rappelé par le bureau pour un bon illisible, ne pas passer pour un débutant devant le client. |
| **Frustrations** | Les mots de passe compliqués, les formulaires longs, les petits boutons, les messages d'erreur techniques, les applications qui « perdent » son travail. |
| **Besoins** | Reconnaître une seule action évidente par écran ; voir l'adresse et le nom du client en gros ; saisir debout, avec des gants ; que rien ne se perde si le réseau tombe dans la chaufferie. |
| **Citation** | « Moi, je sais faire mon métier. L'appli, elle doit juste m'éviter de recopier trois fois la même chose. » |

**Ce que l'app doit faire pour lui**
- Connexion par code PIN à 4 chiffres, pas de mot de passe complexe.
- Boutons pleine largeur (56 px de haut minimum), libellés en français simple (« J'arrive », « Je suis sur place », « Je termine »).
- Fiche intervention qui affiche d'abord : heure, nom du client, adresse, consignes. Le reste plus bas.
- Enregistrement automatique de chaque saisie ; indicateur « Enregistré sur le téléphone » visible.
- Messages d'erreur en langage humain : « Pas de réseau. Votre travail est gardé, il sera envoyé plus tard. »
- Aucune perte de données après une coupure : il doit retrouver son compte rendu tel qu'il l'a laissé.

---

## Persona 2 — Yanis, le jeune qui attend un outil aussi rapide que son téléphone

```
┌──────────────────────────────────────────────────────────────┐
│  [ photo non fournie ]                                       │
│  YANIS BOUAZIZ — 26 ans                                      │
│  Technicien frigoriste, 3 ans d'ancienneté                   │
│  Thermia Services — agence de Montreuil                      │
└──────────────────────────────────────────────────────────────┘
```

| | |
|---|---|
| **Âge / ancienneté** | 26 ans, 3 ans dans l'entreprise, certifié fluides frigorigènes |
| **Matériel** | iPhone 14 professionnel + montre connectée ; à l'aise avec toutes les applications, photographie systématiquement ses chantiers |
| **Journée type** | 7 h 00 : dépôt, 5 à 8 interventions, souvent des dépannages urgents ajoutés en cours de journée. Il envoie déjà des photos au bureau par messagerie. |
| **Compétences** | Rapide, autonome, à l'aise avec les photos et les formulaires. Attentif à la qualité de ce qu'il transmet : il veut que ses interventions soient facturées sans relance. |
| **Objectifs** | Ne pas ressaisir, envoyer son bon avant de quitter le client, avoir une preuve en cas de contestation, être crédible face aux syndics. |
| **Frustrations** | Les outils lents, les doubles saisies, les photos perdues, les statuts qui ne remontent pas au bureau, les applications qui ne marchent pas en sous-sol. |
| **Besoins** | Enchaîner les statuts en un geste, prendre 3 photos en 10 secondes, faire signer sans expliquer l'écran, voir immédiatement si l'envoi est passé. |
| **Citation** | « Si je clôture avant de partir et que le bureau a tout dans la minute, je n'ai plus jamais à rappeler pour une facture. » |

**Ce que l'app doit faire pour lui**
- Accès rapide à l'appareil photo, multi-photos, marquage avant / après.
- Passage au statut suivant en un seul appui, avec confirmation visuelle immédiate.
- File de synchronisation lisible : « 3 éléments en attente », « Envoi en cours », « Tout est envoyé ».
- Signature plein écran, validation en un geste, pas de re-saisie du nom du client (déjà connu).
- Indicateur hors ligne clair, avec le nombre d'éléments en attente.
- Possibilité de rouvrir une intervention terminée en lecture seule pour montrer la preuve au client.

---

## Comparaison des deux personas

| Critère | Daniel, 54 ans | Yanis, 26 ans |
|---|---|---|
| Aisance numérique | Faible : appel, SMS | Élevée : toutes les apps |
| Vitesse de saisie | Lente, un doigt | Rapide, pouce |
| Attente principale | Simplicité, rien ne se perd | Rapidité, tout remonte au bureau |
| Rapport au téléphone | Outil imposé, méfiance | Outil quotidien, prolongement de la main |
| Tolérance aux erreurs | Très faible (abandonne) | Moyenne (contourne) |
| Photos | 1 ou 2, à contrecœur | Systématiques, 5 à 10 |
| Risque principal | N'utilise pas l'app, revient au papier | Contourne l'app (SMS, messagerie) |

## Implications de conception (communes aux deux)

1. **Une action principale par écran**, en bas, pleine largeur, libellée avec un verbe.
2. **Zones tactiles ≥ 56 × 56 px**, espacement ≥ 8 px, pas de bouton collé au bord.
3. **Contraste WCAG AA** (4,5:1 pour le texte) et taille de texte de base ≥ 16 px, redimensionnable jusqu'à 200 %.
4. **Pas de geste complexe** : pas de glisser-déposer, pas d'appui long obligatoire, pas de double-tap.
5. **Statut toujours visible** : bandeau hors ligne + compteur de la file de synchronisation.
6. **Messages en français simple**, orientés action, jamais de code d'erreur seul.
7. **Aucune perte de saisie** : enregistrement local à chaque changement, reprise après redémarrage.
8. **Confirmation visuelle systématique** après un changement de statut (couleur, icône, texte).
9. **Rien d'obligatoire qui ne serve pas** : les champs facultatifs sont marqués, les obligatoires sont expliqués.
10. **Formation de 30 minutes** : si Daniel a besoin de plus, l'écran est trop compliqué.
