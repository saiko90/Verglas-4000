# Verglas 4000

Jeu d'alpinisme en VR. Ce dépôt contient une aventure d'une traite (un glacier de 70 mètres, une cascade de glace, une tempête à passer dans une tente suspendue, puis une falaise de 10 mètres), à parcourir dans le navigateur d'un casque Meta Quest ou à la souris.

## Jouer
- **Casque** : ouvrir la page dans le navigateur du casque, puis « Grimper en VR ». Avant de partir : A ou X choisit le parcours, B ou Y les gestes, le clic du joystick droit le niveau, le clic du joystick gauche la position assise ou debout. Le joystick droit tourne le corps par crans de 30°.
- **Cascade de glace, souris** : appuyer sur la glace au-dessus de soi, puis glisser vers le bas, sec et droit. `C` visse une broche.
- **Falaise de pierre, souris** : cliquer sur les prises. `C` pose un coinceur, `S` relâche et secoue le bras le plus fatigué.

## Aventure, tuto et position (`js/tuto.js`)
- **`Av`** : enchaîne les épreuves. Le glacier est décalé dans le monde (`Glacier.o`) pour que la cascade se dresse à son bout ; en haut de la cascade, on passe à la falaise. `Av.bilan` résume le tout.
- **`Tuto`** : `ETAPES` liste les étapes de chaque épreuve, pour le casque et pour la souris. Chaque étape a un titre, une explication, le bouton à allumer et une fonction d'avancement de 0 à 1. Les gestes réussis sont comptés par `note()`. A ou X passe une étape, maintenu il passe tout ; à la souris, bouton « Passer » ou touche P.
- **`Pos`** : assis, l'espace du casque est remonté pour que les yeux soient à 1,66 m. En automatique, on est considéré assis si les yeux sont à moins de 1,36 m du sol. Assis, chaque bâton s'allonge selon la hauteur habituelle de la main (`Glacier.allonger`).
- **`Flu`** : images par seconde relevées pendant le jeu dans le casque, affichées au bilan de l'aventure.

## La glace (`js/piolet.js`)
Chaque coup reçoit une tenue de 0 à 100 % selon la vitesse de la pointe, l'angle de la lame et la glace touchée. Sous 60 %, le piolet craque et finit par lâcher sous le poids.

Réglages (m/s) : gestes doux 0,9 / 1,9 / 4,4 ; gestes amples 1,8 / 3,2 / 6,6 (minimum / idéal / maximum).

**Décoincer** : lever le manche et tirer vers soi (`levier`), ou tenir la gâchette. Le dernier appui ne se retire pas par ce geste.

**Broche dans le casque** : lâcher un piolet planté, serrer la poignée à la taille, appuyer la pointe sur la glace sans relâcher. Avec le piolet en main, la gâchette fait la même chose.

## Le rocher (`js/roche.js`, `js/varappe.js`)
- **Prises** (`falaise.sculpter`) : taillées dans le relief et de la même couleur que la paroi. La magnésie est un attribut des sommets ; `U.uM` règle sa quantité (facile 1,3, normal 0,9, hardcore 0). Formes : bac, réglette, plat, fissure, inversée. La qualité dépend de la forme et de la position du corps. Trois prises sombres cassent.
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
- Dans le casque, au sol, le clic du joystick droit change de niveau.

## Survie, sac et tente (`js/survie.js`, `js/tente.js`)
- **`Vie`** : chaleur, énergie et santé, de 0 à 1. Rien à l'écran : givre aux bords de la vue et mains qui tremblent (froid), souffle court et bras qui se vident plus vite (faim), plaie sur la main (blessure). `Vie.cout` et `Vie.repos` règlent l'effet sur les bras. À zéro de santé, on perd connaissance : retour au pied du mur, ou tout à zéro en hardcore.
- **Montre** : altitude, température, pression, trois jauges. On la touche de l'autre main pour voir les bras, les pieds et les images par seconde.
- **`Sac`** : une main derrière l'épaule, poignée serrée, puis ramenée devant soi. `Sac.main` passe avant les gestes habituels de chaque main et dit si elle est occupée. Vivres : quatre barres, trois gorgées de thermos, deux bandages, la tente.
- **`Tente`** : rouleau plaqué contre le mur, deux pitons enfoncés au piolet (`frapper`), sangle tirée, elle se déplie. Ses pitons servent aussi de protection. Sur le glacier, elle se pose sur la neige avec deux pieux. Dedans : neige du rebord dans la casserole, réchaud, soupe, bandage, porte, duvet, mousqueton pour sortir. Main serrée sur un piton : on la replie.
- À la souris : touche `B` ou bouton « Sac », puis clic sur les pitons.

## Météo (`js/meteo.js`)
`Meteo.lancer` annonce la tempête : la pression baisse, les nuages montent derrière le Cervin en une minute et demie, puis vent et neige. Elle dure trois minutes et demie, ou jusqu'au réveil si on dort. `te` est sa force, de 0 à 1 ; les matières lisent `uO`, `uK` et `uG` (ciel bouché, nuages, brouillard). `U.uMer` remplit la vallée d'une mer de nuages le lendemain matin.

## Le glacier (`js/glacier.js`)
On avance avec les bâtons (ou le joystick gauche) et on sonde la neige. À chaque partie, quatre ou cinq crevasses sont tirées au sort parmi sept emplacements (`Glacier.tirage`), avec un seul pont solide chacune. La première est toujours entrouverte ; la plupart des autres sont invisibles sous une nappe de neige continue.
- Neige pleine : bruit sec et vibration courte. Creux : bruit sourd et vibration molle.
- Sur un pont creux, ça craque, puis il cède. On tombe dans une vraie paroi de glace : un coup de piolet arrête la chute, puis on remonte.
- À la souris : Z ou flèche du haut pour avancer, clic sur la neige pour sonder.

## Autres fichiers
- `js/outils.js` : maths, bruit, textures
- `js/son.js` : sons synthétisés
- `js/paroi.js` : relief et matière de la glace, lumière commune
- `js/vide.js` : terrasse au bord de l'à-pic, vallée 200 m plus bas (forêt, lac, hameau, brume), Cervin
- `js/decor.js` : rochers de côté, sommet, stalactites, ciel
- `js/grimpe.js` : corps, traction, chute, sommet
- `js/commandes.js` : casque, souris, boucle d'images

Aucune étape de construction : ce sont des fichiers statiques. Moteur : three.js 0.160.1.
