<!-- //// Neoffice — added file (no upstream equivalent): per-version merge notes (v1.4.4 to v1.4.7), cited by code comments as CLAUDE.md « La v1.4.6 », moved word for word out of CLAUDE.md. -->

# Ce que chaque version de l'amont a demandé

> La plus récente l'emporte. Une version neuve s'ajoute à la fin, dans la même forme.

- **Ce qui n'est pas livré, retiré à chaque fois** : passkeys, mot de passe, tableau d'administration, suppression de compte (`DeleteAccount.jsx`), photos de progression, appairage, et (v1.4.4) tout ce qui parle aux routes `/api/watch/*` (relais de la montre Zepp OS) et `/api/integrations/*` (webhooks, serveur MCP) du serveur Node de l'amont : le serveur Frappe n'y répond que par un 404, le membre lirait « Impossible de joindre votre serveur ». Pages `zepp` et `integrations` cachées (`pageVisible`), relais non démarré (`RELAY_AVAILABLE`), modules « Montre » et « Intégrations » absents de la liste (`NOT_HERE` de `lib/modules.js`) ; à rouvrir le jour où `neoffice_gym` aura ces routes ;
  les tests de l'amont qui les touchent partent avec eux, et ceux qui supposent un invité (`gym_guest`) ou l'API de l'amont s'adaptent (un membre connecté ; `BOOT` dans les doubles de `lib/api.js`).

- **La v1.4.4 (03.11, note `…/105-…`)** : `components/TabBar.jsx` et `views/Home.jsx` restent ceux de l'amont, INUTILISÉS (notre barre est `TabBarCentered.jsx`, notre accueil `HomeToday.jsx`) : ce que l'amont
  y change se reporte À LA MAIN dans les nôtres (le re-tap d'un onglet qui remonte la page `retapTab`, les `data-tour` de la visite guidée, le bouton « retour en haut » monté dans `App.jsx`). Le menu ⋯ d'un exercice
  replie le rare sous « Plus » (`MenuSheet`, `more`) : nos tests l'ouvrent avant de lire. `DEF.progDefault` vaut `null` chez nous, pas `'linear'` : sinon le choix du club (« pas de progression automatique »)
  ne s'applique jamais, personne n'ayant « choisi ». `locales/pt-BR.js` est une liste de SURCHARGES de `pt.js` : une fusion qui reconstruit les langues doit en garder les nôtres (113 retrouvées), sinon le
  test « n'emprunte pas le portugais d'Europe » le dit. Les phrases de Siri restent au tutoiement (`« Lance ma séance dans openGym »` : c'est ce que le raccourci du téléphone enregistre).
- **La v1.4.5 (14.11, note `…/110-…`)** : 2 232 chaînes neuves par langue et six langues neuves (`cs`, `da`, `fa`, `id`, `lt`, `vi`), qui ont reçu les
  410 chaînes de NOS écrans (Haiku ; en tchèque et en lituanien, nos six pluriels sont des objets `{ one, few, many, other }`). Les 2 223 chaînes françaises de
  l'amont sont passées au vouvoiement par Haiku en deux passes : la première en laisse (« Pour toi », « Laisse vide… »), une recherche des pronoms
  (`tu`, `te`, `t’`, `toi`, `ton`, `ta`, `tes`) et des impératifs qu'elle a changés ailleurs trouve le reste (« Ton de la relance » est un nom). Ce qui ne
  vit que sur le serveur Node de l'amont reste caché, comme en v1.4.4 : connexion OIDC, jetons d'API, intégrations, bibliothèque communautaire
  (`CommunityBits`, module `community` dans `NOT_HERE`), entraîneur et salle, connecteur MCP (« Utiliser votre abonnement », `CONNECTORS_HERE = false` dans
  `Settings.jsx`), photos de progression, sauvegarde WebDAV, rappels de check-in et « Votre année » (`when: () => false`), widget en direct (mobile seulement).
  Cinq règles de niveau neuves (`lib/level-visibility.js`) : `showsWorkoutTweaks` (les réglages fins de séance, de Normal), `showsRoutineTypeControl`
  (le type d'une routine ; un circuit garde sa ligne), `showsRecoveryLog`, `showsLadders`, `showsStatsExtras` (journal, outils, forme du jour, cardio de la
  semaine). L'amont remet `components/ShareWorkout.jsx` et `lib/share-card.js` : gardés INUTILISÉS (ses tests lisent `shareCardModel`), le partage d'une
  séance reste `shareWorkoutImageSheet` → `ShareSheet`. `TabBarCentered.jsx` reprend son bouton Démarrer (jour séparé #908, sélecteur à l'appui long ou à
  chaque appui #930, chrono en pause). `vite.config.js` n'a plus qu'UNE clé `test` (deux clés : la seconde gagnait, ni l'URL de happy-dom ni
  `vitest.setup.js` ne s'appliquaient depuis la v1.4.4). Les consignes de 78 exercices et 19 descriptions réécrites en anglais sont retraduites (les
  `id` dont le texte anglais a changé se remettent dans un lot de `translation-batches.mjs` : celui-ci ne voit que les manques).
- **La v1.4.6 (11.12, note `…/116-…`)** : 396 commits (plage sans aucun fichier de média, `up-v1.4.6-filtered` posé sur la base filtrée de la v1.4.5), 71 fichiers en conflit au départ, dont 8 supprimés chez nous.
  Les trois failles que l'amont a publiées (GHSA-c84f-w7q3-jm72, GHSA-4wq8-fpv6-2c4r, GHSA-m248-q7m3-3283) étaient corrigées dès la v1.4.4 : leur code est dans notre arbre depuis la v1.4.5, rien n'a été défait.
  **26 langues × 6 402 clés** (143 clés d'amont, 431 à nous) ; `ja` est neuve et nos 431 chaînes y sont de la traduction Haiku, jamais relue par un japonais ; les 143 clés françaises d'amont sont au vouvoiement ;
  `pt-BR` : 4 402 surcharges et 2 000 clés héritées (empreinte du test recalculée par `node scripts/pt-br-inheritance-fingerprint.mjs`). **Pris chez l'amont** : « Personnaliser » de Stats (`PageLayout.jsx`,
  `lib/page-layout.js`), la rampe d'échauffement personnelle, la saisie d'une séance passée, les listes qu'on déplace en les maintenant (`useListReorder`), `kcal` dans `doFinishWorkout`, le retrait d'un
  changement gardé, la ligne de salle d'une séance, le contrôle de types (`npm run typecheck`, étape ajoutée à `test.yml`). **Gardé chez nous** : `lib/api.js` (+ `accessHeadersActive = () => false`, que `lib/cf-access.js`
  d'amont importe), `plan-share.js` (plan par série `setPlan`, plus le pas `inc` numérique d'amont), `TabBarCentered` et `HomeToday` (`TabBar.jsx` et `Home.jsx` d'amont restent inutilisés : **« Personnaliser l'accueil »
  n'est PAS offert**, `HomeToday` ne lit pas la disposition ; seul « Personnaliser Stats » l'est). **Laissé de côté, non livré** : la ligne « Nouveautés de cette version » (ses notes parlent de la montre), le badge
  d'appareils de la séance (`LinkSign`), la ligne et le choix « Photos de progression » de Stats, l'appairage, l'accès Cloudflare, les lignes de mise à jour. **Niveaux** : « Ta rampe d'échauffement » rejoint les réglages fins
  de Normal (`showsWorkoutTweaks`) ; la question de disposition du premier entraînement suit `showsLayoutChoice`, la poignée de déplacement d'un exercice suit `showsExerciseOrder`. **Changement visible pour tous, Simple
  compris : « Prochain exercice quand le repos finit » est ACTIVÉ par défaut chez l'amont (#1149)** ; notre interrupteur reste au niveau Normal, le défaut s'applique partout (Cartes et Focus seulement).
  **À refaire après chaque fusion** : `npm ci` dans `frontend` (un `node_modules` ancien n'a pas TypeScript 7), `npm test`, `npm run typecheck`, puis la copie du serveur
  (`node scripts/export-club-names.mjs fr > ../neoffice_gym/neoffice_gym/data/exercise_names_fr.json`) : les noms 0316, 0576 et 0577 ont changé chez l'amont, et `club-names/fr.js` garde l'ancien nom de 0316.
- **La v1.4.7 (22.12, note `…/117-…`)** : 534 commits, 67 fichiers en conflit. **`lib/*.js` passe en TypeScript** (une trentaine de modules ; `history.js` éclaté dans `lib/history/*.ts`) : chaque import, `vi.mock` et chemin
  de NOS fichiers se réécrit en `.ts` avant le premier test, nos ajouts dans ces fichiers se typent (`npm run typecheck`), notre plan par série vit dans `history/labels.ts` et `history/build-sets.ts`. **29 langues × 6 501 clés**
  (`ca`, `fi`, `he` neuves, nos 431 chaînes par Haiku, jamais relues par un natif). **Niveaux** (`lib/level-visibility.js`, bloc « what v1.4.7 added ») : Avancé = 5/3/1 et accumulation, tenir chaque répétition, écart des formules
  de 1RM ; Normal = copie d'un exercice, note de routine, exercices clés, repos dans un superset, effort d'un maintien ; la proposition « mettre la routine à jour » de la fin de séance suit `showsPlanTools` ET le droit
  `perms.editPlan`. **Reporté à la main** : Démarrer demande quoi faire quand le plan du jour est fait (`TabBarCentered`), une date à plusieurs routines (`lib/home-today.js`). **Non livré** : la carte Mensurations de l'accueil,
  l'image « Toutes les séries », le repli gzip du pare-feu, la superposition de l'appareil photo.
