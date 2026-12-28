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

1. **Page Nouveautés** : une section en tête (date et résumé tirés de la page de release).
2. **Points forts** de l'accueil, dont la **carte PMD** : retirer « prévu » de ce qui est
   sorti.
3. **Documentation** : raccourcis, exports (pertes, refus), réglages, limites connues, FAQ.
4. **Page Téléchargement** : seulement si les fichiers, la signature, la configuration
   minimale ou la mise à jour ont changé. Jamais de numéro de version.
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
- Couleurs : variables de `:root` dans `site.css` seulement. Une nouvelle paire texte et
  fond s'ajoute à `CONTRASTS` (`scripts/lib/checks.mjs`). Le bleu `#3044EF` sur la nuit
  `#0C1930` (2,67:1) et le vert `#3DE7AB` sur blanc (1,59:1) ne servent jamais à du texte.
- Toute `animation`, `transition` ou `scroll-behavior` est dans le bloc
  `@media (prefers-reduced-motion: no-preference)` de `site.css` (contrôlé). Un script qui
  anime lit aussi cette préférence.
- Démonstration : l'état final est dans la page, `demo.js` rejoue ce qui précède. Le texte
  source et le document formaté doivent rester le même document (contrôlé). Libellés :
  ceux de l'application (`src/i18n/en.ts` et `fr.ts` du dépôt Celvrite).
- Page Téléchargement : aucun numéro de version, toujours `releases/latest` (contrôlé).
- Page Nouveautés : dates et résumés tirés des pages de release de Celvrite.
- La page reste complète et utilisable sans JavaScript.
- Vocabulaire français : « mode brut », précisé « mode brut (la source Markdown) » à la
  première mention, et « mode formaté ». En anglais : « source mode », « formatted mode ».
- Les deux langues ont la même structure, les mêmes images et les mêmes liens. Seule
  exception : la mention « Interface affichée en anglais » (`FRENCH_ONLY`).
- Nouvelles captures : changer l'étiquette, le commit et les empreintes en tête de
  `scripts/screenshots.mjs`, puis lancer `pnpm screenshots`.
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
