<!-- //// Neoffice — upstream keeps its own CLAUDE.md, the guide of its product; the fork's guide replaces it whole. On a merge: keep this file, and read what upstream changed in its own. -->
# openGym — fork Neoffice

Carnet d'entraînement (PWA React), servi par Frappe sous `/gym`. Ce dépôt est un **fork public** (AGPL) de `github.com/DuarteSantos8/openGym`, pas un produit à nous : la moitié du travail consiste à rester mergeable.
Notre branche est **`version-15`**, la seule (ni branche filet, ni worktree). Dernière version d'amont fusionnée : **v1.4.7** (22.12.2026).
**Rien de notre métier n'entre ici** : coachs, programmes, prescriptions, abonnements, DocTypes vivent dans `bvisible/neoffice_gym`, privé. Jamais un nom de client, un mot de passe ni une capture d'un club, dans aucun fichier ni message de commit.

> Ce fichier porte les règles de toutes les sessions ; le détail est dans `docs/agent-notes/` (table « Où est quoi »). L'amont a son propre `CLAUDE.md`, écrasé par celui-ci à chaque fusion : sa carte se lit par `git show v1.4.7:CLAUDE.md`.

## Commandes

```bash
npm --prefix frontend ci && npm --prefix frontend test     # tous les tests, avant tout push (langues, imports, no-undef, vitest)
npm --prefix frontend run typecheck                        # TypeScript (lib/ passe en .ts depuis la v1.4.7)
npm --prefix frontend run build                            # le paquet, écrit dans opengym/public/frontend
npm --prefix frontend run i18n                             # les mêmes clés dans toutes les langues
grep -rn "//// Neoffice" frontend/src opengym scripts      # la carte complète de ce que nous avons changé
```

Le paquet est **commité** : à chaque push qui touche `frontend/`, `.github/workflows/build-frontend.yml` teste, construit et commite `opengym/public/frontend`. Une instance ne recompile jamais. Node 22, comme la CI (le test des icônes compare des octets de PNG).

## Carte du code

| Où | Quoi |
|---|---|
| `frontend/src/` | l'app : `App.jsx` (routes), `sheets.jsx` (feuilles), `views/`, `components/`, `lib/` (la logique, testée à côté), `store/` |
| `frontend/src/locales/`, `instr/`, `exercise-desc/`, `exercise-names/`, `club-names/` | les textes : interface, consignes, descriptions, noms d'amont, nos noms français |
| `frontend/src/lib/api.js` | **100 % à nous** : la session Frappe et les méthodes `neoffice_gym.api.*` |
| `frontend/src/lib/level-visibility.js`, `lib/modules.js` | ce que montrent les niveaux Simple / Normal / Avancé ; les zones allumées ou non |
| `opengym/` | la coquille Frappe : `hooks.py`, `www/gym_sw.js`, `public/frontend` (paquet), `public/media` (jamais commité) |
| `scripts/`, `frontend/scripts/` | import de l'amont, visuels, noms du club, langues, lots de traduction, contrôles |
| `api/`, `mcp/`, `watch-zepp/`, `docker-compose.yml`, `docs/`… | à l'amont ; pas servi chez nous |

## Les règles de toute session

1. **Tout changement dans du code d'amont est marqué `//// Neoffice` avec sa raison**, un fichier ajouté porte `//// Neoffice — added file (no upstream equivalent)` dans ses 12 premières lignes : sans marque, la fusion suivante l'efface.
2. **La session Frappe EST l'authentification.** Jamais de compte, passkey, mot de passe, tableau d'administration ni appairage de l'amont : ils parlent à son serveur Node, que nous n'avons pas.
3. **Ce qui parle à une route du serveur Node n'est pas livré** (montre, webhooks, MCP, jetons, communauté, WebDAV…) : la page se cache (`pageVisible`, `NOT_HERE`), sinon le membre lit « Impossible de joindre votre serveur ». Un test d'amont sur une fonction non livrée se supprime, et se dit dans `docs/agent-notes/upstream-merge.md`.
4. **Les visuels d'exercices ne sont jamais commités** : ils sont © Gym visual, sous une licence qui n'est pas celle du code, et ce qui entre dans un dépôt public n'en sort plus. `opengym/public/media/` est gitignoré, l'instance les prend par `scripts/fetch-media.sh`. **Ne jamais fusionner ni pousser une étiquette brute de l'amont** : on fusionne la plage filtrée.
5. **Un réglage du club vient du serveur** (`S.perms`, `S.club`) et une clé absente veut dire « comme avant » : un serveur plus ancien que le carnet ne change rien.
6. **Un niveau cache le contrôle, jamais la donnée** : tout écran ou réglage neuf reçoit sa règle dans `lib/level-visibility.js`. Simple ne montre que ce qu'on fait devant une machine ; le poids du corps reste à l'accueil de Simple.
7. **Le français vouvoie** ; `instr/fr.js` et `exercise-desc/fr.js` sont à nous et ne se collent jamais à la main (`translation-merge.mjs`). Une clé neuve se traduit dans **toutes** les langues, par Haiku seulement.
8. **`components/TabBar.jsx`, `views/Home.jsx`, `components/ShareWorkout.jsx` et `lib/share-card.js` sont ceux de l'amont, INUTILISÉS** : les nôtres sont `TabBarCentered.jsx`, `HomeToday.jsx`, et `ShareSheet.jsx` pour le partage. Modifier les premiers ne change rien à l'écran.
9. Après une fusion ou un lot visible : ouvrir `/gym` dans un vrai navigateur (un nom non défini laisse le carnet entier blanc).

## Pièges qui coûtent cher partout

- **Le service worker existe en deux exemplaires** : `frontend/public/sw.js` (amont) et `opengym/www/gym_sw.js`, servi par Frappe à la racine avec `{scope: '/gym'}`. Un changement va dans les deux, et `CACHE` monte d'un numéro. Sous `/assets/` ou `/gym/`, la portée exclut la page. Le cache se clone **synchronement** (`res.clone()` dans un `.then()` échoue en silence).
- **Une fusion sans conflit n'est pas une fusion juste** : une variable à nous peut devenir un nom que l'amont vient de donner à autre chose ; les clés de langue de l'amont sont entre guillemets doubles.
- **`pt-BR.js` est une liste de surcharges de `pt.js`** : la reconstruire en perd les nôtres.
- **`DEF.progDefault` vaut `null` chez nous**, pas `'linear'` : sinon le choix du club ne s'applique jamais.
- **Une app native de NOTRE carnet** devrait fixer `VITE_IMG_BASE` et `VITE_GIF_BASE` aux préfixes de ses médias : les tests qui disent « voir App native » parlent de ce point.
- **Un hook après un retour anticipé** dans `App.jsx` : « Rendered fewer hooks » ; nos `useEffect` restent au-dessus.

## Fusionner une version de l'amont, en bref

Lire `docs/agent-notes/upstream-merge.md` en entier avant de commencer, puis les notes de la dernière version.
1. `git fetch upstream --tags`, après avoir vérifié que `upstream` est `github.com/DuarteSantos8/openGym`. Le nom du remote varie d'une copie à l'autre (`git remote -v`) : la maison du projet est GitHub, GitLab n'est qu'un miroir.
2. Filtrer la plage par `scripts/import-upstream-range.py` (il refuse s'il reste un visuel), fusionner la référence filtrée **dans un clone jetable**, sur `version-15`. La référence filtrée ne se pousse jamais.
3. Garder **leur** code, reposer **nos** `////` ; langues par `node frontend/scripts/locale-merge3.mjs`.
4. Tests, types, construction ; traduire l'écart du catalogue ; régénérer la copie des noms du serveur (`node scripts/export-club-names.mjs fr`) ; comparer les écrans avant et après sur osiris.
5. Écrire ce que la version a demandé dans `docs/agent-notes/upstream-merge-by-version.md`, et la version fusionnée en tête de ce fichier.

## Où est quoi

| Sujet | Lire |
|---|---|
| Ce que le fork change ; ce que le club règle (niveaux, modules, rappels, accueil, partage, couleur) et les fichiers de chaque point | `docs/agent-notes/fork-divergence.md` |
| Procédure de fusion, l'import filtré, la résolution fichier par fichier, ce qu'on ne touche pas, les tests supprimés | `docs/agent-notes/upstream-merge.md` |
| Les notes de fusion v1.4.4 à v1.4.7 (« La v1.4.6 » citée dans le code), ce qui n'est pas livré et pourquoi | `docs/agent-notes/upstream-merge-by-version.md` |
| Les niveaux d'affichage, « de gros bébé » | `docs/agent-notes/upstream-merge.md`, section « Niveaux » |
| Traduire consignes et descriptions d'exercices | `docs/agent-notes/translate-catalogue.md` |
| Les visuels et leur licence | `docs/agent-notes/exercise-media.md`, `catalogue/media/NOTICE.md` |
| Le service worker ; les anciens textes de ce fichier | `docs/agent-notes/claude-md-until-2026-12-24.md` |
| L'architecture de l'amont, les types de série | `docs/ARCHITECTURE.md`, `docs/dev/SET_TYPES.md` |
| Notre côté serveur | dépôt privé `neoffice_gym` ; décisions et plans : coffre `Neoffice/Fitness-Coaching/` |
