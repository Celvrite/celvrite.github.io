# CLAUDE.md

Instructions permanentes pour toute IA (ou tout contributeur) qui travaille sur le site
de Celvrite. À lire avant chaque session, avec `HANDOVER.md` (état actuel).

## Le projet

Site de [Celvrite](https://github.com/EsyrisX/Celvrite), publié sur
<https://celvrite.github.io>. HTML, CSS et un peu de JavaScript purs, servis tels quels.

**Seul le dossier `site/` est publié**, par `.github/workflows/publish.yml`, depuis `main`
seulement. Tout le reste (scripts, tests, documents) reste dans le dépôt.

## Règles non négociables

1. **Anonymat.** Le dépôt est public. L'auteur n'est désigné que par **EsyrisX** : pages,
   commentaires, métadonnées, `LICENSE`, commits. Aucune information personnelle : ni nom
   ni prénom, ni employeur, école ou ville, y compris dans les exemples.
2. **Rien d'inventé.** Chaque fonctionnalité présentée existe dans la dernière version
   publiée (README et CHANGELOG de Celvrite). Aucun chiffre non mesuré, aucun faux avis.
3. **Aucune ressource externe chargée par le visiteur** : ni CDN, ni police, ni script
   tiers, ni mesure d'audience, ni cookie. La CSP de chaque page l'impose.
4. **Ni framework, ni générateur, ni étape de construction.** Les outils de contrôle sont
   des dépendances de développement seulement.
5. **Les images d'identité** (`site/assets/brand/`) restent identiques à celles du dépôt
   Celvrite. Tout fichier copié ou converti est inscrit dans `SOURCES.md`.

## Méthode

- Une étape à la fois. **Ne jamais commencer une étape sans validation explicite
  d'EsyrisX.**
- Aucun `TODO` silencieux ni texte factice dans une étape livrée.
- Les textes affichés sont validés par EsyrisX, en anglais et en français. Toute
  modification se fait dans les deux langues.
- À la fin de chaque étape : `pnpm check` passe, `HANDOVER.md` est réécrit, un bilan court
  est donné (ce qui est fait, comment vérifier, limites connues).

## Commandes

```bash
pnpm install
pnpm preview      # site local sur http://localhost:8080
pnpm check        # tous les contrôles
pnpm format       # Prettier
pnpm stamp        # empreintes des CSS et JS (après tout changement dans site/assets/css ou js)
pnpm og           # images de partage (après un changement de titre ou de logo)
pnpm screenshots  # captures : PNG de Celvrite convertis en WebP sans perte
```

## À chaque sortie de Celvrite

Après la publication de la version (README, notes et `src/i18n/` à son étiquette font foi),
dans les deux langues :

1. **Page Nouveautés** : un jalon en tête de la frise (date et résumé tirés de la page de
   release) ; « Dernière version » et `is-latest` passent à ce jalon (contrôlé).
2. **Points forts** de l'accueil, dont la **carte PMD** : retirer « prévu » de ce qui est
   sorti.
3. **Documentation** : raccourcis, exports (pertes, refus), réglages, limites connues, FAQ.
4. **Page Téléchargement** : seulement si les fichiers, la signature, la configuration
   minimale ou la mise à jour ont changé. Jamais de numéro de version. Vérifier en ligne les
   7 liens directs.
5. **Note sous le bouton** de l'accueil : si les installateurs sont signés ou si macOS est
   testé.
6. **Captures** : si l'interface a changé (`pnpm screenshots`). **Démonstration** : si ses
   libellés ont changé.

Les textes nouveaux sont validés par EsyrisX avant d'être codés.

## Conventions

- Pages en HTML : adresses internes écrites depuis la racine (`/assets/...`), car GitHub
  Pages sert `404.html` à n'importe quelle profondeur.
- Aucun style ni script en ligne (refusés par la CSP).
- Cache : les CSS et JS sont demandés avec l'empreinte de leur contenu
  (`/assets/css/site.css?v=<8 caractères>`), aussi entre modules (`./demo.js?v=...`). Après
  tout changement, lancer `pnpm stamp` et commiter le résultat : une empreinte périmée est
  refusée par `pnpm check`. Rien n'est calculé à la publication.
- Thèmes : clair ou sombre selon le système, ou forcé par le bouton (`theme.js`, premier
  élément chargé du `<head>` de chaque page, jamais en module). Le bouton annonce l'action du
  prochain clic ; ses trois textes sont dans la page et dans `THEME_LABELS`. `localStorage`
  n'est permis que dans `theme.js`, pour cette seule préférence (contrôlé).
- Couleurs : variables des blocs de thème en tête de `site.css` seulement ; les deux blocs
  sombres sont identiques (contrôlé). Une nouvelle paire texte et fond s'ajoute à `CONTRASTS`
  (même couleur dans les deux thèmes) ou à `THEME_CONTRASTS` (`scripts/lib/checks.mjs`). Le bleu `#3044EF` sur la nuit
  `#0C1930` (2,67:1) et le vert `#3DE7AB` sur blanc (1,59:1) ne servent jamais à du texte.
- Toute `animation`, `transition` ou `scroll-behavior` est dans le bloc
  `@media (prefers-reduced-motion: no-preference)` de `site.css` (contrôlé). Un script qui
  anime lit aussi cette préférence. Les lueurs des bandeaux bougent une fois, 5 s au plus
  (WCAG 2.2.2, contrôlé) ; aucune animation sans fin.
- Démonstration (17 s) : l'état final, l'aperçu du fichier PMD, est dans la page ; `demo.js`
  rejoue ce qui précède. La note est la même dans les deux modes, le PMD dans son corps et son
  aperçu (contrôlé). `tests/demo.test.mjs` exécute `demo.js` sur les vraies pages. Libellés :
  ceux de l'application (`src/i18n/en.ts` et `fr.ts` du dépôt Celvrite).
- Page Téléchargement : aucun numéro de version, sauf « Depuis la 0.5.1, », début des mises à
  jour, qui ne changera pas (contrôlé). Liens directs vers
  `releases/latest/download/<nom>`, avec les 7 noms de fichiers stables depuis la 0.5.0
  (`DOWNLOADS`, `scripts/lib/checks.mjs`), et `releases/latest` pour les notes et
  `SHA256SUMS.txt` ; aucun autre lien vers une version (contrôlé). Si un nom change dans
  Celvrite, le lien cesse de marcher : changer `DOWNLOADS`, les deux pages Téléchargement et
  les deux accueils. Le menu des autres fichiers est un `<details>`, sans script.
- Bouton de l'accueil : dans la page, il mène à la page Téléchargement ; `platform.js` y met le
  fichier conseillé du système reconnu (contrôlé, `tests/platform.test.mjs`).
- Page Nouveautés : dates et résumés tirés des pages de release de Celvrite.
- La page reste complète et utilisable sans JavaScript. Une classe qui attend un script
  (`reveal`, `is-mine`) n'est jamais écrite dans la page ; ce qui peut être caché est listé dans
  `HIDDEN_ELEMENTS` et `HIDING_RULES` (contrôlé).
- Pages intérieures : bandeau (`page-head`, dessin de `site/assets/art/`), puis sections avec
  une icône de `site/assets/icons/` et des cartes (`cards`, `card`, `wide`, `lead`). Icônes et
  dessins : SVG faits ici, sans rien charger (contrôlé), jamais une variante du logo.
- Vocabulaire français : « mode brut », précisé « mode brut (la source Markdown) » à la
  première mention, et « mode formaté ». En anglais : « source mode », « formatted mode ».
- Les deux langues ont la même structure, les mêmes images et les mêmes liens. Seule
  exception : la mention « Interface affichée en anglais » (`FRENCH_ONLY`).
- Nouvelles captures : ajouter le commit, le nom et l'empreinte à `ORIGINALS`
  (`scripts/screenshots.mjs`), puis lancer `pnpm screenshots`. Chaque capture est montrée dans
  les deux langues (contrôlé), les mêmes dans les deux thèmes.
- Une nouvelle page s'ajoute dans les deux langues à `PAIRS` et au menu de toutes les pages ;
  une nouvelle sorte de fichier à `PUBLISHED` (`scripts/lib/checks.mjs`).
- Workflows : actions épinglées par SHA, droits minimaux ; seul le travail `deploy` peut
  publier (contrôlé).
- Tableaux : sur téléphone, les colonnes s'empilent. Au-delà de deux colonnes, chaque valeur
  porte un `data-label` égal à l'en-tête de sa colonne (contrôlé).
- Un nouveau contrôle est accompagné d'un test qui introduit la faute.

## Git

- `main` = **le site en ligne** : tout envoi sur `main` le publie. La supervision l'avance seulement après la vérification
  d'EsyrisX.
- Le développeur commite en local sur `develop`, un commit par tâche, message préfixé
  (`feat:`, `fix:`, `docs:`, `ci:`, `chore:`). Il ne fait jamais de `git push`, ne crée
  aucune étiquette et ne réécrit jamais un commit déjà présent sur GitHub.
- Identité, dans le clone : `git config user.name "EsyrisX"` et
  `git config user.email "168106942+EsyrisX@users.noreply.github.com"`.
- Bundle de fin d'étape : `git bundle create site-etape-<N>-<hash court>.bundle <plage>`,
  puis `git bundle verify`. La supervision indique la plage et le pousse sur `develop`.

## Niveaux de validation

Présentés séparément dans chaque bilan et dans `HANDOVER.md` :

| Niveau                                               | Statut                              |
| ---------------------------------------------------- | ----------------------------------- |
| Contrôles automatiques (local)                       | réussi / échoué / non exécuté       |
| Contrôles automatiques (CI)                          | réussi / échoué / non exécuté       |
| Vérification visuelle (navigateurs, tailles d'écran) | faite par EsyrisX le... / non faite |

Ne jamais affirmer qu'un contrôle passe sans l'avoir exécuté et sans en montrer la sortie.
