<!-- //// Neoffice — added file (no upstream equivalent): how the exercise steps and descriptions are translated, moved word for word out of CLAUDE.md. -->

# Traduire le catalogue d'exercices

## Traduire le catalogue (consignes et descriptions)

L'amont livre les étapes et les descriptions des exercices en anglais, et ses étapes françaises pour une partie
seulement du catalogue ; à la v1.4.1 il a 5 632 exercices, nous en avions traduit 1 324. Un membre français ne doit pas
lire d'anglais au milieu d'une fiche : après chaque merge qui ajoute des exercices, on traduit l'écart.
**Haiku seulement** (sous-agents `model: haiku`, règle de la maison pour toute traduction).

```bash
cd frontend
node scripts/translation-batches.mjs fr /tmp/gym-translation   # écrit steps-batch-NN.jsonl (150 exercices), desc-batch-NN.jsonl (250),
                                                               # + les références de vocabulaire ; affiche ce qui manque
# un sous-agent Haiku par lot, avec scripts/translation-prompts/steps-fr.md ou desc-fr.md (NN = le numéro du lot)
node scripts/translation-merge.mjs fr /tmp/gym-translation     # contrôle (ids, nombre d'étapes, vide, tutoiement…), puis écrit
                                                               # instr/fr.js et exercise-desc/fr.js (jamais sur un échec dur)
npm test                                                       # dont lib/catalogue-coverage.neoffice.test.js
```

- **Des lots de 150 exercices pour les étapes, de 250 pour les descriptions** : au-delà, la réponse ne tient plus dans un
  seul message et l'agent la coupe en fragments qu'il doit réassembler (400 descriptions : 16 minutes et 266 000 jetons,
  contre 7 minutes pour 150 étapes).
- Chaque ligne d'un lot porte le **nom affiché** de l'exercice : le traducteur reprend le mot du nom pour l'engin (« au
  câble » ou « à la poulie »), pour que la fiche ne dise pas deux choses.
- Un défaut dans le nom d'amont (« au rouleau » pour un ballon de stabilité, vu en traduisant) se corrige dans
  `club-names/fr.js`, pas dans les étapes.
- Ne jamais coller un texte traduit à la main dans `instr/fr.js` : `translation-merge.mjs` garde l'ordre des clés de
  `instr/en.js` et normalise les apostrophes.
