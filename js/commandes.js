/* ===================== Commandes, boucle d'images, casque et souris ===================== */
const hud=$('#hud'),menu=$('#menu');let sess=null,dern=0,nb=0,tnb=0,souris={x:0,y:0},geste=null,visee=null;
Jeu.tx=0;
/* ----- Souris ou doigt : on glisse vers le bas pour frapper ----- */
const ray=new T3.Raycaster(),v2=new T3.Vector2();
function surGlace(x,y){v2.set(x/innerWidth*2-1,1-y/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(v2,cam);const o=ray.ray.origin,d=ray.ray.direction,p=V();let a=0;for(let t=.1;t<14;t+=.05){p.copy(o).addScaledVector(d,t);if(Math.abs(p.x)<2.8&&p.y>0&&p.y<HAUT+1.2&&p.z<F(p.x,p.y)){let l=t-.05,h=t;for(let i=0;i<8;i++){const m=(l+h)/2;p.copy(o).addScaledVector(d,m);p.z<F(p.x,p.y)?h=m:l=m}return p.clone()}}return null}
function commence(e){
  if(Jeu.vr)return;if(Jeu.etat==='sommet'){if(Jeu.fin)recommencer();return}if(Jeu.etat==='marche'){S.init();Glacier.clic(e);return}if(!joue()&&Jeu.etat!=='crev'||geste||P.some(a=>a.vise?.br))return;S.init();
  const c=surGlace(e.clientX,e.clientY)||(LIEU==='roche'?tete.p.clone().add(V(0,0,-.6)):null);if(!c)return;if(Jeu.regarde&&c.y<tete.p.y-.75){saisirPied(e,c);cv.setPointerCapture?.(e.pointerId);return}if(LIEU==='roche'){viserPrise(c,e.clientX,e.clientY);return}const dy=c.y-tete.p.y,dx=c.x-tete.p.x;
  if(dy>1.08||dy<-.55||Math.abs(dx)>1){etiquette(tete.p.clone().add(V(clamp(dx,-.5,.5),clamp(dy,-.3,.45),-.62)),'Hors de portée',dy>0?'vise un peu plus bas':'vise plus près de toi',AMBRE,1);return}
  const L=P.filter(a=>a.etat==='main');let a=L.length===2?P[dx<0?0:1]:L[0];if(!a){a=P[0].c.y<P[1].c.y?P[0]:P[1];degager(a)}
  a.vise={c,ph:'arme',t:0};geste={a,id:e.pointerId,h:[[e.clientX,e.clientY,e.timeStamp]]};cv.setPointerCapture?.(e.pointerId)}
function bouge(e){if(Jeu.gp){if(Jeu.gp.id===e.pointerId)glisserPied(e);return}souris.x=e.clientX/innerWidth*2-1;souris.y=e.clientY/innerHeight*2-1;if(!geste||geste.id!==e.pointerId)return;const h=geste.h,ce=e.getCoalescedEvents?.();for(const k of ce?.length?ce:[e])h.push([k.clientX,k.clientY,k.timeStamp]);if(h.length>60)h.splice(1,h.length-60);if(e.clientY-Math.min(...h.map(k=>k[1]))>innerHeight*.3)lache(e)}
function lache(e){Glacier.va=null;if(Jeu.gp&&Jeu.gp.id===e.pointerId){const b=Jeu.gp.b;Jeu.gp=null;if(b.act)poserPied(b);return}if(!geste||geste.id!==e.pointerId)return;const{a,h}=geste,H=innerHeight;geste=null;let v=0,lat=0,sg=0;
  for(let i=0;i<h.length;i++)for(let j=i+1;j<h.length;j++){const d=h[j][2]-h[i][2];if(d<22||d>320)continue;const x=h[j][0]-h[i][0],y=h[j][1]-h[i][1];if(y<=0)continue;const w=Math.hypot(x,y)/d*1000/H*1.5;if(w>v){v=w;lat=Math.atan2(Math.abs(x),y)*DEG;sg=Math.sign(x)}}
  a.vise.ph='part';a.vise.t=0;Object.assign(a.vise,{v,lat,sg})}
cv.addEventListener('pointerdown',commence);addEventListener('pointermove',bouge);addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
const qa=Q(),qb=Q(),pa=V(),pb=V(),eu=new T3.Euler();
function mainsPlat(dt){
  for(const a of P){const w=a.vise;
    /* repos : piolets bas de chaque côté */
    pb.set(a.k*.3,-.47,-.6).applyQuaternion(tete.w).add(tete.p);qb.setFromEuler(eu.set(-.12,a.k*.22,a.k*-.12)).premultiply(rig.quaternion);
    if(w?.br){ /* visser une broche : une main travaille, l'autre tient tout le poids */
      w.t+=dt;const v=clamp((w.t-.35)/1.35),k=doux(clamp(w.t/.35));qa.setFromUnitVectors(V(0,0,-1),w.n.clone().negate());pa.copy(w.c).addScaledVector(w.n,.075+.172*(1-v));a.hp.lerpVectors(w.p0,pa,k);a.hq.copy(w.q0).slerp(qa,k);if(k>=1){a.hq.multiply(qb.setFromAxisAngle(V(0,0,1),.5*Math.sin(v*20)));a.br.c=w.c;a.br.v=v;w.s-=dt;if(w.s<0){w.s=.11;S.visse(w.c);Eclats.glace(w.c,w.n,1,.5)}}
      if(v>=1){a.vise=null;a.br=null;poserBroche(w.c,w.n,w.q,a)}continue}
    if(w){w.t+=dt;const n=normale(w.c.x,w.c.y,.07);
      if(w.ph==='arme'){qb.setFromEuler(eu.set(.72,a.k*.05,0));pb.copy(w.c).add(V(a.k*.03,-.32,.5));a.kk=16}
      else{const r=(w.lat||0)/DEG*.6*w.sg;qa.setFromEuler(eu.set(0,0,-r));pa.copy(w.c).sub(POINTE.clone().applyQuaternion(qa));const k=clamp(w.t/.085);qb.copy(a.hq).slerp(qa,k*k);pb.copy(a.hp).lerp(pa,k*k);if(k>=1){a.hq.copy(qa);a.hp.copy(pa);a.vise=null;impact(a,w.c,n,w.v,w.lat,14);if(a.etat==='plante')hisse();continue}a.hq.copy(qb);a.hp.copy(pb);continue}}
    const k=1-Math.exp(-(w?20:9)*dt);if(a.etat==='plante'){a.hp.copy(a.p);a.hq.copy(a.q)}else{a.hp.lerp(pb,k);a.hq.slerp(qb,k)}}}
function hisse(){const T=tenus();if(!T.length)return;const y0=rig.position.y,x0=rig.position.x,hy=Math.max(...T.map(a=>a.c.y)),y1=Math.max(y0,hy-2.06),x1=clamp(T.reduce((s,a)=>s+a.c.x,0)/T.length*.9,-1.6,1.6),n=Jeu.nh=(Jeu.nh||0)+1;wait(.16).then(()=>tween(.62,k=>{if(Jeu.nh!==n||!['sol','grimpe'].includes(Jeu.etat)||!tenus().length)return;rig.position.y=lerp(y0,y1,k);rig.position.x=lerp(x0,x1,k);if(rig.position.y>.03&&Jeu.etat==='sol')Jeu.etat='grimpe'},doux))}

/* clavier : flèches gauche et droite pour tourner ; dès qu'on grimpe, on se remet face au mur */
const touches={};addEventListener('keydown',e=>{if(!hud.hidden){touches[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}});addEventListener('keyup',e=>{touches[e.code]=false});addEventListener('blur',()=>{for(const k in touches)touches[k]=false});
function tournerPlat(dt){const s=(touches.ArrowLeft?1:0)-(touches.ArrowRight?1:0);if(s&&libreCap()&&Jeu.etat!=='corde'&&!geste)pivoter(s*1.7*dt);else if(['grimpe','chute','crev'].includes(Jeu.etat)&&Math.abs(rig.rotation.y)>.002&&Jeu.etat!=='crev'){const y=Math.atan2(2*(rig.quaternion.w*rig.quaternion.y),1-2*rig.quaternion.y**2);pivoter(-y*(1-Math.exp(-6*dt)))}}
/* ----- Boucle ----- */
function image(t,fr_){
  const dt=Math.min(.05,(t-dern)/1000||.016);dern=t;Jeu.tx=t;nb++;if(t-tnb>1000){Jeu.ips=Math.round(nb*1000/(t-tnb));nb=0;tnb=t;Flu.noter(Jeu.ips);
    /* casque qui peine : on allège les matières, une fois pour toutes */
    if(Jeu.vr&&Jeu.etat!=='menu'){Jeu.lent=Jeu.ips<64?(Jeu.lent||0)+1:0;if(Jeu.lent>4&&!Jeu.leger){Jeu.leger=true;for(const m of[mur.mat,Decor.mat,falaise.mat,Vide.mat])if(m){m.defines.LEGER=1;m.needsUpdate=true}}}}
  if(Jeu.pause&&!Jeu.vr)return;horloge(dt);U.uT.value=now;
  if(Jeu.vr){const vp=fr_?.getViewerPose?.(R.xr.getReferenceSpace());if(vp){const a=vp.transform.position,b=vp.transform.orientation;tete.l.set(a.x,a.y,a.z);tete.q.set(b.x,b.y,b.z,b.w);if(Jeu.caler){Jeu.caler--;if(!Jeu.caler){Pos.regler();if(Jeu.glacier){if(Jeu.intro)Glacier.debut()}else placer(0,0,F(0,1.6)+.62,false);tete.p.copy(tete.l).applyQuaternion(rig.quaternion).add(rig.position);poseConsigne()}}}mains(dt)}
  else{const s=calme?0:1,mv=!('ontouchstart'in window),som=Jeu.etat==='sommet',me=Jeu.etat==='menu';tete.l.set(0,1.62,0);
    const lx=me?-.1+.05*Math.sin(now*.2)*s:mv?-souris.x*(som?.8:.4):0,ly=me?.2:som?(mv?-souris.y*.35:0)+.02:mv?(-souris.y*.62+(souris.y>.55?-(souris.y-.55)*1.5:0)+.2):.24;
    if(!Jeu.gp){const bs=Jeu.bas&&joue();Jeu.lx=damp(Jeu.lx??lx,bs?lx*.7:lx,5,dt);Jeu.ly=damp(Jeu.ly??ly,bs?-1.12-(mv?souris.y*.2:0):ly,5,dt)}cam.rotation.set(Jeu.ly,Jeu.lx,Jeu.etat==='chute'&&s?Math.sin(now*7)*.035*clamp(Jeu.vy/6):0,'YXZ');{const f=(innerWidth<innerHeight?84:70)+(Jeu.etat==='chute'&&s?clamp(Jeu.vy/9)*16:0);if(Math.abs(f-cam.fov)>.05){cam.fov=damp(cam.fov,f,7,dt);cam.updateProjectionMatrix()}}cam.position.copy(tete.l);tete.q.copy(cam.quaternion);
    if(Jeu.etat==='marche'){const w=Jeu.lx+(mv?-souris.x*.35:0);cam.rotation.set(Jeu.ly-.3,w,0,'YXZ');tete.q.copy(cam.quaternion)}
    if(!som&&!me&&!['chute','crev','marche'].includes(Jeu.etat))rig.position.z=damp(rig.position.z,F(clamp(rig.position.x,-2,2),rig.position.y+1.6)+.86,5,dt)}
  if(!Jeu.vr)tournerPlat(dt);
  const ma=Jeu.glacier&&(Jeu.etat==='marche'||Jeu.etat==='sommet');if(ma){tete.p.copy(tete.l).applyQuaternion(rig.quaternion).add(rig.position);tete.f.set(0,0,-1).applyQuaternion(tete.q).applyQuaternion(rig.quaternion);Glacier.marche(dt)}else corps(dt);rig.updateMatrixWorld();tete.p.copy(tete.l).applyQuaternion(rig.quaternion).add(rig.position);tete.f.set(0,0,-1).applyQuaternion(tete.q).applyQuaternion(rig.quaternion);tete.w.copy(rig.quaternion).multiply(tete.q);majCap(dt);
  if(ma)Glacier.corps();else if(LIEU==='roche'){if(!Jeu.vr)platRoche(dt);mainsNues(dt)}else{if(!Jeu.vr)mainsPlat(dt);piolets(dt)}if(!ma)pieds(dt);
  const alt=Math.max(0,rig.position.y),st=Jeu.st;st.haut=Math.max(st.haut,alt);
  if(joue()&&Jeu.etat!=='sol'){const T=tenus();if(LIEU==='roche'){if(!Va.cailloux&&alt>4.4)tombeCailloux();if(T.length&&(tete.p.y>HAUT+.1||tete.p.y>HAUT-.4&&T.some(a=>a.h?.som)))arrivee()}else if(Jeu.glacier){if(tete.p.y>HAUT+.1&&T.length)Glacier.sortie()}else{if(!st.glacon&&alt>3.4)tombeGlacon();if(!st.coulee&&alt>6)coulee();if(tete.p.y>HAUT+.1&&T.length)arrivee()}}
  majGlacon(dt);majCoulee(dt);
  if(Jeu.glacier&&Jeu.etat!=='menu'){U.uJ.value=damp(U.uJ.value,.42,1.2,dt);U.uL.value=ma?-6:HAUT+.3}else if(Jeu.aventure&&LIEU==='glace'&&Jeu.etat!=='menu'){U.uJ.value=damp(U.uJ.value,.42+clamp(alt/9)*.4,.8,dt);U.uL.value=-6}else{
  const J=Jeu.etat==='sommet'?1:Jeu.etat==='menu'?.3:LIEU==='roche'?.25+clamp(alt/9)*.6:clamp(alt/9)*.8;U.uJ.value=damp(U.uJ.value,J,.8,dt);U.uL.value=damp(U.uL.value,Jeu.etat==='sommet'?-3:Jeu.etat==='menu'?4.2:LIEU==='roche'?lerp(4.6,-1.5,ss(0,1,alt/6)):lerp(8.6,1.4,ss(0,1,alt/7.5)),1.2,dt)}
  Eclats.maj(dt,tete.p);
  for(const e of etiq){if(!e.m.visible)continue;e.t-=dt;if(e.t<=0){e.m.visible=false;continue}e.m.position.y+=dt*.035;tete.f.y<-.55?e.m.up.set(0,0,-1).applyQuaternion(rig.quaternion):e.m.up.set(0,1,0);e.m.lookAt(tete.p);e.m.material.opacity=clamp(e.t*4)}
  const vis=Jeu.etat!=='menu'&&Jeu.etat!=='sommet',gl=LIEU==='glace';cordes(vis);
  vv=damp(vv,Jeu.vr&&['chute','crev'].includes(Jeu.etat)?.6:0,['chute','crev'].includes(Jeu.etat)?16:4,dt);uV.value=vv;voile.visible=vv>.01||uA.value>.002;
  for(const a of P){a.gant.visible=gl&&Jeu.etat!=='menu';a.g.visible=a.gant.visible&&!ma&&(!a.br||a.etat==='plante');voirBroche(a);a.bras.visible=Jeu.etat!=='menu';if(Jeu.etat==='menu')for(const m of[...a.mains,a.cm])m.visible=false}for(const b of bottes)b.m.visible=Jeu.etat!=='menu';consigne.m.visible=Jeu.vr&&(Jeu.intro||!Tuto.actif&&(Jeu.glacier?ma&&Glacier.zl()>1:alt<2.5))&&Jeu.etat!=='sommet';Tuto.maj(dt);
  if((Jeu.tm=(Jeu.tm||0)-dt)<0){Jeu.tm=.25;affiche(alt)}
  S.vent(alt+(LIEU==='roche'?4:0),Jeu.rafale);S.oreille(tete.p,tete.f);R.render(sc,cam)}
function affiche(alt){const ma=Jeu.etat==='marche';const T=Jeu.etat==='sommet'?Jeu.st.t:now-Jeu.st.t0;
  const coul=f=>f>.5?EAU:f>.25?AMBRE:CORAIL;
  if(Jeu.vr)montre.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,1)',30);tx(g,ma?`${Math.max(0,Math.round(Glacier.zl()-(Jeu.aventure?ZM+1.4:FINZ)))} m`:`${fr(alt)} m`,w/2,54,80,EAU,800,'center');const r=joue()&&alt>.4?risque():null;tx(g,r?(r.sol?'chute au sol':`chute ${fr(r.d)} m`):chrono(T),20,116,38,r?(r.sol||r.arr?CORAIL:r.d>4?AMBRE:CLAIR):CLAIR,700,'left',176);tx(g,`${Jeu.ips} i/s`,w-20,116,40,AMBRE,700,'right');
    P.forEach((a,i)=>{const x=20+i*134,q=bottes[i].act?0:bottes[i].q;g.fillStyle='rgba(238,247,251,.18)';g.fillRect(x,146,126,22);g.fillRect(x,174,126,10);g.fillStyle=coul(a.force);g.fillRect(x+(i?0:126*(1-a.force)),146,126*a.force,22);g.fillStyle=teinteQ(q);g.fillRect(x+(i?0:126*(1-q)),174,126*q,10)})});
  else{$('#alt').textContent=ma?Math.max(0,Math.round(Glacier.zl()-(Jeu.aventure?ZM+1.4:FINZ)))+' m à faire':fr(alt)+' m';$('#tps').textContent=`${chrono(T)} · ${Jeu.ips} i/s`;P.forEach((a,i)=>{const e=$(i?'#fd':'#fg');e.style.transform=`scaleX(${a.force.toFixed(3)})`;e.style.background=coul(a.force);const p=$(i?'#pd':'#pg'),q=bottes[i].act?0:bottes[i].q;p.style.transform=`scaleX(${q.toFixed(3)})`;p.style.background=teinteQ(q)});$('#bp').hidden=facile();$('#bc').textContent=`${LIEU==='roche'?'Coinceur':'Broche'} (${Va.stock})`;{const e=$('#ris'),r=joue()&&alt>.4?risque():null;e.hidden=!r;if(r){e.textContent=r.sol?'Chute possible : jusqu\u2019au sol':`Chute possible : ${fr(r.d)} m${r.arr?`, ${r.arr} arrachée${r.arr>1?'s':''}`:''}`;e.style.color=r.sol||r.arr?CORAIL:r.d>4?AMBRE:EAU}}$('#bas').hidden=ma||Jeu.etat==='sommet'}}
let hudFin=()=>{};
const taille=()=>{if(R.xr.isPresenting)return;R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth>1100?1.5:2));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?84:70;cam.updateProjectionMatrix();Eclats.pt.material.uniforms.uH.value=R.domElement.height*.75};addEventListener('resize',taille);

/* ----- Entrée et sortie du casque ----- */
async function casque(){
  if(sess)return;S.init();const er=$('#err');er.hidden=true;
  try{sess=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']})}catch(e){er.textContent='Le casque a refusé l\u2019entrée en VR. Recharge la page et accepte la demande.';er.hidden=false;return}
  let sol='local-floor';try{await sess.requestReferenceSpace('local-floor')}catch(e){sol='local'}
  R.xr.enabled=true;R.xr.setReferenceSpaceType(sol);R.xr.setFoveation(1);
  for(let i=0;i<2;i++){const g=R.xr.getControllerGrip(i);rig.add(g);if(!g.vu){g.vu=true;g.addEventListener('connected',e=>{const a=P[e.data.handedness==='left'?0:e.data.handedness==='right'?1:i];a.src=e.data;a.grip=g});g.addEventListener('disconnected',()=>{for(const a of P)if(a.grip===g)a.src=null})}P[i].grip??=g}
  await R.xr.setSession(sess);R.xr.setReferenceSpace(null);Pos.ref=R.xr.getReferenceSpace();Pos.dy=0;Pos.assis=false;Pos.sol=sol==='local-floor';menu.hidden=true;hud.hidden=true;Jeu.vr=true;Jeu.intro=true;if(!memo.lire().mode)Jeu.mode='amples';depart();Jeu.caler=6;R.xr.getReferenceSpace()?.addEventListener?.('reset',()=>{if(auSol())Jeu.caler=2});
  Eclats.pt.material.uniforms.uH.value=1500;cam.rotation.set(0,0,0);
  sess.addEventListener('end',()=>{sess=null;R.xr.enabled=false;Jeu.vr=false;R.xr.setReferenceSpace(null);Pos.ref=null;Pos.dy=0;Tuto.pile.length=0;Tuto.p.m.visible=false;rig.rotation.set(0,0,0);quitter();taille()})}
function quitter(){Jeu.etat='menu';Tuto.pile.length=0;Tuto.fermer();if(Jeu.aventure&&!Jeu.glacier){Jeu.glacier=true;LIEU='glace';appliquerMur()}for(const r of document.querySelectorAll('input[name=mur]'))r.checked=r.value===lieu();for(const[n,v]of[['mode',Jeu.mode],['niv',Jeu.niv]])for(const r of document.querySelectorAll(`input[name=${n}]`))r.checked=r.value===v;Jeu.bas=false;Jeu.gp=null;bilan.m.visible=false;uA.value=0;geste=null;for(const a of P){a.etat='main';a.vise=null;a.tenu=false}rig.rotation.set(0,0,0);if(Jeu.glacier){Glacier.poser0();rig.position.set(0,Glacier.sol(0,8)+.25,8).add(Glacier.o);Glacier.voir()}else rig.position.set(-.35,0,F(0,1.6)+2.5);menu.hidden=false;hud.hidden=true;Jeu.rafale=0}
const AIDE={glacier:'<b>Avance avec Z ou la flèche du haut</b>, tourne avec les flèches gauche et droite, ou garde le doigt appuyé au loin. <b>Clique la neige devant toi pour la sonder</b> : un bruit sourd, c\u2019est creux, passe ailleurs. Si le pont cède, frappe la glace tout de suite.',glace:'<b>Appuie sur la glace au-dessus de toi, puis glisse vers le bas</b>, sec et bien droit. <b>Broche (C)</b> tous les deux mètres : tu es seul, c\u2019est elle qui arrête ta chute.',roche:'<b>Clique sur les prises pour grimper</b>, les plus sombres cassent. <b>Coinceur (C)</b> dans la fissure noire tous les deux mètres : tu es seul, c\u2019est lui qui arrête ta chute.'};
function plat(){S.init();Jeu.intro=false;menu.hidden=true;hud.hidden=false;Jeu.vr=false;depart();for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.5));const p=$('#aide');regarderPieds(false);clearTimeout(p.t);p.className='';if(Tuto.on){Tuto.lancer(epreuve());return}p.innerHTML=AIDE[epreuve()]+(facile()||Jeu.glacier?'':hard()?' <b>Pieds (F) :</b> ils ne bougent pas tout seuls, glisse-les et lâche.':' <b>Pieds (F)</b> bien placés : tes bras tiennent deux fois plus.');regarderPieds(false);p.hidden=false;clearTimeout(p.t);p.t=setTimeout(()=>p.hidden=true,14000)}
$('#bvr').addEventListener('click',casque);$('#bplat').addEventListener('click',plat);$('#bq').addEventListener('click',quitter);
$('#bson').addEventListener('click',e=>{S.coupe(!S.muet);e.currentTarget.setAttribute('aria-pressed',String(!S.muet));e.currentTarget.textContent=S.muet?'Son coupé':'Son activé'});
for(const r of document.querySelectorAll('input[name=mode]')){r.checked=r.value===Jeu.mode;r.addEventListener('change',()=>{Jeu.mode=r.value;memo.ecrire({mode:r.value});dessineConsigne()})}
addEventListener('keydown',e=>{if(hud.hidden||e.repeat)return;if(e.key==='Escape')quitter();if(e.code==='KeyP')Tuto.passer();if(Jeu.etat==='marche')return;if(e.code==='KeyC')coincer();if(e.code==='KeyF'&&!facile())regarderPieds();if(e.code==='KeyS'||e.code==='Space'){e.preventDefault();reposer()}});
$('#bc').addEventListener('click',coincer);$('#br').addEventListener('click',reposer);$('#bp').addEventListener('click',()=>regarderPieds());
for(const r of document.querySelectorAll('input[name=niv]'))r.addEventListener('change',()=>changerNiveau(r.value));
const PARC0=PARCOURS[reg.parcours]?reg.parcours:'aventure';
for(const r of document.querySelectorAll('input[name=pos]')){r.checked=r.value===Pos.mode;r.addEventListener('change',()=>{Pos.mode=r.value;memo.ecrire({pos:r.value})})}
{const c=$('#ctuto');c.checked=Tuto.on;c.addEventListener('change',()=>{Tuto.on=c.checked;memo.ecrire({tuto:c.checked?'oui':'non'})})}
for(const r of document.querySelectorAll('input[name=mur]')){r.checked=r.value===PARC0;r.addEventListener('change',()=>{changerMur(r.value);quitter();dessineConsigne()})}
document.addEventListener('visibilitychange',()=>{Jeu.pause=document.hidden;dern=performance.now()});
/* gâchette au sommet : on recommence */
setInterval(()=>{if(!Jeu.vr||!Jeu.fin){Jeu.relache=false;return}const g=P.some(a=>a.src?.gamepad?.buttons[0]?.value>.5);if(!g)Jeu.relache=true;else if(Jeu.relache){Jeu.relache=false;recommencer()}},90);
navigator.xr?.isSessionSupported?.('immersive-vr').then(ok=>{$('#bvr').hidden=!ok;$('#novr').hidden=ok}).catch(()=>{$('#novr').hidden=false});if(!navigator.xr)$('#novr').hidden=false;
appliquerMur();if(PARC0!=='glace')changerMur(PARC0);taille();quitter();dessineConsigne();document.fonts?.load(`800 60px ${FN}`).then(()=>Promise.all([500,700,900].map(w=>document.fonts.load(`${w} 60px ${FN}`)))).then(dessineConsigne).catch(()=>{});
R.setAnimationLoop(image);
