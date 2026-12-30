# Verglas 4000

Jeu d'alpinisme en VR. Ce dépôt contient le premier essai : un mur de glace de 10 mètres, deux piolets, dans le navigateur d'un casque Meta Quest ou à la souris.

## Jouer
- **Casque** : ouvrir la page dans le navigateur du casque, puis « Grimper en VR ».
- **Souris ou doigt** : « Grimper ici », appuyer sur la glace au-dessus de soi, puis glisser vers le bas, sec et droit.

## Comment un coup est jugé
Tout est dans `js/piolet.js` (`MODES` et `frappe`).

| Critère | Effet |
| --- | --- |
| Vitesse de la pointe (m/s) | trop lente : elle rebondit ; trop rapide : la glace casse ou la lame se coince |
| Lame de travers (degrés) | la lame glisse |
| Plongée de la lame (degrés) | trop à plat ou trop plongeante : elle glisse |
| Glace touchée | creux solide, bosse cassante, glace blanche pleine d'air, fine couche sur le rocher |

Le résultat est une tenue de 0 à 100 %. Sous 56 %, le piolet craque et finit par lâcher sous le poids.

Réglages (m/s) : gestes doux 0,9 / 1,9 / 4,4 ; gestes amples 1,8 / 3,2 / 6,6 (minimum / idéal / maximum).

## Fichiers
- `js/outils.js` : maths, bruit, textures
- `js/son.js` : sons synthétisés
- `js/paroi.js` : relief, types de glace, matières
- `js/decor.js` : combe, Cervin au loin, ciel
- `js/piolet.js` : piolets, jugement des coups, éclats
- `js/grimpe.js` : corps, traction, chute, sommet
- `js/commandes.js` : casque, souris, boucle d'images

Aucune étape de construction : ce sont des fichiers statiques. Moteur : three.js 0.160.1.
