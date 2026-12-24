<!-- //// Neoffice — added file (no upstream equivalent): why the exercise media are never committed here, moved word for word out of CLAUDE.md. -->

# Les visuels d'exercices et leur licence

## Le média n'est ni dans le dépôt, ni dans son historique

Depuis la v1.4.0 l'amont porte ses visuels dans son propre dépôt : `catalogue/media/still/*.webp` et
`catalogue/media/clip/*.mp4`, 180 px, 190 Mo, © Gym visual. Chez nous `opengym/public/media/{still,clip}/` est
**gitignoré**, et **aucun commit de notre historique ne les porte** : l'import de l'amont les retire (voir plus
bas), parce qu'un fichier poussé dans un dépôt public n'en sort plus. L'instance les met en place avec
`scripts/fetch-media.sh` (clone partiel de l'étiquette amont, ces deux dossiers seulement), servis par Frappe
sur `/assets/opengym/media/still/` et `/clip/` (`lib/exercises.js`, `gym_sw.js`). Avant la v1.4.0 : `img/` et
`gif/` (1 324 jpg + gif), que le serveur du club sait encore lire.

⚠️ **La licence des visuels n'est pas celle du code.** Le code est AGPL-3.0 ; les visuels sont © Gym visual et
l'amont les tient sous licence pour lui (`catalogue/media/NOTICE.md`) : les servir aux membres d'un club qui
paie est un usage commercial que cette licence n'étend pas à nous sans accord. Décision de Jérémy du 11.10 :
« on regarde les licences après ». D'ici là le média n'est posé que sur osiris (développement et démonstration),
jamais commité, jamais sur une instance cliente.
