# HANDOVER

État du site à la fin de l'étape 1 (23/12/2026). Réécrit à la fin de chaque étape.

## Partie 1 : page d'accueil bilingue

- [x] **Étape 1** : dépôt, contrôles, workflow, documents, bandeau, pied de page, 404,
      métadonnées, images de partage. En attente de revue.
- [ ] **Étape 2** : points forts, captures d'écran, encart PMD.
- [ ] **Étape 3** : démonstration animée, animations, mouvement réduit, accessibilité et
      poids de la page complète. `main` n'avance qu'après cette étape.

Les étapes 2 et 3 attendent chacune la validation d'EsyrisX.

## Décisions d'EsyrisX (23/12/2026)

- Plan, démonstration et textes validés. La carte sur la vie privée (étape 2) devient
  « Celvrite sends nothing. No account, no telemetry, no update check. Remote images in a
  document are never loaded. » / « Celvrite n'envoie rien. Aucun compte, aucune télémétrie,
  aucune recherche de mise à jour. Les images distantes d'un document ne sont jamais
  chargées. »
- Captures (étape 2) : converties en WebP sans perte ; `assets/SOURCES.md` donne
  l'empreinte du PNG d'origine, l'outil et la commande. Captures en anglais sur la page
  française, avec la mention « Interface affichée en anglais ».
- Images de partage : une par langue, écrites par un script du dépôt.
- Note sur les installateurs non signés et macOS : gardée sous le bouton.
- Apparence fixe, sans thème clair ou sombre au choix du visiteur.
- « Mode brut », précisé « mode brut (la source Markdown) » à la première mention.

## Validation

| Niveau                                               | Statut                          |
| ---------------------------------------------------- | ------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 27 tests) |
| Contrôles automatiques (CI)                          | non exécuté                     |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX           |

Vu par le développeur dans Chrome seulement, de 320 à 1920 px de large.

## Limites connues

- La navigation ne contient pas encore « Points forts » ni « Captures » : ces sections
  arrivent à l'étape 2.
- Firefox et Safari non vérifiés.
- La page `releases/latest` n'a pas pu être ouverte depuis l'environnement du développeur.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre
  (`frame-ancestors` y est ignoré) ; GitHub Pages ne permet pas d'ajouter des en-têtes.
- `.nojekyll` : GitHub Pages sert tout le dépôt, y compris `scripts/` et ce fichier.
