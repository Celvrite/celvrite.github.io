# HANDOVER

État du site à la fin de l'étape 4 (24/12/2026). Réécrit à la fin de chaque étape.

La partie 1 (étapes 1 à 3, page d'accueil bilingue) est en ligne depuis le 23/12/2026
(`3c25138`).

## Partie 2 : téléchargement, documentation, nouveautés

- [x] **Étape 4** : dossier `site/`, workflow de publication, carte « Export PMD » à la place
      de l'encart « Bientôt ». En attente de revue. **Mise en ligne seule**, avant la suite.
- [ ] **Étape 5** : pages Téléchargement et Nouveautés, menu, parité des nouvelles pages.
- [ ] **Étape 6** : page Documentation, règle de mise à jour à chaque sortie de Celvrite dans
      `CLAUDE.md`, contrôle complet et mesures.

Les étapes 5 et 6 attendent chacune la validation d'EsyrisX.

## Mise en ligne de l'étape 4 : bascule de GitHub Pages

À faire une seule fois. Les étapes 3 et 4 se suivent **à une minute près** : la
documentation de GitHub ne dit pas ce que devient le site déjà en ligne entre les deux.

1. **Supervision** : vérifier que la CI de `develop` est verte, et préparer l'avance de
   `main` sans la pousser.
2. **EsyrisX** : ouvrir le dépôt `celvrite/celvrite.github.io`, Settings > Pages, et
   s'arrêter à « Build and deployment ». Prévenir la supervision.
3. **EsyrisX** : dans « Source », remplacer « Deploy from a branch » par « GitHub Actions ».
   Ne choisir aucun des modèles proposés.
4. **Supervision, aussitôt** : pousser `main`. Le workflow « Publish » démarre seul (onglet
   Actions) : check, package, deploy.
5. **EsyrisX** : dans Settings > Environments > `github-pages`, vérifier que seule la branche
   `main` peut publier (« Deployment branches and tags »).
6. **Vérifier en ligne**, sans cache (Ctrl+F5) :
   - <https://celvrite.github.io/> et <https://celvrite.github.io/fr/> montrent la carte
     « PMD export » / « Export PMD » ;
   - <https://celvrite.github.io/inexistant> montre la page 404 bilingue ;
   - <https://celvrite.github.io/package.json> et <https://celvrite.github.io/HANDOVER.md>
     répondent par cette même page 404 ;
   - le bouton de téléchargement mène à la dernière release.

**Jamais dans l'autre ordre** : pousser `main` d'abord publierait la racine du dépôt, qui n'a
plus d'`index.html`.

**Si le workflow échoue** : si `deploy` refuse la branche, corriger la règle de l'étape 5,
puis relancer (Actions > Publish > Run workflow, branche `main`).

**Retour en arrière** : la supervision pousse sur `main` l'annulation de chaque commit
(`git revert --no-edit 3c25138..main`, sans réécrire l'historique), puis EsyrisX remet la
source sur « Deploy from a branch », `main`, `/ (root)`.

Ensuite, chaque avance de `main` publie le site, sans autre réglage.

## Décisions pour les étapes 5 et 6 (EsyrisX, 24/12/2026)

- Plan et textes validés. Adresses : `/download/`, `/docs/`, `/whats-new/` et
  `/fr/telechargement/`, `/fr/documentation/`, `/fr/nouveautes/`.
- Le bouton de l'accueil garde `releases/latest`. Le lien « Aide à l'installation » ira vers
  la page Téléchargement à l'étape 5 ; d'ici là, il mène au README de Celvrite.
- Page Téléchargement : les deux MSI. Vérification SHA-256 sous Windows par la commande
  fournie par EsyrisX, qui contrôle chaque fichier présent ; il la teste avant la mise en
  ligne de la page.
- Page Nouveautés : dates et résumés tirés des pages de release, pas du CHANGELOG ; lien vers
  le CHANGELOG en fin de page. La 0.1.2 n'apparaît pas.
- Captures de la `v0.2.0` et apparence fixe gardées.

## Mesures (octets, non compressés)

| Page     | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| -------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Anglais  | 14 639 | 16 594 | 9 461      | 5 728 | 158 890  | 46 422            | 205 312 |
| Français | 15 429 | 16 594 | 9 461      | 5 728 | 158 890  | 47 212            | 206 102 |
| 404      | 1 356  | 16 594 | 0          | 4 846 | 0        | 22 796            | 22 796  |

## Validation

| Niveau                                               | Statut                                          |
| ---------------------------------------------------- | ----------------------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 68 tests ; `actionlint`)  |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 4                      |
| Publication par GitHub Actions                       | non exécutée (seulement possible depuis `main`) |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX                           |

## Limites connues

- Le workflow de publication n'a jamais tourné : seule l'archive qu'il envoie a été simulée
  (identique à `site/`, 22 fichiers).
- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes.
- La démonstration est un dessin simplifié et montre Ctrl+E, aussi pour les visiteurs sur Mac.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.
