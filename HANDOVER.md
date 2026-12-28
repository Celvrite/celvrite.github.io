# HANDOVER

État du site après l'étape 9 (28/12/2026).

- **En ligne** : parties 1 à 3 (`b9e62ad`).
- **Sur `develop`** : étape 9, en attente de revue.

## Partie 4 : refonte visuelle

- [x] **Étape 9** : maquettes, palettes, animations et textes validés par EsyrisX le 28/12/2026.
      En attente de revue.
  - Thème clair ou sombre selon le système ; un bouton force l'autre, un second clic revient au
    système.
  - Bandeau nuit, icônes et cartes sur Téléchargement, Documentation et Nouveautés (en frise).
  - Documentation : sommaire qui suit la lecture, replié sur téléphone.
  - Téléchargement : la carte du système du visiteur est marquée.
  - Démonstration de 17 s, avec un fichier PMD. Deux captures d'un fichier PMD.
  - Apparitions au défilement et effets au survol sur toutes les pages.

## Vérifier l'étape 9

`node scripts/preview.mjs`, puis <http://localhost:8080/fr/> et les pages du menu, en fenêtre
étroite et large :

- le bouton de thème : trois états, choix gardé d'une page à l'autre, aucun flash au
  rechargement ;
- la démonstration jusqu'au bout, puis son dernier bouton ;
- <http://localhost:8080/fr/documentation/> : le sommaire pendant le défilement ;
- <http://localhost:8080/fr/telechargement/> : « Votre système » sur la bonne carte ;
- le site avec JavaScript désactivé, et avec les animations réduites dans le système.

## Cache des CSS et JS

GitHub Pages laisse les navigateurs garder chaque fichier 10 minutes. L'adresse d'un CSS ou d'un
JS contient les 8 premiers caractères du SHA-256 de son contenu : si le contenu change, l'adresse
change. Un script contient aussi l'empreinte des modules qu'il importe : un changement dans
`demo-timeline.js` remonte donc à `demo.js`, `site.js`, puis aux pages.

Après tout changement dans `site/assets/css/` ou `site/assets/js/` : `pnpm stamp`, puis commit.
Les pages HTML elles-mêmes peuvent toujours rester 10 minutes dans le navigateur : pendant ce
délai, un visiteur peut voir l'ancienne page. Les images n'ont pas d'empreinte.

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

Avant : étape 8 (`b9e62ad`). Le total compte les captures chargées au défilement.

| Page              | HTML   | CSS    | JavaScript | SVG   | Premier affichage, avant | après  | Total, avant | après   |
| ----------------- | ------ | ------ | ---------- | ----- | ------------------------ | ------ | ------------ | ------- |
| Accueil, anglais  | 18 400 | 33 875 | 12 780     | 8 917 | 51 547                   | 73 972 | 210 437      | 257 550 |
| Accueil, français | 19 241 | 33 875 | 12 780     | 8 917 | 52 378                   | 74 813 | 211 268      | 258 391 |
| Download          | 13 740 | 33 875 | 5 926      | 7 965 | 36 678                   | 61 506 | 36 678       | 61 506  |
| Téléchargement    | 14 585 | 33 875 | 5 926      | 7 965 | 37 385                   | 62 351 | 37 385       | 62 351  |
| Docs              | 33 797 | 33 875 | 5 926      | 8 889 | 52 158                   | 82 487 | 52 158       | 140 009 |
| Documentation     | 36 932 | 33 875 | 5 926      | 8 889 | 55 052                   | 85 622 | 55 052       | 143 144 |
| What's new        | 8 246  | 33 875 | 5 926      | 5 069 | 33 004                   | 53 116 | 33 004       | 53 116  |
| Nouveautés        | 8 534  | 33 875 | 5 926      | 5 069 | 33 254                   | 53 404 | 33 254       | 53 404  |
| 404               | 2 405  | 33 875 | 1 821      | 5 122 | 27 894                   | 43 223 | 27 894       | 43 223  |

## Validation

| Niveau                                               | Statut                           |
| ---------------------------------------------------- | -------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 142 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 9       |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX            |

Vu par le développeur sous Linux, neuf pages, dans les deux thèmes : Chrome (dix largeurs, de 320
à 1920 px), Firefox et WebKit (quatre largeurs, de 320 à 1280 px) ; axe, sans violation.

## Limites connues

- Les raccourcis, les pertes à l'export et les limites sont ceux de la 0.4.0 : à relire à chaque
  sortie de Celvrite (`CLAUDE.md`).
- Sans JavaScript, le sommaire de la Documentation est replié à côté du texte dans les
  navigateurs qui ne connaissent pas `::details-content` ; il s'ouvre d'un clic.
- `linkedom` (dépendance de développement) remplace le navigateur dans `tests/demo.test.mjs` : il
  ne vérifie ni l'affichage ni les autres scripts d'interface (`toc.js`, `reveal.js`).
- La vérification SHA-256 a été testée par EsyrisX sous Windows, et sous Linux par le
  développeur ; pas sur un Mac.
- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes.
- Les pages intérieures réutilisent les images de partage de l'accueil.
- La démonstration est un dessin simplifié et montre Ctrl+E, aussi pour les visiteurs sur Mac.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.

## Pistes (rien n'est décidé ni commencé)

- Captures de l'interface en français sur les pages françaises.
- Images de partage propres à chaque page, `sitemap.xml`.
- Essai avec un vrai lecteur d'écran, un téléphone et un Mac.
- Note sur la signature des installateurs, quand elle sera active.
