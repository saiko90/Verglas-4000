# Verglas 4000

Jeu d'alpinisme en VR. Ce dépôt contient deux murs d'essai de 10 mètres, à grimper dans le navigateur d'un casque Meta Quest ou à la souris.

## Jouer
- **Casque** : ouvrir la page dans le navigateur du casque, puis « Grimper en VR ». A ou X change de mur, B ou Y change les gestes.
- **Cascade de glace, souris** : appuyer sur la glace au-dessus de soi, puis glisser vers le bas, sec et droit. `C` visse une broche.
- **Falaise de pierre, souris** : cliquer sur les prises. `C` pose un coinceur, `S` relâche et secoue le bras le plus fatigué.

## La glace (`js/piolet.js`)
Chaque coup reçoit une tenue de 0 à 100 % selon la vitesse de la pointe, l'angle de la lame et la glace touchée. Sous 60 %, le piolet craque et finit par lâcher sous le poids.

Réglages (m/s) : gestes doux 0,9 / 1,9 / 4,4 ; gestes amples 1,8 / 3,2 / 6,6 (minimum / idéal / maximum).

**Décoincer** : lever le manche et tirer vers soi (`levier`), ou tenir la gâchette. Le dernier appui ne se retire pas par ce geste.

**Broche dans le casque** : lâcher un piolet planté, serrer la poignée à la taille, appuyer la pointe sur la glace sans relâcher. Avec le piolet en main, la gâchette fait la même chose.

## Le rocher (`js/roche.js`, `js/varappe.js`)
- **Prises** : bac, réglette, plat, fissure, inversée. La qualité dépend de la forme et de la position du corps. Trois prises sombres cassent.
- **Avant-bras** : ils se vident sur un seul bras ou une mauvaise prise, et récupèrent relâchés, plus vite en les secouant.
- **Coinceurs** : six, à poser dans les fissures. La chute s'arrête au dernier coinceur qui tient ; un coinceur mal orienté peut sauter.

## En solo : protections et chutes (`js/varappe.js`)
Personne n'assure. Huit broches à glace ou six coinceurs, posés par le grimpeur, arrêtent la chute.
- On tombe d'un peu moins de deux fois la distance au-dessus de la dernière protection.
- Une protection encaisse 1 m + 4,2 m × sa qualité (`capacite`). Au-delà, elle s'arrache, freine un peu la chute, et la suivante prend le choc.
- En pratique : une bonne protection tous les deux mètres.

## Pieds et niveaux (`js/pieds.js`)
On baisse la tête : chaque joystick bouge son pied, on le lâche pour poser. À la souris : `F`, puis on glisse le pied et on relâche. L'anneau sous le pied donne la couleur de l'appui.
- `facteurPieds` règle la fatigue des bras : × 0,5 avec deux bons pieds, × 1 avec des pieds automatiques, × 2,2 dans le vide. Un appui sous 38 % finit par glisser.
- **Facile** : pieds automatiques, rien ne lâche. **Normal** : pieds automatiques mais moyens. **Hardcore** : pieds à la main, une chute au sol remet tout à zéro.
- Dans le casque, au sol, le clic du joystick change de niveau.

## Autres fichiers
- `js/outils.js` : maths, bruit, textures
- `js/son.js` : sons synthétisés
- `js/paroi.js` : relief et matière de la glace, lumière commune
- `js/vide.js` : terrasse au bord de l'à-pic, vallée 200 m plus bas (forêt, lac, hameau, brume), Cervin
- `js/decor.js` : rochers de côté, sommet, stalactites, ciel
- `js/grimpe.js` : corps, traction, chute, sommet
- `js/commandes.js` : casque, souris, boucle d'images

Aucune étape de construction : ce sont des fichiers statiques. Moteur : three.js 0.160.1.
