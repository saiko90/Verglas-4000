/* ===================== Varappe : mains nues, avant-bras, coinceurs, chutes en tête ===================== */
const COINS=6, AMAIN=V(1.62,1.0,1.68);
const Va={coins:[],stock:COINS,cailloux:false,mode:'main'};
const coinG=geoCoinceur(),coinMat=matDecor({brille:true}),mainG=[geoMain(false),geoMain(true)],mainMat=matDecor();
const segs=[...Array(COINS+2)].map(()=>{const m=cordeM();m.visible=false;return m});
for(const a of P){a.mains=mainG.map(g=>{const m=new T3.Mesh(g,mainMat);m.scale.x=a.k;m.frustumCulled=false;m.visible=false;sc.add(m);return m});a.cm=new T3.Mesh(coinG,coinMat);a.cm.visible=false;a.cm.frustumCulled=false;sc.add(a.cm);
  a.mapM=repere(V(0,-1,0),V(-a.k,0,0));a.coin=false;a.h=null;a.sec=0;a.pp=V();a.lp=V();a.vp=0}
Object.assign(S,{
  prise(p,q){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.05,.55,900+500*q,.9);this.br(o,t+.02,.13,.16,3300,1.2);this.to(o,t,.07,.3*q+.1,150,80)},
  clac(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(const[u,f]of[[0,1700],[.07,2300],[.21,3100],[.25,2500]]){this.br(o,t+u,.03,.45,f,2.2);this.to(o,t+u,.06,.12,f*1.3)}},
  pied(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.11,.26,1300+rnd(500),1.1,'bandpass',800)},
  souffle(k){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime,x=this.x;for(const[u,d,f,v]of[[0,.5,1500,.05],[.62,.75,900,.085]]){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.nb;b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;g.gain.setValueAtTime(.0001,t+u);g.gain.linearRampToValueAtTime(v*(.5+k),t+u+d*.35);g.gain.linearRampToValueAtTime(.0001,t+u+d);s.connect(b).connect(g).connect(o);s.start(t+u,Math.random());s.stop(t+u+d)}},
  eboule(p,k=1){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.25,.9*k,420,.7,'lowpass');for(let i=0;i<9;i++){const u=t+rnd(.8*k);this.br(o,u,.05+rnd(.05),.4,700+rnd(1100),1.5);this.to(o,u,.06,.16,190+rnd(120),90)}}});

const bassin=()=>[tete.p.x,tete.p.y-.6];
function trouver(x,y,z,r){ /* prise la plus proche, ou n'importe quel point d'une fissure */
  let b=null,bd=r;for(const h of prises){if(h.cassee)continue;const d=Math.hypot(h.x-x,h.y-y,(h.p.z-z)*(z===undefined?0:.8)||0);if(d<bd){bd=d;b=h}}
  const f=fissure(x,y);if(f.d<Math.min(bd,r*.72)){const p=V(f.x,f.y,F(f.x,f.y));if(z===undefined||Math.abs(p.z-z)<.16){const n=normale(f.x,f.y,.12);n.y*=.4;b={x:f.x,y:f.y,ty:'fissure',p,n:n.normalize(),roll:0,d:V(0,-1,0),libre:true}}}
  return b}
function prendre(a,h,fc=1){
  a.etat='plante';a.tenu=true;a.h=h;a.fc=fc;a.c.copy(h.p);a.sol=.05;a.tp.copy(a.hp);a.tq.copy(a.hq);a.tr=.1;a.sec=0;h.usee=0;const q=a.tenue=qualite(h,...bassin(),fc);
  Jeu.st.prises=(Jeu.st.prises||0)+1;S.prise(h.p,q);hap(a,.3+.4*q,35);Eclats.poudre(h.p,5,.04,.35,.6,.3);
  etiquette(h.p.clone().addScaledVector(h.n,.1).add(V(a.k*.05,.15,0)),`${FORMES[h.ty].nom} ${Math.round(q*100)} %`,h.fragile?'elle sonne creux':h.ty==='fissure'&&fc<.5?'tourne la main, pouce en haut':q<.45?'mal placé pour cette prise':'',q>.6?EAU:q>.38?AMBRE:CORAIL,1.1);
  if(Jeu.etat!=='sol')Jeu.etat='grimpe';rebase();Jeu.lib=0;if(Jeu.st.prises===3)$('#aide').hidden=true}
function lacherMain(a){a.h=null;libere(a)}
function casser(a){const h=a.h;h.cassee=true;if(h.m)h.m.visible=false;S.eboule(h.p);hap(a,1,200);Eclats.pierre(h.p,h.n,16);Eclats.poudre(h.p,14,.08,.6,.9,.5);etiquette(h.p.clone().add(V(0,.12,.12)),'La prise casse !','vérifie les prises sombres',CORAIL);lacherMain(a)}

/* ----- Avant-bras : ils brûlent sur une mauvaise prise ou sur un seul bras, et récupèrent en bas, relâchés ----- */
function fatigue(dt,T){
  const repos=rig.position.y<.05||Jeu.etat==='corde'||Jeu.etat==='sol'||Jeu.etat==='sommet',d=Jeu.mode==='doux'?.75:1,ro=LIEU==='roche';let mini=1;
  for(const a of P){const av=a.force,tient=a.etat==='plante'&&a.tenu;
    if(ro&&tient)a.tenue=qualite(a.h,...bassin(),a.fc);
    if(repos)a.force+=dt*.5;else if(tient)a.force-=dt*d*(T.length>1?.3:1)*(ro?.02+.105*(1-a.tenue):.021+.03*(1-a.tenue));
    else a.force+=dt*(.09+(a.hp.y<tete.p.y-.25?.07:0)+.3*a.sec);
    a.force=clamp(a.force);if(!repos)mini=Math.min(mini,a.force);
    a.bge=!repos&&a.force<.34?(.34-a.force)/.34:0;
    if(a.bge&&tient&&(a.trb=(a.trb||0)-dt)<0){a.trb=.09+.4*a.force;hap(a,.2+.5*a.bge,45)}
    if(tient&&av>.3&&a.force<=.3)etiquette(a.c.clone().add(V(a.k*.06,.16,.12)),'Ça brûle',T.length>1?'repose ce bras':'change de main',AMBRE,1.3);
    if(tient&&!repos&&a.force<=0){etiquette(a.c.clone().add(V(0,.14,.12)),'Tes doigts lâchent','ce bras est vidé',CORAIL);S.pied(a.c);hap(a,1,120);ro?lacherMain(a):libere(a);continue}
    if(ro&&tient&&a.h.fragile&&!repos){const u=a.h.usee;a.h.usee+=dt*(T.length>1?.55:1);if(u<.6&&a.h.usee>=.6){S.craque(a.h.p,.8);hap(a,.7,90);Eclats.pierre(a.h.p,a.h.n,4);etiquette(a.h.p.clone().add(V(0,.13,.12)),'Elle bouge !','lâche-la',AMBRE,1)}if(a.h.usee>1.9)casser(a)}}
  if(mini<.55&&(Va.ts=(Va.ts||0)-dt)<0){Va.ts=1.7+mini;S.souffle(1-mini)}}

/* ----- Coinceurs et corde ----- */
function poserCoin(f,q,a){const n=normale(f.x,f.y,.1),p=V(f.x,f.y,F(f.x,f.y)).addScaledVector(n,.035),m=new T3.Mesh(coinG,coinMat);m.position.copy(p);m.rotation.set(-.5*(1-q)-.25,0,(1-q)*(h2(f.y*99|0,3)-.5)*3);sc.add(m);Va.coins.push({x:f.x,y:f.y,p:p.clone().add(V(0,-.17,.05)),q,m});Va.stock--;Jeu.st.coins=(Jeu.st.coins||0)+1;S.clac(p);hap(a,.7,60);
  etiquette(p.clone().add(V(0,.13,.12)),`Coinceur ${Math.round(q*100)} %`,q>.75?'solide':q>.5?'il tiendra une petite chute':'il risque de sauter',q>.6?EAU:q>.5?AMBRE:CORAIL,1.4)}
function viderCoins(){for(const c of Va.coins)sc.remove(c.m);Va.coins.length=0;Va.stock=COINS;Va.cailloux=false;for(const h of prises){h.cassee=false;h.usee=0;if(h.m)h.m.visible=true}for(const a of P){a.coin=false;a.h=null;a.sec=0}}
function arretCorde(){ /* hauteur du corps à la fin de la chute ; 0 = le sol */
  const y=rig.position.y,h=y+.95;for(const g of [...Va.coins].sort((a,b)=>b.y-a.y)){const d=h-g.y;if(g.q<.5&&d>.55){sc.remove(g.m);Va.coins.splice(Va.coins.indexOf(g),1);S.ting(g.p,true);Eclats.feu(g.p,V(0,0,1),8);etiquette(g.p.clone().add(V(0,.1,.15)),'Le coinceur saute !','il était mal posé',CORAIL);continue}
    let e=Math.min(y-.25,g.y-Math.max(.25,Math.abs(d))-.35-.95);if(Jeu.mode==='doux')e=Math.max(e,y-2.4);return e>.2?e:0}return 0}
function cordes(vis){for(const s of segs)s.visible=false;if(!vis)return;const L=[AMAIN,...[...Va.coins].sort((a,b)=>a.y-b.y).map(c=>c.p)],hx=tete.p.x+.02,hy=tete.p.y-.68;L.push(V(hx,hy-.14,tete.p.z-.06));for(let i=1;i<L.length;i++){segs[i].visible=true;tendre(segs[i],L[i-1],L[i])}}
async function tombeCailloux(){Va.cailloux=true;const x=clamp(tete.p.x+.85,-1.8,1.9),p=V(x,HAUT+.2,F(x,HAUT)+.1);S.eboule(p,1);etiquette(tete.p.clone().add(V(.1,.22,-.5)),'Caillou !','colle-toi au rocher',AMBRE,1.3);await wait(.35);for(let i=0;i<7;i++){Eclats.pierre(V(x+rnd(-.25,.25),HAUT+.1,F(x,HAUT-.2)+.12),V(0,0,.5),2,3.2);await wait(.09)}await wait(1);S.eboule(V(x,.2,1),.7)}

/* ----- Mains : casque ----- */
const dgt=V(),pau=V();
function mainsNues(dt){
  for(const a of P){
    if(Jeu.vr){a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.mapM);
      dgt.set(0,1,0).applyQuaternion(a.hq);pau.set(0,0,-1).applyQuaternion(a.hq);a.pp.copy(a.hp).addScaledVector(dgt,.055).addScaledVector(pau,.025);
      const v=a.hl.distanceTo(a.lp)/Math.max(dt,.004);a.lp.copy(a.hl);a.vp=damp(a.vp,v,9,dt);a.sec=a.etat==='main'&&a.vp>1.1?1:0;
      const on=a.b.gach||a.b.serre,av=a.pb.gach||a.pb.serre,appui=on&&!av,relache=!on&&av,auto=M().auto,R0=auto?.17:.14;
      if(joue()&&!Jeu.intro){
        if(a.etat==='plante'){if(auto?appui:!on)lacherMain(a)}
        else{
          const ceint=a.hp.distanceTo(V(tete.p.x+a.k*.2,tete.p.y-.68,tete.p.z+.02).applyAxisAngle(V(0,1,0),0))<.24;
          if(a.coin){const f=fissure(a.pp.x,a.pp.y),pres=f.d<.12&&a.pp.z-F(f.x,f.y)<.17;if(pres&&!a.pr)hap(a,.25,25);a.pr=pres;
            if(auto?appui:relache){if(pres){const an=Math.acos(clamp(dgt.dot(V(0,.45,-.9).normalize()),-1,1))*DEG;poserCoin(f,lerp(1,.3,ss(22,75,an)),a);a.coin=false}else if(ceint||!auto){a.coin=false;S.clic()}}}
          else if(appui&&ceint){if(Va.stock>0){a.coin=true;S.clic();hap(a,.4,40)}else etiquette(tete.p.clone().add(V(0,-.25,-.45)),'Plus de coinceur','',AMBRE,1)}
          else{const h=trouver(a.pp.x,a.pp.y,a.pp.z,R0);if(h&&h!==a.vu&&!h.libre)hap(a,.14,14);a.vu=h;if(h&&appui)prendre(a,h,h.ty==='fissure'?ss(.4,.8,Math.abs(pau.x)):1)}}}}
    /* image de la main */
    let p=a.hp,q=a.hq;if(a.etat==='plante'&&a.h){if(!a.gp){a.gp=V();a.gq=Q()}poseMain(a.h,a.k,a.gp,a.gq);p=a.gp;q=a.gq}
    a.p.copy(p);a.q.copy(q);if(a.tr>0){a.tr-=dt;const k=doux(clamp(1-a.tr/.12));a.p.lerpVectors(a.tp,p,k);a.q.copy(a.tq).slerp(q,k)}
    if(a.bge&&a.etat==='plante'){const j=.0032*a.bge;a.p.x+=rnd(-j,j);a.p.y+=rnd(-j,j)}
    const ferme=a.etat==='plante'||a.coin?1:0;a.mains.forEach((m,i)=>{m.visible=i===ferme&&Jeu.etat!=='menu';m.position.copy(a.p);m.quaternion.copy(a.q)});
    a.cm.visible=a.coin&&Jeu.etat!=='menu';if(a.coin){a.cm.position.set(0,.085,-.03).applyQuaternion(a.q).add(a.p);a.cm.quaternion.copy(a.q)}
    const po=t0.set(0,-.05,.01).applyQuaternion(a.q).add(a.p),ep=t1.set(a.k*.2,-.3,.03).applyQuaternion(rig.quaternion).add(tete.p);ep.lerp(po,.45);ep.y-=.27;ep.x+=a.k*.09;a.bras.position.copy(po);a.bras.lookAt(ep)}
}

/* ----- Mains : souris ou doigt ----- */
const rq=[repere(V(-.12,.75,-.6),V(.75,-.1,-.5)),repere(V(.12,.75,-.6),V(-.75,-.1,-.5))];
function platRoche(dt){
  for(const a of P){const w=a.vise;pb.set(a.k*.25,-.4,-.52).applyQuaternion(cam.quaternion).add(tete.p);qb.copy(cam.quaternion).multiply(rq[a.i]);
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
function coincer(){if(LIEU!=='roche'||!joue()||P.some(a=>a.vise))return;const dit=(a,b)=>etiquette(tete.p.clone().add(V(0,-.12,-.6)),a,b,AMBRE,1.2);if(!Va.stock)return dit('Plus de coinceur','');
  let b=null;for(let y=tete.p.y-.45;y<tete.p.y+.62;y+=.07){const f=fissure(tete.p.x,y);if(Math.abs(f.x-tete.p.x)<.85&&f.y>tete.p.y-.5&&f.y<tete.p.y+.65&&!Va.coins.some(c=>Math.hypot(c.x-f.x,c.y-f.y)<.3)){const s=f.y-Math.abs(f.x-tete.p.x)*.6;if(!b||s>b.s)b={...f,s}}}
  if(!b)return dit('Pas de fissure ici','rapproche-toi de la ligne noire');
  let a=P.find(a=>a.etat==='main');if(!a){const T=tenus();if(T.length<2)return;const v=P[b.x<tete.p.x?0:1];a=v.etat==='plante'?v:T[0];lacherMain(a)}
  a.sec=0;a.coin=true;a.vise={f:b,t:0,q:.62+.38*Math.random()**.7,p0:a.hp.clone(),q0:a.hq.clone()}}

/* ----- Passage d'un mur à l'autre ----- */
async function changerMur(l){if(l===LIEU)return;reparer();Traces.vide();viderCoins();if(l==='roche')falaise.faire(sc);LIEU=l;memo.ecrire({lieu:l});appliquerMur()}
function appliquerMur(){const r=LIEU==='roche';mur.m.visible=!r;if(falaise.g)falaise.g.visible=r;Decor.stalac.visible=Decor.glacon.visible=!r;for(const a of P){a.g.visible=a.gant.visible=!r;a.mains.forEach(m=>m.visible=false);a.cm.visible=false}for(const b of bottes)b.m.geometry=r?botteR:botteG;Traces.m.visible=!r}
