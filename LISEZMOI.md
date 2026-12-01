# Blitz&Chill — site (version maquette)

Les échecs sans elo, sans pression.

## Les fichiers

| Fichier | Page |
|---|---|
| `index.html` | Accueil (la page qui s'ouvre en premier) |
| `jouer.html` | Choisir le mode et la cadence, lancer une partie |
| `partie.html` | La partie jouable contre un bot |
| `tuto.html` | Le tutoriel interactif en 10 étapes |
| `classement.html` | La partie de classement qui calcule ton vrai style |
| `apprendre.html` | Les déplacements des pièces |
| `histoire.html` | Le mode Histoire |
| `arene.html` | Le mode Arène (9 styles) |
| `miroir.html` | Ton profil-miroir |
| `cosmetiques.html` | Plateaux, pièces et cadres |
| `dc-lite.js` | Le petit moteur qui fait fonctionner les pages. **Ne pas supprimer.** |

## Tester sur ton ordi

Dézippe le dossier, puis double-clique sur `index.html`. Le site s'ouvre dans ton navigateur.

## Mettre le site en ligne avec GitHub Pages (gratuit)

1. Crée un compte sur https://github.com si tu n'en as pas.
2. En haut à droite, clique sur **+**, puis **New repository**.
3. Nom du dépôt : `blitz-and-chill`. Coche **Public**, puis clique sur **Create repository**.
4. Sur la page du dépôt, clique sur le lien **uploading an existing file**.
5. Glisse **tous les fichiers du dossier**, pas le dossier lui-même : `index.html`, les autres `.html` et `dc-lite.js`. Ensuite, clique sur **Commit changes**.
6. Va dans **Settings**, puis **Pages** dans le menu de gauche.
7. Dans **Branch**, choisis `main` et `/ (root)`, puis clique sur **Save**.
8. Attends 1 à 2 minutes et recharge la page. L'adresse de ton site s'affiche, du type :
   `https://tonpseudo.github.io/blitz-and-chill/`

Pour modifier le site plus tard, remplace un fichier par sa nouvelle version, toujours avec **Add file**, puis **Upload files**.

## Jouer

- **Déplacer une pièce :** clique sur la pièce puis sur la case, ou fais-la glisser.
- **Prémove :** pendant que le bot réfléchit, choisis ton prochain coup. Il est joué automatiquement s'il est toujours possible. Un clic droit sur l'échiquier l'annule.
- **Sons :** les sons des pièces sont générés par le navigateur. Le bouton « Son » permet de les couper.

## Limites de cette version

- Le bot est simple : il prend les pièces quand il peut et sinon joue un peu au hasard. Pour un vrai moteur (Stockfish), il faudra un développeur.
- Le jeu en ligne contre d'autres joueurs, « Défier un ami », les parties en direct et les comptes utilisateurs sont des maquettes. Ils ont besoin d'un serveur pour fonctionner vraiment.
- Tant que tu n'as pas fait de partie de classement, le Miroir affiche des chiffres d'exemple (et le dit). Après une partie, il affiche tes vrais résultats.
- Les résultats sont enregistrés dans ton navigateur : ils ne suivent pas d'un ordinateur à l'autre (il faudra des comptes et un serveur pour ça).

## Comment le style est calculé

Pendant la partie de classement, on mesure tes coups : prises, échecs donnés, pièces laissées sans protection, prises à longue distance, retraites, coups de cavalier, ouverture (classique ou non), moment du roque, sortie de la dame, temps de réflexion, matériel. Chaque style reçoit un score de 0 à 100 à partir de ces mesures (formules dans `classement.html`, fonction `analyse`). Le Miroir fait la moyenne de tes 10 dernières parties de classement.
