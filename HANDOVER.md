# HANDOVER

État du site à la fin de l'étape 3 (23/12/2026), dernière étape de la partie 1.

## Partie 1 : page d'accueil bilingue

- [x] **Étape 1** : dépôt, contrôles, bandeau, pied de page, 404. Acceptée (`5ee4e0b`).
- [x] **Étape 2** : points forts, captures, encart PMD, responsive. Acceptée (`c31d97b`).
- [x] **Étape 3** : démonstration animée, animations, accessibilité, mesures. En attente de
      revue.

## Vérifier le site

1. `node scripts/preview.mjs`, puis <http://localhost:8080/> et <http://localhost:8080/fr/>.
2. Descendre jusqu'à la démonstration : elle se joue une fois (environ 12 s). Essayer
   Pause, Rejouer et le changement de mode, à la souris puis au clavier (Tab, Entrée).
3. Activer « réduire les animations » dans le système : rien ne bouge, la démonstration
   montre son état final.
4. `pnpm install`, puis `pnpm check`.

## Mise en ligne

Il reste la revue de la supervision, puis la vérification visuelle d'EsyrisX. La
supervision avance ensuite `main`, que GitHub Pages publie. À vérifier alors en ligne : les
deux pages, une adresse inexistante (404), le bouton de téléchargement, l'aperçu de partage.

GitHub Pages publie tout le dépôt (`.nojekyll`), pas seulement le site : `README.md`,
`CLAUDE.md`, `HANDOVER.md`, `LICENSE`, `package.json`, `pnpm-lock.yaml`, `scripts/`,
`tests/` et `assets/SOURCES.md` auront une adresse. Tout est déjà public sur GitHub, sans
donnée personnelle ni secret. **À décider par EsyrisX** : laisser ainsi (proposé), ou publier
par un workflow GitHub Actions qui n'envoie que les pages et `assets/`.

## Mesures (octets, non compressés)

| Page     | HTML   | CSS    | JavaScript | SVG   | Captures | Premier affichage | Total   |
| -------- | ------ | ------ | ---------- | ----- | -------- | ----------------- | ------- |
| Anglais  | 14 420 | 16 568 | 9 474      | 5 728 | 158 890  | 46 190            | 205 080 |
| Français | 15 180 | 16 568 | 9 474      | 5 728 | 158 890  | 46 950            | 205 840 |
| 404      | 1 356  | 16 568 | 0          | 4 846 | 0        | 22 770            | 22 770  |

Mesuré dans Chrome à 1440 et 360 px de large. Aucune police, aucune dépendance chargée.

## Validation

| Niveau                                               | Statut                          |
| ---------------------------------------------------- | ------------------------------- |
| Contrôles automatiques (local)                       | réussi (`pnpm check`, 57 tests) |
| Contrôles automatiques (CI)                          | non exécuté pour l'étape 3      |
| Vérification visuelle (navigateurs, tailles d'écran) | non faite par EsyrisX           |

Vu par le développeur dans Chrome 159, Firefox 155 et WebKit 26.6 (moteur de Safari), sous
Linux : déroulement de la démonstration, apparitions, mouvement réduit, défilement
horizontal.

## Limites connues

- Aucun vrai lecteur d'écran essayé, ni Safari sur Mac ou iPhone, ni téléphone réel.
- Le contraste du texte posé sur un dégradé est calculé sur ses deux couleurs extrêmes, pas
  mesuré à l'écran.
- La démonstration est un dessin simplifié : pas de point de modification sur l'onglet, une
  partie seulement des boutons.
- Le raccourci montré est Ctrl+E, aussi pour les visiteurs sur Mac (Cmd+E chez eux).
- Sur téléphone, les captures sont petites : il faut ouvrir l'image pour la lire.
- La page `releases/latest` n'a pas pu être ouverte depuis l'environnement du développeur.
- Une CSP en `<meta>` ne peut pas interdire l'affichage du site dans un cadre.

## Pistes pour une partie 2 (rien n'est décidé)

- Page d'installation par système, avec les avertissements de Windows et de macOS.
- Captures de l'interface en français, ou faites sous Windows.
- Encart PMD à revoir quand l'export sera publié.
- Note sous le bouton à revoir quand les installateurs seront signés ou macOS testé.
