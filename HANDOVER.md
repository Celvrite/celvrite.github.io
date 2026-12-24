# HANDOVER

État du site après le correctif de l'étape 7 (24/12/2026).

- **En ligne** : partie 2 complète (`438c374`).
- **Sur `develop`** : étape 7, en attente de revue.

## Partie 2 : téléchargement, documentation, nouveautés

- [x] **Étape 4** : dossier `site/`, workflow de publication, carte « Export PMD ». En ligne.
- [x] **Étape 5** : pages Téléchargement et Nouveautés, menu. En ligne.
- [x] **Étape 6** : page Documentation, menu complet, phrase de la carte PMD, règle de mise à
      jour dans `CLAUDE.md`, contrôle complet. En ligne.
- [x] **Étape 7 (correctif)** : sur téléphone, chaque valeur du tableau des exports est précédée
      de son format (défaut vu par EsyrisX sur son téléphone). En attente de revue.

## Vérifier l'étape 7

`node scripts/preview.mjs`, puis <http://localhost:8080/docs/#exports> et
<http://localhost:8080/fr/documentation/#exports>, en fenêtre étroite (moins de 640 px) puis
large.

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

## Mesures (octets, non compressés)

| Page              | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| ----------------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Accueil, anglais  | 14 655 | 21 551 | 9 461      | 5 728 | 158 890  | 51 395            | 210 285 |
| Accueil, français | 15 482 | 21 551 | 9 461      | 5 728 | 158 890  | 52 222            | 211 112 |
| Download          | 10 270 | 21 551 | 0          | 4 846 | 0        | 36 667            | 36 667  |
| Téléchargement    | 10 977 | 21 551 | 0          | 4 846 | 0        | 37 374            | 37 374  |
| Docs              | 18 875 | 21 551 | 0          | 4 846 | 0        | 45 272            | 45 272  |
| Documentation     | 21 140 | 21 551 | 0          | 4 846 | 0        | 47 537            | 47 537  |
| What's new        | 5 903  | 21 551 | 0          | 4 846 | 0        | 32 300            | 32 300  |
| Nouveautés        | 6 100  | 21 551 | 0          | 4 846 | 0        | 32 497            | 32 497  |
| 404               | 1 486  | 21 551 | 0          | 4 846 | 0        | 27 883            | 27 883  |

## Validation

| Niveau                                               | Statut                          |
| ---------------------------------------------------- | ------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 95 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 7      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX           |

Vu par le développeur dans Chrome (320 à 1920 px), Firefox et WebKit (320 à 1280 px), sous
Linux.

## Limites connues

- Les raccourcis, les pertes à l'export et les limites sont ceux de la 0.3.0 : à relire à chaque
  sortie de Celvrite (`CLAUDE.md`).
- La vérification SHA-256 a été testée par EsyrisX sous Windows, et sous Linux par le
  développeur ; pas sur un Mac.
- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes.
- Les pages intérieures réutilisent les images de partage de l'accueil.
- La démonstration est un dessin simplifié et montre Ctrl+E, aussi pour les visiteurs sur Mac.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.

## Pistes pour une partie 3 (rien n'est décidé ni commencé)

- Mise à jour pour la 0.4.0 de Celvrite : affichage et modification des fichiers PMD.
- Captures de l'interface actuelle, en français sur les pages françaises.
- Images de partage propres à chaque page, `sitemap.xml`.
- Essai avec un vrai lecteur d'écran, un téléphone et un Mac.
- Note sur la signature des installateurs, quand elle sera active.
