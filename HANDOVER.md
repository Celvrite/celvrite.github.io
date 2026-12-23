# HANDOVER

État du site à la fin de l'étape 2 (23/12/2026). Réécrit à la fin de chaque étape.

## Partie 1 : page d'accueil bilingue

- [x] **Étape 1** : dépôt, contrôles, workflow, documents, bandeau, pied de page, 404,
      métadonnées, images de partage. Acceptée (`5ee4e0b`, CI réussie).
- [x] **Étape 2** : points forts (8 cartes), captures (6, WebP sans perte), encart PMD,
      responsive, contrôles des nouvelles sections. En attente de revue.
- [ ] **Étape 3** : démonstration animée, animations, mouvement réduit, accessibilité et
      poids de la page complète. `main` n'avance qu'après cette étape.

L'étape 3 attend la validation d'EsyrisX.

## Décisions d'EsyrisX (23/12/2026)

- Plan, démonstration et textes validés (le scénario de la démonstration est dans le plan).
- Captures en anglais sur la page française, avec la mention « Interface affichée en
  anglais ».
- Note sur les installateurs non signés et macOS : gardée sous le bouton.
- Apparence fixe, sans thème clair ou sombre au choix du visiteur.
- « Mode brut », précisé « mode brut (la source Markdown) » à la première mention.

## Choix de l'étape 2

- Les PNG d'origine ne sont pas versionnés : `pnpm screenshots` les relit dans le dépôt
  Celvrite à un commit fixe et refuse un fichier dont l'empreinte diffère. Le dépôt reste
  léger et l'origine vérifiable. Hors ligne : `pnpm screenshots <clone de Celvrite>`.
- Le lien de langue est sorti du menu : sur téléphone, il reste à côté du logo.
- Sur téléphone, le symbole du bandeau passe sous le texte, en plus petit.

## Mesures

- Page anglaise : 186 Ko au total (page anglaise, CSS, JS et images, non compressés), dont
  159 Ko de captures, chargées à l'approche du défilement.
- Captures : 458 Ko en PNG, 159 Ko en WebP.

## Validation

| Niveau                                               | Statut                          |
| ---------------------------------------------------- | ------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 41 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 2      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX           |

Vu par le développeur dans Chrome seulement, de 320 à 1920 px de large.

## Limites connues

- Firefox et Safari non vérifiés.
- Sur téléphone, les captures sont petites : le texte de l'interface se lit en ouvrant
  l'image.
- `pnpm check` vérifie les WebP versionnés, sans télécharger les PNG : l'égalité des pixels
  n'est revérifiée qu'en relançant `pnpm screenshots`.
- La page `releases/latest` n'a pas pu être ouverte depuis l'environnement du développeur.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre
  (`frame-ancestors` y est ignoré) ; GitHub Pages ne permet pas d'ajouter des en-têtes.
- `.nojekyll` : GitHub Pages sert tout le dépôt, y compris `scripts/` et ce fichier.
