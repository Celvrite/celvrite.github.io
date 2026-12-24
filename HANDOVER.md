# HANDOVER

État du site à la fin de l'étape 5 (24/12/2026). Réécrit à la fin de chaque étape.

- **En ligne** : partie 1 et étape 4 (`5132678`), publiées par GitHub Actions depuis le
  24/12/2026.
- **Sur `develop`** : étape 5, en attente de revue.

## Partie 2 : téléchargement, documentation, nouveautés

- [x] **Étape 4** : dossier `site/`, workflow de publication, carte « Export PMD ». En ligne,
      bascule de GitHub Pages faite le 24/12/2026.
- [x] **Étape 5** : pages Téléchargement et Nouveautés, menu, lien d'aide, page 404, contrôles.
      En attente de revue.
- [ ] **Étape 6** : page Documentation (et son lien dans le menu), règle de mise à jour à
      chaque sortie de Celvrite dans `CLAUDE.md`, contrôle complet et mesures.

L'étape 6 attend la validation d'EsyrisX.

## Vérifier l'étape 5

`node scripts/preview.mjs`, puis <http://localhost:8080/download/>,
<http://localhost:8080/fr/telechargement/>, <http://localhost:8080/whats-new/> et
<http://localhost:8080/fr/nouveautes/> : menu, lien de langue vers la page équivalente, retour
à l'accueil par le logo, liens vers les releases.

## Mise en ligne

Tout envoi sur `main` publie le site (workflow « Publish » : check, package, deploy). La
supervision n'avance `main` qu'après la vérification d'EsyrisX.

### Retour en arrière

1. La supervision pousse sur `main` l'annulation des commits en cause
   (`git revert --no-edit <dernier bon commit>..main`, sans réécrire l'historique). Le
   workflow republie alors l'état précédent.
2. Seulement si GitHub Actions ne peut plus publier : annuler aussi l'étape 4
   (`git revert --no-edit 3c25138..main`), puis EsyrisX remet Settings > Pages > Source sur
   « Deploy from a branch », `main`, `/ (root)`.

### Référence : bascule du 24/12/2026

Source de GitHub Pages passée par EsyrisX de « Deploy from a branch » à « GitHub Actions »,
puis `main` avancé aussitôt par la supervision (jamais dans l'autre ordre : la racine du dépôt
n'a pas d'`index.html`). Workflow réussi (run 51553012797). Dans Settings > Environments >
`github-pages`, seule `main` peut publier.

## Décisions pour l'étape 6 (EsyrisX, 24/12/2026)

- Une seule page, avec un sommaire et des sections ancrées : `/docs/` et
  `/fr/documentation/`. Plan et textes validés.
- Menu final : langue, Download, Documentation, What's new, GitHub.
- Captures de la `v0.2.0` et apparence fixe gardées.

## Mesures (octets, non compressés)

| Page              | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| ----------------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Accueil, anglais  | 14 600 | 19 536 | 9 461      | 5 728 | 158 890  | 49 325            | 208 215 |
| Accueil, français | 15 411 | 19 536 | 9 461      | 5 728 | 158 890  | 50 136            | 209 026 |
| Download          | 10 227 | 19 536 | 0          | 4 846 | 0        | 34 609            | 34 609  |
| Téléchargement    | 10 922 | 19 536 | 0          | 4 846 | 0        | 35 304            | 35 304  |
| What's new        | 5 860  | 19 536 | 0          | 4 846 | 0        | 30 242            | 30 242  |
| Nouveautés        | 6 045  | 19 536 | 0          | 4 846 | 0        | 30 427            | 30 427  |
| 404               | 1 486  | 19 536 | 0          | 4 846 | 0        | 25 868            | 25 868  |

## Validation

| Niveau                                               | Statut                          |
| ---------------------------------------------------- | ------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 84 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 5      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX           |

Vu par le développeur dans Chrome (320 à 1920 px), Firefox et WebKit (320 à 1280 px), sous
Linux.

## Limites connues

- Commande SHA-256 pour Windows : testée par EsyrisX, pas par le développeur. Celles de Linux
  et de macOS ont été essayées sous Linux seulement.
- Les notes de version et l'aide « Upgrading from Velin » sont en anglais : la page française
  le signale. Le CHANGELOG de Celvrite est en français.
- Les nouvelles pages réutilisent les images de partage de l'accueil.
- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes.
- La démonstration est un dessin simplifié et montre Ctrl+E, aussi pour les visiteurs sur Mac.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.
