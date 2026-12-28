# HANDOVER

État du site après l'étape 8 (28/12/2026).

- **En ligne** : parties 1 et 2, correctif de l'étape 7 compris (`9268bfa`).
- **Sur `develop`** : étape 8, en attente de revue.

## Partie 3 : sortie de Celvrite 0.4.0

- [x] **Étape 8** : textes validés par EsyrisX le 28/12/2026 (sources : notes de la release,
      README, CHANGELOG et `src/i18n/` à l'étiquette `v0.4.0`). En attente de revue.
  - Nouveautés : section 0.4.0.
  - Accueil : carte « Fichiers PMD ».
  - Documentation : section « Fichiers PMD » (`#pmd`) avec son tableau, noms de fichiers,
    récupération, sauvegarde automatique, limites, questions fréquentes.
  - Cache : empreinte du contenu dans l'adresse des CSS et JS, modules compris (`pnpm stamp`),
    contrôlée par `pnpm check`.
- Inchangés, vérifié dans les sources de la 0.4.0 : page Téléchargement, note sous le bouton,
  libellés de la démonstration, raccourcis, six captures.

## Vérifier l'étape 8

`node scripts/preview.mjs`, puis, en fenêtre étroite (moins de 640 px) et large :

- <http://localhost:8080/docs/#pmd> et <http://localhost:8080/fr/documentation/#pmd> ;
- <http://localhost:8080/whats-new/> et <http://localhost:8080/fr/nouveautes/> ;
- la carte PMD de <http://localhost:8080/> et de <http://localhost:8080/fr/>.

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

| Page              | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| ----------------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Accueil, anglais  | 14 763 | 21 551 | 9 505      | 5 728 | 158 890  | 51 547            | 210 437 |
| Accueil, français | 15 594 | 21 551 | 9 505      | 5 728 | 158 890  | 52 378            | 211 268 |
| Download          | 10 281 | 21 551 | 0          | 4 846 | 0        | 36 678            | 36 678  |
| Téléchargement    | 10 988 | 21 551 | 0          | 4 846 | 0        | 37 385            | 37 385  |
| Docs              | 25 761 | 21 551 | 0          | 4 846 | 0        | 52 158            | 52 158  |
| Documentation     | 28 655 | 21 551 | 0          | 4 846 | 0        | 55 052            | 55 052  |
| What's new        | 6 607  | 21 551 | 0          | 4 846 | 0        | 33 004            | 33 004  |
| Nouveautés        | 6 857  | 21 551 | 0          | 4 846 | 0        | 33 254            | 33 254  |
| 404               | 1 497  | 21 551 | 0          | 4 846 | 0        | 27 894            | 27 894  |

## Validation

| Niveau                                               | Statut                           |
| ---------------------------------------------------- | -------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 105 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 8       |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX            |

Vu par le développeur sous Linux : les neuf pages dans Chrome (320 à 1920 px) ; l'accueil, la
documentation et les nouveautés dans Firefox et WebKit (320 à 1280 px). Cache essayé dans Chrome
avec un serveur local qui répond `max-age=600`.

## Limites connues

- Les raccourcis, les pertes à l'export et les limites sont ceux de la 0.4.0 : à relire à chaque
  sortie de Celvrite (`CLAUDE.md`).
- Aucune capture ne montre encore un fichier PMD.
- La vérification SHA-256 a été testée par EsyrisX sous Windows, et sous Linux par le
  développeur ; pas sur un Mac.
- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes.
- Les pages intérieures réutilisent les images de partage de l'accueil.
- La démonstration est un dessin simplifié et montre Ctrl+E, aussi pour les visiteurs sur Mac.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.

## Pour la partie 4 (à valider avant de commencer)

- Deux captures produites par la supervision : l'aperçu d'un fichier PMD et son corps en mode
  brut.

Autres pistes, rien n'est décidé :

- Captures de l'interface en français sur les pages françaises.
- Images de partage propres à chaque page, `sitemap.xml`.
- Essai avec un vrai lecteur d'écran, un téléphone et un Mac.
- Note sur la signature des installateurs, quand elle sera active.
