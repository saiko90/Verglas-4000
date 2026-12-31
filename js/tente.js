/* ===================== Tente suspendue =====================
   Elle s'accroche n'importe où sur la paroi : on plaque le rouleau contre le mur, deux coups de piolet pour les pitons, on tire la sangle, elle se déplie.
   Sur le glacier, la même se pose sur la neige avec deux pieux. Dedans : neige à fondre, soupe, soins, duvet, et la vue par la porte.
   Repère local : x le long du mur, y vers le haut, z vers le vide ; l'origine est au milieu du bord intérieur du plancher. */
const PORTE={y0:.08,h:1.16,z:1.0},TETE=.75,DUV={y:.27,h:.32,z:.56};
const Tente={phase:'sac',rot:0,o:V(),c:V(),k:[0,0],pit:[],ouv:0,porte:0,feu:false,eau:0,chaud:0,dodo:false,occupe:false,duv:0,vu:null,av:null,mur:true,suite:false,
  get y(){return this.o.y},
  pt(x,y,z,o=V()){return o.set(x,y,z).applyAxisAngle(HAUTY,this.rot).add(this.o)},
  loc(p,o=V()){return o.copy(p).sub(this.o).applyAxisAngle(HAUTY,-this.rot)},
  boite(a,b){if(this.phase!=='ouverte'){a.set(9e3,9e3,9e3);b.copy(a);return}const p=this.pt(-.98,-.05,0),q=this.pt(.98,1.5,1.03);a.set(Math.min(p.x,q.x),p.y,Math.min(p.z,q.z));b.set(Math.max(p.x,q.x),q.y,Math.max(p.z,q.z))},
  neuf(){this.phase='sac';this.ouv=0;this.k=[0,0];this.pit=[];this.vider();this.feu=false;this.porte=0;this.dodo=false;this.occupe=false;this.duv=0;this.av=null;this.suite=false;S.rechaud(false)},
  annuler(){this.neuf();Sac.st.tente=1},
  vider(){this.eau=0;this.chaud=0;this.pris=false;if(this.feu){this.feu=false;S.rechaud(false)}},
  dit(p,a,b,c=EAU,t=1.7){etiquette(p.clone().add(V(0,.14,0)),a,b,c,t)},

  /* ----- 1. Présenter le rouleau contre le mur, ou au-dessus de la neige ----- */
  lieu(p){if(this.phase!=='sac'||this.occupe)return null;
    if(Jeu.etat==='marche'){if(p.y>tete.p.y-.5)return null;const c=cote(0,0,-1.02).add(tete.p);for(const dx of[-.9,0,.9])for(const dz of[-.6,0,.6])if(Glacier.dessous(c.x+dx,c.z+dz))return{creux:true};return{x:c.x,z:c.z,sol:true}}
    if(Jeu.glacier)return null;const bx=LIEU==='roche'?XR+.4:2.4,x=clamp(p.x,-bx,bx);if(p.y<tete.p.y-.24||p.y>HAUT-.2||p.z-F(x,p.y)>.21)return null;const l=LIEU==='roche'?XR-1.1:1.15,pl=LIEU==='roche'?platSous(tete.p.x,rig.position.y):null,X=clamp(p.x,-l,l),y=Math.max(p.y,(pl?.y||0)+1.53);
    /* sous un toit, la toile ne passe pas */
    if(LIEU==='roche'){const z0=F(X,y);let z=-9;for(let i=-2;i<=2;i++)for(let j=1;j<6;j++)z=Math.max(z,F(X+i*.45,y-1.32+j*.26));if(z-z0>.62)return{creux:true,toit:true}}return{x:X,y}},
  presenter(a,o,dt,rel){const l=o.t>.35&&!Sac.ouvert?this.lieu(a.hp):null,bon=l&&!l.creux;if(bon&&!o.bon){hap(a,.5,40);if(!o.dit){o.dit=true;this.dit(a.hp,M().auto?'Appuie pour l\u2019accrocher':'Relâche pour l\u2019accrocher','',EAU,1.4)}}else if(l?.creux&&!o.cx){o.cx=true;this.dit(a.hp,'Pas ici',l.toit?'la paroi avance trop, trouve plus plat':'il y a une crevasse dessous',CORAIL)}o.bon=!!bon;
    if(rel){if(bon){a.oc=null;this.poser(l);hap(a,.8,80)}else Sac.rendre(a)}return true},
  poser(l){this.phase='clous';this.k=[0,0];this.dt=[0,0];this.ouv=0;this.mur=!l.sol;Sac.ouvert=false;note('accroche');
    if(l.sol){const y=Glacier.haut(l.x,l.z);this.rot=Math.PI;this.o.set(l.x,y+.05,l.z+.5);this.c.set(l.x,y+.5,l.z+.5);this.pit=[-.42,.42].map(d=>({p:V(l.x+d,Glacier.haut(l.x+d,l.z+.5)+.95,l.z+.5),d:V(0,-1,0),l:.42}));S.neige(this.c)}
    else{const pl=platSous(tete.p.x,rig.position.y),y=Math.max((pl?.y||0)+1.53,l.y);this.rot=0;let z=-9;for(let i=-4;i<=4;i++)for(let j=LIEU==='roche'?1:0;j<=6;j++)z=Math.max(z,F(l.x+i*.235,Math.max(.02,y-1.5+j*.24)));this.o.set(l.x,y-1.5,z+.01);this.c.set(l.x,y-.1,F(l.x,y-.1)+.09);this.pit=[-.42,.42].map(d=>({p:V(l.x+d,y,F(l.x+d,y)+.115),d:V(0,0,-1),l:.09}));S.piton(this.c,0)}
    this.g.position.copy(this.o);this.g.rotation.y=this.rot},

  /* ----- 2. Deux pitons à enfoncer au piolet ----- */
  arme(a){return this.phase==='clous'&&(LIEU==='roche'||Jeu.etat==='marche')&&a.etat==='main'&&!a.oc&&a.hp.distanceTo(this.c)<1.6},
  tetePiton(i,o=V()){const q=this.pit[i];return o.copy(q.p).addScaledVector(q.d,q.l*Math.min(1,this.k[i]))},
  frapper(a,dt){return frapperVers(a,dt,[0,1].filter(i=>this.k[i]<1).map(i=>({p:this.tetePiton(i),d:this.pit[i].d,r:.1,f:v=>this.coup(i,v,a)})))},
  coup(i,v,a){const f=v/(Jeu.mode==='doux'?1.25:2.5),p=this.tetePiton(i),k0=this.k[i],g=clamp((f-.25)*(facile()?1.5:hard()?.72:1),.04,1);this.k[i]=Math.min(1,k0+g);this.dt[i]=0;S.piton(p,this.k[i]);if(a)hap(a,.5+.5*Math.min(1,f),70);Eclats.feu(p,V(0,0,1),6);if(this.mur)(LIEU==='roche'?Eclats.pierre:Eclats.glace).call(Eclats,p,V(0,0,1),4);
    if(this.k[i]>=1){note('piton');this.dit(p,this.k.every(k=>k>=1)?'Les deux tiennent':'Piton planté',this.k.every(k=>k>=1)?'tire la poignée jaune':'encore un');if(this.k.every(k=>k>=1))this.fixer()}else this.dit(p,f<.5?'Trop mou':'Encore un coup',`enfoncé à ${Math.round(this.k[i]*100)} %`,AMBRE,1.1)},
  fixer(){this.phase='tirer';this.ouv=0;if(this.mur&&!Jeu.glacier){const y=this.pit[0].p.y,x=this.c.x;Va.coins.push({x,y,p:V(x,y-.06,F(x,y)+.12),q:1,m:null,nom:'Piton',fem:''})}},

  /* ----- 3. Tirer la sangle : elle se déplie ----- */
  poignee(o=V()){return this.mur?o.set(this.c.x,this.c.y-.24,this.c.z+.07):o.set(this.c.x,this.c.y+.38,this.c.z)},
  sangle(a,o,dt,rel){const d=a.hp.distanceTo(o.p0);o.b??=Math.min(.6,this.ouv);const k=clamp(o.b+d/.2);if(k>this.ouv+.12){this.ouv=k;S.toile(.4+k*.6);hap(a,.3+.4*k,35)}if(k>=1){a.oc=null;this.ouvrir();return true}if(rel)a.oc=null;return true},
  async ouvrir(){if(this.occupe)return;this.occupe=true;this.phase='ouverte';this.porte=0;S.toile(1.3);for(const a of P)hap(a,.8,120);note('tente');const u=this.ouv;tween(.5,k=>{this.ouv=lerp(u,1,k)},sortie);await wait(.75);this.occupe=false;this.entrer()},

  /* ----- 4. Entrer et sortir ----- */
  async entrer(){if(this.occupe||this.phase!=='ouverte'||clos())return;this.occupe=true;const e=Jeu.etat;S.zip();await fondu(1,.32);if(Jeu.etat==='menu'){this.occupe=false;return}
    this.av={y:rig.position.y,x:tete.p.x,z:tete.p.z,e:Jeu.etat==='marche'?'marche':rig.position.y<solSous(tete.p.x,rig.position.y)+.1?'sol':'corde'};for(const a of P){a.etat='main';a.tenu=false;a.h=null;a.tr=0;a.br=null;a.coin=false;a.vise=null;a.oc=null;a.force=1;a.sec=0}Jeu.el=null;
    Jeu.etat='tente';const p=this.pt(0,0,.38);placer(p.x,this.o.y+TETE-tete.l.y,p.z,this.mur);if(Glacier.b)for(const b of Glacier.b)b.m.visible=false;this.duv=0;S.toile(.6);note('entre');await fondu(0,.6);this.occupe=false;this.garder()},
  garder(){if(Sauve.noter()&&!Tuto.actif)wait(1.2).then(()=>{if(Jeu.etat==='tente'&&!Tuto.actif)etiquette(tete.p.clone().add(tv.copy(tete.f).multiplyScalar(.62)).add(V(0,-.12,0)),'Montée enregistrée','tu peux t\u2019arrêter ici ce soir',EAU,3)})},
  /* une montée reprise dans la tente : elle est déjà accrochée, et nous dedans */
  refaire(s){rig.position.y=s.av?.y??rig.position.y;tete.p.set(s.x,rig.position.y+1.6,0);this.neuf();this.poser({x:s.x,y:s.y});this.k=[1,1];this.fixer();this.phase='ouverte';this.ouv=1;Sac.st.tente=0;this.av=s.av;this.suite=s.suite;this.eau=s.eau;this.chaud=s.chaud;if(s.base&&this.enParoi())Va.relais('tente',V(this.c.x,this.c.y,F(this.c.x,this.c.y)+.09));Jeu.el=null;Jeu.etat='tente';const p=this.pt(0,0,.38);placer(p.x,this.o.y+TETE-tete.l.y,p.z,true)},
  async sortir(a){if(this.occupe||Jeu.etat!=='tente')return;if(this.porte>.5){this.dit(this.pt(0,.8,.95),'Ouvre d\u2019abord la porte','descends la fermeture',AMBRE);return}this.occupe=true;S.clac(this.pt(.5,.9,.9));await fondu(1,.35);if(Jeu.etat!=='tente'){this.occupe=false;return}for(const a of P){if(a.oc)Sac.rendre(a);a.oc=null}this.dehors();note('sort');await fondu(0,.6);this.occupe=false;
    if(Vie.dormi&&!this.suite&&LIEU==='roche'){this.suite=true;Tuto.lancer(rig.position.y>PLAT.soleil.y-.5?'fin':rig.position.y>PLAT.grande.y-.6?'haut':'matin')}},
  dehors(){const v=this.av||{y:0,e:'sol',x:0,z:1};if(this.feu){this.feu=false;S.rechaud(false)}Sac.ouvert=false;for(const a of P)for(const m of a.mains)m.visible=false;
    if(v.e==='marche'){Jeu.etat='marche';placer(v.x,v.y,v.z,false);for(const b of Glacier.b){b.pl=false;b.t=0}Glacier.voir();return}
    /* en pleine paroi, on ressort debout sur le toit, vaché aux pitons, si des prises sont à portée de là ; sinon à côté */
    if(LIEU==='roche'&&this.mur&&v.e!=='sol'){const x=clamp(this.c.x,-bordX(),bordX()),y=this.o.y+1.52;let z=-9;for(let u=.3;u<2;u+=.12)z=Math.max(z,F(x,y+u));if(z-F(x,y+.2)<.6&&prises.some(h=>!h.off&&!h.cassee&&!h.fragile&&h.z!=='g'&&Math.abs(h.x-x)<.68&&h.y-y>1.1&&h.y-y<2)){Jeu.etat='corde';Jeu.el=null;resetPieds();placer(x,y,F(x,y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(x+b.k*.14,y,F(x,y+.1)+.3);for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3));wait(.7).then(()=>etiquette(tete.p.clone().add(V(0,.02,-.5)),'Debout sur ta tente','ta base : la corde repart d\u2019ici',EAU,2.6));return}}
    /* on ressort à côté de la tente, sur la vire s'il y a la place, sinon pendu à la corde */
    const bx=bordX(),pl=v.e==='sol'&&LIEU==='roche'?platSous(v.x,v.y):null,a=pl?pl.x0+.12:-bx,b=pl?pl.x1-.12:bx,g=this.c.x-1.36,d=this.c.x+1.36,x=d<=b&&(g<a||Math.abs(d)<=Math.abs(g)||pl&&b-d>g-a)?d:g>=a?g:clamp(this.c.x>(a+b)/2?a:b,a,b);Jeu.etat=v.e;Jeu.el=null;resetPieds();placer(x,v.y,F(x,v.y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(x+b.k*.14,rig.position.y,F(x,v.y+.1)+.3);for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3))},
  /* replier : on garde la main serrée sur un piton */
  plier(a,o,dt,rel){o.n=(o.n||0)-dt;if(o.n<0){o.n=.14;hap(a,.35,30);S.toile(.35)}this.ouv=1-.5*clamp(o.t/.9);if(o.t>.9){a.oc=null;if(!Va.quitterTente()){this.ouv=1;return true}this.phase='sac';this.ouv=0;Sac.st.tente=1;S.toile(1);this.dit(a.hp,'Tente repliée','elle est dans ton sac')}else if(rel){a.oc=null;this.ouv=1}return true},

  /* accrochée en pleine paroi, loin de toute vire : elle sert de relais */
  enParoi(){if(!this.mur||this.phase!=='ouverte'||LIEU!=='roche')return false;const p=platSous(this.c.x,this.o.y+.3);return!p||this.o.y-p.y>1.2},
  /* une fois la corde rappelée depuis plus haut, la tente suit */
  remonter(){this.neuf();Sac.st.tente=1;S.toile(1);wait(.5).then(()=>etiquette(tete.p.clone().add(V(-.05,.05,-.5)),'La tente remonte avec','elle est dans ton sac',EAU,2.4))},

  /* ----- Mains, dehors ----- */
  main(a,dt,app,par){a.mar=false;
    if(Jeu.etat==='tente')return this.dedans(a,dt,app,par);
    if(this.phase==='clous'&&this.arme(a)){a.mar=true;this.frapper(a,dt);
      /* sur la paroi, cette main doit pouvoir reprendre une prise */
      return!(LIEU==='roche'&&Jeu.etat!=='sol'&&app&&(a.vs||0)<.5&&![0,1].some(i=>this.tetePiton(i,tv).distanceTo(a.hp)<.16))}
    if(this.phase==='tirer'){const d=this.poignee(tv).distanceTo(a.hp),p=d<.17;if(p&&!a.pv)hap(a,.3,25);a.pv=p;if(p)this.montrer('Sangle',LIEU==='glace'&&Jeu.etat!=='marche'&&a.etat==='main'?'gâchette, et tire vers toi':'serre, et tire vers toi',this.poignee(V()));if(p&&app){a.oc={k:'sangle',par,t:0,p0:a.hp.clone()};hap(a,.6,50);S.prise(a.hp,.7);return true}return p}
    if(this.phase==='ouverte'&&!this.occupe){for(let i=0;i<4;i++)if((i<2?this.tetePiton(i,tv):this.pt(i>2?1.0:-1.0,1.0,.5,tv)).distanceTo(a.hp)<(i<2?.17:.2)){this.montrer('Replier la tente','garde la poignée serrée',tv.clone());if(app){a.oc={k:'plier',par,t:0};return true}return false}
      const l=this.loc(a.hp,tv);if(Math.abs(l.x)<.75&&l.y>-.05&&l.y<1.45&&l.z>.7&&l.z<1.4){this.montrer('Ta tente','serre pour entrer',a.hp.clone().add(V(0,.05,0)));if(app){this.entrer();return true}}}
    return false},

  /* ----- Mains, dedans ----- */
  bordP(o=V()){return this.pt(0,DUV.y+DUV.h*this.duv,DUV.z-.12*this.duv,o)},
  points(h){const L=[];L.push({n:'feu',p:this.pt(-.5,.115,.51),r:.12,t:this.feu?'Éteindre':'Réchaud',s:this.feu?'':'serre pour l\u2019allumer'});if(!this.pris)L.push({n:'soupe',p:this.pt(-.5,.235,.52),r:.13,t:this.chaud>=1?'Soupe chaude':this.eau>=2?'Ça chauffe':'Casserole',s:this.chaud>=1?'prends-la et bois':this.eau>=2?(this.feu?'encore un peu':'allume le réchaud'):'mets-y de la neige'});
    L.push({n:'zip',p:this.zipP(),r:.14,t:this.porte>.5?'Ouvrir la porte':'Fermer la porte',s:this.porte>.5?'tire vers le bas':'tire vers le haut'});{const b=this.bordP(),x=clamp(this.loc(h||b).x,-.36,.36);L.push({n:'duvet',p:this.pt(x,DUV.y+DUV.h*this.duv,DUV.z-.12*this.duv),r:.19,t:'Duvet',s:'serre, et remonte-le pour dormir'})}L.push({n:'sortir',p:this.pt(.5,.92,.84),r:.13,t:'Sortir',s:'serre le mousqueton'});return L},
  zipP(o=V()){return this.pt(0,.2+this.porte*1.02,PORTE.z-.02,o)},
  dedans(a,dt,app,par){if(this.dodo||this.occupe)return true;const l=this.loc(a.hp,V());
    /* la neige s'accumule sur le rebord, juste dehors */
    if(l.z>.97&&l.y<.5&&Math.abs(l.x)<.56&&this.porte<.4&&this.zipP(tv).distanceTo(a.hp)>.1){if(!a.nv)hap(a,.3,25);a.nv=true;this.montrer('Neige','serre pour en prendre',a.hp);if(app){a.oc={k:'obj',n:'neige',par,t:0,u:0};S.neige(a.hp);hap(a,.5,60);Eclats.poudre(a.hp,8,.05,.3,.6,.5);return true}return true}a.nv=false;
    let b=null,bd=9;for(const q of this.points(a.hp)){const d=q.p.distanceTo(a.hp);if(d<q.r&&d<bd){bd=d;b=q}}if(b?.n!==a.pn){a.pn=b?.n;if(b)hap(a,.22,20)}if(!b)return app;this.montrer(b.t,b.s,b.p);
    if(app){hap(a,.5,40);if(b.n==='feu')this.allumer();else if(b.n==='soupe'){if(this.chaud>=1){this.pris=true;a.oc={k:'obj',n:'casserole',par,t:0,u:0};S.prise(a.hp,.7)}}else if(b.n==='zip')a.oc={k:'zip',par,t:0,y:l.y-this.porte*1.02};else if(b.n==='duvet')a.oc={k:'duvet',par,t:0,y:l.y};else this.sortir(a)}return true},
  allumer(){if(this.feu){this.feu=false;S.rechaud(false);S.clic();return}this.feu=true;S.allume();S.rechaud(true);note('feu')},
  verser(a){const d=this.pt(-.5,.27,.52,tv).distanceTo(a.hp);if(d>.17||this.eau>=2||this.pris)return false;a.oc=null;this.eau++;this.chaud=0;note('neige');S.neige(a.hp);hap(a,.5,50);Eclats.poudre(this.pt(-.5,.25,.52),6,.03,.2,.5,.5);this.dit(this.pt(-.5,.3,.52),this.eau<2?'Encore une poignée':'Assez de neige',this.eau<2?'':this.feu?'ça va fondre':'allume le réchaud');return true},
  rendre(o){this.pris=false;if(!o.fini&&o.u>.8)this.vider()},
  zip(a,o,dt,rel){const l=this.loc(a.hp,tv),k=clamp((l.y-o.y)/1.02);if(Math.abs(k-this.porte)>.035){S.zip();hap(a,.25,18);if(k>.85&&this.porte<=.85)note('ferme')}this.porte=k>.93?1:k<.05?0:k;if(rel)a.oc=null;return true},
  duvet(a,o,dt,rel){const l=this.loc(a.hp,tv);this.duv=clamp((l.y-o.y)/DUV.h);if(this.duv>=1||l.y>.62){a.oc=null;if(this.porte<.7&&Meteo.te>.25){this.dit(a.hp,'Ferme d\u2019abord la porte','tu gèlerais pendant la nuit',AMBRE);this.duv=0}else this.dormir();return true}if(rel){a.oc=null}return true},
  async dormir(){if(this.dodo||this.occupe)return;this.dodo=true;S.toile(.5);await noir(1,1.3);Nuit.dire('La nuit passe','le vent secoue la toile');for(let i=0;i<4;i++){S.toile(.7);await wait(.65)}if(Jeu.etat!=='tente'){Nuit.dire('');noir(0,.3);this.dodo=false;return}
    Meteo.matin();const biv=Jeu.biv||Meteo.active;Object.assign(Vie,{ch:1,dormi:Vie.dormi||biv});if(biv)memo.ecrire({nuits:(memo.lire().nuits||0)+1});Vie.nourrir(.25);Vie.sa=Math.min(1,Vie.sa+.3);Jeu.biv=false;if(this.feu){this.feu=false;S.rechaud(false)}this.porte=0;this.duv=.0;Nuit.dire('5 h 50','la tempête est passée');await wait(2);Nuit.dire('');note('dort');this.dodo=false;Sauve.noter();await noir(0,2.4);S.cor()},
  /* petite étiquette de ce que la main touche */
  montrer(t,s,p){const m=this.lab.m;this.vu={t:.12};const k=t+s;if(k!==this.lk){this.lk=k;this.lab.d((g,w,h)=>{fond(g,w,h);tx(g,t,w/2,s?54:h/2,60,AMBRE,800,'center',w-40);if(s)tx(g,s,w/2,112,42,CLAIR,500,'center',w-40)})}m.position.copy(p);m.position.y+=.13;m.up.set(0,1,0);m.lookAt(tete.p)},

  /* ----- Dedans : corps, mains et matériel ----- */
  vie(dt){for(const a of P){if(Jeu.vr){a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.mapM);Sac.main(a,dt)}else{const w=a.pl;pb.set(a.k*.27,-.42,-.5).applyQuaternion(tete.w).add(tete.p);const k=1-Math.exp(-9*dt);a.hp.lerp(pb,k);a.hq.slerp(qb.copy(tete.w).multiply(rq[a.i]),k)}
      a.p.copy(a.hp);a.q.copy(a.hq);imageMain(a,dt,Jeu.vr&&(a.oc||a.b.serre||a.b.gach)?1:0)}},
  maj(dt){const ph=this.phase,E=Jeu.etat,vis=E!=='menu'&&ph!=='sac',ouv=this.ouv;if(this.vu&&(this.vu.t-=dt)<=0)this.vu=null;this.lab.m.visible=!!this.vu&&E!=='menu';
    /* pitons, rouleau, sangle */
    this.pits.forEach((m,i)=>{m.visible=vis&&!!this.pit[i];if(m.visible){this.tetePiton(i,m.position);m.quaternion.setFromUnitVectors(V(0,0,-1),this.pit[i].d);m.scale.set(1,1,this.mur?1:4.2);const at=ph==='clous'&&this.k[i]<1;m.material.uniforms.uC2.value=at?.5+.5*Math.sin(now*6+i):0}});
    const ro=vis&&(ph==='clous'||ph==='tirer');this.roul.visible=ro&&ouv<.5;if(ro){this.roul.position.copy(this.c);if(!this.mur)this.roul.position.y=this.o.y+.05;this.roul.rotation.set(0,0,Math.PI/2+.05*Math.sin(now*2.3)*(.2+Meteo.raf));this.roul.scale.setScalar(this.mur?.85:1.2)}
    const tir=vis&&ph==='tirer';this.poi.visible=tir;this.cor.visible=vis&&this.mur&&ouv<.9;if(tir){const a=P.find(a=>a.oc?.k==='sangle');a?this.poi.position.copy(a.hp):this.poignee(this.poi.position);this.poi.scale.setScalar(a?1:1.12+.12*Math.sin(now*6))}
    if(this.cor.visible){const[p,q]=[this.tetePiton(0),this.tetePiton(1)];p.addScaledVector(this.pit[0].d,.03);q.addScaledVector(this.pit[1].d,.03);const s=this.cor.children;tendre(s[0],p,this.c);tendre(s[1],q,this.c)}
    /* un piton à moitié planté ne résiste pas aux rafales */
    if(ph==='clous')for(let i=0;i<2;i++)if(this.k[i]>0&&this.k[i]<1){this.dt[i]+=dt;if(this.dt[i]>4&&Meteo.raf>.62&&!facile()){this.k[i]=0;this.dt[i]=0;const p=this.tetePiton(i);S.arrache(p);this.dit(p,'Le vent l\u2019arrache !','tape plus fort',CORAIL)}}
    const g=this.g;g.visible=vis&&ouv>.02&&(ph==='tirer'||ph==='ouverte');U.uP.value.w=0;if(!g.visible){this.fl.visible=this.casM.visible=false;return}
    g.scale.set(lerp(.7,1,ouv),lerp(.35,1,ouv),Math.max(.06,ouv));const li=ph==='ouverte'?.85+.05*Math.sin(now*7.3)*Math.sin(now*3.1)+(this.feu?.35+.1*Math.sin(now*17):0):.2;const jour=Meteo.aube?ss(60,8,Meteo.aube)*.6+.1:1;this.pt(.34,1.2,.6,tv);U.uP.value.set(tv.x,tv.y,tv.z,li*jour);this.mat.uniforms.uR.value=damp(this.mat.uniforms.uR.value,.25+Meteo.raf*1.4,4,dt);
    this.pan.scale.y=Math.max(.001,this.porte);this.pan.visible=this.porte>.02;this.rl.scale.set(1,1-.6*this.porte,1-.6*this.porte);this.zi.position.set(0,.2+this.porte*1.02,PORTE.z-.02);if(!this.dodo&&this.duv&&!P.some(a=>a.oc?.k==='duvet'))this.duv=this.duv<.01?0:damp(this.duv,0,5,dt);this.duB.position.set(0,DUV.y+DUV.h*this.duv,DUV.z-.12*this.duv);this.duM.position.set(0,.1+.14*this.duv,.68-.05*this.duv);this.duM.scale.set(1,1+1.5*this.duv,1);this.duM.rotation.x=.35*this.duv;
    const cs=this.casM;cs.visible=!this.pris;this.fl.visible=this.feu;if(this.feu){const s=1+.12*Math.sin(now*31)+.1*Math.sin(now*19);this.fl.scale.set(1,s,1)}
    this.nei.visible=this.eau>0&&!this.pris;this.nei.position.y=.222;const fo=clamp(this.chaud*1.6);this.nei.scale.set(1,.35+.3*(1-fo)*this.eau,1);this.nei.material.color.setRGB(lerp(.92,.75,fo),lerp(.96,.42,fo),lerp(1,.16,fo));
    if(this.feu&&this.eau>=2&&!this.pris){const c0=this.chaud;this.chaud=Math.min(1,this.chaud+dt/(facile()?6:9));if(c0<1&&this.chaud>=1){note('chaud');S.bip(this.pt(-.5,.2,.5));this.dit(this.pt(-.5,.3,.52),'C\u2019est chaud','prends la casserole')}if(this.chaud>.4&&(this.bu=(this.bu||0)-dt)<0){this.bu=.09;Eclats.pt1(this.pt(-.5+rnd(-.03,.03),.27,.52+rnd(-.03,.03)),V(rnd(-.05,.05),rnd(.15,.3),rnd(-.05,.05)),rnd(.7,1.3),rnd(.02,.05),[.85,.9,.95],.16*this.chaud,-.08)}}
    if(E==='tente'&&(this.tc=(this.tc||0)-dt)<0){this.tc=lerp(3.2,.35,Meteo.raf)+rnd(.4);if(Meteo.raf>.12)S.toile(.25+.9*Meteo.raf)}},
  /* image du piolet tenu en marteau, une fois les mains placées */
  outils(){for(const a of P){a.mar=a.mar&&(this.arme(a)||Four.arme(a))&&['sol','grimpe','corde','marche'].includes(Jeu.etat);if(!a.mar)continue;a.g.position.copy(a.hp);a.g.quaternion.copy(rig.quaternion);if(Jeu.vr)a.g.quaternion.multiply(a.grip.quaternion).multiply(mapQ);a.g.quaternion.multiply(tmpQ.setFromAxisAngle(HAUTY,Math.PI))}},

  /* ----- Souris ou doigt ----- */
  clic(e){if(this.phase!=='clous')return false;let b=-1,bd=80;for(let i=0;i<2;i++){if(this.k[i]>=1)continue;this.tetePiton(i,tv).project(cam);if(tv.z>1)continue;const d=Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;b=i}}if(b<0)return false;this.coup(b,3.4*(Jeu.mode==='doux'?.5:1),null);if(this.phase==='tirer'){tween(.7,k=>{this.ouv=Math.max(this.ouv,k*.9)}).then(()=>this.ouvrir())}return true}
};
const MARTEAU=V(0,.436,-.05);
/* un coup de piolet sur une cible : la tête ou la pointe passe-t-elle dessus, et à quelle vitesse ? L : cibles { p, d : sens du coup, r : rayon, f(vitesse) } */
function frapperVers(a,dt,L){const q=Jeu.vr?tmpQ.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(mapQ):a.hq,H=a.mh||(a.mh=[V(),V()]),n=[MARTEAU,POINTE].map(p=>p.clone().applyQuaternion(q).add(a.hp));a.mf=Math.max(0,(a.mf||0)-dt);let r=false;
  if(a.mt&&now-a.mt<.1&&a.mf<=0&&dt>0)for(let j=0;j<2&&!r;j++){const s=n[j].clone().sub(H[j]),v=s.clone().divideScalar(dt),l2=s.lengthSq()||1e-9;(a.mv||(a.mv=[])).push(v);if(a.mv.length>6)a.mv.shift();
    for(const c of L){const u=clamp(c.p.clone().sub(H[j]).dot(s)/l2),e=H[j].clone().addScaledVector(s,u);let d=e.distanceTo(c.p);if(c.r>.2){/* cible large : un disque dans le plan du mur */const w=e.clone().sub(c.p),h=w.dot(c.d);d=Math.abs(h)<.13?w.addScaledVector(c.d,-h).length():9}if(d<c.r){const w=Math.max(...a.mv.map(v=>v.dot(c.d)*.7+v.length()*.3));if(v.dot(c.d)>.25&&w>.45){c.f(w);a.mf=.28;a.sans=now+.4;a.mv.length=0;r=true;break}}}}
  H[0].copy(n[0]);H[1].copy(n[1]);a.mt=now;return r}
Object.assign(Sac,{sangle:(...x)=>Tente.sangle(...x),plier:(...x)=>Tente.plier(...x),zip:(...x)=>Tente.zip(...x),duvet:(...x)=>Tente.duvet(...x)});

/* ----- Formes ----- */
{const mat=Tente.mat=new T3.ShaderMaterial({side:T3.DoubleSide,vertexColors:true,uniforms:{...U,uR:{value:.2},uB:{value:.0011}},
   vertexShader:GL+`attribute float aS;uniform float uR,uB;varying vec3 vW,vN,vC,vL;varying vec4 vF;void main(){vec3 p=position;float w=sin(uT*10.+p.x*7.+p.y*8.)*.013*uR+sin(uT*23.+p.x*13.-p.y*11.)*.005*uR+sin(uT*2.6+p.y*4.+p.x*2.)*.007;p+=normal*w*aS;vL=p;vC=color;vec4 q=modelMatrix*vec4(p,1.);vW=q.xyz;vN=normalize(mat3(modelMatrix)*normal);vec3 d=q.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*q;}`,
   fragmentShader:GL+`uniform vec4 uP;varying vec3 vW,vN,vC,vL;varying vec4 vF;void main(){vec3 N=normalize(vN);float n=texture2D(uN,vL.xy*.9+vL.z*vec2(.8,.6)).r,m=texture2D(uN,vL.yx*vec2(2.6,.7)+vL.z*.9).r;vec3 k=uP.xyz-vW;float e=dot(k,k);
     float o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4);vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5);
     vec3 li=amb*.62+vec3(1.95,1.12,.52)*uP.w*(.4+.6*abs(dot(N,k)/sqrt(e+.001)))/(1.+e*2.6)+soleil()*(.10+.34*o)*(.5+.5*abs(dot(N,uS)));
     float pl=smoothstep(.44,.50,m)*.10+smoothstep(.58,.63,n)*.10;vec3 c=vC*(.88+pl)*li;c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
     #include <colorspace_fragment>
     }`});
 const c=new T3.Color(),A=[.42,1.5,.02],B=[.93,1.22,.02],C=[.97,0,.02],D=[.97,0,1.02],E=[.9,1.32,.98],R=[.72,1.46,.52],mi=p=>[-p[0],p[1],p[2]];
 /* un pan de toile, souple au milieu */
 const pan=(L)=>{const Po=[],Co=[],S2=[],I=[];let o=0;for(const[a,b,e,f,col,sou=1,n=6]of L){c.set(col);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/n,x=k=>lerp(lerp(a[k],b[k],u),lerp(f[k],e[k],u),v);Po.push(x(0),x(1),x(2));Co.push(c.r,c.g,c.b);S2.push(sou*Math.sin(u*Math.PI)*Math.sin(v*Math.PI))}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;I.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}o+=(n+1)*(n+1)}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(Po,3));g.setAttribute('color',new T3.Float32BufferAttribute(Co,3));g.setAttribute('aS',new T3.Float32BufferAttribute(S2,1));g.setIndex(I);g.computeVertexNormals();return g};
 const O=0xe8641e,J=0xffb54d,F2=0xb7430f,L=[[mi(A),A,R,mi(R),O],[mi(R),R,E,mi(E),J]];
 for(const s of[1,-1]){const z=p=>s>0?p:mi(p),h=p=>z(p),y0=PORTE.y0,y1=PORTE.y0+PORTE.h;L.push([h(A),h(B),h(R),h(R),O,.6],[h(B),h(E),h(R),h(R),O,.4],[h(C),h(D),h([.935,.66,1.0]),h([.95,.61,.02]),F2],[h([.95,.61,.02]),h([.935,.66,1.0]),h(E),h(B),O]);
   L.push([h([.5,y0,1.018]),h([.965,y0,1.018]),h([.9,1.32,.98]),h([.42,y1,.984]),O,.8])}
 L.push([[-.42,1.24,.984],[.42,1.24,.984],E,mi(E),O,.2],[mi(D),D,[.965,.08,1.018],[-.965,.08,1.018],F2,.1],[mi(C),C,B,mi(B),F2,.5],[mi(B),B,A,mi(A),O,.3],[mi(C),C,D,mi(D),0x24404c,.35]);
 const g=Tente.g=new T3.Group();sc.add(g);const add=(geo,m,par=g)=>{const e=new T3.Mesh(geo,m);e.frustumCulled=false;par.add(e);return e};add(pan(L),mat);
 /* armature, sangles, tapis, bottes, lampe, réchaud, corde, rebord de neige */
 {const T=[],tu=(a,b,r,k,n=8)=>{const p=V(...a),q=V(...b),d=q.clone().sub(p),l=d.length();T.push([new T3.CylinderGeometry(r,r,l,n),k,new T3.Matrix4().compose(p.clone().addScaledVector(d,.5),Q().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1))])},al=0x9aa6ae,bx=(w,h,d,k,p,r)=>T.push([new T3.BoxGeometry(w,h,d),k,M4(p,r)]),sp=new T3.SphereGeometry(1,12,8);
  tu(mi(C),C,.017,al);tu(mi(D),D,.017,al);tu(C,D,.017,al);tu(mi(C),mi(D),.017,al);tu(mi(R),R,.009,al);tu(mi(E),E,.009,al);for(const s of[1,-1]){const z=p=>s>0?p:mi(p);tu(z(A),z(D),.006,0x26343f,5);tu(z(A),z(C),.006,0x26343f,5)}
  bx(1.36,.035,.62,0x2f7f86,[.05,.025,.35]);bx(1.36,.006,.05,0x24636a,[.05,.045,.5]);bx(1.36,.006,.05,0x24636a,[.05,.045,.22]);
  /* bottes et corde dans un coin */
  for(const x of[-.82,-.72])T.push([sp,0xd4581c,M4([x,.05,.2],[0,0,0],[.042,.04,.09])],[new T3.CylinderGeometry(.045,.042,.17,10),0x22292f,M4([x,.12,.15])]);for(let i=0;i<4;i++)T.push([new T3.TorusGeometry(.11+.008*(i%2),.011,6,20),0xf0452e,M4([.8,.03+i*.019,.72],[Math.PI/2,0,i])]);
  /* réchaud et sa planche */
  bx(.3,.018,.26,0x6b4a33,[-.5,.02,.52]);T.push([new T3.CylinderGeometry(.052,.055,.075,16),0x1d6f86,M4([-.5,.066,.52])],[new T3.CylinderGeometry(.02,.03,.03,12),0x9aa6ae,M4([-.5,.115,.52])],[new T3.TorusGeometry(.048,.004,5,16),0x5c6870,M4([-.5,.157,.52],[Math.PI/2,0,0])],[new T3.CylinderGeometry(.013,.013,.02,10),0xe23b2e,M4([-.5,.112,.478],[Math.PI/2,0,0])]);for(let i=0;i<3;i++)T.push([new T3.BoxGeometry(.004,.034,.03),0x5c6870,M4([-.5+.035*Math.cos(i*2.1),.14,.52+.035*Math.sin(i*2.1)],[0,-i*2.1,0])]);
  /* lampe */
  tu([.34,1.44,.6],[.34,1.29,.6],.003,0x26343f,4);T.push([new T3.CylinderGeometry(.03,.034,.02,12),0x26343f,M4([.34,1.28,.6])],[new T3.CylinderGeometry(.034,.03,.012,12),0x26343f,M4([.34,1.205,.6])]);
  /* de chaque côté, une poignée pour la replier de dehors */
  for(const s of[-1,1])T.push([new T3.TorusGeometry(.05,.008,6,16),0xffd23d,M4([s*.985,1.0,.5],[0,Math.PI/2,0],[1,1.25,1])]);
  /* mousqueton de sortie */
  tu([.62,1.36,.9],[.5,.97,.84],.005,0xffd23d,5);
  const m=add(fusion(T),matDecor({lampe:true}));
  const l=add(new T3.CylinderGeometry(.027,.027,.064,12),new T3.MeshBasicMaterial({color:0xffdf9e}));l.position.set(.34,1.243,.6);
  const mo=add(fusion([[new T3.TorusGeometry(.036,.007,8,18),0xffd23d,M4([0,0,0],[0,0,0],[.8,1.25,1])]]),matDecor({brille:true,lampe:true}));mo.position.set(.5,.92,.84);
  Tente.zi=add(fusion([[new T3.TorusGeometry(.02,.005,6,14),0xffd23d],[new T3.BoxGeometry(.018,.05,.007),0xffd23d,M4([0,-.042,0])]]),matDecor({brille:true,lampe:true}));
  const ne=[];for(let i=0;i<9;i++)ne.push([sp,0xe9f3fb,M4([-.52+i*.13,.045+.018*h2(i,3),1.1+.02*h2(i,5)],[0,0,0],[.11,.05+.03*h2(i,8),.085])]);add(fusion(ne),matDecor({lampe:true}));
  Tente.duM=add(fusion([[sp,0x2b6f8f,M4([0,0,0],[0,0,0],[.42,.085,.27])],[sp,0x235b76,M4([-.2,.03,.05],[0,0,.1],[.2,.06,.19])],[sp,0x3a86a8,M4([.17,.035,-.02],[0,.3,-.1],[.21,.06,.2])]]),matDecor({lampe:true}));
  Tente.duB=add(fusion([[new T3.CylinderGeometry(.03,.03,.78,12),0xffd23d,M4([0,0,0],[0,0,Math.PI/2])],[sp,0x2b6f8f,M4([0,-.055,.05],[0,0,0],[.4,.075,.11])]]),matDecor({lampe:true}));
  Tente.casM=add(objG.casserole,objM);Tente.casM.position.set(-.5,.2,.52);Tente.casM.rotation.y=2.5;
  Tente.nei=add(new T3.SphereGeometry(.052,14,8),new T3.MeshBasicMaterial({color:0xffffff}));Tente.nei.position.set(-.5,.222,.52);
  const f=new T3.Group();f.position.set(-.5,.13,.52);g.add(f);Tente.fl=f;for(let i=0;i<6;i++){const e=new T3.Mesh(new T3.ConeGeometry(.009,.04,6),new T3.MeshBasicMaterial({color:i%2?0x6fb8ff:0xffc26a,transparent:true,opacity:.85,blending:T3.AdditiveBlending,depthWrite:false}));e.position.set(.022*Math.cos(i*1.05),.012,.022*Math.sin(i*1.05));f.add(e)}}
 /* porte : elle monte du bas comme un store */
 {const p=[[[-.53,0,PORTE.z+.03],[.53,0,PORTE.z+.03],[.53,PORTE.h+.02,PORTE.z+.012],[-.53,PORTE.h+.02,PORTE.z+.012],J,.8,8]];Tente.pan=add(pan(p),mat);Tente.pan.position.y=PORTE.y0;const r=fusion([[new T3.CylinderGeometry(.028,.028,1,10),J,M4([0,0,0],[0,0,Math.PI/2])]]);Tente.rl=add(r,matDecor({lampe:true}));Tente.rl.position.set(0,PORTE.y0+.01,PORTE.z+.02)}
 g.visible=false;
 /* pitons, rouleau, poignée, cordelettes */
 const pg=fusion([[new T3.CylinderGeometry(.007,.004,.13,6),0x8b969e,M4([0,0,-.065],[-Math.PI/2,0,0])],[new T3.BoxGeometry(.03,.034,.014),0xe8641e,M4([0,0,.0])],[new T3.TorusGeometry(.019,.005,6,14),0xc3ced5,M4([0,-.026,-.02],[0,.5,0])]]);
 Tente.pits=[0,1].map(()=>{const m=matDecor({brille:true});m.uniforms.uC2={value:0};m.fragmentShader=m.fragmentShader.replace('uniform vec4 uP;','uniform vec4 uP;uniform float uC2;').replace('c=mix(c,vF.rgb,vF.a);','c=mix(c,vF.rgb,vF.a);c+=vec3(1.3,.75,.2)*uC2*.8;');const e=new T3.Mesh(pg,m);e.frustumCulled=false;e.visible=false;sc.add(e);return e});
 Tente.roul=new T3.Mesh(objG.tente,objM);Tente.poi=new T3.Mesh(fusion([[new T3.CylinderGeometry(.013,.013,.13,8),0xffd23d,M4([0,0,0],[0,0,Math.PI/2])],[new T3.TorusGeometry(.03,.005,6,14),0xffd23d,M4([0,.03,0])]]),objM);for(const m of[Tente.roul,Tente.poi]){m.frustumCulled=false;m.visible=false;sc.add(m)}
 Tente.cor=new T3.Group();for(let i=0;i<2;i++){const m=new T3.Mesh(fusion([[cordeG,0xffd23d]]),matDecor());m.frustumCulled=false;Tente.cor.add(m)}Tente.cor.visible=false;sc.add(Tente.cor);
 Tente.lab=panneau(560,150,.2,.0536,sc,true);Tente.lab.m.visible=false}
