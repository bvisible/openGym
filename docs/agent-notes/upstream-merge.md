<!-- //// Neoffice — added file (no upstream equivalent): the merge procedure of this fork, moved word for word out of CLAUDE.md. -->

# Fusionner une version de l'amont

> État au 24.12.2026 : `lib/exercises.js` et une trentaine d'autres modules de `lib/` sont devenus `.ts` à la v1.4.7. Les versions des exemples
> sont celles du jour où ils ont été écrits : prendre l'étiquette de la dernière fusion (v1.4.7) et son 2e parent pour `--base-filtered`.
> Une copie du dépôt peut nommer `upstream` le miroir GitLab et `github` l'amont réel : lire `git remote -v`.

## Procédure de merge amont

Depuis le rebase du 2026-08-24, **les deux historiques ont un ancêtre commun** —
`git merge-base version-15 v1.3.10` rend un vrai commit présent des deux
côtés. Un merge est donc la bonne méthode, et la réapplication manuelle
n'a plus lieu d'être. On fusionne **l'étiquette de la version** (`v1.3.10`), pas `main`.

**Depuis la v1.4.0, on ne fusionne PAS l'étiquette de l'amont telle quelle** : elle tire dans notre historique
public les 190 Mo de visuels sous licence, pour toujours (`~/GitHub/openGym` contient les étiquettes brutes,
avec le média : ne jamais en fusionner ni pousser depuis là). On réécrit d'abord la plage, sans ces deux
dossiers, avec `scripts/import-upstream-range.py`, puis on fusionne la référence ainsi produite :

```bash
git fetch upstream --tags                            # github.com/DuarteSantos8/openGym
# <ancienne> = l'étiquette déjà fusionnée ; --base-filtered = NOTRE copie d'elle : le 2e parent du dernier
# commit de fusion amont (pour la v1.4.1 : fb2dbbc5^2 = 17a2807e)
python3 scripts/import-upstream-range.py . v1.4.1 v1.5.0 refs/tags/up-v1.5.0-filtered --base-filtered 17a2807e
git merge --no-ff --no-commit up-v1.5.0-filtered     # ← un merge, sur version-15, dans un clone jetable
# résoudre : garder LEUR code, réappliquer NOS `//// Neoffice` par-dessus
npm --prefix frontend ci && npm --prefix frontend test && npm --prefix frontend run build
git commit && git tag -d up-v1.5.0-filtered          # la référence filtrée ne se pousse jamais (une étiquette, pas une branche)
```

Le script prouve ce qu'il fait : il refuse (et supprime la référence) si un seul objet de média reste
atteignable depuis les commits recréés. Il garde auteurs, dates et messages ; les signatures GPG ne
survivent pas à une réécriture (c'est pourquoi pas `git filter-repo`, qui change aussi le hash de la base).
Premier import filtré : v1.3.10 → v1.4.1, le 11.10 (note du coffre `Neoffice/Fitness-Coaching/84-…`).
Deuxième : v1.4.1 → v1.4.2, le 24.10 (note `…/93-…`) : 250 commits, 48 fichiers en conflit, 64 blocs. **Une PR de l'amont branchée avant la v1.4.1 et fusionnée après**
donne un commit de la plage dont un parent est hors de la plage (un commit brut de l'historique de la v1.4.1, médias compris) : le script le remplace par
NOTRE copie de ce parent (trouvée dans l'historique de `--base-filtered` par auteur, date et sujet) et refuse toujours l'import si un seul objet de média reste atteignable.
Troisième : v1.4.2 → v1.4.3, le 30.10 (note `…/99-…`) : 378 commits, ~60 fichiers en conflit, `--base-filtered` = `1423bb24^2` (`3f8474c0`). **Un merge propre n'est pas un merge juste** :
une variable de NOTRE code (`asked`, dans `api/coach/core/adapters/http.js`) est devenue, dans le même bloc, un nom que l'amont venait de donner à autre chose (le modèle demandé) : le texte
fusionnait sans conflit, le message d'erreur disait « the model "null" ». Même famille : `S.exAliases` (chez nous les noms propres des exercices, chez eux les mots de recherche) et les doubles de
`lib/api.js` des tests de l'amont, à qui il manque `BOOT`. **Les paquets de langues** : l'amont écrit ses clés neuves entre guillemets DOUBLES (`"clé": "valeur"`), un script qui ne lit que `'clé':` les
perd sans bruit ; compter les clés avant/après (`check-locales` seul ne voit pas un manque commun à tous). Une langue neuve (v1.4.3 : `sv`) reçoit les chaînes de NOS écrans (Haiku, ~400). Les
tests qui comparent des octets de PNG (`scripts/app-icons.test.mjs`) ne passent qu'avec Node 22, celui de la CI : `npx node@22 node_modules/vitest/vitest.mjs run scripts/app-icons.test.mjs`.
Le service worker servi par Frappe (`opengym/www/gym_sw.js`) suit celui de `frontend/public/sw.js` à la main : ajouter le nouveau comportement des DEUX et passer `CACHE` à `v7` (v1.4.3 : les paquets
hachés sont servis depuis le cache d'abord).

**Pas de branche filet** (règle de la flotte : `version-15` seule, ni branche ni worktree) : l'état
d'avant la fusion est le premier parent du commit de fusion. Faire la fusion dans un clone jetable,
et ne pousser qu'une fois les tests verts.

> **Historique de cette section.** Elle a longtemps dit « ne PAS faire
> `git merge` : nos deux bases n'ont pas la même origine historique ». C'était
> exact **avant** le rebase du 2026-08-24, quand le fork était parti d'une copie
> GitHub sans historique. Le rebase a reconnecté les deux arbres ; le merge du
> 2026-08-27 (50 commits amont) a coûté **37 blocs de conflit sur 24 fichiers**,
> tous résolus. Vérifier avant d'agir :
> `git merge-base --is-ancestor $(git merge-base version-15 upstream/main) upstream/main`.

### Ce que la résolution demande, à chaque fois

- **`lib/api.js`** — 100 % à nous (session Frappe). Prendre NOTRE version, et
  ne réintégrer de l'amont que ce qui n'est pas de l'authentification.
- **`vite.config.js`, `.gitignore`, `opengym/`** — notre coquille Frappe :
  garder les nôtres, y ajouter leurs nouveautés.
- **`locales/*.js`** — leurs nouvelles chaînes + nos surcharges. Les deux, jamais
  l'un à la place de l'autre. **Clé par clé, avec `node frontend/scripts/locale-merge3.mjs --fr-todo <fichier.json>`**
  (v1.4.5) : il lit les trois versions de l'index (base, nous, eux), garde le texte de l'amont comme squelette, nos
  surcharges et nos clés par-dessus, et liste les clés françaises dont le texte vient de l'amont (à passer au vouvoiement).
  `pt-BR.js` après `pt.js`. Puis `node frontend/scripts/check-locales.mjs` : mêmes clés partout.
- **`instr/fr.js`**, **`exercise-desc/fr.js`** — NOTRE version, toujours (consignes et descriptions vouvoyées, pour tout le
  catalogue). Après le merge, traduire ce que la nouvelle version ajoute (« Traduire le catalogue » ci-dessous) ;
  `lib/catalogue-coverage.neoffice.test.js` reste rouge tant qu'un exercice n'a pas ses deux textes en français.
- **`lib/workout-card.js`** — la carte musculaire garde son dessin d'amont, mais son pied est le nôtre : le logo, le nom, l'adresse
  et la ligne du club (`footLayout`, `lib/share/footer.js`) quand `model.club` est donné, la signature d'une ligne (`model.brand`) sinon,
  jamais « openGym ». Son image est faite par `lib/share/muscles.js`, dans la feuille `components/ShareSheet.jsx` ; l'ancienne carte
  « Partager cette séance » du 31.08 (`lib/share-card.js`, `components/ShareWorkout.jsx`) est supprimée. Après un merge qui touche
  `sheets.jsx`, vérifier qu'il reste UN seul bouton « Partager » dans `WorkoutDetail` et que `shareWorkoutImageSheet` ouvre `ShareSheet`.
- **`exercise-names/*.js`** — ceux de l'amont, tels quels (générés par `scripts/catalogue/build.mjs`, « do not
  edit »). Nos 1 324 noms français, dans les mots d'une salle (« à la poulie »), sont dans `club-names/fr.js` et
  posés par-dessus au chargement (`lib/i18n.js` → `lib/club-names.js`, qui lève aussi la première lettre des noms
  générés, puisque `fr` est dans `CASED_NAME_LANGS`). Après chaque merge, régénérer la copie du serveur :
  `node scripts/export-club-names.mjs fr > ../neoffice_gym/neoffice_gym/data/exercise_names_fr.json` (à commiter
  là-bas) avant de relancer `import_exercise_library()`.
- **`locales/fr.js`** — notre mise en page et notre vouvoiement : les clés que nous avions réécrites gardent notre
  texte ; celles que l'amont a changées ou ajoutées (en tutoiement) sont réécrites au vouvoiement par Haiku
  (sous-agent `model: haiku`, lot de ~190 clés avec l'ancien texte en regard) ; les clés que l'amont a retirées
  partent aussi de notre pack (`check-locales` exige les mêmes clés partout). Une langue neuve de l'amont (v1.4 :
  `bn`) reçoit les chaînes de NOS écrans, traduites de la même façon. `npm --prefix frontend run i18n` le prouve.
- **`App.jsx`** — SA structure (`view` + `<Page>` : l'aperçu du balayage arrière dessine la route d'en dessous avec la même fonction), NOS routes dans `view` (classes,
  défis, évaluations, abonnement, fil du coach ; ni `/admin`, ni `/progress-photos`, ni `<Login/>`). Nos `useEffect`/`authed` restent AU-DESSUS du retour anticipé vers la
  connexion : un hook après un retour change le nombre de hooks d'un rendu (« Rendered fewer hooks »).
- **Un écran de l'amont avec une flèche de retour** (ou le nôtre) porte `data-back="<route>"` : le balayage depuis le bord la presse (`lib/edge-swipe-back.test.js` liste ceux qui n'en ont pas).
- **Le consentement IA par fournisseur** (v1.4.2, `ensureAiConsent`) ne se pose pas pour le coach du club (`noraConfigured()`), ni la rangée « Partage de données avec l'IA » : la
  question nommerait l'hôte de l'instance comme « un service d'IA hors de l'app » avec « votre clé d'API ». Il reste pour un autre fournisseur.

### Niveaux, médias, écrans : à revoir après chaque fusion

- **Les préfixes de médias** : le carnet web sert `/assets/opengym/media/…` (`lib/exercises.js`), l'amont `exercise-media/…` (relatif, DANS le paquet de l'app). Les tests de l'app native
  (`Animations`, `anim-data-safety`, `watch-sync`) fixent `VITE_IMG_BASE` / `VITE_GIF_BASE` à ceux du paquet. **Une app native de NOTRE carnet doit les fixer de même** (note 92).

- **Les niveaux des nouveautés** : une technique ou un réglage que le niveau Simple ne doit pas montrer entre dans `lib/level-visibility.js` avec sa règle « cacher le contrôle, jamais la donnée »
  (v1.4.2 : « Repos entre échauffements », `showsWarmupRestSetting`). `scripts/check-imports.mjs` est à nous : il a dû apprendre qu'une définition de méthode n'est pas un appel.
- **Le niveau Simple, « de gros bébé »** (30.10, note `…/100-…`) : ce que garde Simple, c'est ce qu'on fait devant une machine (l'image de l'exercice, séries, répétitions, poids, repos). Sorti de l'écran et
  revenu à Normal (jamais la donnée, un exercice qui le porte garde son contrôle) : feuille d'exercice (repos entre échauffements = Full, remplaçants, poids du corps), éditeur de routine (progression quand
  c'est « off » d'un plan écrit par le club, muscles, copier, imprimer), séance (puces muscle et matériel, figure du muscle, menu : progression, ordre, mise à jour de la routine, disposition), résumé de fin
  (volume, figure, « garder ce que vous avez ajouté »), accueil (plan de la salle, défis, séances récentes, série), rapport PDF et export CSV, saisons (Halloween), onglet Exercices ; et `src/simple-level.css`
  (aucun texte sous 13 px, `html[data-level="simple"]`). **Reste à l'accueil de Simple : le poids** (Jérémy, 01.09 : « relégué, PAS planqué », `bodyweight.reachable.test.jsx`). Toutes les règles sont dans `lib/level-visibility.js`.

- **Les écrans, avant et après** (v1.4.5) : juste avant la fusion, un passage des parcours du club sur osiris (`neoffice_gym` `journeys/play.py --out /home/neoffice/journeys/gym/before-vX.Y.Z`) ; une fois la fusion tirée sur osiris, le même passage, puis comparer le texte de chaque écran (`steps[].pages[].text` des deux `report.json`) niveau par niveau. C'est ce qui a trouvé, à la v1.4.5, deux boutons de l'amont en trop au niveau Simple, que ni les tests ni le test du jargon ne voyaient.
- Partout ailleurs : **leur code**, avec nos `////` réappliqués par-dessus.

> L'amont a son propre `CLAUDE.md`, qui décrit SON projet (docker, api, mcp,
> website). Il est écrasé par celui-ci à chaque merge — le lire avec
> `git show upstream/main:CLAUDE.md` quand on a besoin de leur carte.

### Ce qu'on ne touche PAS

- **`frontend/src/instr/fr.js`** et **`frontend/src/exercise-desc/fr.js`** — les consignes d'exercice (étapes) et
  leurs descriptions d'une ou deux phrases, en français et **vouvoyées**. L'amont n'a que l'anglais pour les
  descriptions et pour les étapes des exercices nés en v1.4 (4 308) : tout le reste est à nous. L'amont ne touche jamais
  `instr/fr.js` (à chaque merge, le prendre tel quel de notre côté) et n'a pas `exercise-desc/fr.js`. Ce que la nouvelle
  version ajoute se traduit après le merge : voir « Traduire le catalogue » plus bas.
- **Le plugin Umami** de `vite.config.js` — conservé tel quel. Il ne s'injecte que si
  `VITE_UMAMI_SRC` **et** `VITE_UMAMI_ID` sont posés, donc un build Neoffice reste sans télémétrie.
- **Les tests** — tous (`npm --prefix frontend test`) doivent passer avant tout push. Ils comprennent
  `scripts/check-undefined.mjs` (ESLint `no-undef` sur l'app et ses deux workers) : à la v1.3.10, une
  résolution de conflit a gardé la ligne d'amont qui lit `needsMobileOnboarding` sans celle qui le définit,
  et le carnet entier restait blanc ; ni le build ni les tests ne le voyaient. Après une fusion, ouvrir aussi
  `/gym` dans un vrai navigateur.
- **Les tests de l'amont** — un test qui parle d'une fonction que nous n'embarquons pas (appairage d'un
  téléphone, passkeys, mot de passe du serveur Node) est supprimé, et dit ici ; un test du store garde le
  protocole de l'amont grâce au double `frontend/src/store/upstream-api.double.js` (nos fonctions nommées
  de `lib/api.js` sur les chemins `/api/data` de l'amont). Supprimés à la v1.3.10 :
  `lib/api.pair-insecure.test.js` et `lib/api.pair-probe.test.js` (`pairRedeem` n'appaire rien chez nous) ;
  à la v1.4.1 : `lib/api.pair-http.test.js`, `lib/cf-access.test.js` (Cloudflare Access d'un téléphone appairé),
  `components/ServerSync.leave.test.jsx` (la feuille « quitter le serveur ») et deux blocs de `views/Workout.test.jsx`
  (le signal « parti » du battement de présence, retiré de `Workout.jsx`).
