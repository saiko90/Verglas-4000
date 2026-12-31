/* ===================== La montée enregistrée =====================
   À chaque vire atteinte, dans la tente et au début de chaque étape de l'aventure, tout est noté : l'heure, le ventre, le sac, le ciel, les prises qui manquent.
   On peut fermer le jeu et reprendre au même endroit, même un autre jour. Une seule montée est gardée, la dernière. Elle s'efface au sommet, et si l'on meurt en hardcore. */
const Sauve={cle:'verglas-4000-montee',choisi:false,id:0,occupe:false,
  lire(){try{const s=JSON.parse(localStorage.getItem(this.cle)||'null');return s&&s.v===1&&PARCOURS[s.l]&&NIVEAUX[s.niv]?s:null}catch(e){return null}},
  effacer(){const s=this.lire();if(!s||s.id!==this.id)return;try{localStorage.removeItem(this.cle)}catch(e){}this.choisi=false},
  /* une montée neuve commence */
  neuve(){this.id=Math.floor(Math.random()*1e9)},
  noter(){if(this.occupe||Jeu.intro||['menu','sommet','chute'].includes(Jeu.etat)||Jeu.glacier)return false;const J=Jeu.st,T=Tente,liste=f=>prises.reduce((L,h,i)=>(f(h)&&L.push(i),L),[]),dans=Jeu.etat==='tente'&&T.mur,ro=LIEU==='roche';
    const s={v:1,id:this.id,q:Date.now(),l:lieu(),ep:LIEU,niv:Jeu.niv,camp:ro?(PLAT[Va.ou]?Va.ou:Va.camp):'pied',x:+tete.p.x.toFixed(2),y:Math.max(0,+rig.position.y.toFixed(1)),t:+(now-J.t0).toFixed(1),st:{...J,t0:0},vie:{ch:Vie.ch,en:Vie.en,sa:Vie.sa,bl:Vie.bl,dormi:Vie.dormi,av:{...Vie.av},bandes:[...Vie.bandes]},sac:{...Sac.st},biv:!!Jeu.biv,
      met:{ph:Meteo.ph,t:Meteo.t,te:Meteo.te,nu:Meteo.nu,dp:Meteo.dp,aube:Meteo.aube,eclat:Meteo.eclat,tn:Meteo.tn,plan:Meteo.plan,hist:Meteo.hist.map(v=>+v.toFixed(2)),mer:U.uMer.value},vus:[...Va.vus],par:[...Va.par],four:{p:[...Four.pris],o:Four.ouvert,k:Four.coups,L:Four.L.map(e=>({t:e.t,s:e.s,f:e.fini?1:0}))},av:Jeu.aventure?{t:[...Av.t],s:Av.s}:null,
      tente:dans?{x:T.c.x,y:T.o.y+1.5,av:T.av,eau:T.eau,chaud:T.chaud,suite:T.suite,base:Va.baseId==='tente'}:null,n:prises.length,o:liste(h=>h.off),f:liste(h=>h.fragile),c:liste(h=>h.cassee&&!h.off)};
    /* un objet tenu en main compte encore dans le sac */
    for(const a of P)if(a.oc?.k==='obj'&&a.oc.n in VIVRES&&!a.oc.fini)s.sac[a.oc.n]++;
    try{localStorage.setItem(this.cle,JSON.stringify(s));return true}catch(e){return false}},
  /* où en est-on ? une ligne courte pour l'accueil */
  ou(s){return s.tente?`dans ta tente, à ${Math.round(s.y)} m`:s.ep==='glace'?'au pied de la cascade':s.camp==='pied'?'au pied de la falaise':`${PLAT[s.camp]?.nom||'sur une vire'}, à ${Math.round(PLAT[s.camp]?.y??s.y)} m`},
  quand(s){const d=new Date(s.q),j=Math.round((new Date().setHours(0,0,0,0)-new Date(s.q).setHours(0,0,0,0))/864e5),h=`${d.getHours()} h ${String(d.getMinutes()).padStart(2,'0')}`;return j<=0?`aujourd\u2019hui, ${h}`:j===1?`hier, ${h}`:`il y a ${j} jours`},
  async charger(){const s=this.lire();this.choisi=false;if(!s||this.occupe)return false;this.occupe=true;const vr=Jeu.vr;await fondu(1,.25);
    if(Jeu.niv!==s.niv)changerNiveau(s.niv);if(lieu()!==s.l)await changerMur(s.l);depart();Tuto.pile.length=0;
    if(s.l==='aventure'){Av.libres();Jeu.glacier=false;viderCoins();resetPieds();
      if(s.ep==='roche'){mettreLieu('roche');appliquerMur();falaise.tirer();depart(true)}else{Jeu.etat='sol';placer(0,0,F(0,1.6)+(vr?.62:.86),false);appliquerMur();for(const b of bottes)b.p.set(b.k*.14,0,1)}
      if(s.av){Av.t=s.av.t;Av.s={...Av.s,...s.av.s}}}
    const ro=LIEU==='roche';this.id=s.id;Object.assign(Vie,s.vie);Vie.bandes=[...s.vie.bandes];Sac.st={...VIVRES,...s.sac};Jeu.biv=s.biv;const{mer,...m}=s.met;Object.assign(Meteo,m,{raf:0,bip:0});U.uMer.value=mer||0;
    if(ro&&s.n===prises.length){const O=new Set(s.o),f=new Set(s.f),c=new Set(s.c);prises.forEach((h,i)=>{h.off=O.has(i);h.fragile=f.has(i);h.cassee=h.off||c.has(i);h.usee=0;h.mien=0;falaise.peindre(h,h.cassee?'absente':h.fragile?'fendue':'')});falaise.craies()}
    if(ro){if(s.four?.L)Four.rouvrir(s.four);Va.camp=s.camp;Va.vus=new Set(s.vus);Va.par.length=0;Va.par.push(...s.par);
      const p=PLAT[s.camp]||PLAT.pied;debout(p,clamp(s.x,p.x0+.2,p.x1-.2));Va.relais(p.id,V(p.rx,p.ry-.1,F(p.rx,p.ry)+.09));Va.ou=p.id;
      if(s.tente)Tente.refaire(s.tente)}
    Object.assign(Jeu.st,s.st,{t0:now-s.t});if(!vr)for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3));this.occupe=false;await fondu(0,.7);
    if(Jeu.biv&&!Vie.dormi&&Tente.phase==='sac')Tuto.lancer('bivouac');else if(!s.tente&&s.camp==='pied')Tuto.lancer(epreuve());
    etiquette(tete.p.clone().add(cote(.02,.02,-.55)),'Te revoilà !',s.tente?'bien au chaud, comme tu l\u2019as laissé':s.camp==='pied'?'la montée t\u2019attendait':'tout ton matériel est avec toi',EAU,3);return true},
  /* à l'écran d'accueil */
  menu(){const s=this.lire(),b=$('#brep'),p=$('#prep');if(!b)return;b.hidden=p.hidden=!s;if(s)p.textContent=`Ta montée t\u2019attend : ${this.ou(s)}, niveau ${NIVEAUX[s.niv].nom.toLowerCase()}, ${this.quand(s)}.`}};
