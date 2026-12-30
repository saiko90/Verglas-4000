/* ===================== Varappe : mains nues, avant-bras, coinceurs, chutes en tête ===================== */
/* « coins » = les protections posées, broches à glace ou coinceurs. On grimpe seul : la corde part d'un relais au pied du mur. */
const STOCK={glace:8,roche:6};
const Va={coins:[],stock:STOCK.glace,cailloux:false,base:V(.98,.5,0)};
const coinG=geoCoinceur(),coinMat=matDecor({brille:true}),mainG=[geoMain(false),geoMain(true)],mainMat=matDecor({lampe:true});
const brocheG=geoBroche(),degaineG=geoDegaine();
Va.pied=new T3.Mesh(geoRelais(),coinMat);Va.pied.frustumCulled=false;sc.add(Va.pied);
/* baudrier : on voit à sa taille ce qu'il reste à poser, et où tendre la main */
Va.baud=new T3.Group();sc.add(Va.baud);
{const sp=new T3.SphereGeometry(1,14,10),L=[[sp,0x2f6072,M4([0,.05,.012],[0,0,0],[.158,.225,.112])],[sp,0x22303a,M4([0,-.055,.012],[0,0,0],[.157,.135,.122])],[sp,0xe8641e,M4([0,.205,-.012],[0,0,0],[.075,.045,.06])],[new T3.TorusGeometry(.16,.017,8,30),0x22303a,M4([0,0,0],[Math.PI/2,0,0],[1.06,.82,1.5])],[new T3.BoxGeometry(.05,.05,.02),0x8b969e,M4([.05,0,-.135])],[new T3.TorusGeometry(.026,.007,7,14),0xe8641e,M4([0,-.035,-.142],[0,1.57,0],[1,1.3,1])]];for(const k of[-1,1])L.push([new T3.TorusGeometry(.05,.005,6,16,Math.PI),0xf0b429,M4([k*.178,-.012,0],[Math.PI,Math.PI/2,0],[1.3,.7,1])]);
 const m=new T3.Mesh(fusion(L),matDecor());m.frustumCulled=false;Va.baud.add(m);
 Va.rack={};for(const[l,g,r]of[['glace',brocheG,[-Math.PI/2,0,0]],['roche',coinG,[0,0,0]]]){const n=STOCK[l],i=new T3.InstancedMesh(g,coinMat,n);i.frustumCulled=false;for(let j=0;j<n;j++){const k=j%2?1:-1,z=-.055+Math.floor(j/2)*.036;i.setMatrixAt(j,M4([k*.186,-.05,z],[r[0],0,k*.12]))}Va.rack[l]=i;Va.baud.add(i)}}
/* jambes : hanche, genou, cheville */
const jambeG=(()=>{const g=new T3.CylinderGeometry(.062,.07,1,10,1,true);g.translate(0,.5,0);return fusion([[g,0x26343f]])})(),genouG=fusion([[new T3.SphereGeometry(.066,10,8),0x26343f]]);
Va.jambes=[0,1].map(()=>[jambeG,jambeG,genouG].map(g=>{const m=new T3.Mesh(g,mainMat);m.frustumCulled=false;sc.add(m);return m}));
function jambes(vis){Va.jambes.forEach((J,i)=>{for(const m of J)m.visible=vis;if(!vis)return;const k=i?1:-1,b=bottes[i],h=cote(k*.085,-.84,.04).add(tete.p),c=b.p.clone().add(cote(0,.31,.075)),d=c.clone().sub(h),l=d.length(),A=.4,B=.34,x=clamp((A*A-B*B+l*l)/(2*l),.05,l),y=Math.sqrt(Math.max(0,A*A-x*x)),g=h.clone().addScaledVector(d,x/l).add(cote(k*.88,.12,-.25).normalize().multiplyScalar(y));
  tendre(J[0],h,g);tendre(J[1],g,c);J[2].position.copy(g)})}
const segs=[...Array(11)].map(()=>{const m=cordeM();m.visible=false;return m});
for(const a of P){a.mains=mainG.map(g=>{const m=new T3.Mesh(g,mainMat);m.scale.x=a.k;m.frustumCulled=false;m.visible=false;sc.add(m);return m});a.cm=new T3.Mesh(coinG,coinMat);a.cm.visible=false;a.cm.frustumCulled=false;sc.add(a.cm);
  a.mapM=repere(V(0,-1,0),V(-a.k,0,0));a.bm=new T3.Mesh(brocheG,coinMat);a.bm.visible=false;a.bm.frustumCulled=false;sc.add(a.bm);a.br=null;a.coin=false;a.h=null;a.sec=0;a.pp=V();a.lp=V();a.vp=0}
Object.assign(S,{
  prise(p,q){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.05,.55,900+500*q,.9);this.br(o,t+.02,.13,.16,3300,1.2);this.to(o,t,.07,.3*q+.1,150,80)},
  clac(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(const[u,f]of[[0,1700],[.07,2300],[.21,3100],[.25,2500]]){this.br(o,t+u,.03,.45,f,2.2);this.to(o,t+u,.06,.12,f*1.3)}},
  pied(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.11,.26,1300+rnd(500),1.1,'bandpass',800)},
  souffle(k){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime,x=this.x;for(const[u,d,f,v]of[[0,.5,1500,.05],[.62,.75,900,.085]]){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;g.gain.setValueAtTime(.0001,t+u);g.gain.linearRampToValueAtTime(v*(.5+k),t+u+d*.35);g.gain.linearRampToValueAtTime(.0001,t+u+d);s.connect(b).connect(g).connect(o);s.start(t+u,Math.random());s.stop(t+u+d)}},
  eboule(p,k=1){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.25,.9*k,420,.7,'lowpass');for(let i=0;i<9;i++){const u=t+rnd(.8*k);this.br(o,u,.05+rnd(.05),.4,700+rnd(1100),1.5);this.to(o,u,.06,.16,190+rnd(120),90)}}});

/* assis, les cuisses gênent : la zone est un peu plus haute, plus en avant et plus large */
const aLaTaille=a=>Pos.assis?a.hp.distanceTo(cote(a.k*.22,-.6,-.07).add(tete.p))<.29:a.hp.distanceTo(cote(a.k*.2,-.68,.02).add(tete.p))<.24;
const bassin=()=>[tete.p.x,tete.p.y-.6];
function trouver(x,y,z,r){ /* prise la plus proche, ou n'importe quel point d'une fissure */
  let b=null,bd=r;for(const h of prises){if(h.cassee)continue;const d=Math.hypot(h.x-x,h.y-y,(h.p.z-z)*(z===undefined?0:.8)||0);if(d<bd){bd=d;b=h}}
  const f=fissure(x,y);if(f.d<Math.min(bd,r*.72)){const p=V(f.x,f.y,F(f.x,f.y));if(z===undefined||Math.abs(p.z-z)<.16){const n=normale(f.x,f.y,.12);n.y*=.4;b={x:f.x,y:f.y,ty:'fissure',p,n:n.normalize(),roll:0,d:V(0,-1,0),libre:true}}}
  return b}
function prendre(a,h,fc=1){
  a.etat='plante';a.tenu=true;a.h=h;a.fc=fc;a.c.copy(h.p);a.sol=.05;a.tp.copy(a.hp);a.tq.copy(a.hq);a.tr=.1;a.sec=0;h.usee=0;const q=a.tenue=qualite(h,...bassin(),fc);
  note('prise');Jeu.st.prises=(Jeu.st.prises||0)+1;S.prise(h.p,q);hap(a,.3+.4*q,35);Eclats.poudre(h.p,5,.04,.35,.6,.3);
  etiquette(h.p.clone().addScaledVector(h.n,.1).add(V(a.k*.05,.15,0)),`${FORMES[h.ty].nom} ${Math.round(q*100)} %`,h.fragile?'elle sonne creux':h.ty==='fissure'&&fc<.5?'tourne la main, pouce en haut':q<.45?'mal placé pour cette prise':'',q>.6?EAU:q>.38?AMBRE:CORAIL,1.1);
  if(Jeu.etat!=='sol')Jeu.etat='grimpe';rebase();Jeu.lib=0;if(Jeu.st.prises===3)$('#aide').hidden=true}
function lacherMain(a){a.h=null;libere(a)}
function casser(a){const h=a.h;h.cassee=true;if(h.m)h.m.visible=false;S.eboule(h.p);hap(a,1,200);Eclats.pierre(h.p,h.n,16);Eclats.poudre(h.p,14,.08,.6,.9,.5);etiquette(h.p.clone().add(V(0,.12,.12)),'La prise casse !','vérifie les prises sombres',CORAIL);lacherMain(a)}

/* ----- Avant-bras : ils brûlent sur une mauvaise prise ou sur un seul bras, et récupèrent en bas, relâchés ----- */
function fatigue(dt,T){
  const repos=rig.position.y<.05||Jeu.etat==='corde'||Jeu.etat==='sol'||Jeu.etat==='sommet',d=(Jeu.mode==='doux'?.75:1)*facteurPieds(),rp=Vie.repos(),ro=LIEU==='roche';let mini=1;if(P.some(a=>a.etat==='main'&&a.sec)&&T.length)note('secoue',dt);
  if(facile()){for(const a of P){a.force=1;a.bge=0;if(ro&&a.etat==='plante'&&a.tenu)a.tenue=qualite(a.h,...bassin(),a.fc)}return}
  for(const a of P){const av=a.force,tient=a.etat==='plante'&&a.tenu;
    if(ro&&tient)a.tenue=qualite(a.h,...bassin(),a.fc);
    if(repos)a.force+=dt*.5;else if(tient)a.force-=dt*d*Vie.cout(a)*(T.length>1?.3:1)*(ro?.02+.105*(1-a.tenue):.021+.03*(1-a.tenue));
    else a.force+=dt*rp*(.09+(a.hp.y<tete.p.y-.25?.07:0)+.3*a.sec);
    a.force=clamp(a.force);if(!repos)mini=Math.min(mini,a.force);
    a.bge=!repos&&a.force<.34?(.34-a.force)/.34:0;
    if(a.bge&&tient&&(a.trb=(a.trb||0)-dt)<0){a.trb=.09+.4*a.force;hap(a,.2+.5*a.bge,45)}
    if(tient&&av>.3&&a.force<=.3)etiquette(a.c.clone().add(V(a.k*.06,.16,.12)),'Ça brûle',T.length>1?'repose ce bras':'change de main',AMBRE,1.3);
    if(tient&&!repos&&a.force<=0){etiquette(a.c.clone().add(V(0,.14,.12)),'Tes doigts lâchent','ce bras est vidé',CORAIL);S.pied(a.c);hap(a,1,120);ro?lacherMain(a):libere(a);continue}
    if(ro&&tient&&a.h.fragile&&!repos){const u=a.h.usee;a.h.usee+=dt*(T.length>1?.55:1);if(u<.6&&a.h.usee>=.6){S.craque(a.h.p,.8);hap(a,.7,90);Eclats.pierre(a.h.p,a.h.n,4);etiquette(a.h.p.clone().add(V(0,.13,.12)),'Elle bouge !','lâche-la',AMBRE,1)}if(a.h.usee>1.9)casser(a)}}
  if(mini<.55&&(Va.ts=(Va.ts||0)-dt)<0){Va.ts=1.7+mini;S.souffle(1-mini)}}

/* ----- Protections : broches dans la glace, coinceurs dans le rocher ----- */
/* longueur de chute qu'une protection encaisse, en mètres : 5,2 m si elle est parfaite, 2,5 m si elle est douteuse.
   Une chute vaut presque deux fois la distance au-dessus d'elle : au-delà de 2,5 m, même une bonne broche s'arrache. */
const capacite=q=>1+4.2*q;
function protege(g,nom,a,dit){note('prot');Va.coins.push(g);Va.stock--;Jeu.st.coins++;hap(a,.7,60);
  etiquette(V(g.x,g.y+.17,g.p.z+.12),`${nom} ${Math.round(g.q*100)} %`,dit||`tient une chute de ${Math.floor(capacite(g.q))} m`,g.q>.65?EAU:g.q>.42?AMBRE:CORAIL,1.7)}
function poserCoin(f,q,a){const n=normale(f.x,f.y,.1),p=V(f.x,f.y,F(f.x,f.y)).addScaledVector(n,.035),m=new T3.Mesh(coinG,coinMat);m.position.copy(p);m.rotation.set(-.5*(1-q)-.25,0,(1-q)*(h2(f.y*99|0,3)-.5)*3);sc.add(m);S.clac(p);protege({x:f.x,y:f.y,p:p.clone().add(V(0,-.17,.05)),q,m,nom:'Coinceur',fem:''},'Coinceur',a)}
const qualiteBroche=(x,y)=>{const g=glace(x,y);return clamp((g.fin>.5?.2:lerp(1,.36,g.blanc))*(1-.4*g.casse)*(g.nom==='neige dure'?.45:1))};
function poserBroche(c,n,q,a){const m=new T3.Group(),b=new T3.Mesh(brocheG,coinMat),d=new T3.Mesh(degaineG,coinMat);b.quaternion.setFromUnitVectors(V(0,0,1),n);b.position.copy(c).addScaledVector(n,.018);d.position.copy(c).addScaledVector(n,.034);m.add(b,d);sc.add(m);S.clac(c);Eclats.glace(c,n,6,.7);
  protege({x:c.x,y:c.y,p:c.clone().addScaledVector(n,.04).add(V(0,-.21,.01)),q,m,nom:'Broche',fem:'e'},'Broche',a,q<.45?(glace(c.x,c.y).fin>.5?'trop peu de glace ici':'mauvaise glace, elle tiendra mal'):'')}
function viderCoins(){for(const c of Va.coins)sc.remove(c.m);Va.coins.length=0;Va.stock=STOCK[LIEU];Va.cailloux=false;for(const h of prises){h.cassee=false;h.usee=0;if(h.m)h.m.visible=true}for(const a of P){a.coin=false;a.br=null;a.h=null;a.sec=0}}
function cordes(vis){for(const s of segs)s.visible=false;Va.pied.visible=Jeu.etat!=='sommet'&&!Jeu.glacier;Va.baud.visible=vis;jambes(vis);if(!vis)return;Va.baud.position.copy(cote(0,-.7,.03)).add(tete.p);Va.baud.rotation.y=Jeu.cap;for(const l in Va.rack){Va.rack[l].visible=l===LIEU;Va.rack[l].count=Math.max(0,Va.stock-P.filter(a=>a.coin||a.br).length)}const L=[...(Jeu.glacier?[]:[Va.base]),...[...Va.coins].sort((a,b)=>a.y-b.y).map(c=>c.p),cote(0,-.755,-.115).add(tete.p)];for(let i=1;i<L.length;i++){segs[i].visible=true;tendre(segs[i],L[i-1],L[i])}}

/* ----- Chute : on tombe sous la protection d'à peu près la corde donnée au-dessus. Trop long, elle s'arrache, freine un peu, et la suivante prend le choc ----- */
const triees=()=>[...Va.coins].sort((a,b)=>b.y-a.y);
function plan(){const hip=rig.position.y+.95,L=[];let len=0,px=V(tete.p.x,hip,Math.min(tete.p.z,F(clamp(tete.p.x,-2.5,2.5),hip)+.35));
  triees().forEach((g,i)=>{len+=px.distanceTo(g.p);px=g.p;L.push({g,t:Math.min(hip-.3,g.p.y-(i?.6+.35*len:.1+.78*len))})});
  let av=hip,reste=0;for(const n of L){n.D=av-n.t+reste;av=n.t;reste=.3*n.D}
  if(facile())return{hip,L:[{g:null,t:Math.max(hip-2,L[0]?.t??-9),D:0}]};return{hip,L}}
function risque(){const{hip,L}=plan();let arr=0;for(const n of L){if(n.t<.95)break;if(!n.g||n.D<=capacite(n.g.q))return{d:hip-n.t,sol:false,arr};arr++}return{d:hip-.95,sol:true,arr}}
function lancerChute(){const y=rig.position.y,r=risque();Object.assign(Jeu,{etat:'chute',vy:0,y0:y,el:null,pl:plan(),perdues:0});Jeu.h0=Jeu.pl.hip;if(y>1.1){Jeu.st.chutes++;S.chute(Math.sqrt(2*Math.max(.3,r.d)/9.8))}}
function voler(dt){const p=rig.position;Jeu.vy=Math.min(14,Jeu.vy+9.8*dt);p.y-=Jeu.vy*dt;tv.copy(tete.l).applyQuaternion(rig.quaternion).add(p);const e=tv.z-F(clamp(tv.x,-2.6,2.6),tv.y);if(Jeu.vr||e<.6)p.z+=e<.6?(.6-e)*Math.min(1,dt*16):dt*.15;
  const hip=p.y+.95,n=Jeu.pl.L[0];
  if(n&&n.t>=.95&&hip<=n.t){const D=Jeu.h0-n.t;Jeu.pl.L.shift();
    if(n.g&&n.D>capacite(n.g.q)){const g=n.g;sc.remove(g.m);Va.coins.splice(Va.coins.indexOf(g),1);Jeu.perdues++;Jeu.vy*=.5;S.arrache(g.p);for(const a of P)hap(a,1,130);LIEU==='glace'?Eclats.plaque(g.p,V(0,0,1),.1):Eclats.pierre(g.p,V(0,0,1),10);Eclats.feu(g.p,V(0,0,1),7);
      etiquette(tete.p.clone().add(V(-.05,-.55,-.5)),`${g.nom} arraché${g.fem} !`,g.q<.5?`${g.fem?'elle':'il'} tenait mal`:`${fr(D)} m, c'est trop pour ${g.fem?'elle':'lui'}`,CORAIL,1.6)}
    else{p.y=Math.max(0,n.t-.95);Jeu.etat='corde';Jeu.el={y:p.y,x:0,v:Math.min(4.6,Jeu.vy)};Jeu.st.vol=Math.max(Jeu.st.vol,D);S.corde();for(const a of P)hap(a,1,260);if(D>3)Vie.blesser(.05*(D-2),Math.random()<.5?0:1);if(n.g)Eclats.poudre(n.g.p,8,.05,.6,.7,.5);
      etiquette(tete.p.clone().add(V(0,-.32,-.5)),`Retenu ! ${fr(D)} m`,!n.g?'en facile, la corde tient toujours':Jeu.perdues?`${Jeu.perdues} arraché${n.g.fem}${Jeu.perdues>1?'s':''}, ${n.g.fem?'celle-ci':'celui-ci'} a tenu`:`${n.g.fem?'ta broche':'ton coinceur'} a tenu`,EAU,2.4)}rebase()}
  if(p.y<=0&&Jeu.etat==='chute'){const D=Jeu.y0;p.y=0;Jeu.etat='sol';rebase();if(D>1.1){S.impact();for(const a of P)hap(a,1,300)}S.neige(p);if(D>1.8){Vie.blesser(Math.min(.55,.07*D),Math.random()<.5?0:1);Jeu.st.vol=Math.max(Jeu.st.vol,D);uA.value=1;fondu(0,1.1);etiquette(V(tete.p.x,tete.l.y-.05,tete.p.z-.5),'Jusqu\u2019en bas !',Jeu.perdues?`${Jeu.perdues} protection${Jeu.perdues>1?'s':''} arrachée${Jeu.perdues>1?'s':''}`:'aucune protection au-dessus du sol',CORAIL,3);if(hard())wait(1.6).then(async()=>{if(Jeu.etat!=='sol'||rig.position.y>.1)return;await fondu(1,.4);depart();etiquette(tete.p.clone().add(V(0,0,-.5)),'Une seule vie','la montée repart de zéro',AMBRE,2.6);fondu(0,.7)})}}}
/* la corde est élastique : on descend encore un peu, on remonte, on s'arrête */
function balancer(dt){const e=Jeu.el,w=5.4;if(tenus().length){Jeu.el=null;return}e.v+=(-w*w*e.x-2*.42*w*e.v)*dt;e.x+=e.v*dt;rig.position.y=Math.max(0,e.y-e.x);if(Math.abs(e.v)<.04&&Math.abs(e.x)<.012)Jeu.el=null}

/* ----- Visser une broche dans le casque : on la prend à la taille, on appuie la pointe sur la glace -----
   Gâchette avec le piolet en main ; ou, main libre (piolet laissé planté), en serrant la poignée comme pour tout le reste. */
const axe=V();
function broches(a,dt){
  const libreM=a.etat==='plante',serre=libreM&&a.b.serre&&!a.pb.serre,on=a.b.gach||!!a.br?.poing,app=a.b.gach&&!a.pb.gach||serre,ceint=Jeu.vr&&aLaTaille(a);
  if(!a.br){if(!Jeu.vr||!app||!ceint)return false;if(!Va.stock){etiquette(tete.p.clone().add(V(0,-.25,-.45)),'Plus de broche','',AMBRE,1);return false}a.br={v:0,c:null,d:V(),neuf:true,poing:serre};S.clic();hap(a,.4,40);return true}
  if(!Jeu.vr)return true;const b=a.br;if(b.poing&&!a.b.serre){a.br=null;S.clic();hap(a,.2,25);return true}axe.set(0,-.12,-1).normalize().applyQuaternion(a.hq);
  if(!b.c){b.d.copy(axe);const x=a.hp.x+axe.x*.2,y=a.hp.y+axe.y*.2,z=a.hp.z+axe.z*.2;
    if(app&&ceint&&!b.neuf){a.br=null;S.clic();return true}b.neuf=false;
    if(on&&Math.abs(x)<2.7&&y>.15&&y<HAUT+.8&&z-F(x,y)<.04){b.c=V(x,y,F(x,y));b.n=normaleCoup(x,y);b.q0=a.hq.clone();b.s=0;S.ting(b.c)}}
  else if(!on||a.hp.distanceTo(tv.copy(b.c).addScaledVector(b.d,-.2*(1-b.v)))>.34){b.c=null;b.v=0}
  else{tmpQ.copy(b.q0).invert().multiply(a.hq);const roul=Math.abs(2*Math.atan2(tmpQ.z,tmpQ.w));b.q0.copy(a.hq);const dx=Jeu.mode==='doux';b.v+=dt*(dx?.75:.28)+(roul>3?0:roul)/(dx?14:9);b.s-=dt;if(b.s<0){b.s=.11;S.visse(b.c);hap(a,.3,30);Eclats.glace(b.c,b.n,1,.5)}
    if(b.v>=1){const an=Math.acos(clamp(-b.d.dot(b.n),-1,1))*DEG;poserBroche(b.c,b.n,qualiteBroche(b.c.x,b.c.y)*lerp(1,.3,ss(18,55,an)),a);a.br=null;a.arme=false}}
  return true}
function voirBroche(a){a.bm.visible=!!a.br&&Jeu.etat!=='menu';if(!a.br)return;const b=a.br,d=b.d;if(b.c)a.bm.position.copy(b.c).addScaledVector(d,-.172*(1-b.v)-.018);else a.bm.position.copy(a.hp).addScaledVector(d,.045);a.bm.quaternion.setFromUnitVectors(V(0,0,-1),d);if(b.c)a.bm.rotateZ(b.v*22)}
async function tombeCailloux(){Va.cailloux=true;const x=clamp(tete.p.x+.85,-1.8,1.9),p=V(x,HAUT+.2,F(x,HAUT)+.1);S.eboule(p,1);etiquette(tete.p.clone().add(V(.1,.22,-.5)),'Caillou !','colle-toi au rocher',AMBRE,1.3);await wait(.35);for(let i=0;i<7;i++){Eclats.pierre(V(x+rnd(-.25,.25),HAUT+.1,F(x,HAUT-.2)+.12),V(0,0,.5),2,3.2);await wait(.09)}await wait(1);S.eboule(V(x,.2,1),.7)}

/* ----- Mains : casque ----- */
const dgt=V(),pau=V();
function mainsNues(dt){
  for(const a of P){
    if(Jeu.vr){a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.mapM);
      dgt.set(0,1,0).applyQuaternion(a.hq);pau.set(0,0,-1).applyQuaternion(a.hq);a.pp.copy(a.hp).addScaledVector(dgt,.055).addScaledVector(pau,.025);
      const occ=Sac.main(a,dt);if(occ&&a.coin){a.coin=false}
      const v=a.hl.distanceTo(a.lp)/Math.max(dt,.004);a.lp.copy(a.hl);a.vp=damp(a.vp,v,9,dt);a.sec=a.etat==='main'&&a.vp>1.1?1:0;
      const on=a.b.gach||a.b.serre,av=a.pb.gach||a.pb.serre,appui=on&&!av,relache=!on&&av,auto=M().auto,R0=auto?.17:.14;
      if(joue()&&!Jeu.intro&&!occ){
        if(a.etat==='plante'){if(auto?appui:!on)lacherMain(a)}
        else{
          const ceint=aLaTaille(a);
          if(a.coin){const f=fissure(a.pp.x,a.pp.y),pres=f.d<.12&&a.pp.z-F(f.x,f.y)<.17;if(pres&&!a.pr)hap(a,.25,25);a.pr=pres;
            if(auto?appui:relache){if(pres){const an=Math.acos(clamp(dgt.dot(V(0,.45,-.9).normalize()),-1,1))*DEG;poserCoin(f,lerp(1,.3,ss(22,75,an)),a);a.coin=false}else if(ceint||!auto){a.coin=false;S.clic()}}}
          else if(appui&&ceint){if(Va.stock>0){a.coin=true;S.clic();hap(a,.4,40)}else etiquette(tete.p.clone().add(V(0,-.25,-.45)),'Plus de coinceur','',AMBRE,1)}
          else{const h=trouver(a.pp.x,a.pp.y,a.pp.z,R0);if(h&&h!==a.vu&&!h.libre)hap(a,.14,14);a.vu=h;if(h&&appui)prendre(a,h,h.ty==='fissure'?ss(.4,.8,Math.abs(pau.x)):1)}}}}
    /* image de la main */
    let p=a.hp,q=a.hq;if(a.etat==='plante'&&a.h){if(!a.gp){a.gp=V();a.gq=Q()}poseMain(a.h,a.k,a.gp,a.gq);p=a.gp;q=a.gq}
    a.p.copy(p);a.q.copy(q);if(a.tr>0){a.tr-=dt;const k=doux(clamp(1-a.tr/.12));a.p.lerpVectors(a.tp,p,k);a.q.copy(a.tq).slerp(q,k)}
    if(a.bge&&a.etat==='plante'){const j=.0032*a.bge;a.p.x+=rnd(-j,j);a.p.y+=rnd(-j,j)}
    imageMain(a,dt,a.etat==='plante'||a.coin||a.oc||a.mar?1:0);
    a.cm.visible=a.coin&&Jeu.etat!=='menu';if(a.coin){a.cm.position.set(0,.085,-.03).applyQuaternion(a.q).add(a.p);a.cm.quaternion.copy(a.q)}
  }
}
function imageMain(a,dt,ferme){a.mains.forEach((m,i)=>{m.visible=i===ferme&&Jeu.etat!=='menu';m.position.copy(a.p);m.quaternion.copy(a.q)});
  const po=t0.set(0,-.05,.01).applyQuaternion(a.q).add(a.p),ep=t1.set(a.k*.2,-.3,.03).applyQuaternion(rig.quaternion).add(tete.p);ep.lerp(po,.45);ep.y-=.27;ep.add(tv.copy(cote(a.k*.09,0,0)));a.bras.position.copy(po);a.bras.lookAt(ep)}

/* ----- Mains : souris ou doigt ----- */
const rq=[repere(V(-.12,.75,-.6),V(.75,-.1,-.5)),repere(V(.12,.75,-.6),V(-.75,-.1,-.5))];
function platRoche(dt){
  for(const a of P){const w=a.vise;pb.set(a.k*.25,-.4,-.52).applyQuaternion(tete.w).add(tete.p);qb.copy(tete.w).multiply(rq[a.i]);
    if(a.sec){pb.y-=.16+.03*Math.sin(now*22);pb.x+=.02*Math.sin(now*19)}
    if(w){w.t+=dt;if(w.h){poseMain(w.h,a.k,pa,qa);const k=doux(clamp(w.t/.2));a.hp.lerpVectors(w.p0,pa,k);a.hp.z+=Math.sin(k*Math.PI)*.07;a.hq.copy(w.q0).slerp(qa,k);if(k>=1){a.vise=null;prendre(a,w.h);hisseR()}}
      else{const f=w.f,n=normale(f.x,f.y,.1);repere(V(0,.45,-.9),V(-a.k*.5,-.6,-.3),qa);pa.set(f.x,f.y-.02,F(f.x,f.y)).addScaledVector(n,.13);const k=doux(clamp(w.t/.35));a.hp.lerpVectors(w.p0,pa,k);a.hq.copy(w.q0).slerp(qa,k);if(w.t>.95){a.vise=null;a.coin=false;poserCoin(f,w.q,a)}}
      continue}
    if(a.etat==='plante')continue;const k=1-Math.exp(-9*dt);a.hp.lerp(pb,k);a.hq.slerp(qb,k)}}
function hisseR(){const T=tenus().filter(a=>a.h);if(!T.length)return;const L=T.map(a=>a.h.y),y0=rig.position.y,x0=rig.position.x,haut=Math.max(...L),bas=Math.min(...L);let y1=haut-1.96+(T.find(a=>a.h.y===haut).h.ty==='inversee'?.5:0);y1=clamp(y1,Math.max(0,haut-2.35),bas-.55);
  const x1=clamp(T.reduce((s,a)=>s+a.h.x,0)/T.length*.92,-1.75,1.75),n=Jeu.nh=(Jeu.nh||0)+1;wait(.05).then(()=>tween(.55,k=>{if(Jeu.nh!==n||!['sol','grimpe'].includes(Jeu.etat)||!tenus().length)return;rig.position.y=lerp(y0,y1,k);rig.position.x=lerp(x0,x1,k);if(rig.position.y>.03&&Jeu.etat==='sol')Jeu.etat='grimpe'},doux))}
function viserPrise(c,sx,sy){
  /* la prise la plus proche du clic à l'écran, sinon un point de la fissure */
  let h=null,bd=Math.max(34,innerHeight*.065);for(const p of prises){if(p.cassee||Math.abs(p.y-tete.p.y)>1.3||Math.abs(p.x-tete.p.x)>1.3)continue;tv.copy(p.p).addScaledVector(p.n,.05).project(cam);if(tv.z>1)continue;const d=Math.hypot((tv.x+1)/2*innerWidth-sx,(1-tv.y)/2*innerHeight-sy)*(p.ty==='fissure'?1.25:1);if(d<bd){bd=d;h=p}}
  h=h||trouver(c.x,c.y,undefined,.13);const dit=(a,b)=>etiquette(c.clone().add(V(0,.1,.12)),a,b,AMBRE,.9);if(!h)return dit('Pas de prise','vise un relief ou la fissure');
  const dy=h.y-tete.p.y,dx=h.x-tete.p.x;if(dy>.86||dy<-.95||Math.abs(dx)>.95)return dit('Hors de portée',dy>0?'monte d\u2019abord le corps':'choisis plus près');
  if(P.some(a=>a.h===h||a.vise?.h===h))return;
  const L=P.filter(a=>a.etat==='main'&&!a.vise);let a=L.length===2?P[dx<0?0:1]:L[0];if(!a){const T=P.filter(a=>a.etat==='plante'&&!a.vise);if(T.length<2)return;a=Math.abs(T[0].h.y-T[1].h.y)>.12?(T[0].h.y<T[1].h.y?T[0]:T[1]):T[0].h.x>T[1].h.x===h.x>tete.p.x?T[0]:T[1];lacherMain(a)}
  a.sec=0;a.vise={h,t:0,p0:a.hp.clone(),q0:a.hq.clone()}}
function reposer(){ /* relâche le bras le plus fatigué et le secoue */
  if(!joue()||rig.position.y<.05)return;const T=tenus();if(T.length<2){const L=P.find(a=>a.etat==='main');if(L)L.sec=1;return}const a=T[0].force<T[1].force?T[0]:T[1];if(LIEU==='roche')lacherMain(a);else degager(a);a.sec=1}
function coincer(){if(!joue()||geste||P.some(a=>a.vise))return;const dit=(a,b)=>etiquette(tete.p.clone().add(V(0,-.12,-.6)),a,b,AMBRE,1.2);if(!Va.stock)return dit(LIEU==='roche'?'Plus de coinceur':'Plus de broche','');
  if(LIEU==='glace'){ /* le meilleur endroit à portée de main, loin des autres broches */
    let b=null;for(let i=0;i<220;i++){const x=clamp(tete.p.x+rnd(-.6,.6),-2,2),y=Math.max(.7,tete.p.y+rnd(-.35,.5));if(y>HAUT-.1||Va.coins.some(c=>Math.hypot(c.x-x,c.y-y)<.4))continue;const q=qualiteBroche(x,y),s=q+(y-tete.p.y)*.25-Math.abs(x-tete.p.x)*.15;if(!b||s>b.s)b={x,y,q,s}}
    if(!b)return dit('Trop près de l\u2019autre','monte encore un peu');
    let a=P.find(a=>a.etat==='main');if(!a){a=P[0].c.y<P[1].c.y?P[0]:P[1];degager(a)}const c=V(b.x,b.y,F(b.x,b.y)),n=normaleCoup(b.x,b.y);a.sec=0;a.vise={br:1,c,n,q:b.q*rnd(.9,1),t:0,s:0,p0:a.hp.clone(),q0:a.hq.clone()};a.br={v:0,c:null,d:n.clone().negate()};S.clic();return}
  let b=null;for(let y=tete.p.y-.45;y<tete.p.y+.62;y+=.07){const f=fissure(tete.p.x,y);if(Math.abs(f.x-tete.p.x)<.85&&f.y>tete.p.y-.5&&f.y<tete.p.y+.65&&!Va.coins.some(c=>Math.hypot(c.x-f.x,c.y-f.y)<.3)){const s=f.y-Math.abs(f.x-tete.p.x)*.6;if(!b||s>b.s)b={...f,s}}}
  if(!b)return dit('Pas de fissure ici','rapproche-toi de la ligne noire');
  let a=P.find(a=>a.etat==='main');if(!a){const T=tenus();if(T.length<2)return;const v=P[b.x<tete.p.x?0:1];a=v.etat==='plante'?v:T[0];lacherMain(a)}
  a.sec=0;a.coin=true;a.vise={f:b,t:0,q:.62+.38*Math.random()**.7,p0:a.hp.clone(),q0:a.hq.clone()}}

/* ----- Passage d'un mur à l'autre ----- */
async function changerMur(l){if(l===lieu())return;if(Jeu.glacier&&Jeu.etat!=='menu')Jeu.etat='sol';Jeu.aventure=l==='aventure';Jeu.tempete=l==='bivouac';memo.ecrire({parcours:l});reparer();Traces.vide();if(l==='roche'||Jeu.tempete||Jeu.aventure)falaise.faire(sc);if(l==='glacier'||Jeu.aventure)Glacier.faire(sc);
  Jeu.glacier=l==='glacier'||Jeu.aventure;LIEU=l==='roche'||Jeu.tempete?'roche':'glace';Tente.annuler();viderCoins();if(Glacier.pret){Jeu.aventure?Glacier.o.set(0,-YM,-ZM):Glacier.o.set(0,0,0);Glacier.poser0()}appliquerMur()}
function appliquerMur(){const r=LIEU==='roche';Va.base.set(.98,.5,F(.98,.5)+.09);Va.pied.position.set(.98,.56,F(.98,.56)+.02);mur.m.visible=!r;Vide.voir(LIEU);if(falaise.g)falaise.g.visible=r;Decor.stalac.visible=Decor.glacon.visible=!r;for(const a of P){a.g.visible=a.gant.visible=!r;a.mains.forEach(m=>m.visible=false);a.cm.visible=a.bm.visible=false}for(const b of bottes)b.m.geometry=r?botteR:botteG;Traces.m.visible=!r;Glacier.voir()}
