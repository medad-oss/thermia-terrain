# Étape 2.2 — Mini charte graphique

Format de référence : **390 × 844 px** (iPhone 13/14, Android équivalent). Densité 3x pour les exports.
Polices : **police système** uniquement (SF Pro sur iOS, Roboto sur Android), pour éviter tout téléchargement de police et un rendu plus net. Inter est la police de repli sur le web (prototype HTML).

---

## 1. Palette

| Rôle | Nom | Hex | Usage | Contraste vérifié |
|---|---|---|---|---|
| Primaire | Bleu nuit | `#0F2A43` | Barre du haut, textes forts, boutons secondaires | 14,7:1 sur blanc — **AAA** |
| Action | Orange Thermia | `#FF6B35` | Bouton d'action principale, accents, pastille de progression | **5,2:1** avec texte bleu nuit — **AA** |
| Succès | Vert | `#1E9E6A` | Statut Terminée, contrôles validés, bandeau de fin de sync | 3,4:1 sur blanc (icône + texte 18 px gras) |
| Succès (texte) | Vert foncé | `#0B6444` | Texte de badge vert sur fond teinté | 6,5:1 sur blanc — **AA** |
| Alerte | Ambre | `#F2A93B` | Hors ligne, file d'attente, à suivre | 7,3:1 avec texte bleu nuit — **AAA** |
| Erreur | Rouge | `#D64545` | Client absent, échec de sync, actions destructives | 4,4:1 avec texte blanc (texte 18 px gras) |
| Erreur (texte) | Rouge foncé | `#A32020` | Message d'erreur sur fond blanc | 7,5:1 — **AAA** |
| Secondaire | Gris bleuté | `#6B7A8C` | Métadonnées, icônes inactives, bordures | 4,4:1 — réservé au texte ≥ 18 px |
| Secondaire (petit) | Gris ardoise | `#56657A` | Petites légendes 14 px | 5,9:1 — **AA** |
| Fond | Gris très clair | `#F4F6F8` | Fond des écrans | — |
| Surface | Blanc | `#FFFFFF` | Cartes, champs, barres d'action | — |
| Bordure | Gris clair | `#DCE3EA` | Séparateurs, contours de champs | décoratif |
| Désactivé | Gris | `#C7CFD8` | Bouton inactif | décoratif |

**Fonds teintés (badges et encarts)** : vert `#E7F6EE`, ambre `#FFF4E0`, rouge `#FBE9E9`, bleu `#E7F0FF`. Texte obligatoirement dans la version foncée de la même teinte.

**Règle de couleur** : la couleur ne porte jamais l'information seule. Chaque statut a une couleur **et** une icône **et** un libellé.

---

## 2. Typographie

| Style | Taille | Graisse | Interligne | Usage |
|---|---|---|---|---|
| Titre d'écran | 24 | 700 | 1,25 | « Mes interventions », « Compte rendu » |
| Titre de carte | 20 | 700 | 1,25 | Nom du client, adresse principale |
| Sous-titre | 18 | 600 | 1,3 | Sections, titres de champs |
| Corps | 18 | 400 | 1,4 | Texte courant, contenu des champs — **jamais moins de 16 px** |
| Corps fort | 18 | 700 | 1,4 | Boutons, valeurs importantes |
| Métadonnées | 16 | 400 | 1,35 | Heure, type d'intervention, référence |
| Légende | 14 | 400 | 1,35 | Aide sous un champ, horodatage |
| Très grand | 32 | 700 | 1,2 | Chiffre du jour, écran de clôture |

Règles : deux graisses maximum par écran (400 et 700). Pas de texte en majuscules (sauf badges courts). Le texte supporte l'agrandissement système jusqu'à **+30 %** sans troncature : aucune hauteur fixe sur un conteneur de texte.

---

## 3. Espacements

Échelle de 4 : `4 / 8 / 12 / 16 / 24 / 32`.
- Marge d'écran horizontale : **16**.
- Padding interne d'une carte : **16**.
- Écart entre cartes : **12**.
- Écart entre champ et libellé : **8**.
- Section : **24** au-dessus du titre.
- Barre d'action basse : padding **16**, plus la zone de sécurité de l'appareil.

---

## 4. Boutons

| Variante | Fond | Texte | Bordure | Usage |
|---|---|---|---|---|
| Primaire | `#FF6B35` | `#0F2A43` 18/700 | aucune | Action qui fait avancer l'intervention |
| Secondaire | blanc | `#0F2A43` 18/700 | 2 px `#0F2A43` | Action alternative (Appeler, Photos) |
| Danger | `#D64545` | blanc 18/700 | aucune | Confirmer un client absent, supprimer une photo |
| Fantôme | transparent | `#0F2A43` 18/600 | aucune | « Recommencer », « Plus tard » |
| Désactivé | `#C7CFD8` | `#56657A` 18/700 | aucune | Tant que les prérequis ne sont pas remplis |

Dimensions :
- Pleine largeur : hauteur **64**, rayon **8**, texte centré, icône 24 à gauche du libellé (écart 8).
- Bouton icône seul : **56 × 56** minimum.
- Deux boutons côte à côte : écart 12, jamais plus de deux.
- **Zone tactile minimale : 56 × 56** (la spécification demande 48 ; nous prenons 56 pour les gants). L'écart entre deux cibles est d'au moins 8 px.
- États : repos / pressé (opacité 0,85 + échelle 0,98) / désactivé / chargement (spinner blanc 20 px, libellé « Envoi… »).
- Retour haptique léger sur les actions de statut (`expo-haptics`, à ajouter au palier 5).

---

## 5. Badges de statut

| Statut | Libellé | Fond | Texte | Icône (Ionicons) |
|---|---|---|---|---|
| `planifiee` | Planifiée | `#E7F0FF` | `#0F2A43` | `calendar-outline` |
| `en_route` | En route | `#FFF4E0` | `#7A4A00` | `car-outline` |
| `sur_place` | Sur place | `#FFF1EA` | `#0F2A43` | `hammer-outline` |
| `terminee` | Terminée | `#E7F6EE` | `#0B6444` | `checkmark-circle` |
| `client_absent` | Client absent | `#FBE9E9` | `#A32020` | `person-remove-outline` |
| `a_envoyer` | À envoyer | `#FFF4E0` | `#7A4A00` | `cloud-upload-outline` |

Forme : pilule, hauteur 28, padding horizontal 12, rayon 999, icône 16 + libellé 14/600, écart 4. Jamais plus de deux badges par carte.

---

## 6. Iconographie

- Jeu unique : **Ionicons** (inclus dans Expo, pas d'asset à maintenir).
- Tailles : 16 (dans un badge), 24 (dans un bouton), 28 (barre du haut), 48 (illustration d'état vide).
- Trait plein pour les statuts, contour pour la navigation. Pas d'icône sans libellé, sauf les deux icônes permanentes de la barre du haut (sync, aide) qui ont un `accessibilityLabel`.
- Couleur : bleu nuit par défaut, rouge foncé pour les actions destructives.

---

## 7. Accessibilité et usage avec des gants

1. Zone tactile **≥ 56 × 56 px**, écart ≥ 8 px ; poignées de formulaire larges.
2. Corps de texte **18 px** : lisible à 50 cm, écran sale ou ganté.
3. Contrastes AA minimum (voir tableau) ; aucun texte gris clair sous 16 px.
4. Pas de double-tap, pas de glissement obligatoire. Le seul geste imposé est la signature, avec un bouton **Recommencer** visible.
5. Champs avec libellé au-dessus (jamais un simple placeholder), clavier adapté (`keyboardType`, `inputMode`), bouton **Effacer** dans les champs de recherche.
6. Messages d'erreur explicites et reliés au champ (`accessibilityHint`), pas seulement une bordure rouge.
7. Support du **mode sombre** non requis au MVP ; le thème clair reste lisible en plein soleil (contraste élevé, pas de blanc pur sur blanc).
8. Compatibilité lecteur d'écran : `accessible`, `accessibilityRole="button"`, ordre de lecture de haut en bas.
9. Taille de police système respectée : pas de `maxFontSizeMultiplier` inférieur à 1,3.
10. Désactivation de la mise en veille non demandée : ne pas la forcer.

---

## 8. À faire / à ne pas faire

| À faire | À ne pas faire |
|---|---|
| Un seul bouton orange par écran | Deux actions principales concurrentes |
| Statut en clair : couleur + icône + mot | Pastille de couleur seule |
| Adresse sur deux lignes, ville en gras | Adresse en 12 px tronquée |
| Carte = une intervention | Liste dense de 8 lignes de texte |
| Confirmation avant une action destructive | Suppression immédiate au premier appui |
| Alerte hors ligne permanente | Bandeau qui disparaît après 3 s |
| Prix masqués dans la liste des pièces | Total en euros affiché au client |
| « Envoi… » pendant l'appel réseau | Bouton qui ne réagit pas |
