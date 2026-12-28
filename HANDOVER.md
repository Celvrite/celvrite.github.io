# HANDOVER

État du site après l'étape 10 (28/12/2026).

- **En ligne** : parties 1 à 4 (`6a940bc`).
- **Sur `develop`** : étape 10, en attente de revue.

## Sortie de Celvrite 0.4.1

- [x] **Étape 10** : textes validés par EsyrisX le 28/12/2026. En attente de revue.
  - Nouveautés : jalon 0.4.1 en tête de la frise ; « Dernière version » passe de la 0.4.0 à la
    0.4.1.
  - Historique du dépôt Celvrite réécrit : nouveaux numéros de commit dans
    `scripts/screenshots.mjs` et `SOURCES.md`. Logos et captures PNG relus à ces commits : mêmes
    SHA-256. Captures WebP converties à nouveau : identiques octet pour octet.
- Rien d'autre ne change sur le site, vérifié entre `v0.4.0` et `v0.4.1` : fonctions,
  documentation, fichiers à télécharger, signature, captures, libellés de la démonstration.

## Vérifier l'étape 10

`node scripts/preview.mjs`, puis <http://localhost:8080/whats-new/> et
<http://localhost:8080/fr/nouveautes/>, en fenêtre étroite et large, dans les deux thèmes.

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

Le total compte les captures chargées au défilement.

| Page              | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| ----------------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Accueil, anglais  | 18 400 | 33 875 | 12 780     | 8 917 | 183 578  | 73 972            | 257 550 |
| Accueil, français | 19 241 | 33 875 | 12 780     | 8 917 | 183 578  | 74 813            | 258 391 |
| Download          | 13 740 | 33 875 | 5 926      | 7 965 | 0        | 61 506            | 61 506  |
| Téléchargement    | 14 585 | 33 875 | 5 926      | 7 965 | 0        | 62 351            | 62 351  |
| Docs              | 33 797 | 33 875 | 5 926      | 8 889 | 57 522   | 82 487            | 140 009 |
| Documentation     | 36 932 | 33 875 | 5 926      | 8 889 | 57 522   | 85 622            | 143 144 |
| What's new        | 9 032  | 33 875 | 5 926      | 5 069 | 0        | 53 902            | 53 902  |
| Nouveautés        | 9 406  | 33 875 | 5 926      | 5 069 | 0        | 54 276            | 54 276  |
| 404               | 2 405  | 33 875 | 1 821      | 5 122 | 0        | 43 223            | 43 223  |

## Validation

| Niveau                                               | Statut                           |
| ---------------------------------------------------- | -------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 142 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 10      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX            |

Vu par le développeur sous Linux : les deux pages Nouveautés dans Chrome, Firefox et WebKit (cinq
largeurs, de 320 à 1920 px, deux thèmes). Les autres pages n'ont pas changé depuis l'étape 9.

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
