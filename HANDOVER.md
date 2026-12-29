# HANDOVER

État du site après l'étape 13 (29/12/2026).

- **En ligne** : parties 1 à 4, sections 0.4.1 et 0.4.2 (`9d17bce`).
- **Sur `develop`** : étape 12, acceptée (`ef2c156`), et étape 13, en attente de revue. À publier
  ensemble : Celvrite 0.5.0 est sortie.

## Sortie de Celvrite 0.5.0

- [x] **Étape 12** : textes, maquettes et contrôles validés par EsyrisX le 29/12/2026. Acceptée
      (`ef2c156`).
  - Téléchargement : un bouton par système (fichier conseillé) et un menu des autres fichiers ;
    « Ouvrir la dernière version » en contour ; vérification SHA-256 et mise à jour complétées.
  - Accueil : le bouton télécharge le fichier du système reconnu, sinon il ouvre la page
    Téléchargement ; carte « Exports HTML et PDF ».
  - Documentation : export PDF, « Imprimer… », pertes, refus, polices, « Page du PDF », limites,
    questions fréquentes.
- [x] **Étape 13** : Nouveautés, jalon 0.5.0 du 29/12/2026 en tête de la frise ; « Dernière
      version » passe de la 0.4.2 à la 0.5.0. En attente de revue. Textes du site relus à
      l'étiquette `v0.5.0` (`fb478dd`) : rien à changer.
- Correctif de l'étape 12 : une règle prévue pour les cartes de système s'appliquait à toutes les
  cartes du site (badge « Dernière version » étiré sur toute la largeur). Trouvé à l'œil :
  `pnpm check` ne contrôle pas la mise en page.
- [x] Supervision : les 7 liens directs vérifiés en ligne le 29/12/2026, fichiers conformes à
      `SHA256SUMS.txt`.

## Vérifier les étapes 12 et 13

`node scripts/preview.mjs`, puis <http://localhost:8080/fr/nouveautes/>,
<http://localhost:8080/fr/telechargement/>, <http://localhost:8080/fr/> et
<http://localhost:8080/fr/documentation/#exports> (et les pages anglaises), en fenêtre étroite et
large, dans les deux thèmes.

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
| Accueil, anglais  | 18 922 | 37 389 | 13 782     | 8 917 | 183 578  | 79 010            | 262 588 |
| Accueil, français | 19 789 | 37 389 | 13 782     | 8 917 | 183 578  | 79 877            | 263 455 |
| Download          | 16 703 | 37 389 | 7 254      | 7 965 | 0        | 69 311            | 69 311  |
| Téléchargement    | 17 629 | 37 389 | 7 254      | 7 965 | 0        | 70 237            | 70 237  |
| Docs              | 35 848 | 37 389 | 7 254      | 8 889 | 57 522   | 89 380            | 146 902 |
| Documentation     | 39 365 | 37 389 | 7 254      | 8 889 | 57 522   | 92 897            | 150 419 |
| What's new        | 10 703 | 37 389 | 7 254      | 5 069 | 0        | 60 415            | 60 415  |
| Nouveautés        | 11 210 | 37 389 | 7 254      | 5 069 | 0        | 60 922            | 60 922  |
| 404               | 2 405  | 37 389 | 1 821      | 5 122 | 0        | 46 737            | 46 737  |

## Validation

| Niveau                                               | Statut                           |
| ---------------------------------------------------- | -------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 179 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 13      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX            |

Vu par le développeur sous Linux : accueil, Téléchargement et Documentation dans Chrome, Firefox et
WebKit (six largeurs, de 320 à 1920 px, deux thèmes, menus ouverts) ; menu au clavier, à la souris
et sans JavaScript ; axe sans violation. Étape 13 : les deux
pages Nouveautés, dans les mêmes conditions.

## Limites connues

- Les raccourcis, les pertes à l'export et les limites sont ceux de la 0.5.0 : à relire à chaque
  sortie de Celvrite (`CLAUDE.md`).
- Sans JavaScript, le sommaire de la Documentation est replié à côté du texte dans les
  navigateurs qui ne connaissent pas `::details-content` ; il s'ouvre d'un clic.
- `linkedom` (dépendance de développement) remplace le navigateur dans `tests/demo.test.mjs` : il
  ne vérifie ni l'affichage ni les autres scripts d'interface (`toc.js`, `reveal.js`).
- La vérification SHA-256 a été testée par EsyrisX sous Windows, et sous Linux par le
  développeur ; pas sur un Mac.
- Le navigateur ne dit pas quelle distribution Linux est utilisée : l'accueil propose le `.deb` à
  tous, avec « (.deb) » sur le bouton et le lien vers les autres fichiers.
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
