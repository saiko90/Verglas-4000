# Verglas 4000

Jeu d'alpinisme en VR. Ce dépôt contient une aventure d'une traite (un glacier de 70 mètres, une cascade de glace, puis une grande falaise de 24 mètres et une nuit de tempête dans une tente suspendue), à parcourir dans le navigateur d'un casque Meta Quest ou à la souris.

## Jouer
- **Casque** : ouvrir la page dans le navigateur du casque, puis « Grimper en VR ». Avant de partir : A ou X choisit le parcours, B ou Y les gestes, le clic du joystick droit le niveau, le clic du joystick gauche la position assise ou debout. Le joystick droit tourne le corps par crans de 30°.
- **Cascade de glace, souris** : appuyer sur la glace au-dessus de soi, puis glisser vers le bas, sec et droit. `C` visse une broche.
- **Grande falaise, souris** : cliquer sur les prises, ou près du bord de l'écran pour longer le mur (`Q` et `D`). `C` pose un coinceur, `S` relâche et secoue le bras le plus fatigué, flèche du bas pour descendre au bout de la corde, `B` pour le sac et le topo.

## Aventure, tuto et position (`js/tuto.js`)
- **`Av`** : enchaîne les épreuves. Le glacier est décalé dans le monde (`Glacier.o`) pour que la cascade se dresse à son bout ; en haut de la cascade, on passe au pied de la grande falaise. La tempête attend qu'on soit sur la Grande Vire (`Va.surGrande`). `Av.bilan` résume le tout.
- **`Tuto`** : `ETAPES` liste les étapes de chaque épreuve, pour le casque et pour la souris. Chaque étape a un titre, une explication, le bouton à allumer et une fonction d'avancement de 0 à 1. Les gestes réussis sont comptés par `note()`. `Tuto.proposer` glisse un petit tuto au bon moment, une seule fois : premier relais, première fois pendu, premier cul-de-sac. A ou X passe une étape, maintenu il passe tout ; à la souris, bouton « Passer » ou touche P.
- **`Pos`** : assis, l'espace du casque est remonté pour que les yeux soient à 1,66 m. En automatique, on est considéré assis si les yeux sont à moins de 1,36 m du sol. Assis, chaque bâton s'allonge selon la hauteur habituelle de la main (`Glacier.allonger`).
- **`Flu`** : images par seconde relevées pendant le jeu dans le casque, affichées au bilan de l'aventure.

## La montée enregistrée (`js/sauve.js`)
`Sauve.noter` écrit l'état complet de la montée dans le navigateur : à chaque vire atteinte, en entrant dans la tente, au réveil, et au début de chaque étape de l'aventure. Une seule montée est gardée, la dernière. `Sauve.charger` remet tout en place : vire ou tente, sac, chaleur, météo, prises qui manquent, cristaux. Elle s'efface au sommet, et à la mort en hardcore. Dans le casque, « Reprendre ta montée » est le premier choix de l'accueil ; à la souris, c'est le bouton « Reprendre ici ».

## Pourquoi je suis tombé (`js/causes.js`)
Chaque fois qu'une main ou un piolet lâche, `Cause.noter` retient la vraie raison. Si une chute suit, elle est dite une fois la chute finie, avec un conseil (`RAISONS`). Sur le glacier, elle dépend des endroits sondés. Au bilan, la raison la plus fréquente suit le nombre de chutes.

## La glace (`js/piolet.js`)
Chaque coup reçoit une tenue de 0 à 100 % selon la vitesse de la pointe, l'angle de la lame et la glace touchée. Sous 60 %, le piolet craque et finit par lâcher sous le poids.

Réglages (m/s) : gestes doux 0,9 / 1,9 / 4,4 ; gestes amples 1,8 / 3,2 / 6,6 (minimum / idéal / maximum).

**Décoincer** : lever le manche et tirer vers soi (`levier`), ou tenir la gâchette. Le dernier appui ne se retire pas par ce geste.

**Broche dans le casque** : lâcher un piolet planté, serrer la poignée à la taille, appuyer la pointe sur la glace sans relâcher. Avec le piolet en main, la gâchette fait la même chose.

## La grande falaise : le plan (`js/voies.js`)
Tout ce qui décide du trajet est dans ce fichier : le relief, le topo et les prises en découlent.
- **`PLATS`** : les vires où l'on tient debout, avec leur relais. Pied du mur, Vire aux choucas (6 m), Grande Vire (9,25 m), Vire du soleil (17,25 m).
- **`VOIES`** : huit voies, leurs prises et leur couleur. `imp` marque un cul-de-sac : le jeu ne le dit qu'à celui qui y reste bloqué (`CULS`).
- **`FIS`** : les fissures, lignes brisées dans n'importe quelle direction. `z` donne leur largeur par tronçon : main entière, `d` doigts seulement, `l` trop large, `g` bouchée par la glace (il faut passer à côté). Un coinceur n'est bon que dans la bonne largeur.
- **`solSous(x, y)`** : hauteur du sol sous un corps, ou -400 au-dessus du vide. À gauche de `COUPE` (`js/vide.js`), il n'y a plus de terrasse.
- **Vires** (`js/grimpe.js`, `Fc` et `Jeu.retab`) : le corps reste dehors tant que les jambes ne sont pas passées, puis le rétablissement se fait seul quand la poitrine dépasse le bord.
- **`Topo`** (`js/topo.js`) : la feuille dessinée à la main dans le sac, avec une croix rouge là où l'on est. Presque vide en hardcore.

## Les animaux (`js/choucas.js`, `js/faune.js`)
- **Choucas** : quinze, sur les trois terrains, en un seul appel de dessin. L'un d'eux dort sur la Vire aux choucas. Une barre en main, bras tendu : l'un d'eux vient la manger (`Choucas.mendier`), puis va se percher près du four à cristaux fermé le plus proche (`perchoir`). Un lagopède se cache sur la Vire du soleil.
- **`Rapaces`** : un aigle royal et un gypaète barbu tournent dans le vide et longent parfois la paroi (`passer`). Leur ombre est calculée dans le shader de la roche (`uAi`, `uAa`, `uAb`), elle épouse donc le relief. L'aigle revient au sommet.
- **`Bouquetins`** : un mâle au pied du mur, une femelle et son cabri sur leurs gradins (`GRADINS`, ajoutés à l'aile droite par `falaise.gradin`), un autre au sommet. Ils broutent, regardent le joueur, et fuient de gradin en gradin.

- **L'oiseau sur le doigt** (`js/oiseau.js`) : un geste secret, seulement dans le casque. Bras levé, poing fermé, index tendu à l'horizontale (doigt décollé de la gâchette), sans bouger pendant trois secondes, loin d'une prise. Un tichodrome (rocher) ou une niverolle (neige, sommet) vient se poser. On peut l'approcher lentement ; au-dessus de 0,30 m/s, ou si on relâche, il s'envole (`Oiseau.geste`, `poser`, `partir`). Sur le glacier, le bâton de cette main pend à sa dragonne. Les deux espèces sont décrites dans `ESPECES`.

## Le rocher (`js/roche.js`, `js/varappe.js`)
- **Relief** (`forme`, `carter`) : calculé une fois dans une carte de hauteurs, au pas de 6,25 cm. La paroi est découpée en trente morceaux, chacun en deux finesses (`falaise.affiner`) : 80 000 à 190 000 triangles par vue.
- **Prises** (`falaise.sculpter`) : taillées dans le relief et de la même couleur que la paroi. Formes : bac, réglette, plat, fissure, inversée. La qualité dépend de la forme et de la position du corps.
- **Une montée n'est jamais la même** (`falaise.tirer`) : à chaque départ, selon le niveau, des prises manquent (0, 20 ou 36 %) et d'autres sont fendues (elles sont craquelées et cassent en deux secondes). `passe` vérifie qu'on peut toujours aller d'une prise à la suivante. La magnésie (`craies`) est partout en facile, sur une prise sur deux en normal, nulle part en hardcore ; les mains du joueur en laissent là où il passe.
- **Le déclic** (`verrou`) : une prise n'est sûre qu'une fois verrouillée, entre 0,2 et 0,5 s selon sa forme. La manette frémit, puis tape un coup. Lâcher l'autre main avant, c'est glisser.
- **Le souffle** (`effort`) : hisser son poids coûte de la force, et grimper trop vite essouffle (`Jeu.ess`) ; les mains se verrouillent alors moins vite.
- **Dangers** (`js/dangers.js`) : rafales au-dessus de sept mètres, annoncées par un sifflement (s'accrocher à deux mains), et pierres qui tombent (se coller au rocher). Sans effet en facile.
- **Avant-bras** : ils se vident sur un seul bras, une mauvaise prise ou un surplomb, et récupèrent relâchés, plus vite en les secouant.
- **Coinceurs** : à poser dans les fissures. La chute s'arrête au dernier coinceur qui tient ; un coinceur mal orienté peut sauter. On peut s'accrocher à sa sangle, et le reprendre en tirant droit vers soi (`Va.tirerCoin`).
- **Fours à cristaux** (`FOURS` dans `js/voies.js`, `TRESORS` dans `js/four.js`) : quatre poches, une par couleur. Dehors, seulement une veine du minéral (`Four.veiner`), qui court, s'écarte et se referme ; trois coups de piolet au milieu font sauter le bouchon. Il n'existe qu'une cavité : elle se taille par tranches de deux millisecondes pendant qu'on grimpe (`Four.tailler`), prend la place et la couleur de la poche la plus proche (`Four.poser`), et se voit de dehors par le trou (`LUCARNE`). Pour ajouter une poche : une ligne dans `FOURS`, une dans `TRESORS`.

## La grotte de Barnabé (`js/vlog.js`)
Au bout de L'Écaille, le cul-de-sac n'en est pas un : une lueur, une voix, et un trou où l'on entre comme dans un four à cristaux. Barnabé (personnage inventé, douze abonnés) filme son « Everest » avec une tablette au bout d'une perche.
- **Sa tablette filme pour de vrai** (`Vlog.filmer`) : une seconde image de la scène, une fois sur deux, avec le grimpeur dedans. Son casque, sa veste et ses jambes (`geoGrimpeur`) n'existent que pour elle.
- **La scène** (`Vlog.scene`) est une suite d'étapes qui avance image par image ; on peut ressortir et revenir, elle reprend où elle en était. Ses répliques sont dans `PAROLES`, les messages des abonnés dans `CHAT`.
- **On lui répond avec le corps** : une main levée qui se balance (`coucous`), la tête qui dit oui ou non (`tetes`, `hoche`). À la souris, un clic à gauche ou à droite.
- **Sa voix** (`S.babil`) suit les voyelles du texte ; il n'y a pas de vrais mots.
- **La photo souvenir** (`Vlog.tirer`) est gardée dans le navigateur et s'affiche sur l'écran d'accueil.
- Les prises marquées `'s'` dans `js/voies.js` ne manquent jamais : on peut toujours atteindre l'entrée.

## En solo : protections et chutes (`js/varappe.js`)
Personne n'assure. Les broches à glace et les coinceurs posés par le grimpeur arrêtent la chute.
- **Le matériel est compté** (`REGLES`, `js/corde.js`) : facile, dix protections et corde sans limite ; normal, cinq protections et treize mètres de corde ; hardcore, trois protections et dix mètres et demi. La corde part du dernier relais, passe par chaque protection (`Va.trace`) et retient le grimpeur quand il n'y a plus de mou (`Va.retenir`).
- **S'en sortir** : redescendre au relais et remonter la corde, reprendre les coinceurs du bas, ou accrocher la tente en pleine paroi. Dedans, la boucle jaune en fait un relais : la corde et le matériel repartent de là. Évanoui, on s'y réveille. Elle remonte avec la corde au relais suivant (`Tente.remonter`). La cavité aux cristaux est un relais aussi.
- On tombe d'un peu moins de deux fois la distance au-dessus de la dernière protection.
- Une protection encaisse 1 m + 4,2 m × sa qualité (`capacite`). Au-delà, elle s'arrache, freine un peu la chute, et la suivante prend le choc.
- En pratique : une bonne protection tous les deux mètres.
- **Relais** : à chaque vire, on est attaché à un point qui ne lâche jamais. La boucle jaune remonte la corde en trois tractions, et tout le matériel revient avec (`Va.traction`).
- **Pendu** : protection sur le côté, on part en pendule (`balancer`). Joystick gauche vers le bas pour descendre (`Va.descendre`), ou main sur main sur la corde pour remonter (`Va.brin`).

## Pieds et niveaux (`js/pieds.js`)
Accroché au mur, on baisse la tête : chaque joystick bouge son pied, on le lâche pour poser. À la souris : `F`, puis on glisse le pied et on relâche. L'anneau sous le pied donne la couleur de l'appui.
- `facteurPieds` règle la fatigue des bras : × 0,5 avec deux bons pieds, × 1 avec des pieds automatiques, × 2,2 dans le vide. Un appui sous 38 % finit par glisser.
- **Facile** : pieds automatiques, rien ne lâche. **Normal** : pieds automatiques mais moyens. **Hardcore** : pieds à la main, une chute au sol remet tout à zéro.
- Debout sur le sol ou sur une vire, baisser la tête ne sélectionne pas les pieds.

### Sans manettes : le pied va là où on regarde (`js/regard.js`)
Les deux mains tiennent les prises, il n'y a plus de joystick. On baisse la tête, on regarde un pied (0,36 s) : il se lève. On regarde l'appui (0,5 s) : il se pose. Relever la tête trop tôt le ramène d'où il vient. En hardcore, un pied qui pend se lève tout seul, du côté où l'on regarde.
- Le Quest 2 suit la tête, pas les yeux : `Regard.viser` traduit 36 à 64° d'inclinaison en hauteur de pied, et montre un point de visée. La tête fait la moitié du chemin, les yeux le reste.
- `Regard.aimant` glisse vers la prise ou la marche la plus proche. Sur un mauvais appui, le cercle se remplit trois fois moins vite.
- Tête baissée, le casque perd souvent les mains levées. Elles ne lâchent rien tant qu'il ne les a pas revues ouvertes (`Mains.gestes`), et le corps rattrape l'écart en douceur quand il les retrouve (`Mains.voir`).
- Dans le casque, au sol, le clic du joystick droit change de niveau.

## Survie, sac et tente (`js/survie.js`, `js/tente.js`)
- **`Vie`** : chaleur, énergie et santé, de 0 à 1. Rien à l'écran : givre aux bords de la vue et mains qui tremblent (froid), souffle court et bras qui se vident plus vite (faim), plaie sur la main (blessure). `Vie.cout` et `Vie.repos` règlent l'effet sur les bras. À zéro de santé, on perd connaissance : retour à la dernière vire atteinte, ou tout à zéro en hardcore.
- **Montre** : altitude, température, pression, trois jauges. On la touche de l'autre main pour voir les bras, les pieds et les images par seconde.
- **`Sac`** : une main derrière l'épaule, poignée serrée, puis ramenée devant soi. `Sac.main` passe avant les gestes habituels de chaque main et dit si elle est occupée. Vivres : quatre barres, trois gorgées de thermos, deux bandages, le topo, la tente.
- **`Tente`** : rouleau plaqué contre le mur, deux pitons enfoncés au piolet (`frapper`), sangle tirée, elle se déplie. Ses pitons servent aussi de protection. Sur le glacier, elle se pose sur la neige avec deux pieux. Dedans : neige du rebord dans la casserole, réchaud, soupe, bandage, porte, duvet, mousqueton pour sortir. Main serrée sur une poignée jaune du côté, ou sur un piton : on la replie.
- À la souris : touche `B` ou bouton « Sac », puis clic sur les pitons.

## Météo (`js/meteo.js`)
`Meteo.lancer` annonce la tempête : la pression baisse, les nuages montent derrière le Cervin en une minute et demie, puis vent et neige. Elle dure trois minutes et demie, ou jusqu'au réveil si on dort. `te` est sa force, de 0 à 1 ; les matières lisent `uO`, `uK` et `uG` (ciel bouché, nuages, brouillard). `U.uMer` remplit la vallée d'une mer de nuages le lendemain matin.

## Le glacier (`js/glacier.js`)
On avance avec les bâtons (ou le joystick gauche) et on sonde la neige. À chaque partie, quatre ou cinq crevasses sont tirées au sort parmi sept emplacements (`Glacier.tirage`), avec un seul pont solide chacune. La première est toujours entrouverte ; la plupart des autres sont invisibles sous une nappe de neige continue.
- Neige pleine : bruit sec et vibration courte. Creux : bruit sourd et vibration molle.
- Sur un pont creux, ça craque, puis il cède. On tombe dans une vraie paroi de glace : un coup de piolet arrête la chute, puis on remonte.
- À la souris : Z ou flèche du haut pour avancer, clic sur la neige pour sonder.

## Le vrai Cervin (`cervin/`)
Une page d'essai à part, `/cervin/` : vingt-quatre mètres de vrai rocher, juste sous la cabane Solvay (de 3979 à 4003 m). Elle reprend tout le moteur du jeu et ne remplace que le plan, le relief, les couleurs et le paysage. Ses réglages et sa montée enregistrée sont rangés à part.
- **`donnees.js`** : relief compacté. La paroi au pas de 12,5 cm, tirée des points laser swissSURFACE3D, et quatre anneaux de triangles autour (jusqu'à 2,7 km, swissALTI3D).
- **`mur.js`** : le plan (`PLATS`, `FIS`, `VOIES`) et la forme. Les vires sont là où le terrain en fait vraiment une, on les a mises à plat ; entre deux vires, la paroi est redressée d'autant. Écart maximal avec la réalité : moins d'un mètre. Sous 40 cm, le détail est inventé (les points laser sont espacés d'autant).
- **`vue.js`** : le relief proche, la cabane (place, orientation et hauteur du relevé laser), et le panorama lointain. `loin_a.jpg` et `loin_b.jpg` ne contiennent pas de couleurs mais des informations (rocher, forêt, soleil, altitude, distance) que le jeu éclaire en direct.
- **`essai.js`** : le topo gravé d'après le relief, les textes, et ce qui n'existe pas à quatre mille mètres.
- **L'altitude** (`Jeu.alti`, `Vie.cout` dans `essai.js`) : une paroi couchée repose les bras, mais à quatre mille mètres l'air manque. On s'essouffle une fois et demie plus vite, et la force part plus vite. En hardcore, les deux longues voies du bas demandent de s'arrêter pour secouer les bras.
- `Fc.pente` : sur une paroi couchée, le corps suit la pente et ni les hanches ni les genoux n'entrent dans la pierre.
- `index.html` est fabriquée par `outils/cervin/page.py` à partir de la page du jeu : la relancer après chaque changement de `index.html`.

## Jusqu'au sommet (`sommet/`)
Une page d'essai à part, `/sommet/` : du refuge Solvay au sommet (4478 m) en cinq longueurs de vingt-quatre mètres, prises là où l'arête se redresse vraiment. Entre deux murs, le terrain est facile : on le saute, et on regarde l'arête de loin pendant que le mur suivant se fabrique.
- **`l1.bin` à `l5.bin`** : le relief de chaque mur au pas de 12,5 cm, tiré des points laser, et un anneau de terrain autour. Écrits par `outils/cervin/longueur_data.py`. Les cinq endroits et leur orientation sont dans `longueurs.py`.
- **`plans.js`** : vires, voies, fissures et cordes, cherchées dans le relief par `outils/cervin/plan_auto.py` : une prise n'est jamais à plus de 95 cm de l'épaule. Un grimpeur simulé a ensuite passé les 55 voies.
- **`mur.js`** : `Long` charge une longueur, `falaise.monter` la fabrique par petites tranches (`Souffle`) pour ne pas faire sauter d'images, et ne remplace l'ancien mur qu'une fois le nouveau prêt.
- **`montagne.js`** : toute la montagne autour, avec le relief de `survol/`, tournée pour que le mur soit droit devant (`Repere`). La roche change de finesse avec la distance ; de près, c'est exactement celle du mur. Plus loin, deux images prennent le relais (`LOINTAIN`) : `autour.jpg` (16 km de côté, un point tous les 10 m, `outils/cervin/autour.py`) et `cervin.jpg` (le Cervin lui-même, un point tous les 1,4 m, `outils/cervin/face.py`). Elles donnent la vraie pente et la neige des vraies vires : les triangles restent grands, le dessin reste fin. `survol/` lit les mêmes.
- **`vue.js`** : l'heure et le soleil de chaque longueur (`HEURES`), le refuge et la croix du sommet italien à leur vraie place, et le panorama recalculé depuis le sommet (`outils/cervin/bande_sommet.py`).
- **`horizon.js`** : la table d'orientation. Au sommet, quarante-deux montagnes et villages disent leur nom quand on les regarde. Noms, places et altitudes : swissNAMES3D ; chacun est vérifié dans le relief (`outils/cervin/pics.py`), on le voit vraiment d'ici.
- **`cordes.js`** : les grosses cordes des guides, dans la troisième longueur. On les attrape n'importe où. Elles épargnent les doigts, pas le souffle.
- **`ascension.js`** : l'enchaînement (`Asc`) : interlude, jour qui avance, reprise d'une montée, bilan au sommet. `?l=3` dans l'adresse fait partir de la troisième longueur.
- Mesuré : la forme des murs, la montagne, la place du refuge et de la croix, le panorama. Inventé : les vires mises à plat, le détail sous 40 cm, les voies et leurs noms, le tracé des cordes, les couleurs, et la neige, posée d'après la pente réelle. La dernière longueur est en face sud, ce n'est pas la voie normale.
- `index.html` est fabriquée par `outils/cervin/page_sommet.py`, à relancer elle aussi après chaque changement de la page du jeu.

`js/cervin.js` contient la vraie silhouette du Cervin vue de Zermatt (5 200 triangles), affichée dans le ciel de tout le jeu.

## Repérage en drone (`survol/`)
Une troisième page, `/survol/` : toute l'arête du Hörnli à taille réelle, de la cabane (3260 m) au sommet (4478 m), pour choisir ce qu'on va grimper. On vole, on ne grimpe pas.
- **`relief.bin`** : la montagne dans un rayon de 8 km, en 1805 carreaux de 32 mailles rangés en arbre, de 1 m par maille le long de l'arête à 512 m au loin. Écrit par `outils/cervin/relief.py`.
- **`Relief`** (`survol.js`) : à chaque image, un carreau est coupé en quatre si l'on est à moins de `KA` mailles. Dans le shader, chaque carreau prend peu à peu la forme de son parent avant de lui laisser la place : rien ne saute. `Allure` règle `KA` tout seul dans le casque pour rester fluide.
- **`Drone`** : vol automatique le long du fil (`chemin`), ou deux manches comme sur une radiocommande (gauche : monter et tourner, droite : avancer et aller de côté). On ne traverse pas la montagne : `Relief.sol` donne la hauteur du terrain.
- **`arete.js`** : le fil de l'arête, cherché dans chaque coupe du relief, et les sommets d'alentour (noms et places de swisstopo). Orange : de la cabane au refuge. Bleu : du refuge au sommet.
- Le lointain vient des images de `cervin/`, recalculées selon l'endroit où l'on se trouve.

Les scripts de `outils/cervin/` téléchargent les données ouvertes et fabriquent tous ces fichiers. Sources : ©swisstopo (swissSURFACE3D, swissALTI3D, SWISSIMAGE). Lointains : © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## Autres fichiers
- `js/outils.js` : maths, bruit, textures, et `Couture`, qui coud les formes rondes (piolets, Barnabé)
- `js/son.js` : sons synthétisés
- `js/paroi.js` : relief et matière de la glace, lumière commune
- `js/regard.js` : les pieds au regard, sans manettes
- `js/oiseau.js` : le petit oiseau qui se pose sur l'index tendu
- `js/vlog.js` : la grotte de Barnabé, le vlogueur qui se croit sur l'Everest
- `js/four.js` : les quatre fours à cristaux (veines, cavité, cristaux à emporter), et la collection qu'on retrouve au sommet
- `js/vide.js` : terrasse au bord de l'à-pic, vallée 200 m plus bas (forêt, lac, hameau, brume), Cervin
- `js/decor.js` : rochers de côté, sommet, stalactites, ciel
- `js/grimpe.js` : corps, traction, chute, sommet
- `js/commandes.js` : casque, souris, boucle d'images
- `bordSom` (`js/roche.js`) : largeur du bord où se trouvent les prises de sortie, changée par chaque longueur de `sommet/`

Aucune étape de construction : ce sont des fichiers statiques. Moteur : three.js 0.160.1.
