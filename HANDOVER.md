# HANDOVER

État du site après l'étape 14 bis (31/12/2026).

- **En ligne** : parties 1 à 5, sections 0.4.1 à 0.5.0 (`ed54780`).
- **Sur `develop`** : étape 14, acceptée (`f01e5d6`), et étape 14 bis, en attente de revue. À
  publier vite, ensemble : le site en ligne dit encore que Celvrite ne cherche pas de mise à jour,
  ce qui est faux depuis la 0.5.1.

## Sortie de Celvrite 0.5.1

- [x] **Étape 14** : textes validés par EsyrisX le 31/12/2026, repris de la consigne. Acceptée
      (`f01e5d6`, CI 52945750975). Sources : étiquette `v0.5.1` (`7139537`).
  - Accueil : carte « Celvrite n'envoie rien sans votre accord ».
  - Documentation : premier paragraphe de Vie privée ; nouvelle section Mises à jour (`#updates`),
    entre Réglages et Vie privée.
  - Nouveautés : jalon 0.5.1 du 31/12/2026 ; « Dernière version » passe de la 0.5.0 à la 0.5.1.
  - Contrôle « update check not denied » : les anciennes phrases ne reviennent pas.
  - Tableaux empilés sur téléphone : le nom de chaque ligne prend toute la largeur.
- [x] **Étape 14 bis** : textes validés par EsyrisX le 31/12/2026. En attente de revue.
  - Téléchargement, « Mettre à jour » : Celvrite peut chercher les mises à jour depuis la 0.5.1,
    avec un lien vers la Documentation. L'ancienne phrase est refusée par `checkUpdateCheck`.
  - « Depuis la 0.5.1, » (« Since 0.5.1, ») est le seul numéro de version permis sur cette page :
    exception nommée dans `checkDownload`, avec ses tests.
  - Documentation, Réglages : tuile « Mises à jour au lancement ».

## Vérifier les étapes 14 et 14 bis

`node scripts/preview.mjs`, puis <http://localhost:8080/fr/>,
<http://localhost:8080/fr/telechargement/#update>,
<http://localhost:8080/fr/documentation/#settings> (puis `#updates` et `#privacy`) et
<http://localhost:8080/fr/nouveautes/> (et les pages anglaises), en fenêtre étroite et large, dans
les deux thèmes.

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
| Accueil, anglais  | 18 982 | 37 564 | 13 782     | 8 917 | 183 578  | 79 245            | 262 823 |
| Accueil, français | 19 872 | 37 564 | 13 782     | 8 917 | 183 578  | 80 135            | 263 713 |
| Download          | 16 809 | 37 564 | 7 254      | 7 965 | 0        | 69 592            | 69 592  |
| Téléchargement    | 17 774 | 37 564 | 7 254      | 7 965 | 0        | 70 557            | 70 557  |
| Docs              | 39 173 | 37 564 | 7 254      | 8 889 | 57 522   | 92 880            | 150 402 |
| Documentation     | 43 382 | 37 564 | 7 254      | 8 889 | 57 522   | 97 089            | 154 611 |
| What's new        | 11 472 | 37 564 | 7 254      | 5 069 | 0        | 61 359            | 61 359  |
| Nouveautés        | 12 061 | 37 564 | 7 254      | 5 069 | 0        | 61 948            | 61 948  |
| 404               | 2 405  | 37 564 | 1 821      | 5 122 | 0        | 46 912            | 46 912  |

## Validation

| Niveau                                               | Statut                           |
| ---------------------------------------------------- | -------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 185 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 14 bis  |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX            |

Vu par le développeur sous Linux, étape 14 bis : accueil, Téléchargement, Documentation et
Nouveautés dans Chrome, Firefox et WebKit (six largeurs, de 320 à 1920 px, deux thèmes) ; axe sans
violation (Chrome) ; cartes au texte inchangé comparées avec `f01e5d6`.

## Limites connues

- Les raccourcis, les pertes à l'export et les limites sont ceux de la 0.5.0, inchangés dans la 0.5.1 : à relire à chaque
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
