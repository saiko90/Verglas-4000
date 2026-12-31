/* ===================== Position de jeu, aventure et tuto ===================== */

/* ----- Assis ou debout -----
   Le monde est réglé pour des yeux à 1,66 m. Assis, on décale l'espace du casque de ce qu'il manque : la tête, les mains et l'image montent ensemble. */
const Pos={mode:['assis','debout'].includes(reg.pos)?reg.pos:'auto',assis:false,dy:0,ref:null,sol:true,YEUX:1.66,
  regler(){if(!Jeu.vr||!this.ref)return;const h=tete.l.y-this.dy;if(!(h>-.6&&h<2.4))return;                      /* h : hauteur réelle des yeux */
    this.assis=this.mode==='assis'||this.mode==='auto'&&this.sol&&h<1.36;this.h=h;const dy=this.assis||!this.sol?this.YEUX-h:0;
    if(Math.abs(dy-this.dy)>.004){try{R.xr.setReferenceSpace(this.ref.getOffsetReferenceSpace(new XRRigidTransform({x:0,y:-dy,z:0})));const d=dy-this.dy;this.dy=dy;tete.l.y+=d;for(const a of P){a.hl.y+=d;if(a.grip)a.grip.position.y+=d}rebase()}catch(e){}}Glacier.tb=0;dessineConsigne()},
  suivant(){this.mode=this.assis?'debout':'assis';memo.ecrire({pos:this.mode});this.regler();S.clic()},
  nom(){return this.assis?'Assis':'Debout'}};

/* ----- Fluidité : mesurée toute seule pendant qu'on joue, montrée au bilan ----- */
const Flu={e:{},ep:'',t0:0,neuf(){this.e={};this.ep=''},
  noter(ips){if(!Jeu.vr||Jeu.intro||!['marche','sol','grimpe','corde','crev','chute','tente','four'].includes(Jeu.etat))return;const k=Vlog.ici?'grotte':epreuve();if(k!==this.ep){this.ep=k;this.t0=now}if(now-this.t0<3)return;const e=this.e[k]??={n:0,s:0,m:999};e.n++;e.s+=ips;e.m=Math.min(e.m,ips)},
  texte(){const L=Object.entries(this.e);if(!L.length)return'';const n=L.reduce((a,[,e])=>a+e.n,0),s=L.reduce((a,[,e])=>a+e.s,0),[k,b]=L.reduce((a,b)=>b[1].m<a[1].m?b:a);return`${Math.round(s/n)} i/s en moyenne, ${b.m} au plus bas (${{glacier:'glacier',glace:'cascade',roche:'falaise',bivouac:'tempête',grotte:'grotte'}[k]})`}};

/* ----- L'aventure : glacier, cascade, falaise, d'une traite ----- */
const Av={t:[],s:null,occupe:false,
  debut(){Flu.neuf();this.t=[];this.occupe=false;this.s={coups:0,ok:0,chutes:0,vol:0,coins:0,prises:0,sondes:0,causes:{}};Jeu.glacier=true;mettreLieu('glace');appliquerMur()},
  noter(){const s=Jeu.st;this.t.push(now-s.t0);for(const k of['coups','ok','chutes','coins'])this.s[k]+=s[k]||0;this.s.prises+=s.prises||0;this.s.vol=Math.max(this.s.vol,s.vol||0);Cause.joindre(this.s.causes,s.causes);if(Jeu.glacier)this.s.sondes+=Glacier.sondes},
  libres(){for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.vise=null;a.br=null;a.h=null;a.coin=false;a.force=1;a.tl.length=0}},
  /* au pied de la cascade : on range les bâtons, le glacier reste derrière nous */
  async cascade(){if(this.occupe)return;this.occupe=true;this.noter();S.clic();await fondu(1,.28);this.libres();Tente.annuler();Jeu.glacier=false;viderCoins();Traces.vide();Jeu.neuf();Jeu.el=null;resetPieds();const x=clamp(tete.p.x,-1.1,1.1);Jeu.etat='sol';placer(x,0,F(x,1.6)+(Jeu.vr?.62:.86),false);appliquerMur();for(const b of bottes)b.p.set(x+b.k*.14,0,1);poseConsigne();await fondu(0,.5);this.occupe=false;Tuto.lancer('glace');Sauve.noter()},
  /* en haut de la cascade : la vire contourne l'arête et débouche au-dessus du vide */
  async falaise(){if(this.occupe)return;this.occupe=true;this.noter();Jeu.etat='sommet';S.neige(tete.p);await fondu(1,.5);this.libres();mettreLieu('roche');appliquerMur();falaise.tirer();depart(true);await fondu(0,.9);this.occupe=false;Tuto.lancer(epreuve());Sauve.noter()},
  bilan(g,w,h){const s=this.s,T=this.t.reduce((a,b)=>a+b,0),k='A2'+Jeu.mode+Jeu.niv+'T',old=memo.lire()[k],neuf=!old||T<old;if(neuf)memo.ecrire({[k]:T});fond(g,w,h,'rgba(12,28,39,.92)',34);tx(g,'SOMMET !',60,96,116,CLAIR,900);tx(g,NIVEAUX[Jeu.niv].nom,w-60,104,58,AMBRE,800,'right');g.fillStyle=EAU;g.fillRect(60,168,w-120,4);
    [['Temps total',chrono(T)+(neuf&&old?'  (record)':'')],['Étapes',`glacier ${chrono(this.t[0]||0)}, glace ${chrono(this.t[1]||0)}, roche ${chrono(this.t[2]||0)}`],['Grimpe',`${s.ok} coups de piolet, ${s.prises} prises, ${s.coins} protections`],['Falaise',Va.trajet()],['Cristaux',Four.ligne()],['Chutes',s.chutes?`${s.chutes}, jusqu\u2019à ${fr(s.vol)} m${Cause.resume(s.causes)?' : '+Cause.resume(s.causes):''}`:'aucune'],...(Flu.texte()?[['Fluidité',Flu.texte()]]:[])].forEach(([a,b],i,L)=>{const p=L.length>6?60:68;tx(g,a,60,216+i*p,p*.65,AMBRE,700);tx(g,b,330,216+i*p,i?p*.62:p*.7,CLAIR,700,'left',w-390)});tx(g,Jeu.vr?'Gâchette pour recommencer':'Clique pour recommencer',60,h-50,44,EAU,500)}};

/* ----- Le tuto : une étape à la fois, validée quand le geste est fait ----- */
const EV={},note=(k,n=1)=>{EV[k]=(EV[k]||0)+n};
const tenu=n=>P.some(a=>a.oc?.k==='obj'&&a.oc.n===n),tenteEnMain=()=>tenu('tente');
/* déjà en train de grimper : les conseils du départ ne servent plus */
const parti=()=>Jeu.etat==='grimpe'&&rig.position.y>.5;
const poing=()=>!M().auto,plantes=()=>P.filter(a=>a.etat==='plante').length;
/* t : titre, s : explication, b : bouton à allumer, k : avancement de 0 à 1, si : condition, su : à ne montrer qu'une fois, info : durée d'un simple message */
const ETAPES={
  glacier:()=>Jeu.vr?[
    {t:'Le glacier',s:Jeu.aventure?'Rejoins la cascade de glace, tout au fond. Méfie-toi de la neige.':'Rejoins les drapeaux au fond. Méfie-toi de la neige.',info:4},
    {t:'Tourne sur toi-même',s:'Pousse le joystick droit d\u2019un côté, puis de l\u2019autre.',b:'stickD',k:e=>e.tourne/2,su:'tourne'},
    {t:'Tiens tes bâtons',s:'Serre les deux poignées avec tes majeurs, et garde-les serrées.',b:'grip',si:poing,k:()=>P.filter(a=>a.b.serre).length/2,tenir:.4},
    {t:'Plante et pousse',s:'Pique un bâton devant toi, puis ramène ta main vers l\u2019arrière. L\u2019un après l\u2019autre.',b:poing()?'grip':'',k:e=>e.pousse/3},
    {t:'Ou marche au joystick',s:'Le joystick gauche te fait avancer aussi, en secours.',b:'stickG',k:e=>e.marche/1.2,su:'marche'},
    {t:'Sonde la neige',s:'Tape la neige devant toi. Un bruit sec : c\u2019est solide.',k:e=>e.sec/2,b:poing()?'grip':''},
    {t:'Repère la crevasse',s:'Approche-toi du trou bleu et tape la neige juste à côté. Bruit sourd : c\u2019est creux !',k:e=>e.creux},
    {t:'Trouve le pont solide',s:'Avance en tapant devant toi. Passe seulement là où ça sonne sec.',k:()=>{const c=Glacier.C.find(c=>c.on);return Glacier.zl()<c.z-1.7?1:0}},
    {t:'À toi de jouer',s:'Les prochaines crevasses sont souvent cachées. Tape avant chaque pas.',info:5}]
  :[{t:'Le glacier',s:Jeu.aventure?'Rejoins la cascade de glace, tout au fond.':'Rejoins les drapeaux, tout au fond.',info:3},
    {t:'Avance',s:'Maintiens Z ou la flèche du haut, ou garde le doigt appuyé au loin.',k:e=>e.marche/3},
    {t:'Tourne',s:'Flèches gauche et droite.',k:e=>e.tourne/.6,si:()=>!('ontouchstart'in window),su:'tourne'},
    {t:'Sonde la neige',s:'Clique la neige devant toi. Un bruit sec : c\u2019est solide.',k:e=>e.sec/2},
    {t:'Repère la crevasse',s:'Approche-toi du trou bleu et clique la neige juste à côté. Un bruit sourd : c\u2019est creux.',k:e=>e.creux},
    {t:'Trouve le pont solide',s:'Sonde, puis passe là où ça sonne sec.',k:()=>{const c=Glacier.C.find(c=>c.on);return Glacier.zl()<c.z-1.7?1:0}},
    {t:'À toi de jouer',s:'Les prochaines crevasses sont souvent cachées. Sonde avant chaque pas.',info:5}],
  crevasse:()=>Jeu.vr?[
    {t:'Frappe la glace !',s:'Coup sec du poignet, droit devant toi. Vite !',b:poing()?'grip':'',k:()=>Jeu.etat!=='crev'?1:0},
    {t:'Tire vers le bas',s:'Ta main descend, ton corps monte.',k:(e,b)=>(rig.position.y-b.y)/.3,su:'tire'},
    {t:'Décoince et replante',s:'Lève le manche et tire vers toi pour le décoincer. Puis recommence jusqu\u2019au bord.',b:'leve',k:e=>e.degage,su:'degage'}]
  :[{t:'Frappe la glace !',s:'Appuie sur la glace et glisse vers le bas, vite !',k:()=>Jeu.etat!=='crev'?1:0},{t:'Remonte',s:'Frappe plus haut, encore et encore, jusqu\u2019au bord.',k:(e,b)=>(rig.position.y-b.y)/1.2,su:'tire'}],
  glace:()=>Jeu.vr?[
    {t:'La cascade de glace',s:'Dix mètres à grimper avec tes deux piolets.',info:3.5},
    {t:'Tiens tes piolets',s:'Serre les deux poignées avec tes majeurs, et garde-les serrées.',b:'grip',si:poing,k:()=>P.filter(a=>a.b.serre).length/2,tenir:.4},
    {t:'Plante un piolet',s:'Au-dessus de toi, un coup sec du poignet, lame bien droite, dans la glace bleu foncé.',b:poing()?'grip':'',k:e=>Math.max(e.plante,plantes())},
    {t:'Tire vers le bas',s:'Ta main descend, ton corps monte.',b:poing()?'grip':'',k:(e,b)=>(rig.position.y-b.y)/.25,su:'tire'},
    {t:'Plante l\u2019autre plus haut',s:'Garde le premier bien tenu, frappe avec l\u2019autre main.',b:poing()?'grip':'',k:()=>plantes()/2},
    {t:'Décoince celui du bas',s:'Lève le manche et tire vers toi, d\u2019un seul geste. La gâchette marche aussi.',b:'leve',k:e=>e.degage,su:'degage'},
    {t:'Continue',s:'Plante, tire, décoince. Monte à deux mètres.',k:()=>rig.position.y/1.7},
    {t:'Lâche un piolet planté',s:'Plante les deux, puis desserre une seule poignée. Il reste dans la glace.',b:'grip',si:poing,k:()=>P.some(a=>a.etat==='plante'&&!a.tenu)&&tenus().length?1:P.some(a=>a.br)?1:0,tenir:.35},
    {t:'Prends une broche',s:poing()?'Ta main libre à ta taille, serre la poignée et garde-la serrée.':'Décoince un piolet, mets cette main à ta taille et appuie sur la gâchette.',b:poing()?'grip':'gach',k:e=>e.prot||P.some(a=>a.br)?1:0},
    {t:'Visse-la dans la glace',s:poing()?'Appuie la pointe contre la glace, garde serré jusqu\u2019au clac.':'Appuie la pointe contre la glace, gâchette tenue jusqu\u2019au clac.',b:poing()?'grip':'gach',k:e=>e.prot||Math.max(0,...P.map(a=>a.br?.v*.95||0))},
    {t:'Reprends ton piolet',s:'Remets ta main sur le manche et serre la poignée.',b:'grip',si:poing,k:()=>P.some(a=>a.etat==='plante'&&!a.tenu)?0:1},
    {t:'Place un pied',s:'Accroché au mur, baisse la tête vers tes pieds, pousse un joystick, puis lâche-le.',b:'stick2',si:()=>!facile(),k:e=>e.pied,su:'pied'},
    {t:'Jusqu\u2019en haut !',s:'Une broche tous les deux mètres : c\u2019est elle qui arrête ta chute.',info:5}]
  :[{t:'La cascade de glace',s:'Dix mètres à grimper avec tes deux piolets.',info:3},
    {t:'Plante un piolet',s:'Appuie sur la glace au-dessus de toi, puis glisse vers le bas, sec et bien droit.',k:e=>e.plante},
    {t:'Monte',s:'Recommence plus haut. Vise les creux bleu foncé.',k:()=>rig.position.y/1.5,su:'tire'},
    {t:'Visse une broche',s:'Touche C, ou le bouton Broche.',k:e=>e.prot},
    {t:'Place un pied',s:'Touche F ou « Tes pieds », attrape un pied, glisse-le, relâche.',si:()=>!facile(),k:e=>e.pied,su:'pied'},
    {t:'Jusqu\u2019en haut !',s:'Une broche tous les deux mètres : c\u2019est elle qui arrête ta chute.',info:5}],
  /* la tempête : lire le ciel et la montre, s'abriter, tenir la nuit */
  bivouac:()=>Jeu.vr?[
    {t:'Regarde le ciel',s:'Retourne-toi vers le Cervin : une muraille de nuages noirs avance vers toi.',k:()=>tete.f.dot(U.uC.value)>.72?1:0,tenir:.9,saut:()=>Tente.phase!=='sac'},
    {t:'Lis ta montre',s:'Lève ton poignet gauche. La pression chute : il te reste une minute environ.',k:()=>Vie.lit()?1:0,tenir:.7,saut:()=>Tente.phase!=='sac'},
    {t:'Prends ton sac à dos',s:poing()?'Passe une main par-dessus l\u2019épaule, serre la poignée et ramène-la devant toi.':'Passe une main par-dessus l\u2019épaule, appuie sur la poignée et ramène-la devant toi.',b:'grip',k:e=>e.sac||(P.some(a=>a.oc?.k==='tire')?.5:0),saut:()=>Tente.phase!=='sac'||tenteEnMain()},
    {t:'Attrape la tente',s:poing()?'Le gros rouleau orange à droite. Serre la poignée et garde-la serrée.':'Le gros rouleau orange à droite. Appuie dessus.',b:'grip',k:()=>tenteEnMain()?1:0,saut:()=>Tente.phase!=='sac'},
    {t:'Plaque-la contre la paroi',s:poing()?'À hauteur de tes yeux, puis relâche. Elle tient n\u2019importe où sur le mur.':'À hauteur de tes yeux, puis appuie. Elle tient n\u2019importe où sur le mur.',b:'grip',k:()=>Tente.phase!=='sac'?1:0},
    {t:'Plante les deux pitons',s:'Ton piolet est dans ta main. Un coup sec sur chaque piton orange.',k:()=>Tente.phase==='clous'?(Tente.k[0]+Tente.k[1])/2*.98:Tente.phase==='sac'?0:1},
    {t:'Tire la poignée jaune',s:poing()?'Serre-la, puis tire vers toi. La tente se déplie.':'Appuie dessus, puis tire vers toi. La tente se déplie.',b:'grip',k:()=>Tente.phase==='ouverte'?1:Tente.ouv*.98},
    {t:'À l\u2019abri !',s:'Ton camp de base, accroché à la falaise. Tu peux le poser aussi haut que tu veux sur le mur.',info:4.5},
    {t:'Prends de la neige',s:'Sors la main par la porte, prends une poignée, lâche-la dans la casserole. Deux fois.',b:'grip',k:()=>Tente.eau/2,saut:()=>Tente.eau>=2||EV.soupe>0&&Vie.en>.8},
    {t:'Allume le réchaud',s:'Touche le bouton rouge sous la casserole.',b:'grip',k:()=>Tente.feu?1:0,saut:()=>Tente.feu||Tente.chaud>=1},
    {t:'Bois ta soupe',s:'Attends que ça fume, prends la casserole et porte-la à ta bouche.',b:'grip',k:e=>e.soupe||Math.min(.9,Tente.chaud*.5+(tenu('casserole')?.3:0))},
    {t:'Soigne ta main',s:'Prends le bandage dans ton sac, avec la main valide, et tourne-le autour de l\u2019autre.',b:'grip',k:e=>e.soin||Math.max(0,...Vie.bandes.map((b,i)=>i===Vie.bl?b*.95:0)),saut:()=>Vie.bl<0},
    {t:'Ferme la porte',s:'Attrape la fermeture jaune en bas de la porte et tire-la vers le haut.',b:'grip',k:()=>Tente.porte,saut:()=>Vie.dormi},
    {t:'Dors',s:'Attrape le bord jaune du duvet et remonte-le jusqu\u2019au menton.',b:'grip',k:e=>e.dort||Tente.duv*.95,saut:()=>Vie.dormi},
    {t:'Le jour se lève',s:'La tempête est passée. Prends le temps de regarder dehors.',info:7},
    {t:'Repars',s:'Serre le mousqueton jaune, à gauche de la porte, pour sortir.',b:'grip',k:e=>e.sort}]
  :[{t:'La tempête approche',s:'Tourne-toi avec les flèches : des nuages noirs arrivent du Cervin. La pression chute.',info:5},
    {t:'Sors la tente',s:'Touche B, ou le bouton Sac, puis choisis la tente.',k:()=>Tente.phase!=='sac'?1:0},
    {t:'Plante les deux pitons',s:'Clique sur chaque piton orange, jusqu\u2019à ce qu\u2019il tienne.',k:()=>Tente.phase==='clous'?(Tente.k[0]+Tente.k[1])/2*.98:1},
    {t:'Mange chaud',s:'Dans le sac (B), choisis la soupe.',k:e=>e.soupe||Tente.chaud*.9},
    {t:'Soigne ta main',s:'Dans le sac (B), choisis le bandage.',k:e=>e.soin,saut:()=>Vie.bl<0},
    {t:'Dors',s:'Dans le sac (B), choisis « Dormir ». La tempête passera.',k:e=>e.dort,saut:()=>Vie.dormi},
    {t:'Le jour se lève',s:'Regarde dehors, puis choisis « Sortir » dans le sac.',k:e=>e.sort}],
  /* la grande falaise : lire le topo, choisir un départ, puis les gestes */
  roche:()=>Jeu.vr?[
    {t:'La grande falaise',s:'Vingt-quatre mètres à mains nues. Plusieurs voies, et certaines ne mènent nulle part.',info:4.5},
    {t:'Sors ton topo',s:poing()?'Une main par-dessus l\u2019épaule, serre, et ramène ton sac devant toi. Prends le rouleau de papier.':'Une main par-dessus l\u2019épaule, appuie, et ramène ton sac devant toi. Prends le rouleau de papier.',b:'grip',k:e=>e.topo?1:e.sac?.6:P.some(a=>a.oc?.k==='tire')?.3:0,su:'topo',saut:parti},
    {t:'Choisis ton départ',s:hard()?'Il est presque vide. Personne n\u2019est redescendu pour le finir.':'Trois numéros au pied du mur, trois départs. La croix rouge, c\u2019est toi.',info:6.5,sf:()=>tenu('topo'),saut:parti},
    {t:'Marche le long du mur',s:'Joystick gauche. Place-toi sous la voie que tu veux essayer.',b:'stickG',k:e=>e.pas/.9,su:'pas',saut:parti},
    {t:'Attrape une prise',s:poing()?'Pose ta main sur un rebord : la manette vibre. Serre la poignée et garde-la serrée.':'Pose ta main sur un rebord : la manette vibre. Appuie sur la poignée.',b:'grip',k:()=>plantes()},
    {t:'Tire vers le bas',s:'Ta main descend, ton corps monte.',b:poing()?'grip':'',k:(e,b)=>(rig.position.y-b.y)/.25},
    {t:'Attrape plus haut',s:'Avec l\u2019autre main, sans lâcher la première.',b:'grip',k:()=>plantes()/2},
    {t:'Attends le déclic',s:'Ta main se cale : la manette frémit, puis tape un petit coup. Ne lâche jamais l\u2019autre main avant.',b:'grip',si:()=>!facile(),k:e=>e.verrou/3},
    {t:'Repose un bras',s:'Lâche une main et secoue-la : sa force revient. Touche ta montre pour voir la force de tes bras.',k:e=>e.secoue/.7},
    {t:'Prends un coinceur',s:poing()?'Ta main libre à ta taille, serre la poignée et garde-la serrée.':'Ta main libre à ta taille, appuie sur la poignée.',b:'grip',k:e=>e.prot||P.some(a=>a.coin)?1:0},
    {t:'Coince-le dans une fissure',s:poing()?'Approche-le d\u2019une fente noire, pouce en haut, puis relâche.':'Approche-le d\u2019une fente noire, pouce en haut, puis appuie.',b:'grip',k:e=>e.prot},
    {t:'Place un pied',s:'Accroché au mur, baisse la tête vers tes pieds, pousse un joystick, puis lâche-le.',b:'stick2',si:()=>!facile(),k:e=>e.pied,su:'pied'},
    {t:'Vise une vire',s:'Un balcon de pierre, avec un relais où te reposer. Les prises craquelées cassent.',info:5},
    {t:'Compte ton matériel',s:`${dot()} coinceurs et ${Math.floor(regle().corde)} mètres de corde, pas plus. À chaque relais, remonte ta corde : tout revient.`,si:()=>!facile(),info:7}]
  :[{t:'La grande falaise',s:'Vingt-quatre mètres à mains nues. Plusieurs voies, et certaines ne mènent nulle part.',info:4},
    {t:'Choisis ton départ',s:`${'ontouchstart'in window?'Touche':'Clique'} près du bord de l\u2019écran pour longer le mur. Le topo est dans ton sac${'ontouchstart'in window?'':', touche B'}.`,k:e=>Math.max(e.pas/.8,e.topo,e.prise),su:'pas'},
    {t:'Attrape une prise',s:'Clique un rebord de rocher au-dessus de toi.',k:e=>e.prise},
    {t:'Monte',s:'Clique les prises de plus en plus haut, une main après l\u2019autre.',k:()=>rig.position.y/1.5},
    {t:'Repose un bras',s:'Touche S, ou « Secouer un bras ».',k:e=>e.secoue/.5},
    {t:'Pose un coinceur',s:'Près d\u2019une fissure noire, touche C ou le bouton Coinceur.',k:e=>e.prot},
    {t:'Place un pied',s:'Touche F ou « Tes pieds », attrape un pied, glisse-le, relâche.',si:()=>!facile(),k:e=>e.pied,su:'pied'},
    {t:'Vise une vire',s:'Un balcon de pierre, avec un relais où te reposer. Les prises craquelées cassent.',info:5},
    {t:'Compte ton matériel',s:`${dot()} coinceurs et ${Math.floor(regle().corde)} mètres de corde, pas plus. À chaque relais, remonte ta corde : tout revient.`,si:()=>!facile(),info:7}],
  /* première vire atteinte : récupérer la corde et le matériel */
  relais:()=>[
    {t:'Tu es au relais',s:'Tu tiens debout, tes bras se reposent. Ton matériel, lui, est resté plus bas.',info:3.6},
    {t:'Remonte la corde',s:Jeu.vr?poing()?'Serre la boucle jaune au relais et tire-la vers toi. Trois fois, et tout revient.':'Appuie sur la boucle jaune au relais et tire-la vers toi. Trois fois, et tout revient.':'Clique trois fois sur la boucle jaune, et tout revient.',b:'grip',k:e=>e.hisse?1:Va.tir/3*.98,saut:()=>!Va.aRemonter(),su:'hisse'},
    {t:'Choisis la suite',s:'Lève la tête, ou sors ton topo. Si une voie ne passe pas, redescends et essaie ailleurs.',info:6}],
  /* pendu à la corde pour la première fois */
  corde:()=>[{t:'Tu pends à ta corde',s:Jeu.vr?'Joystick gauche vers le bas : tu descends. Ou attrape la corde au-dessus de toi, et tire main après main.':'Clique une prise pour repartir, ou garde la flèche du bas pour descendre. C\u2019est aussi dans ton sac.',b:'stickG',k:e=>e.corde||e.prise||e.descend/.8,saut:()=>Jeu.etat==='sol',su:'corde'}],
  /* la corde est tendue : il faut réfléchir */
  bout:()=>[
    {t:'À bout de corde',s:`Elle part du dernier relais et fait ${Math.floor(regle().corde)} mètres. Il ne t\u2019en reste plus pour monter.`,info:5},
    {t:'Trouve du mou',s:Va.conseil()==='redescends au relais et remonte ta corde'?'Tu as dépassé un relais sans remonter ta corde. Redescends jusqu\u2019à lui, et tire la boucle jaune.':Sac.st.tente?'Accroche ta tente ici : dedans, tire la boucle jaune, et ta corde repart de là. Ou redescends reprendre des coinceurs.':'Redescends reprendre les coinceurs du bas : serre leur sangle et tire vers toi.',info:9}],
  /* en haut d'un cul-de-sac */
  descente:()=>[
    {t:'Cul-de-sac',s:'Rien ne passe au-dessus. Il faut redescendre et chercher une autre voie.',info:4.2},
    {t:'Coince une protection',s:Jeu.vr?'Dans la fente noire, le plus haut possible. C\u2019est elle qui va te porter.':'Touche C près de la fente noire. C\u2019est elle qui va te porter.',b:'grip',k:e=>e.prot,saut:()=>facile()||Jeu.etat!=='grimpe'||Va.coins.some(c=>!c.fixe&&c.y>tete.p.y-1)},
    {t:'Lâche tout, puis descends',s:Jeu.vr?'La corde te retient. Joystick gauche vers le bas, jusqu\u2019à la vire.':'La corde te retient. Garde la flèche du bas, jusqu\u2019à la vire.',b:'stickG',k:e=>e.descend/2.2,saut:()=>Jeu.etat==='sol',su:'descend'}],
  /* tempête sur la grande falaise, quand on sait déjà se servir de la tente */
  orage:()=>[
    {t:'La tempête arrive',s:Jeu.vr?'Une minute et demie. Accroche ta tente là où tu es, n\u2019importe où sur le mur, ou fonce au sommet.':'Une minute et demie. Sors ta tente du sac (B), ou fonce au sommet.',info:8},
    {t:'À l\u2019abri',s:'Ferme la porte, mange chaud, puis dors. Demain il fera beau.',info:6,siT:()=>Jeu.etat==='tente'}],
  /* au matin, selon l'endroit où l'on a dormi */
  matin:()=>[{t:'Replie ta tente',s:Jeu.vr?'Serre une des poignées jaunes sur le côté, et garde la main fermée. Elle retourne dans ton sac.':'Dans ton sac, choisis « Replier la tente ».',b:'grip',k:()=>Tente.phase==='sac'?1:.02,saut:()=>Tente.phase==='sac'},{t:'Repars',s:'Le ciel est lavé. Attrape une prise ou la corde, et continue vers la Grande Vire.',info:6}],
  fin:()=>[{t:'Replie ta tente',s:Jeu.vr?'Serre une des poignées jaunes sur le côté, et garde la main fermée. Elle retourne dans ton sac.':'Dans ton sac, choisis « Replier la tente ».',b:'grip',k:()=>Tente.phase==='sac'?1:.02,saut:()=>Tente.phase==='sac'},{t:'Le sommet est là',s:'La dalle à gauche, le dièdre à droite. Encore sept mètres.',info:6}],
  /* dans le four : comment prendre les cristaux */
  cristaux:()=>[
    {t:'Trois cristaux à prendre',s:'Ceux qui luisent et scintillent se détachent. Regarde partout, même au plafond.',info:5},
    {t:'Attrape celui d\u2019en face',s:poing()?'Pose ta main dessus, serre la poignée et garde-la serrée. Joystick gauche pour avancer.':'Pose ta main dessus et appuie sur la poignée. Joystick gauche pour avancer.',b:'grip',k:e=>e.cristal||P.some(a=>a.oc?.k==='tresor')?1:0},
    {t:'Tourne ton poignet',s:'D\u2019un côté, puis de l\u2019autre, comme pour dévisser une ampoule. Il va se décrocher.',b:'visse',k:e=>e.cristal?1:Math.max(0,...P.map(a=>a.oc?.k==='tresor'?a.oc.libre?1:a.oc.e.u*.98:0))},
    {t:'Range-le dans ton sac',s:poing()?'Desserre la poignée. Il est à toi, tu le retrouveras au sommet.':'Appuie encore sur la poignée. Il est à toi, tu le retrouveras au sommet.',b:'grip',k:e=>e.cristal},
    {t:'Encore deux',s:'Avance au joystick gauche pour atteindre les autres. Pour sortir, pose ta main au bord du trou et serre.',b:'stickG',k:()=>Four.pris.length/3}],
  /* le lendemain de la tempête, sur la Grande Vire */
  haut:()=>[
    {t:'Replie ta tente',s:Jeu.vr?'Serre une des poignées jaunes sur le côté, et garde la main fermée. Elle retourne dans ton sac.':'Dans ton sac, choisis « Replier la tente ».',b:'grip',k:()=>Tente.phase==='sac'?1:.02,saut:()=>Tente.phase==='sac'},
    {t:'Remonte la corde',s:Jeu.vr?poing()?'Serre la boucle jaune au relais et tire-la vers toi. Trois fois, et tout revient.':'Appuie sur la boucle jaune au relais et tire-la vers toi. Trois fois, et tout revient.':'Clique trois fois sur la boucle jaune, et tout revient.',b:'grip',si:()=>!!Va.aRemonter(),k:e=>e.hisse?1:Va.tir/3*.98,saut:()=>!Va.aRemonter(),su:'hisse'},
    {t:'Trois voies partent d\u2019ici',s:'Le toit tout droit, la traversée à gauche, l\u2019écaille à droite. L\u2019une des trois ne passe pas.',info:7},
    {t:'Au sommet !',s:'Quinze mètres encore, et une vire au soleil pour souffler. Un coinceur tous les deux mètres.',info:6}]};

/* la manette, avec le bouton utile allumé */
function dessineManette(g,x,y,b,pu,k=1){const vif=c=>b===c||b==='stick2'&&c==='stick',cl=c=>vif(c)?`rgba(255,181,77,${.72+.28*pu})`:'rgba(238,247,251,.26)',tr='rgba(238,247,251,.62)';g.save();g.translate(x,y);g.scale(k,1);g.lineWidth=5;g.strokeStyle=tr;g.lineJoin='round';
  g.fillStyle='rgba(238,247,251,.10)';g.beginPath();g.moveTo(-26,8);g.quadraticCurveTo(-40,70,-22,112);g.quadraticCurveTo(0,128,22,112);g.quadraticCurveTo(38,60,34,6);g.closePath();g.fill();g.stroke();
  g.beginPath();g.ellipse(4,-32,58,44,0,0,7);g.fill();g.stroke();
  g.fillStyle=cl('gach');g.beginPath();g.roundRect(-84,-52,30,56,12);g.fill();g.stroke();
  g.fillStyle=cl('grip');g.beginPath();g.roundRect(-52,24,26,58,11);g.fill();g.stroke();
  const st=vif('stick')||b==='stickG'||b==='stickD';g.fillStyle=st?`rgba(255,181,77,${.72+.28*pu})`:'rgba(238,247,251,.26)';const dx=st?9*Math.sin(pu*3):0;g.beginPath();g.arc(-8+dx,-38,19,0,7);g.fill();g.stroke();
  g.fillStyle='rgba(238,247,251,.2)';for(const[a,c]of[[32,-52],[38,-24]]){g.beginPath();g.arc(a,c,9,0,7);g.fill();g.stroke()}g.restore()}
const NOMB={grip:['Poignée','majeur'],gach:['Gâchette','index'],stickD:['Joystick droit','pouce'],stickG:['Joystick gauche','pouce'],stick2:['Joystick','pouce'],leve:['Le geste',''],visse:['Ton poignet','']};
function dessineGeste(g,x,y,pu){g.save();g.translate(x,y);g.lineCap='round';g.strokeStyle='rgba(238,247,251,.7)';g.lineWidth=9;const a=-.55*pu;g.save();g.translate(-58,-18);g.rotate(a);g.beginPath();g.moveTo(0,0);g.lineTo(18,96);g.stroke();g.lineWidth=12;g.beginPath();g.moveTo(-26,8);g.lineTo(22,-6);g.stroke();g.restore();
  g.strokeStyle=AMBRE;g.fillStyle=AMBRE;g.lineWidth=9;g.beginPath();g.moveTo(-6,64);g.quadraticCurveTo(16,14,72,2);g.stroke();g.beginPath();g.moveTo(94,-2);g.lineTo(64,-18);g.lineTo(68,20);g.closePath();g.fill();g.restore()}
function dessineVisse(g,x,y,pu,t){const a=.75*Math.sin(t*3.2);g.save();g.translate(x,y);g.save();g.rotate(a);g.fillStyle='rgba(199,166,255,.9)';g.beginPath();g.moveTo(0,-104);g.lineTo(26,-66);g.lineTo(22,6);g.lineTo(-22,6);g.lineTo(-26,-66);g.closePath();g.fill();g.fillStyle='rgba(238,247,251,.85)';g.beginPath();g.roundRect(-44,-14,88,66,26);g.fill();g.fillStyle='rgba(238,247,251,.45)';g.beginPath();g.roundRect(-30,50,60,58,14);g.fill();g.restore();
  g.strokeStyle=AMBRE;g.fillStyle=AMBRE;g.lineWidth=9;g.lineCap='round';for(const s of[-1,1]){g.beginPath();g.arc(0,0,92,s>0?-.62:Math.PI-.62+1.24-.0,s>0?.50:Math.PI+.62-1.12+1.1,s<0);g.stroke()}for(const[u,v,r]of[[82,48,2.2],[-82,48,.95]]){g.save();g.translate(u,v);g.rotate(r);g.beginPath();g.moveTo(20,0);g.lineTo(-10,-15);g.lineTo(-10,15);g.closePath();g.fill();g.restore()}g.restore()}
/* mains nues : un poing qui se ferme, ou deux doigts qui se pincent et se déplacent */
function dessineMain(g,x,y,b,pu){const po=b==='grip',st=b.startsWith('stick');g.save();g.translate(x+(st?16*Math.sin(now*2.6):0),y);if(b==='stickG')g.scale(-1,1);g.lineWidth=6;g.lineJoin=g.lineCap='round';g.strokeStyle='rgba(12,28,39,.9)';g.fillStyle='#e6b694';
  if(po){g.beginPath();g.roundRect(-34,38,68,84,20);g.fill();g.stroke();g.beginPath();g.roundRect(-62,-40,124,96,34);g.fill();g.stroke();const h=lerp(62,30,pu);for(let i=0;i<4;i++){g.beginPath();g.roundRect(-58+i*29,-40-h*.55+(i===3?8:i?-4:2),29,h+22,13);g.fill();g.stroke()}g.beginPath();g.roundRect(-70,8,lerp(38,86,pu),30,15);g.fill();g.stroke()}
  else{g.beginPath();g.roundRect(-18,40,62,82,20);g.fill();g.stroke();g.beginPath();g.roundRect(-30,-26,92,86,32);g.fill();g.stroke();for(let i=0;i<3;i++){g.beginPath();g.roundRect(6+i*21,-86+i*10,21,78,10);g.fill();g.stroke()}const e=lerp(26,7,pu);g.lineWidth=27;g.strokeStyle='rgba(12,28,39,.9)';const d=(w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(-6,-22);g.quadraticCurveTo(-30,-66,-60,-44-e);g.stroke();g.beginPath();g.moveTo(-14,28);g.quadraticCurveTo(-46,22,-60,-34+e*.6);g.stroke()};d(29,'rgba(12,28,39,.9)');d(19,'#e6b694');g.fillStyle=AMBRE;g.globalAlpha=pu;g.beginPath();g.arc(-62,-38,9,0,7);g.fill()}g.restore()}
/* les pieds au regard : une tête penchée, le trait des yeux, et le cercle qui se remplit autour de la chaussure */
function dessineRegard(g,x,y,k){const N='rgba(12,28,39,.95)';g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';g.save();g.translate(-56,-62);g.rotate(.62);g.lineWidth=6;g.strokeStyle=N;g.fillStyle='#e6b694';g.beginPath();g.roundRect(-34,-26,70,74,30);g.fill();g.stroke();g.fillStyle='#e8641e';g.beginPath();g.moveTo(-44,-6);g.quadraticCurveTo(-46,-58,4,-58);g.quadraticCurveTo(48,-56,48,-12);g.closePath();g.fill();g.stroke();g.fillStyle='#eef7fb';g.beginPath();g.roundRect(6,-8,46,34,10);g.fill();g.stroke();g.restore();
  g.setLineDash([3,17]);g.lineWidth=8;g.strokeStyle=AMBRE;g.lineDashOffset=-now*46;g.beginPath();g.moveTo(-14,-22);g.lineTo(36,44);g.stroke();g.setLineDash([]);
  g.save();g.translate(62,82);g.lineWidth=5;g.strokeStyle='rgba(127,227,230,.4)';g.beginPath();g.arc(0,0,48,0,6.3);g.stroke();g.lineWidth=12;g.strokeStyle=EAU;g.beginPath();g.arc(0,0,48,-Math.PI/2,-Math.PI/2+6.283*k);g.stroke();g.lineWidth=6;g.strokeStyle=N;g.fillStyle='#e8641e';g.beginPath();g.moveTo(-26,-26);g.lineTo(-2,-26);g.lineTo(0,-4);g.quadraticCurveTo(28,-2,30,16);g.lineTo(-26,16);g.closePath();g.fill();g.stroke();g.fillStyle='#22292f';g.beginPath();g.roundRect(-28,14,60,11,4);g.fill();g.restore();g.restore()}
const NOMN={grip:['Poing fermé',''],gach:['Pince','pouce et index'],stickD:['Pince et déplace','main droite'],stickG:['Pince et déplace','main gauche'],stick2:['Ton regard','tête baissée']};
const plier=(g,t,x,y,mw,s,ih,c,w,max=2)=>{t=mots(t);g.font=`${w} ${s}px ${FN}`;const L=[];let l='';for(const m of t.split(' ')){const e=l?l+' '+m:m;if(g.measureText(e).width>mw&&l){L.push(l);l=m}else l=e}L.push(l);L.slice(0,max+1).forEach((a,i)=>tx(g,a,x,y+i*ih,s,c,w,'left',mw));return L.length};
const Tuto={on:reg.tuto!=='non',pile:[],su:new Set(),dits:new Set(),p:panneau(1000,380,.5,.19,sc,true),dir:null,
  lancer(ep){this.pile.length=0;this.ajouter(ep)},
  retirer(ep){const i=this.pile.findIndex(c=>c.ep===ep);if(i<0)return;this.pile.splice(i,1);this.redessine=true;if(!this.pile.length)this.fermer()},
  ajouter(ep,force){let L=ETAPES[ep]();if(!this.on&&!force)L=ep==='crevasse'?[]:L.slice(0,1);L=L.filter(e=>(!e.si||e.si())&&!(e.su&&this.su.has(e.su)));if(!L.length)return;const u=this.pile[this.pile.length-1];if(u)u.deb=null;this.pile.push({ep,L,i:0,n:L.filter(e=>!e.info).length,deb:null,ok:0});this.redessine=true},
  /* un petit tuto au bon moment, une seule fois. cle : le geste qu'il apprend */
  proposer(ep,cle){if(ep==='corde'&&this.pile.some(c=>c.ep==='descente'))return false;if(!this.on||this.su.has(cle)||this.dits.has(ep)||this.pile.some(c=>c.ep===ep))return false;this.dits.add(ep);this.ajouter(ep);return true},
  get cour(){return this.pile[this.pile.length-1]},get actif(){return!!this.cour&&!Jeu.intro},
  passer(tout){const c=this.cour;if(!c)return;S.clic();if(tout)this.pile.length=0;else this.suivante(c);this.redessine=true;if(!this.pile.length)this.fermer()},
  partir(c){c.deb={ev:{...EV},y:rig.position.y,t:0,h:0};c.a=0},
  suivante(c){c.i++;this.partir(c);c.ok=0;this.redessine=true;if(c.i>=c.L.length){this.pile.splice(this.pile.indexOf(c),1);if(!this.pile.length)this.fermer()}},
  fermer(){this.p.m.visible=false;if(!Jeu.vr){const a=$('#aide');a.hidden=true;a.dataset.k=''}},
  maj(dt){const c=this.cour,cache=['menu','chute','sommet'].includes(Jeu.etat)||(Jeu.etat==='four')!==(c?.ep==='cristaux')||c?.ep==='glacier'&&Jeu.etat!=='marche';if(!c||Jeu.intro||cache){this.p.m.visible=false;if(cache&&c)$('#aide').hidden=true;return}
    /* le tuto de la crevasse s'en va quand on est sorti */
    if(c.ep==='crevasse'&&Jeu.etat==='marche'){this.pile.pop();this.redessine=true;return}
    const e=c.L[c.i];if(!c.ok&&e.siT&&!e.siT()){this.p.m.visible=false;$('#aide').hidden=true;if(!Meteo.active&&Jeu.etat!=='tente'){this.pile.splice(this.pile.indexOf(c),1);this.redessine=true}return}if(!c.ok&&e.saut?.()){this.suivante(c);return}if(!c.deb)this.partir(c);c.deb.t+=dt;let k;
    if(e.info)k=c.deb.t/(e.info*(e.sf?.()?2.2:1));else{const d=new Proxy({},{get:(_,n)=>(EV[n]||0)-(c.deb.ev[n]||0)});k=clamp(+e.k(d,c.deb)||0);if(rig.position.y<c.deb.y)c.deb.y=rig.position.y;if(e.tenir){c.deb.h=k>=1?c.deb.h+dt:0;if(k>=1&&c.deb.h<e.tenir)k=.98}}
    if(!c.ok&&k>=1){if(e.su)this.su.add(e.su);if(e.info){this.suivante(c);return}c.ok=.85;S.bravo?.();for(const a of P)hap(a,.35,60);this.redessine=true}
    if(c.ok){c.ok-=dt;if(c.ok<=0){this.suivante(c);return}}c.a=c.ok?1:k;
    Jeu.vr?this.vr(c,e,dt):this.plat(c,e)},
  plat(c,e){const a=$('#aide'),k=c.ep+c.i+(c.ok?'v':'')+Math.round(c.a*8);if(a.dataset.k===k&&!a.hidden)return;a.dataset.k=k;a.hidden=false;const n=c.L.slice(0,c.i+1).filter(x=>!x.info).length;a.className=c.ok?'ok':'';
    a.innerHTML=`<div class="te"><span>${e.info?'':c.ok?'Bravo':`Étape ${n} sur ${c.n}`}</span><button id="bpas">Passer</button></div><b>${e.t}</b><p>${e.s}</p>${e.info?'':`<i><em style="width:${Math.round(c.a*100)}%"></em></i>`}`;$('#bpas').onclick=()=>this.passer()},
  vr(c,e,dt){const p=this.p,ma=Jeu.etat==='marche';p.m.visible=true;
    /* il suit le regard, mais seulement quand on s'en éloigne vraiment */
    const y=Math.atan2(-tete.f.x,-tete.f.z),t=clamp(Math.asin(clamp(tete.f.y,-1,1)),-.75,.6),D=this.dir||(this.dir={y,t,b:false}),e1=Math.atan2(Math.sin(y-D.y),Math.cos(y-D.y)),e2=t-D.t;if(Math.abs(e1)>.42||Math.abs(e2)>.4)D.b=true;if(D.b){D.y+=e1*Math.min(1,dt*5);D.t+=e2*Math.min(1,dt*5);if(Math.abs(e1)<.05&&Math.abs(e2)<.06)D.b=false}
    const cr=Jeu.etat==='crev',d=ma?1.25:.56,ty=D.t+(ma?.16:cr?.22:.1),lx=ma||cr?0:-.27;tv.set(lx,Math.sin(ty)*d,-Math.cos(ty)*d).applyAxisAngle(HAUTY,D.y).add(tete.p);if(p.m.position.distanceTo(tv)>1.5)p.m.position.copy(tv);else p.m.position.lerp(tv,1-Math.exp(-11*dt));p.m.up.set(0,1,0);p.m.lookAt(tete.p);p.m.scale.setScalar(ma?1.75:.66);
    p.t-=dt;if(p.t>0&&!this.redessine)return;p.t=.11;this.redessine=false;const pu=.5+.5*Math.sin(now*5),n=c.L.slice(0,c.i+1).filter(x=>!x.info).length;
    p.d((g,w,h)=>{fond(g,w,h,c.ok?'rgba(16,82,76,.95)':'rgba(12,28,39,.93)',34);const img=!e.info&&e.b,x=img?300:54;
      if(img){if(e.b==='leve')dessineGeste(g,150,150,pu);else if(e.b==='visse')dessineVisse(g,150,158,pu,now);else if(Jeu.nues&&e.b==='stick2')dessineRegard(g,150,146,(now*.45)%1);else if(Jeu.nues)dessineMain(g,158,152,e.b,pu);else dessineManette(g,e.b==='stickD'||e.b==='stick2'?150:158,150,e.b,pu,e.b==='stickG'?-1:1);const[a,b]=(Jeu.nues?NOMN[e.b]:null)||NOMB[e.b];tx(g,a,150,304,36,AMBRE,800,'center',270);if(b)tx(g,b,150,342,30,CLAIR,500,'center',260)}
      tx(g,e.info?'':c.ok?'Bravo !':`Étape ${n} sur ${c.n}`,x,46,34,c.ok?CLAIR:EAU,700);if(!e.info&&!c.ok)tx(g,'A ou X : passer',w-44,46,30,'rgba(238,247,251,.75)',500,'right');
      tx(g,e.t,x,e.info?110:112,72,c.ok?CLAIR:AMBRE,900,'left',w-x-44);plier(g,e.s,x,e.info?196:188,w-x-44,46,54,CLAIR,500,2);
      if(!e.info){g.fillStyle='rgba(238,247,251,.16)';g.beginPath();g.roundRect(x,h-40,w-x-44,12,6);g.fill();if(c.a>.01){g.fillStyle=EAU;g.beginPath();g.roundRect(x,h-40,Math.max(12,(w-x-44)*c.a),12,6);g.fill()}}})}};
Tuto.p.m.visible=false;Tuto.p.m.renderOrder=42;
S.bravo=function(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;for(const[u,f]of[[0,784],[.09,1047],[.18,1568]])this.to(o,t+u,.35,.16,f,null,'triangle',.008)};
