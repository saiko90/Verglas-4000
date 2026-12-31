/* ===================== Varappe : mains nues, avant-bras, coinceurs, chutes en tête ===================== */
/* « coins » = les protections posées, broches à glace ou coinceurs. On grimpe seul : la corde part d'un relais au pied du mur. */
const STOCK={glace:10,roche:10};                                             /* ce que le baudrier peut porter */
/* le matériel compte : tant de mètres de corde depuis le dernier relais, tant de broches ou de coinceurs. Au-delà, il faut réfléchir */
const REGLES={facile:{corde:60,glace:10,roche:10},normal:{corde:13,glace:5,roche:5},hardcore:{corde:10.5,glace:3,roche:3}};
const regle=()=>REGLES[Jeu.niv]||REGLES.normal,dot=()=>regle()[LIEU];
/* camp : la dernière vire atteinte, d'où l'on repart après un malaise ; vus : les vires déjà atteintes */
const Va={coins:[],stock:STOCK.glace,base:V(.98,.5,0),camp:'pied',ou:'pied',vus:new Set(),par:[],tir:0,love:null};
const coinG=geoCoinceur(),coinMat=matDecor({brille:true}),mainMat=matDecor({lampe:true});
const brocheG=geoBroche(),degaineG=geoDegaine();
Va.pied=new T3.Mesh(geoRelais(),coinMat);Va.pied.frustumCulled=false;sc.add(Va.pied);
/* baudrier : on voit à sa taille ce qu'il reste à poser, et où tendre la main */
Va.baud=new T3.Group();sc.add(Va.baud);
{const sp=new T3.SphereGeometry(1,14,10),L=[[sp,0x2f6072,M4([0,.03,.016],[0,0,0],[.154,.185,.098])],[sp,0x22303a,M4([0,-.055,.004],[0,0,0],[.173,.122,.136])],[sp,0xe8641e,M4([0,.150,-.030],[.5,0,0],[.055,.052,.034])],[new T3.TorusGeometry(.16,.017,8,30),0x22303a,M4([0,0,0],[Math.PI/2,0,0],[1.06,.82,1.5])],[new T3.BoxGeometry(.05,.05,.02),0x8b969e,M4([.05,0,-.135])],[new T3.TorusGeometry(.026,.007,7,14),0xe8641e,M4([0,-.035,-.142],[0,1.57,0],[1,1.3,1])]];for(const k of[-1,1])L.push([new T3.TorusGeometry(.05,.005,6,16,Math.PI),0xf0b429,M4([k*.178,-.012,0],[Math.PI,Math.PI/2,0],[1.3,.7,1])]);
 const m=new T3.Mesh(fusion(L),matDecor());m.frustumCulled=false;Va.baud.add(m);
 Va.rack={};for(const[l,g,r]of[['glace',brocheG,[-Math.PI/2,0,0]],['roche',coinG,[0,0,0]]]){const n=STOCK[l],i=new T3.InstancedMesh(g,coinMat,n);i.frustumCulled=false;for(let j=0;j<n;j++){const k=j%2?1:-1,z=-.055+Math.floor(j/2)*.036;i.setMatrixAt(j,M4([k*.186,-.05,z],[r[0],0,k*.12]))}Va.rack[l]=i;Va.baud.add(i)}}
/* jambes : hanche, genou, cheville. Longueurs d'un adulte, à l'échelle de la taille mesurée quand on joue debout : debout, elles sont droites */
const membre=(R,n=14)=>{const g=new T3.CylinderGeometry(1,1,1,n,R.length-1,true),p=g.attributes.position,C=[],c=new T3.Color(),m=R.length-1;for(let i=0;i<p.count;i++){const j=Math.round((.5-p.getY(i))*m),[y,r,k]=R[m-j];p.setXYZ(i,p.getX(i)*r,y,p.getZ(i)*r);c.set(k);C.push(c.r,c.g,c.b)}g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.computeVertexNormals();return g};
const PAN=0x26343f,GUE=0x2f4c5b,cuisseG=membre([[-.06,.070,PAN],[0,.090,PAN],[.18,.091,PAN],[.5,.080,PAN],[.8,.070,PAN],[1,.066,PAN]]),tibiaG=membre([[0,.056,GUE],[.03,.060,GUE],[.05,.0585,0xe8641e],[.09,.0585,0xe8641e],[.11,.061,GUE],[.34,.070,GUE],[.60,.071,GUE],[.625,.074,GUE],[.64,.066,PAN],[.8,.065,PAN],[1,.063,PAN]]),genouG=fusion([[new T3.SphereGeometry(.0675,12,9),PAN]]);
Va.jambes=[0,1].map(()=>[cuisseG,tibiaG,genouG].map(g=>{const m=new T3.Mesh(g,mainMat);m.frustumCulled=false;sc.add(m);return m}));
const taille1=()=>Jeu.vr&&!Pos.assis&&Pos.h?clamp(Pos.h/1.66,.84,1.2):1;
function jambes(vis){const s=taille1(),A=.42*s,B=.40*s;Va.gen=lerp(Va.gen??1,['marche','sol','sommet'].includes(Jeu.etat)?1:0,.08);Va.jambes.forEach((J,i)=>{for(const m of J)m.visible=vis;if(!vis)return;const k=i?1:-1,b=bottes[i],h=cote(k*.086,-.69*s,.075).add(tete.d),c=V(0,.115,.045).applyQuaternion(b.m.quaternion).add(b.p),d=c.clone().sub(h),l=d.length(),x=clamp((A*A-B*B+l*l)/(2*l),.05,l),y=Math.sqrt(Math.max(0,A*A-x*x)),v=cote(lerp(k*.88,k*.16,Va.gen),lerp(.12,0,Va.gen),lerp(-.25,-1,Va.gen));v.addScaledVector(d,-v.dot(d)/(l*l)).normalize();const g=h.clone().addScaledVector(d,x/l).addScaledVector(v,y);
  tendre(J[0],h,g);tendre(J[1],c,g);J[2].position.copy(g)})}
const segs=[...Array(17)].map(()=>{const m=cordeM();m.visible=false;return m});
for(const a of P){a.cm=new T3.Mesh(coinG,coinMat);a.cm.visible=false;a.cm.frustumCulled=false;sc.add(a.cm);
  a.mapM=a.w0q.clone().multiply(QX.clone().invert());a.bm=new T3.Mesh(brocheG,coinMat);a.bm.visible=false;a.bm.frustumCulled=false;sc.add(a.bm);a.br=null;a.coin=false;a.h=null;a.sec=0;a.pp=V();a.lp=V();a.vp=0}
Object.assign(S,{
  prise(p,q){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.05,.55,900+500*q,.9);this.br(o,t+.02,.13,.16,3300,1.2);this.to(o,t,.07,.3*q+.1,150,80)},
  clac(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(const[u,f]of[[0,1700],[.07,2300],[.21,3100],[.25,2500]]){this.br(o,t+u,.03,.45,f,2.2);this.to(o,t+u,.06,.12,f*1.3)}},
  pied(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.11,.26,1300+rnd(500),1.1,'bandpass',800)},
  souffle(k){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime,x=this.x;for(const[u,d,f,v]of[[0,.5,1500,.05],[.62,.75,900,.085]]){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;g.gain.setValueAtTime(.0001,t+u);g.gain.linearRampToValueAtTime(v*(.5+k),t+u+d*.35);g.gain.linearRampToValueAtTime(.0001,t+u+d);s.connect(b).connect(g).connect(o);s.start(t+u,Math.random());s.stop(t+u+d)}},
  eboule(p,k=1){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.25,.9*k,420,.7,'lowpass');for(let i=0;i<9;i++){const u=t+rnd(.8*k);this.br(o,u,.05+rnd(.05),.4,700+rnd(1100),1.5);this.to(o,u,.06,.16,190+rnd(120),90)}}});

/* assis, les cuisses gênent : la zone est un peu plus haute, plus en avant et plus large */
const aLaTaille=a=>Pos.assis?a.hp.distanceTo(cote(a.k*.22,-.6,-.07).add(tete.d))<.29:a.hp.distanceTo(cote(a.k*.2,-.68,.02).add(tete.d))<.25;
const bassin=()=>[tete.p.x,tete.p.y-.6];
function trouver(x,y,z,r){ /* prise la plus proche, ou n'importe quel point d'une fissure */
  let b=null,bd=r;for(const h of prises){if(h.cassee)continue;const d=Math.hypot(h.x-x,h.y-y,(h.p.z-z)*(z===undefined?0:.8)||0);if(d<bd){bd=d;b=h}}
  const f=fissure(x,y);if(f.z==='g'&&!facile()){if(!b&&f.d<r*.72)Va.glace=now;return b}if(f.d<Math.min(bd,r*.72)){const p=V(f.x,f.y,F(f.x,f.y));if(z===undefined||Math.abs(p.z-z)<.16){const n=normale(f.x,f.y,.12);n.y*=.4;b={x:f.x,y:f.y,ty:'fissure',z:f.z,tx:f.tx,fy:f.ty,p,n:n.normalize(),roll:0,d:V(0,-1,0),libre:true}}}
  if(LIEU==='roche'&&z!==undefined)for(const c of Va.coins){if(!c.m)continue;const d=Math.hypot(c.p.x-x,c.p.y-.01-y,(c.p.z-z)*.8)*1.15;if(d<Math.min(bd,.115)){bd=d;b={x:c.p.x,y:c.p.y,ty:'coin',p:c.p.clone(),n:V(0,0,1),roll:0,d:V(0,-1,0),libre:true,coin:c}}}
  return b}
function prendre(a,h,fc=1){
  a.etat='plante';a.tenu=true;a.h=h;a.fc=fc;a.ver=facile()||h.ty==='corde'||h.ty==='coin'||Jeu.etat==='corde'||auSol()&&rig.position.y<solSous(tete.p.x,rig.position.y)+.02?1:0;a.gl=0;a.c.copy(h.p);a.sol=.05;a.tp.copy(a.hp);a.tq.copy(a.hq);a.tr=.1;a.sec=0;h.usee=0;const q=a.tenue=qualite(h,...bassin(),fc);
  note(h.ty==='corde'?'corde':'prise');if(VOIE[h.voie]?.n&&!Va.par.includes(h.voie))Va.par.push(h.voie);Jeu.st.prises=(Jeu.st.prises||0)+1;S.prise(h.p,q);hap(a,.3+.4*q,35);if(h.vx&&!h.fragile){h.mien=Math.min(.9,(h.mien||.56)+.09);falaise.craie(h)}Eclats.poudre(h.p,5,.04,.35,.6,.3);
  if(h.ty==='coin')etiquette(h.p.clone().add(V(a.k*.05,.13,.1)),`Coinceur ${Math.round(h.coin.q*100)} %`,h.coin.q<.45?'il risque de lâcher si tu t\u2019y pends':'tire-le vers toi pour le récupérer',h.coin.q<.45?CORAIL:EAU,1.5);else etiquette(h.p.clone().addScaledVector(h.n,.1).add(V(a.k*.05,.15,0)),`${h.ty==='fissure'?FENTE[h.z||'m'].nom:FORMES[h.ty].nom} ${Math.round(q*100)} %`,h.fragile?'elle sonne creux':h.ty==='fissure'&&h.z==='l'&&!facile()?'ta main flotte dedans':h.ty==='fissure'&&fc<.5?(Math.abs(h.tx||0)>.7?'tourne la main, paume en bas':'tourne la main, pouce en haut'):q<.45?'mal placé pour cette prise':'',q>.6?EAU:q>.38?AMBRE:CORAIL,1.1);
  if(Jeu.etat!=='sol')Jeu.etat='grimpe';rebase();Jeu.lib=0;a.g0=a.hl.clone();if(Jeu.st.prises===3)$('#aide').hidden=true}
function lacherMain(a){a.h=null;libere(a)}
/* la corde tendue au-dessus de soi : on peut l'attraper et se hisser, main sur main */
Va.ancre=()=>{const c=Va.coins;return c.length?c[c.length-1].p:Va.base};
/* le fil de la corde, de la dernière protection au baudrier : elle plie sur le bord des vires au lieu de traverser la pierre */
Va.fil=function(){const A=this.ancre(),B=cote(0,-.755,-.115).add(tete.p),L=[A];if(LIEU==='roche')for(let i=PLATS.length-1;i>0;i--){const p=PLATS[i];if(p.y>A.y-.05||p.y<B.y+.12)continue;const x=lerp(A.x,B.x,(A.y-p.y)/(A.y-B.y));if(x>p.x0-.2&&x<p.x1+.2)L.push(V(x,p.y+.025,F(clamp(x,p.x0,p.x1),p.y-.14)+.07))}L.push(B);return L};
Va.brin=function(q,r){if(LIEU!=='roche'||!joue()||Jeu.etat==='sol')return null;const L=this.fil(),n=L.length-1,B=L[n];if(L[0].y<B.y+.35)return null;let b=null,bd=r;for(let i=0;i<n;i++){const d=L[i].clone().sub(L[i+1]),l=d.length();if(l<.05)continue;d.divideScalar(l);const k=clamp(q.clone().sub(L[i+1]).dot(d),i===n-1?.12:0,l-(i?0:.02)),p=L[i+1].clone().addScaledVector(d,k),e=p.distanceTo(q);if(e<bd){bd=e;b=p}}
  return b&&{x:b.x,y:b.y,ty:'corde',p:b,n:V(0,0,1),roll:0,d:V(0,-1,0),libre:true}};
function casser(a){const h=a.h;h.cassee=true;falaise.peindre(h,'absente');S.eboule(h.p);hap(a,1,200);Eclats.pierre(h.p,h.n,16);Eclats.poudre(h.p,14,.08,.6,.9,.5);etiquette(h.p.clone().add(V(0,.12,.12)),'La prise casse !','les prises craquelées ne tiennent pas',CORAIL);Cause.noter('casse',a);lacherMain(a)}

/* ----- Le déclic ----- une prise n'est sûre qu'une fois verrouillée : les doigts se placent, puis la manette tape un petit coup.
   Lâcher l'autre main avant ce coup, c'est glisser ; un bac pardonne, une réglette ou un plat, non. Durées en secondes ; un bras fatigué ou gelé va moins vite, et un grimpeur essoufflé aussi. */
const CALE={bac:.20,reglette:.36,plat:.50,fissure:.36,inversee:.42},CALEF={m:1,d:1.5,l:1.7,g:1};
function verrou(dt,T){const haut=rig.position.y>solSous(tete.p.x,rig.position.y)+.06,seul=T.length===1&&haut&&!Jeu.retab,V0=Meteo.raf>(hard()?.62:.8)||Dangers.vent>.6;
  for(const a of T){if(!a.h||a.h.ty==='corde')continue;if(a.h.ty==='coin'){Va.peser(a,dt,seul);continue}
    if(a.ver<1){const d=CALE[a.h.ty]*(a.h.ty==='fissure'?CALEF[a.h.z||'m']*(a.fc<.5?1.8:1):1)*(hard()?1.35:1)*(1.45-.45*a.force)*(1+.5*ss(.45,.1,Vie.ch))*(1+1.3*(Jeu.ess||0))*(Jeu.vr?1:.75);a.ver=Math.min(1,a.ver+dt/d*(seul?hard()?.5:.65:1));if((a.vb=(a.vb||0)-dt)<0){a.vb=.05;hap(a,.08+.16*a.ver,14)}
      if(a.ver>=1){a.gl=0;note('verrou');hap(a,.62,28);S.verrou(a.h.p);Eclats.poudre(a.h.p,3,.03,.25,.5,.25)}}
    /* tout le poids sur une main mal calée, ou surprise par une rafale : elle glisse */
    const mal=seul&&(a.ver<1||V0&&(a.tenue<(hard()?.62:.54)||a.force<.35));
    if(mal){a.gl=(a.gl||0)+dt*(a.ver<1?1:.55);const y=Math.min(.12*dt,Math.max(0,rig.position.y-solSous(tete.p.x,rig.position.y)));rig.position.y-=y;for(const b of P)b.r0.y-=y;if((a.vb2=(a.vb2||0)-dt)<0){a.vb2=.06;hap(a,.45,30);S.frotte()}
      if(a.gl>(hard()?.15:.34)&&Jeu.vr||a.gl>.6){const r=a.ver<1;note('glissade');Jeu.st.gliss=(Jeu.st.gliss||0)+1;a.force=clamp(a.force-.10);S.glisse(a.h.p);hap(a,1,160);Eclats.poudre(a.h.p,8,.05,.5,.7,.4);etiquette(a.h.p.clone().add(V(0,.14,.1)),r?'Ta main glisse !':'La rafale t\u2019arrache !',r?'garde l\u2019autre main jusqu\u2019au déclic':'à deux mains quand ça souffle',CORAIL,2.2);Cause.noter(r?'cale':'rafale',a);lacherMain(a)}}
    else a.gl=Math.max(0,(a.gl||0)-2*dt)}}
/* Hisser son poids coûte, et d'autant plus qu'on va vite. Le souffle fait le reste : au-delà d'une prise toutes les secondes et demie environ,
   on s'essouffle, les mains se calent moins vite et les bras se vident. Ralentir suffit à le retrouver. ess : essoufflement, de 0 à 1 */
function effort(dt,T,repos){const y=rig.position.y,dy=y-(Jeu.y1??y);Jeu.y1=y;if(dt<=0)return;const up=Jeu.etat==='grimpe'&&!Jeu.retab&&Math.abs(dy)<.4?Math.max(0,dy):0,dv=1+.9*ss(.12,.8,Jeu.dv||0),av=Jeu.ess||0;
  /* à la souris, on ne choisit pas la vitesse de la traction */Jeu.vm=damp(Jeu.vm||0,Jeu.vr?up/dt:Math.min(.5,up/dt),6,dt);Jeu.ess=clamp(av+up*(Jeu.vr?.30:.17)*(Jeu.alti||1)*(hard()?1.2:1)*dv-dt*(repos?.26:T.length>1?.085:.06));
  if(av<.6&&Jeu.ess>=.6&&!Va.essd){Va.essd=true;etiquette(tete.p.clone().add(V(0,-.02,-.5)),'Tu es essoufflé',Jeu.alti>1?'l\u2019air est rare à 4000 m, ralentis':'tes mains se calent moins vite, ralentis',AMBRE,2.6)}
  if(up>0&&T.length){const k=.040*(1+1.6*ss(.55,1.5,Jeu.vm))*(1+2.4*Jeu.ess)*dv*(.55+.45*facteurPieds())*(hard()?1.25:1);for(const a of T)if(a.h?.ty!=='corde'&&a.h?.ty!=='coin')a.force=clamp(a.force-up*k/T.length*Vie.cout(a)*1.6)}}
S.verrou=function(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.028,.42,1500,2.4);this.to(o,t,.05,.26,330,190)};

/* ----- Avant-bras : ils brûlent sur une mauvaise prise ou sur un seul bras, et récupèrent en bas, relâchés ----- */
function fatigue(dt,T){
  const repos=rig.position.y<solSous(tete.p.x,rig.position.y)+.05||Jeu.etat==='corde'||Jeu.etat==='sol'||Jeu.etat==='sommet',d=(Jeu.mode==='doux'?.75:1)*facteurPieds(),rp=Vie.repos(),ro=LIEU==='roche',dv=ro?devers(clamp(tete.p.x,-XR,XR),tete.p.y-.45):0,pen=dv>0?1+1.5*ss(.12,.8,dv):lerp(1,.6,ss(.04,.3,-dv));let mini=1;Jeu.dv=dv;if(P.some(a=>a.etat==='main'&&a.sec)&&T.length)note('secoue',dt);
  if(ro&&!facile()){effort(dt,T,repos);verrou(dt,T);T=tenus()}else Jeu.ess=0;
  if(facile()){for(const a of P){a.force=1;a.bge=0;if(ro&&a.etat==='plante'&&a.tenu)a.tenue=qualite(a.h,...bassin(),a.fc)}return}
  for(const a of P){const av=a.force,tient=a.etat==='plante'&&a.tenu;
    if(ro&&tient)a.tenue=qualite(a.h,...bassin(),a.fc);
    if(repos)a.force+=dt*.5;else if(tient)a.force-=dt*d*Vie.cout(a)*(T.length>1?.3:1)*(ro?(.02+.105*(1-a.tenue))*pen:.021+.03*(1-a.tenue));
    else a.force+=dt*rp*(.09+(a.hp.y<tete.p.y-.25?.07:0)+.3*a.sec);
    a.force=clamp(a.force);if(!repos)mini=Math.min(mini,a.force);
    a.bge=!repos&&a.force<.34?(.34-a.force)/.34:0;
    if(a.bge&&tient&&(a.trb=(a.trb||0)-dt)<0){a.trb=.09+.4*a.force;hap(a,.2+.5*a.bge,45)}
    if(tient&&av>.3&&a.force<=.3)etiquette(a.c.clone().add(V(a.k*.06,.16,.12)),'Ça brûle',T.length>1?'repose ce bras':'change de main',AMBRE,1.3);
    if(tient&&!repos&&a.force<=0){etiquette(a.c.clone().add(V(0,.14,.12)),'Tes doigts lâchent','ce bras est vidé',CORAIL);S.pied(a.c);hap(a,1,120);Cause.noter('bras',a);ro?lacherMain(a):libere(a);continue}
    if(ro&&tient&&a.h.fragile&&!repos){const u=a.h.usee;a.h.usee+=dt*(T.length>1?.55:1);if(u<.6&&a.h.usee>=.6){S.craque(a.h.p,.8);hap(a,.7,90);Eclats.pierre(a.h.p,a.h.n,4);etiquette(a.h.p.clone().add(V(0,.13,.12)),'Elle bouge !','lâche-la',AMBRE,1)}if(a.h.usee>1.9)casser(a)}}
  const e=Math.max(1-mini,(Jeu.ess||0)*.95);if(e>.45&&(Va.ts=(Va.ts||0)-dt)<0){Va.ts=2.7-e;S.souffle(e);buee(e)}}
/* l'air est glacé : on voit sa respiration */
function buee(k){wait(.62).then(()=>{if(clos()||Jeu.etat==='menu')return;for(let i=0;i<5+6*k;i++)wait(i*.035).then(()=>Eclats.pt1(tete.p.clone().addScaledVector(tete.f,.13).add(V(rnd(-.012,.012),-.085,rnd(-.012,.012))),tete.f.clone().multiplyScalar(rnd(.25,.5)).add(V(Meteo.raf*.8,rnd(-.02,.10),0)),rnd(.5,.9),rnd(.02,.045),[.80,.86,.94],.16+.12*k,.4))})}

/* ----- Protections : broches dans la glace, coinceurs dans le rocher ----- */
/* longueur de chute qu'une protection encaisse, en mètres : 5,2 m si elle est parfaite, 2,5 m si elle est douteuse.
   Une chute vaut presque deux fois la distance au-dessus d'elle : au-delà de 2,5 m, même une bonne broche s'arrache. */
const capacite=(q,fixe)=>fixe?99:1+4.2*q;
function protege(g,nom,a,dit){note('prot');Va.coins.push(g);Va.stock--;Jeu.st.coins++;hap(a,.7,60);
  etiquette(V(g.x,g.y+.17,g.p.z+.12),`${nom} ${Math.round(g.q*100)} %`,dit||`tient une chute de ${Math.floor(capacite(g.q))} m`,g.q>.65?EAU:g.q>.42?AMBRE:CORAIL,1.7)}
function poserCoin(f,q,a){q*={m:1,d:.62,l:.38,g:.2}[f.z||'m'];const n=normale(f.x,f.y,.1),p=V(f.x,f.y,F(f.x,f.y)).addScaledVector(n,.035),m=new T3.Mesh(coinG,coinMat);m.position.copy(p);m.rotation.set(-.5*(1-q)-.25,0,(1-q)*(h2(f.y*99|0,3)-.5)*3);sc.add(m);S.clac(p);protege({x:f.x,y:f.y,p:p.clone().add(V(0,-.17,.05)),q,m,nom:'Coinceur',fem:''},'Coinceur',a,f.z==='d'?'fente trop fine, il tiendra moins':f.z==='l'?'fente trop large, il tient mal':'')}
const qualiteBroche=(x,y)=>{const g=glace(x,y);return clamp((g.fin>.5?.2:lerp(1,.36,g.blanc))*(1-.4*g.casse)*(g.nom==='neige dure'?.45:1))};
function poserBroche(c,n,q,a){const m=new T3.Group(),b=new T3.Mesh(brocheG,coinMat),d=new T3.Mesh(degaineG,coinMat);b.quaternion.setFromUnitVectors(V(0,0,1),n);b.position.copy(c).addScaledVector(n,.018);d.position.copy(c).addScaledVector(n,.034);m.add(b,d);sc.add(m);S.clac(c);Eclats.glace(c,n,6,.7);
  protege({x:c.x,y:c.y,p:c.clone().addScaledVector(n,.04).add(V(0,-.21,.01)),q,m,nom:'Broche',fem:'e'},'Broche',a,q<.45?(glace(c.x,c.y).fin>.5?'trop peu de glace ici':'mauvaise glace, elle tiendra mal'):'')}
function viderCoins(){for(const c of Va.coins)if(c.m)sc.remove(c.m);Va.coins.length=0;Va.stock=dot();Va.ou='';Va.tir=0;Va.poserBase();for(const h of prises){if(h.cassee&&!h.off)falaise.peindre(h,h.fragile?'fendue':'');h.cassee=!!h.off;h.usee=0}for(const a of P){a.coin=false;a.br=null;a.h=null;a.sec=0}}
function cordes(vis){for(const s of segs)s.visible=false;Va.pied.visible=Jeu.etat!=='sommet'&&!Jeu.glacier;Va.baud.visible=vis;jambes(vis);if(!vis)return;Va.baud.position.copy(cote(0,-.7,.085)).add(tete.d);Va.baud.scale.set(.93,1,.80);Va.baud.rotation.y=Jeu.cap;for(const l in Va.rack){Va.rack[l].visible=l===LIEU;Va.rack[l].count=Math.max(0,Va.stock-P.filter(a=>a.coin||a.br).length)}const L=[...(Jeu.glacier?[]:[Va.base]),...(LIEU==='roche'?Va.coins:[...Va.coins].sort((a,b)=>a.y-b.y)).map(c=>c.p),...Va.fil().slice(Va.coins.length||!Jeu.glacier?1:0)];if(L.length>segs.length)L.splice(1,L.length-segs.length);for(let i=1;i<L.length;i++){segs[i].visible=true;tendre(segs[i],L[i-1],L[i])}}

/* ----- Relais : à chaque vire, deux points scellés. On s'y vache en arrivant, on y remonte la corde en trois tractions, et tous les coinceurs reviennent avec ----- */
Va.poserBase=function(){if(LIEU!=='roche'){this.base.set(.98,.5,F(.98,.5)+.09);this.pied.position.set(.98,.56,F(.98,.56)+.02);if(this.reliefs)this.reliefs.visible=false;return}
  const p=PLAT[Jeu.tempete?'grande':this.camp]||PLAT.pied;this.base.set(p.rx,p.ry-.1,F(p.rx,p.ry)+.09);this.pied.position.set(PLAT.pied.rx,PLAT.pied.ry,F(PLAT.pied.rx,PLAT.pied.ry)+.02);this.baseId=p.id;
  if(!this.reliefs){const G=this.reliefs=new T3.Group();for(const q of PLATS){if(q.id==='pied')continue;const m=new T3.Mesh(this.pied.geometry,coinMat);m.position.set(q.rx,q.ry,F(q.rx,q.ry)+.02);G.add(m)}sc.add(G)}this.reliefs.visible=true};
/* on prend pied sur une vire */
Va.arrive=function(p,muet){if(!p||p.id===this.ou)return;this.ou=p.id;const neuf=!this.vus.has(p.id);this.vus.add(p.id);
  if(p.id!=='pied'&&p.id!==this.baseId&&!this.coins.some(c=>c.id===p.id))this.coins.push({x:p.rx,y:p.ry,p:V(p.rx,p.ry-.1,F(p.rx,p.ry)+.09),q:1,m:null,nom:'Relais',fem:'',fixe:true,id:p.id});
  if(p.y>(PLAT[this.camp]?.y??0))this.camp=p.id;if(muet)return;note('vire');note('vire_'+p.id);if(p.id!=='pied'){S.clac(tete.p);for(const a of P)hap(a,.5,70);etiquette(tete.p.clone().add(V(.06,.21,-.58)),p.nom,neuf?'au relais, montée enregistrée':'',EAU,2.6)}const nuit=p.id==='grande'&&Va.surGrande();if(!nuit&&neuf&&this.aRemonter())Tuto.proposer('relais','hisse');if(p.id!=='pied')Sauve.noter()};
/* dans l'aventure, la tempête attend qu'on soit sur la Grande Vire */
Va.surGrande=function(){if(!Jeu.aventure||Vie.dormi||Jeu.biv)return false;bivouac();Tuto.lancer('bivouac');return true};
/* du matériel est resté dans la longueur du dessous ? */
Va.aRemonter=function(){if(LIEU==='roche'&&Jeu.etat==='tente')return Tente.enParoi()&&!Tente.dodo&&(this.tir>0||this.baseId!=='tente'||this.coins.some(c=>!c.fixe))?{id:'tente',nom:'Ta tente',y:Tente.o.y,rx:Tente.c.x,ry:Tente.c.y+.1}:null;if(LIEU!=='roche'||Jeu.etat!=='sol')return null;const p=platSous(tete.p.x,rig.position.y);if(!p)return null;const autre=p.id!==this.baseId,reste=this.coins.some(c=>!c.fixe||c.id!==p.id);/* du matériel à reprendre, ou simplement de la corde à récupérer */return this.tir>0||(reste||autre)&&this.stock<dot()||autre&&!facile()?p:null};
Va.poignee=(p,o=V())=>{if(p.id==='tente')return Tente.pt(-.50,.80,.86,o);let x=p.rx;/* la tente est posée devant le relais : la boucle passe à côté d'elle */
  if(Tente.phase!=='sac'&&Tente.mur&&Math.abs(Tente.c.y-1.5-p.y)<1.7&&Math.abs(x-Tente.c.x)<1.2){const c=Tente.c.x,L=[c+1.3,c-1.3].filter(x=>x>p.x0-.1&&x<p.x1+.1).sort((a,b)=>Math.abs(a-tete.p.x)-Math.abs(b-tete.p.x));if(L.length)x=L[0]}return o.set(x,p.y+.86,F(x,p.y+.86)+.13)};
Va.main=function(a,dt,app,par){const l=this.love,tas=l.visible&&Jeu.etat==='sol'&&t0.copy(l.position).add(V(0,.07,0)).distanceTo(a.hp)<.27,p=this.aRemonter();
  /* la corde lovée aux pieds : on peut se baisser et la prendre, elle dit combien il en reste */
  if(!p){if(tas){if(!a.ph)hap(a,.2,20);Tente.montrer('Ta corde',regle().corde<40?`${Math.floor(Math.max(0,this.mou))} mètres de mou, elle est prête`:'lovée, prête à filer',l.position.clone().add(V(0,.1,0)))}a.ph=tas;return tas&&app}
  const q=this.poignee(p,tv),d=q.distanceTo(a.hp),pr=d<.19||tas;if(pr&&!a.ph)hap(a,.3,25);a.ph=pr;if(!pr)return false;Tente.montrer(p.y?'Remonte la corde':'Rappelle la corde',`${3-this.tir} traction${this.tir<2?'s':''}, et ton matériel revient`,q.clone());if(app){a.oc={k:'hisse',par,t:0,p0:a.hp.clone()};S.prise(a.hp,.7);hap(a,.6,50);return true}return true};
Va.hisser=function(a,o,dt,rel){const d=a.hp.distanceTo(o.p0);o.u=Math.max(o.u||0,clamp(d/.3));if(o.u>(o.v||0)+.2){o.v=o.u;S.frotte();hap(a,.3+.3*o.u,30)}if(o.u>=1){a.oc=null;this.traction(a);return true}if(rel)a.oc=null;return true};
Va.traction=function(a){const p=this.aRemonter();if(!p)return;this.tir++;S.corde();if(a)hap(a,.8,90);const L=this.coins.filter(c=>!c.fixe),n=this.tir>=3?L.length:Math.ceil(L.length/(4-this.tir));for(let i=0;i<n;i++){const c=L[i];if(c.m)sc.remove(c.m);this.coins.splice(this.coins.indexOf(c),1);if(c.nom==='Coinceur')this.stock=Math.min(dot(),this.stock+1);wait(i*.07).then(()=>S.clic())}
  if(this.tir>=3){this.tir=0;this.stock=dot();this.coins.length=0;this.baseId=p.id;this.base.set(p.rx,p.ry-.1,F(p.rx,p.ry)+.09);note('hisse');S.clac(this.base);etiquette(this.base.clone().add(V(0,.2,.12)),p.y?'Tout est remonté':'Tout est revenu',`${dot()} coinceurs, ${regle().corde<40?Math.floor(regle().corde)+' m de corde':'toute ta corde'}`,EAU,2.4);if(p.id!=='tente'&&Tente.phase==='ouverte'&&Tente.mur&&Tente.o.y<p.y-1)Tente.remonter()}};
/* boucle de corde à saisir au relais, et corde lovée qui grossit à chaque traction */
{const L=[[new T3.TorusGeometry(.055,.0085,8,22),0xffd23d,M4([0,0,0],[0,0,0],[.75,1.5,1])],[new T3.CylinderGeometry(.0075,.0075,.34,7),0xf0452e,M4([0,.24,0])],[new T3.CylinderGeometry(.0075,.0075,.7,7),0xf0452e,M4([.012,-.42,.01],[.03,0,.02])]];const m=Va.boucle=new T3.Mesh(fusion(L),coinMat);m.frustumCulled=false;m.visible=false;sc.add(m);
 const R=[];for(let i=0;i<9;i++)R.push([new T3.TorusGeometry(.13+.014*(i%3),.0095,6,22),0xf0452e,M4([.01*(i%2),.02+i*.013,.008*(i%3)],[Math.PI/2+.05*((i%3)-1),0,i*1.3])]);Va.love=new T3.InstancedMesh(fusion(R),coinMat,1);Va.love.setMatrixAt(0,new T3.Matrix4());Va.love.frustumCulled=false;Va.love.visible=false;sc.add(Va.love)}
Va.maj=function(dt=0){const p=Jeu.etat==='menu'||Jeu.etat==='four'?null:this.aRemonter(),m=this.boucle;m.visible=!!p;if(p){const a=P.find(a=>a.oc?.k==='hisse');this.poignee(p,m.position);if(a)m.position.lerp(a.hp,.85);m.scale.setScalar(a?1:1.1+.13*Math.sin(now*6))}
  const l=this.love,q=LIEU==='roche'&&Jeu.etat!=='menu'?PLAT[this.baseId]:null;l.visible=!!q&&(this.tir>0||q.id!=='pied');if(l.visible){const t=this.tir>0&&p?p:q,x=t.rx+.32;l.position.set(x,t.y+.03,F(x,t.y+.4)+.3);l.scale.set(1,this.tir>0?.3+.25*this.tir:1,1)}
  if(LIEU!=='roche'||Jeu.intro)return;
  /* pendu pour la première fois : comment repartir, comment descendre */
  this.pend=Jeu.etat==='corde'&&!Jeu.el&&!tenus().length?(this.pend||0)+dt:0;if(this.pend>1.2)Tuto.proposer('corde','corde');
  /* bloqué en haut d'un cul-de-sac */
  const c=Jeu.etat==='grimpe'&&!hard()?CULS.find(c=>tete.p.x>c.x0&&tete.p.x<c.x1&&tete.p.y>c.y&&tete.p.y<c.y+2):null;this.cul=c?(this.cul||0)+dt:0;if(this.cul>6&&!c.dit){c.dit=true;note('culdesac');if(c.voix||!Tuto.proposer('descente','descend'))etiquette(tete.p.clone().add(V(0,.02,-.5)),'Cul-de-sac',c.mot,AMBRE,3)}};
/* la voie suivie, pour le bilan */
Va.trajet=function(){const L=[];for(const id of this.par){const v=VOIES.find(v=>v.n===VOIE[id].n);if(!L.includes(v))L.push(v)}return!L.length?'à la corde':L.length<4?L.map(v=>v.nom).join(', '):`voies ${L.map(v=>v.n).join(', ')}`};
/* à la souris : on clique la boucle */
Va.clic=function(e){if(!this.boucle.visible||!joue())return false;tv.copy(this.boucle.position).project(cam);if(tv.z>1||Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY)>innerHeight*.09)return false;this.traction(null);return true};
S.frotte=function(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.br(o,t,.16,.2,1300+rnd(500),1.8,'bandpass',700)};

/* ----- Chute : on tombe sous la protection d'à peu près la corde donnée au-dessus. Trop long, elle s'arrache, freine un peu, et la suivante prend le choc ----- */
/* sur la falaise, on suit la corde : la dernière protection posée d'abord, le relais en tout dernier. Le relais ne lâche jamais */
const triees=()=>LIEU==='roche'?[...[...Va.coins].reverse(),{x:Va.base.x,y:Va.base.y,p:Va.base,q:1,fixe:true,nom:'Relais',fem:''}]:[...Va.coins].sort((a,b)=>b.y-a.y);
function plan(){const hip=rig.position.y+.95,L=[];let len=0,px=V(tete.p.x,hip,Math.min(tete.p.z,F(clamp(tete.p.x,-bordX()-.6,bordX()+.6),hip)+.35));
  triees().forEach((g,i)=>{len+=px.distanceTo(g.p);px=g.p;L.push({g,t:Math.min(hip-.3,g.p.y-(i?.6+.35*len:.1+.78*len))})});
  let av=hip,reste=0;for(const n of L){n.D=av-n.t+reste;av=n.t;reste=.3*n.D}
  if(facile())return{hip,L:[{g:null,t:Math.max(hip-2,L[0]?.t??-9),D:0}]};return{hip,L}}
/* au-dessus du vide ? debout sur une vire, on ne risque rien */
const expose=()=>joue()&&rig.position.y-Math.max(solSous(tete.p.x,rig.position.y),0)>.4||Jeu.etat==='corde'||joue()&&solSous(tete.p.x,rig.position.y)<-100;
function risque(){const{hip,L}=plan(),f=solSous(tete.p.x,rig.position.y);let arr=0;for(const n of L){if(n.t<f+.95)break;if(!n.g||n.D<=capacite(n.g.q,n.g.fixe))return{d:hip-n.t,sol:false,arr};arr++}return{d:hip-.95-f,sol:true,arr}}
function lancerChute(){const y=rig.position.y,r=risque();Object.assign(Jeu,{etat:'chute',vy:0,y0:y,el:null,pl:plan(),perdues:0});Jeu.h0=Jeu.pl.hip;if(y-solSous(tete.p.x,y)>1.1&&r.d>.8){Jeu.st.chutes++;S.chute(Math.sqrt(2*Math.max(.3,r.d)/9.8))}}
function voler(dt){const p=rig.position,f=solSous(tete.p.x,p.y);Jeu.vy=Math.min(18,Jeu.vy+9.8*dt);p.y-=Jeu.vy*dt;tv.copy(tete.l).applyQuaternion(rig.quaternion).add(p);const e=tv.z-F(clamp(tv.x,-bordX()-.7,bordX()+.7),tv.y);if(Jeu.vr||e<.6)p.z+=e<.6?(.6-e)*Math.min(1,dt*16):dt*.15;
  /* la toile amortit : on atterrit debout sur le toit de sa tente */
  if(LIEU==='roche'&&Tente.phase==='ouverte'&&Tente.mur){const y=Tente.o.y+1.5;if(p.y<=y&&p.y+Jeu.vy*dt>=y-.02&&Math.abs(tete.p.x-Tente.c.x)<1.02){const D=Jeu.y0-y;p.y=y+.02;Jeu.etat='corde';Jeu.el=null;S.toile(1.5);for(const a of P)hap(a,1,220);note('retenu');if(D>4)Vie.blesser(.03*(D-3),Math.random()<.5?0:1);Jeu.st.vol=Math.max(Jeu.st.vol,D);etiquette(tete.p.clone().add(V(0,-.1,-.5)),'La tente amortit',`${fr(D)} m de chute`,EAU,2.4);if(D>1.1)Cause.dire(1.6);rebase();return}}
  const hip=p.y+.95,n=Jeu.pl.L[0];
  if(n&&n.t>=f+.95&&hip<=n.t){const D=Jeu.h0-n.t;Jeu.pl.L.shift();
    if(n.g&&n.D>capacite(n.g.q,n.g.fixe)){const g=n.g;if(g.m)sc.remove(g.m);Va.coins.splice(Va.coins.indexOf(g),1);Jeu.perdues++;Jeu.vy*=.5;S.arrache(g.p);for(const a of P)hap(a,1,130);LIEU==='glace'?Eclats.plaque(g.p,V(0,0,1),.1):Eclats.pierre(g.p,V(0,0,1),10);Eclats.feu(g.p,V(0,0,1),7);
      etiquette(tete.p.clone().add(V(-.05,-.55,-.5)),`${g.nom} arraché${g.fem} !`,g.q<.5?`${g.fem?'elle':'il'} tenait mal`:`${fr(D)} m, c'est trop pour ${g.fem?'elle':'lui'}`,CORAIL,1.6)}
    else{p.y=Math.max(f,n.t-.95);Jeu.etat='corde';Jeu.el={y:p.y,x:0,v:Math.min(4.6,Jeu.vy),h:LIEU==='roche'&&n.g?tete.p.x-n.g.p.x:0,vh:0,g:n.g};if(Math.abs(Jeu.el.h)>.9)wait(.35).then(()=>{if(Jeu.etat==='corde')etiquette(tete.p.clone().add(V(0,.02,-.5)),'Pendule !','tu te balances sous ta protection',AMBRE,2)});note('retenu');Jeu.st.vol=Math.max(Jeu.st.vol,D);S.corde();for(const a of P)hap(a,1,260);if(D>3)Vie.blesser(.05*(D-2),Math.random()<.5?0:1);if(n.g)Eclats.poudre(n.g.p,8,.05,.6,.7,.5);
      etiquette(tete.p.clone().add(V(0,-.32,-.5)),`Retenu ! ${fr(D)} m`,!n.g?'en facile, la corde tient toujours':Jeu.perdues?`${Jeu.perdues} arraché${n.g.fem}${Jeu.perdues>1?'s':''}, ${n.g.fem?'celle-ci':'celui-ci'} a tenu`:`${n.g.fixe?'le relais':n.g.nom==='Piton'?'ton piton':n.g.fem?'ta broche':'ton coinceur'} a tenu`,EAU,2.4);if(D>.8)Cause.dire(1.3)}rebase()}
  if(p.y<=f&&Jeu.etat==='chute'){const D=Jeu.y0-f;p.y=f;Jeu.etat='sol';rebase();if(D>1.1){S.impact();for(const a of P)hap(a,1,300)}S.neige(p);if(D>1.8){Vie.blesser(Math.min(.55,.07*D),Math.random()<.5?0:1);Jeu.st.vol=Math.max(Jeu.st.vol,D);uA.value=1;fondu(0,1.1);etiquette(V(tete.p.x,f+tete.l.y-.05,tete.p.z-.5),f?'Sur la vire !':'Jusqu\u2019en bas !',Jeu.perdues?`${Jeu.perdues} protection${Jeu.perdues>1?'s':''} arrachée${Jeu.perdues>1?'s':''}`:'aucune protection au-dessus du sol',CORAIL,3);Cause.dire(hard()?3.4:1.7);if(hard())wait(1.6).then(async()=>{if(Jeu.etat!=='sol'||rig.position.y>f+.1)return;Sauve.effacer();await fondu(1,.4);depart();etiquette(tete.p.clone().add(V(0,0,-.5)),'Une seule vie','la montée repart de zéro',AMBRE,2.6);fondu(0,.7)})}}}
/* la corde est élastique : on descend encore un peu, on remonte, on s'arrête */
function balancer(dt){const e=Jeu.el,w=5.4,p=rig.position;if(tenus().length){Jeu.el=null;return}e.v+=(-w*w*e.x-2*.42*w*e.v)*dt;e.x+=e.v*dt;p.y=Math.max(solSous(tete.p.x,p.y),e.y-e.x);
  /* protection sur le côté : on part en pendule, et on s'arrête dessous */
  if(e.g&&Math.abs(e.h)+Math.abs(e.vh)>.05){const L=Math.max(1.1,e.g.p.y-p.y-.95),q=Math.sqrt(9.8/L);e.vh+=(-q*q*e.h-2*.2*q*e.vh)*dt;e.vh=clamp(e.vh,-3.4,3.4);e.h+=e.vh*dt;const x=clamp(e.g.p.x+e.h,-XR,XR);p.x+=x-tete.p.x;if((e.f=(e.f||0)-Math.abs(e.vh)*dt)<0){e.f=.55;S.pied(bottes[0].p);for(const a of P)hap(a,.15,25)}}
  else if(Math.abs(e.v)<.04&&Math.abs(e.x)<.012)Jeu.el=null}
/* descendre au bout de la corde, au joystick gauche : c'est ainsi qu'on ressort d'un cul-de-sac */
Va.descendre=function(d){const p=rig.position,f=solSous(tete.p.x,p.y),bout=Math.max(-9,this.ancre().y-this.reste());Jeu.el=null;Jeu.pv=0;
  /* la tente est dessous : on la contourne avant de descendre */
  if(Tente.phase==='ouverte'&&Tente.mur&&p.y<Tente.o.y+1.6&&p.y>Tente.o.y-1.9){const dx=tete.p.x-Tente.c.x,s=Math.abs(dx)<.05?(Tente.c.x>0?-1:1):Math.sign(dx);if(Math.abs(dx)<1.34&&Math.abs(Tente.c.x+s*1.34)<XR){p.x+=s*1.5*d;if((this.fr=(this.fr||0)-d)<0){this.fr=.3;S.pied(bottes[0].p)}return}}
  /* le dernier mètre se saute */
  if(p.y-d*1.25<bout&&f<bout-.02&&p.y-f>1.4){if(!(this.bt>now)){this.bt=now+3;etiquette(tete.p.clone().add(V(0,0,-.55)),'Bout de corde','attrape une prise et finis à la main',AMBRE,2.6);S.corde();for(const a of P)hap(a,.6,80)}return}p.y=Math.max(f,p.y-d*1.25);note('descend',d*1.25);if((this.fr=(this.fr||0)-d)<0){this.fr=.22;S.frotte();for(const a of P)hap(a,.18,25)}if(p.y<=f){p.y=f;Jeu.etat='sol';S.neige(p);rebase()}};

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
function voirBroche(a){a.bm.visible=!!a.br&&Jeu.etat!=='menu';if(!a.br)return;const b=a.br,d=b.d;if(b.c)a.bm.position.copy(b.c).addScaledVector(d,-.172*(1-b.v)-.018);else Mains.pincee(a,a.bm.position);a.bm.quaternion.setFromUnitVectors(V(0,0,-1),d);if(b.c)a.bm.rotateZ(b.v*22)}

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
        if(a.etat==='plante'){if(auto?appui:!on){Cause.noter(auto?'double':'lache',a);lacherMain(a)}else if(a.h?.ty==='coin')Va.tirerCoin(a)}
        else{
          const ceint=aLaTaille(a);
          if(a.coin){const f=fissure(a.pp.x,a.pp.y),pres=f.d<.12&&f.z!=='g'&&a.pp.z-F(f.x,f.y)<.17;if(pres&&!a.pr)hap(a,.25,25);a.pr=pres;
            if(auto?appui:relache){if(pres){const an=Math.acos(clamp(dgt.dot(V(0,.45,-.9).normalize()),-1,1))*DEG;poserCoin(f,lerp(1,.3,ss(22,75,an)),a);a.coin=false}else if(ceint||!auto){a.coin=false;S.clic()}}}
          else if(appui&&ceint){if(Va.stock>0){a.coin=true;S.clic();hap(a,.4,40)}else Va.aSec()}
          else{const h=trouver(a.pp.x,a.pp.y,a.pp.z,R0)||Va.brin(a.pp,R0);if(h&&h!==a.vu&&!h.libre)hap(a,.14,14);a.vu=h;if(!h&&appui&&now-(Va.glace||-9)<.05&&now>(Va.gd||0)){Va.gd=now+2.5;S.ting(a.pp);hap(a,.4,40);etiquette(a.pp.clone().add(V(0,.13,.1)),'Bouchée par la glace','cherche une prise à côté',AMBRE,1.8)}if(h&&appui)prendre(a,h,h.ty==='fissure'?ss(.4,.8,Math.abs(pau.x*(h.fy??1)-pau.y*(h.tx||0))):1)}}}}
    /* image de la main */
    let p=a.hp,q=a.hq;if(a.etat==='plante'&&a.h){if(!a.gp){a.gp=V();a.gq=Q()}poseMain(a.h,a.k,a.gp,a.gq);if(a.ver<1)a.gp.addScaledVector(a.h.n,.022*(1-a.ver)).y-=.05*Math.min(1,(a.gl||0)*3);p=a.gp;q=a.gq}
    a.p.copy(p);a.q.copy(q);if(a.tr>0)a.tr-=dt;
    if(a.bge&&a.etat==='plante'){const j=.0032*a.bge;a.p.x+=rnd(-j,j);a.p.y+=rnd(-j,j)}
    imageMain(a,dt,a.etat==='plante'&&a.h?'prise':'main');
    a.cm.visible=a.coin&&Jeu.etat!=='menu';if(a.coin)Mains.coinceur(a)
  }
}
/* ----- Mains : souris ou doigt ----- */
const rq=[repere(V(-.12,.75,-.6),V(.75,-.1,-.5)),repere(V(.12,.75,-.6),V(-.75,-.1,-.5))];
function platRoche(dt){
  for(const a of P){const w=a.vise;pb.set(a.k*.25,-.4,-.52).applyQuaternion(tete.w).add(tete.p);qb.copy(tete.w).multiply(rq[a.i]);
    if(a.sec){pb.y-=.16+.03*Math.sin(now*22);pb.x+=.02*Math.sin(now*19)}
    if(w){w.t+=dt;if(w.h){poseMain(w.h,a.k,pa,qa);const k=doux(clamp(w.t/.2));a.hp.lerpVectors(w.p0,pa,k);a.hp.z+=Math.sin(k*Math.PI)*.07;a.hq.copy(w.q0).slerp(qa,k);if(k>=1){a.vise=null;prendre(a,w.h);hisseR(a)}}
      else{const f=w.f,n=normale(f.x,f.y,.1);repere(V(0,.45,-.9),V(-a.k*.5,-.6,-.3),qa);pa.set(f.x,f.y-.02,F(f.x,f.y)).addScaledVector(n,.13);const k=doux(clamp(w.t/.35));a.hp.lerpVectors(w.p0,pa,k);a.hq.copy(w.q0).slerp(qa,k);if(w.t>.95){a.vise=null;a.coin=false;poserCoin(f,w.q,a)}}
      continue}
    if(a.etat==='plante')continue;const k=1-Math.exp(-9*dt);a.hp.lerp(pb,k);a.hq.slerp(qb,k)}}
function hisseR(der){const T=tenus().filter(a=>a.h);if(!T.length)return;const L=T.map(a=>a.h.y),y0=rig.position.y,x0=rig.position.x,haut=Math.max(...L),bas=Math.min(...L);let y1=haut-1.83+(T.find(a=>a.h.y===haut).h.ty==='inversee'?.5:0);y1=clamp(y1,Math.max(solSous(tete.p.x,y0),haut-2.35),bas-.55);
  /* prise au bord d'une vire : on se hisse jusqu'à la poitrine, le rétablissement fait le reste */
  {const p=T.find(a=>a.h.y===haut).h,q=PLATS.find(q=>q.y>haut&&q.y-haut<.42&&p.x>q.x0-.1&&p.x<q.x1+.1);if(LIEU==='roche'&&q&&y0<q.y-.05)y1=q.y-1.06}
  const x1=clamp(T.reduce((s,a)=>s+a.h.x*(a===der?2:1),0)/(T.length+(T.includes(der)?1:0)),-bordX()+.1,bordX()-.1),n=Jeu.nh=(Jeu.nh||0)+1;wait(.05).then(()=>tween(.55,k=>{if(Jeu.nh!==n||!['sol','grimpe'].includes(Jeu.etat)||!tenus().length)return;rig.position.y=lerp(y0,y1,k);rig.position.x=lerp(x0,x1,k);if(rig.position.y>solSous(tete.p.x,rig.position.y)+.03&&Jeu.etat==='sol')Jeu.etat='grimpe'},doux))}
/* debout sur une vire, un clic plus loin que la main : on longe le mur */
function marcherVers(x){if(Jeu.etat!=='sol'||tenus().length||Math.abs(x-tete.p.x)<.8)return false;const pl=platSous(tete.p.x,rig.position.y);if(!pl)return false;const x0=rig.position.x,x1=x0+clamp(x,pl.x0+.1,pl.x1-.1)-tete.p.x,l=Math.abs(x1-x0),n=Jeu.nh=(Jeu.nh||0)+1;if(l<.15)return false;note('pas',l);S.pied(bottes[0].p);tween(.25+l*.42,k=>{if(Jeu.nh===n&&Jeu.etat==='sol'&&!tenus().length)rig.position.x=lerp(x0,x1,k)},doux);return true}
function viserPrise(c,sx,sy){
  /* la prise la plus proche du clic à l'écran, sinon un point de la fissure */
  let h=null,bd=Math.max(34,innerHeight*.065);for(const p of prises){if(p.cassee||Math.abs(p.y-tete.p.y)>1.3||Math.abs(p.x-tete.p.x)>1.3)continue;tv.copy(p.p).addScaledVector(p.n,.05).project(cam);if(tv.z>1)continue;const d=Math.hypot((tv.x+1)/2*innerWidth-sx,(1-tv.y)/2*innerHeight-sy)*(p.ty==='fissure'?1.25:1);if(d<bd){bd=d;h=p}}
  h=h||trouver(c.x,c.y,undefined,.13);const dit=(a,b)=>etiquette(c.clone().add(V(0,.1,.12)),a,b,AMBRE,.9);if(marcherVers(c.x))return;if(!h)return dit('Pas de prise','vise un relief ou la fissure');
  const dy=h.y-tete.p.y,dx=h.x-tete.p.x;if(dy>1.04||dy<-.95||Math.abs(dx)>1.08)return dit('Hors de portée',dy>0?'monte d\u2019abord le corps':'choisis plus près');
  if(P.some(a=>a.h===h||a.vise?.h===h))return;if(h.ty==='fissure'&&h.z==='g'&&!facile())return dit('Bouchée par la glace','cherche une prise à côté');
  const L=P.filter(a=>a.etat==='main'&&!a.vise);let a=L.length===2?P[dx<0?0:1]:L[0];if(!a){const T=P.filter(a=>a.etat==='plante'&&!a.vise);if(T.length<2)return;/* la main la plus loin du but est celle qui voyage */const d=T.map(a=>Math.hypot(a.h.x-h.x,a.h.y-h.y));a=d[0]>d[1]?T[0]:T[1];lacherMain(a)}
  a.sec=0;a.vise={h,t:0,p0:a.hp.clone(),q0:a.hq.clone()}}
function reposer(){ /* relâche le bras le plus fatigué et le secoue */
  if(!joue()||Jeu.etat==='sol')return;const T=tenus();if(T.length<2){const L=P.find(a=>a.etat==='main');if(L)L.sec=1;return}const a=T[0].force<T[1].force?T[0]:T[1];if(LIEU==='roche')lacherMain(a);else degager(a);a.sec=1}
function coincer(){if(!joue()||geste||P.some(a=>a.vise))return;const dit=(a,b)=>etiquette(tete.p.clone().add(V(0,-.12,-.6)),a,b,AMBRE,1.2);if(!Va.stock)return LIEU==='roche'?Va.aSec():dit('Plus de broche','');
  if(LIEU==='glace'){ /* le meilleur endroit à portée de main, loin des autres broches */
    let b=null;for(let i=0;i<220;i++){const x=clamp(tete.p.x+rnd(-.6,.6),-2,2),y=Math.max(.7,tete.p.y+rnd(-.35,.5));if(y>HAUT-.1||Va.coins.some(c=>Math.hypot(c.x-x,c.y-y)<.4))continue;const q=qualiteBroche(x,y),s=q+(y-tete.p.y)*.25-Math.abs(x-tete.p.x)*.15;if(!b||s>b.s)b={x,y,q,s}}
    if(!b)return dit('Trop près de l\u2019autre','monte encore un peu');
    let a=P.find(a=>a.etat==='main');if(!a){a=P[0].c.y<P[1].c.y?P[0]:P[1];degager(a)}const c=V(b.x,b.y,F(b.x,b.y)),n=normaleCoup(b.x,b.y);a.sec=0;a.vise={br:1,c,n,q:b.q*rnd(.9,1),t:0,s:0,p0:a.hp.clone(),q0:a.hq.clone()};a.br={v:0,c:null,d:n.clone().negate()};S.clic();return}
  let b=null;for(let y=tete.p.y-.45;y<tete.p.y+.62;y+=.07){const f=fissure(tete.p.x,y);if(Math.abs(f.x-tete.p.x)<.85&&f.y>tete.p.y-.5&&f.y<tete.p.y+.65&&f.z!=='g'&&!Va.coins.some(c=>Math.hypot(c.x-f.x,c.y-f.y)<.3)){const s=f.y-Math.abs(f.x-tete.p.x)*.6-{m:0,d:.35,l:.6}[f.z];if(!b||s>b.s)b={...f,s}}}
  if(!b)return dit('Pas de fissure ici','rapproche-toi de la ligne noire');
  let a=P.find(a=>a.etat==='main');if(!a){const T=tenus();if(T.length<2)return;const v=P[b.x<tete.p.x?0:1];a=v.etat==='plante'?v:T[0];lacherMain(a)}
  a.sec=0;a.coin=true;a.vise={f:b,t:0,q:.62+.38*Math.random()**.7,p0:a.hp.clone(),q0:a.hq.clone()}}

/* ----- Passage d'un mur à l'autre ----- */
async function changerMur(l){if(l===lieu())return;if(Jeu.glacier&&Jeu.etat!=='menu')Jeu.etat='sol';Jeu.aventure=l==='aventure';Jeu.tempete=l==='bivouac';memo.ecrire({parcours:l});reparer();Traces.vide();if(l==='roche'||Jeu.tempete||Jeu.aventure)falaise.faire(sc),Four.faire();if(l==='glacier'||Jeu.aventure)Glacier.faire(sc);
  Jeu.glacier=l==='glacier'||Jeu.aventure;mettreLieu(l==='roche'||Jeu.tempete?'roche':'glace');Tente.annuler();viderCoins();if(Glacier.pret){Jeu.aventure?Glacier.o.set(0,-YM,-ZM):Glacier.o.set(0,0,0);Glacier.poser0()}appliquerMur()}
function appliquerMur(){const r=LIEU==='roche';Va.poserBase();mur.m.visible=!r;Vide.voir(LIEU);if(falaise.g)falaise.g.visible=r;if(r){falaise.chauffer();Four.chauffer()}Oiseau.chauffer();Decor.stalac.visible=Decor.glacon.visible=!r;for(const a of P){a.g.visible=!r;a.cm.visible=a.bm.visible=false}for(const b of bottes)b.m.geometry=r?botteR:botteG;Traces.m.visible=!r;Glacier.voir()}
