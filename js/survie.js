/* ===================== Survie : froid, énergie, blessures =====================
   Rien ne s'affiche devant les yeux. Le givre gagne les bords de la vue et les mains tremblent quand on a froid ;
   on souffle et les bras se vident plus vite quand on a faim ; une main blessée fatigue plus vite. La montre donne les chiffres. */
const Vie={ch:1,en:1,sa:1,bl:-1,page:0,dormi:false,ko:false,gi:0,so:0,bu:0,bandes:[0,0],
  neuf(o={}){Object.assign(this,{ch:.95,en:.9,sa:1,bl:-1,dormi:false,ko:false,gi:0,av:{en:9,ch:9},mot:''},o);this.bandes[0]=this.bandes[1]=0},
  /* la montre sonne quand il devient urgent de manger ou de se réchauffer */
  av:{en:9,ch:9},mot:'',tm:0,
  prevenir(dt){for(const[k,S1,n,p]of[['en',[.34,.16,.05],'MANGE','une barre dans ton sac'],['ch',[.36,.18,.06],'RÉCHAUFFE-TOI','thermos ou tente']]){const v=this[k],i=S1.filter(s=>v<s).length;if(i>(this.av[k]===9?0:this.av[k])){this.mot=n;this.tm=7;Meteo.bip=3.2;for(let j=0;j<2+i;j++)wait(j*.42).then(()=>{S.bip(P[0].hp);hap(P[0],.75,130)});if(k==='en')S.ventre();etiquette((this.pm||P[0].hp).clone().add(V(.02,.14,0)),k==='en'?i>1?'Tu meurs de faim':'Tu as faim':i>1?'Tu gèles':'Tu as froid',p,i>1?CORAIL:AMBRE,3.2)}this.av[k]=i}if(this.tm>0&&(this.tm-=dt)<=0)this.mot=''},
  get plancher(){return facile()?.3:0},
  /* un bras se vide plus ou moins vite, et récupère plus ou moins bien */
  cout(a){return(1+.8*ss(.42,0,this.en))*(1+.45*ss(.4,0,this.ch))*(a.i===this.bl?1.5:1)*(1+.35*Meteo.te)},
  repos(){return lerp(.55,1,ss(0,.45,Math.min(this.en,this.ch)))},
  blesser(q,i,gros,petit){if(facile())q*=.5;this.sa=Math.max(this.plancher,this.sa-q);if(i!==undefined&&this.bl<0){this.bl=i;this.bandes[i]=0}for(const a of P)hap(a,.9,180);if(gros)etiquette(tete.p.clone().add(cote(0,-.12,-.55)),gros,petit,CORAIL,2.6)},
  soigner(i){this.sa=Math.min(1,this.sa+.45);if(this.bl===i||this.bl<0)this.bl=-1;this.bandes[i]=1;note('soin');etiquette(P[i].hp.clone().add(V(0,.16,0)),'Main bandée','tu peux serrer de nouveau',EAU,1.8)},
  chauffer(q){this.ch=Math.min(1,this.ch+q)},nourrir(q){this.en=Math.min(1,this.en+q)},
  async evanouir(){if(this.ko)return;this.ko=true;for(const a of P)hap(a,1,400);Nuit.dire('Tu perds connaissance',this.ch<.1?'le froid a gagné':this.en<.1?'plus rien dans le ventre':'trop de blessures');await noir(1,1.1);await wait(1.9);
    if(hard()){Sauve.effacer();depart();Tuto.lancer(epreuve())}else{Sac.lacher();const base=LIEU==='roche'&&Va.baseId==='tente'&&Tente.enParoi();if(!base)Tente.annuler();Object.assign(this,{ch:.6,en:Math.max(.45,this.en),sa:.5});if(base)Va.reveil();else if(Jeu.etat==='marche')rebase();else if(Jeu.glacier)await Glacier.sortie();else{depart(true);if(Jeu.biv){if(!Jeu.tempete)bivouac();Tuto.lancer('bivouac')}}}
    Nuit.dire('');this.ko=false;await noir(0,1.2)},
  maj(dt){const E=Jeu.etat,vit=['sol','grimpe','corde','marche','tente','crev','four'].includes(E)&&!Jeu.intro;
    if(vit&&!this.ko){const k=facile()?.5:hard()?1.3:1,te=E==='tente',eff=E==='grimpe'?.0016:E==='marche'?.0009:0,guide=Tuto.actif?.65:1;this.en-=dt*k*(te?.0005:.0010+eff);
      if(te){const f=Tente.porte;this.ch+=dt*(Tente.feu?.022:0)+dt*(f>.7?.011:-.0045*Meteo.te)}
      else if(E!=='four'){this.ch-=dt*k*guide*.0088*Meteo.te;if(Meteo.te<.2)this.ch+=(this.ch<.8?.0022:-.0007)*dt}
      if(this.ch<.02)this.sa-=dt*.022*k;if(this.en<.02)this.sa-=dt*.008*k;else if(this.ch>.5&&this.en>.5&&this.bl<0)this.sa+=dt*.0012;
      const m=this.plancher;this.ch=clamp(this.ch,m);this.en=clamp(this.en,m);this.sa=clamp(this.sa,m);if(this.sa<=0)this.evanouir();this.prevenir(dt);
      /* souffle court quand on a faim, buée quand il gèle */
      if((this.so-=dt)<0){const f=ss(.42,.05,this.en);this.so=f>.02?lerp(4.6,1.6,f):1;if(f>.02)S.souffle(.35+.65*f)}
      if((this.bu-=dt)<0){this.bu=3.4;if(Meteo.te>.3||te||Meteo.aube||E==='four'){const b=bouche(V());for(let i=0;i<7;i++)Eclats.pt1(b,tv.copy(tete.f).multiplyScalar(rnd(.12,.42)).add(V(rnd(-.05,.05),rnd(.02,.1),rnd(-.05,.05))),rnd(.5,1.1),rnd(.02,.045),[.85,.9,1],.12,-.05)}}}
    else this.so=1;
    this.gi=damp(this.gi,vit?ss(.55,.04,this.ch):0,1.2,dt);const g=this.givre;g.visible=this.gi>.015;g.material.uniforms.uQ.value=this.gi;
    /* mains : plaie, puis bande */
    P.forEach((a,i)=>{const on=Jeu.etat!=='menu';this.plaies[i].visible=on&&this.bl===i;const b=this.linges[i],w=this.bandes[i];b.visible=on&&w>.02;if(b.visible)b.count=Math.ceil(w*7)});
    this.montre(dt);Topo.maj()},
  /* mains qui tremblent : seulement l'image, jamais le geste mesuré */
  trembler(){const k=ss(.4,.02,this.ch)*(facile()?.5:1);if(k<.02||Jeu.etat==='menu')return;for(const a of P){const w=now*(31+a.i*4),dx=.0042*k*Math.sin(w),dy=.0042*k*Math.sin(w*1.31+1);for(const m of[a.mi,a.etat==='main'?a.g:null,a.bras])if(m){m.position.x+=dx;m.position.y+=dy}if(Math.random()<.02*k)hap(a,.2*k,30)}},
  /* ----- La montre : on la touche de l'autre main pour changer de page ; le cadran se tourne tout seul vers les yeux ----- */
  tp:0,tour:0,
  montre(dt){if(!Jeu.vr)return;const m=montre.m,b=P[1],p=m.getWorldPosition(t0),d=Math.min(p.distanceTo(b.hp),Mains.ou(b,9,t1).distanceTo(p)+.045);this.pm=(this.pm||V()).copy(p);
    if(this.tp>0)this.tp-=dt;if(d<.1&&!this.tch&&this.tp<=0&&!b.oc&&!P[0].oc&&b.etat==='main'){this.tch=true;this.tp=.7;this.page^=1;note('page');S.clic();hap(b,.4,30);hap(P[0],.3,30);Jeu.tm=0}else if(d>.15)this.tch=false;
    /* le haut du cadran : vers le haut de la tête si on le voit de face, vers l'avant si on le voit de dessus ; on arrondit au quart de tour */
    const u=t1.copy(p).sub(tete.p).normalize(),f=u.dot(tv.set(0,1,0).applyQuaternion(P[0].bras.quaternion));u.multiplyScalar(1.2*(1-f*f)).add(tv.set(0,1,0).applyQuaternion(tete.w)).applyQuaternion(tmpQ.copy(P[0].bras.quaternion).invert());if(Math.hypot(u.x,u.z)>.2){let a=Math.atan2(-u.x,-u.z),e=Math.atan2(Math.sin(a-this.tour),Math.cos(a-this.tour));if(Math.abs(e)>.9){this.tour=Math.round(a/(Math.PI/2))*Math.PI/2}}
    this.ang=damp(this.ang||0,(this.ang||0)+Math.atan2(Math.sin(this.tour-(this.ang||0)),Math.cos(this.tour-(this.ang||0))),14,dt);m.rotation.set(-Math.PI/2,0,this.ang)},
  /* la regarde-t-on ? */
  lit(){if(!this.pm)return false;const v=t0.copy(this.pm).sub(tete.p),l=v.length();return l<.75&&v.dot(tete.f)/l>.86}};
const bouche=o=>o.set(0,-.085,-.045).applyQuaternion(tete.w).add(tete.p);
const teinteV=v=>v>.5?EAU:v>.25?AMBRE:CORAIL;

/* ----- Cadran ----- */
const icone=(g,k,x,y,s,c)=>{g.save();g.translate(x,y);g.strokeStyle=g.fillStyle=c;g.lineWidth=s*.13;g.lineCap='round';
  if(k==='froid')for(let i=0;i<6;i++){g.rotate(Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s*.5);g.moveTo(-s*.15,-s*.44);g.lineTo(0,-s*.29);g.lineTo(s*.15,-s*.44);g.stroke()}
  else if(k==='eclair'){g.beginPath();g.moveTo(s*.12,-s*.52);g.lineTo(-s*.28,s*.08);g.lineTo(-s*.02,s*.08);g.lineTo(-s*.12,s*.52);g.lineTo(s*.28,-s*.1);g.lineTo(s*.02,-s*.1);g.closePath();g.fill()}
  else{g.lineWidth=s*.27;g.beginPath();g.moveTo(0,-s*.36);g.lineTo(0,s*.36);g.moveTo(-s*.36,0);g.lineTo(s*.36,0);g.stroke()}g.restore()};
function dessineMontre(alt,T){const ma=Jeu.etat==='marche';montre.d((g,w,h)=>{const al=Meteo.bip>0&&Math.floor(now*5)%2;fond(g,w,h,al?'#4a1c14':'#0b1a24',64);
  const barre=(k,n,v,y)=>{const c=teinteV(v);icone(g,k,64,y+14,58,c);tx(g,n,112,y-6,36,CLAIR,700);g.fillStyle='rgba(238,247,251,.18)';g.beginPath();g.roundRect(112,y+20,w-148,20,10);g.fill();if(v>.02){g.fillStyle=c;g.beginPath();g.roundRect(112,y+20,Math.max(20,(w-148)*v),20,10);g.fill()}};
  if(!Vie.page){const p=Meteo.pression(),td=Meteo.tendance(),bas=td==='chute rapide',c=bas?CORAIL:td==='en baisse'?AMBRE:EAU;
    if(Vie.mot&&Math.floor(now*3)%2){g.fillStyle=CORAIL;g.beginPath();g.roundRect(18,18,w-36,96,20);g.fill();tx(g,Vie.mot,w/2,68,66,ENCRE,900,'center',w-60)}else tx(g,`${Math.round(Meteo.alt()).toLocaleString('fr-CH').replace(/[’'\u202f\u00a0]/g,' ')} m`,34,66,84,CLAIR,800,'left',w-190);if(!(Vie.mot&&Math.floor(now*3)%2))tx(g,`${Meteo.temp()}°`,w-30,66,72,CLAIR,700,'right');
    g.fillStyle='rgba(238,247,251,.2)';g.fillRect(34,126,w-68,3);g.fillRect(34,252,w-68,3);
    const H=Meteo.hist,x0=36,x1=206,lo=Math.min(...H),hi=Math.max(...H),e=Math.max(3,hi-lo);g.strokeStyle=c;g.lineWidth=8;g.lineJoin=g.lineCap='round';g.beginPath();H.forEach((v,i)=>{const x=lerp(x0,x1,i/(H.length-1)),y=190-((v-(hi+lo)/2)/e)*74;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();
    tx(g,`${bas?'↓ ':td==='remonte'?'↑ ':''}${Math.round(p)} hPa`,228,170,58,c,800,'left',w-250);tx(g,td,228,220,40,CLAIR,500,'left',w-250);
    barre('froid','Chaleur',Vie.ch,290);barre('eclair','Énergie',Vie.en,374);barre('plus','Santé',Vie.sa,458)}
  else{const r=expose()?risque():null,dist=ma?Math.max(0,Math.round(Glacier.zl()-(Jeu.aventure?ZM+1.4:FINZ))):0;
    tx(g,ma?`${dist} m à faire`:`${fr(alt)} m`,34,66,80,CLAIR,800,'left',w-60);tx(g,r?(r.sol?'chute au sol':`chute ${fr(r.d)} m`):chrono(T),34,140,48,r?(r.sol||r.arr?CORAIL:r.d>4?AMBRE:CLAIR):CLAIR,700,'left',w-190);tx(g,`${Jeu.ips} i/s`,w-30,140,48,AMBRE,700,'right');g.fillStyle='rgba(238,247,251,.2)';g.fillRect(34,188,w-68,3);
    P.forEach((a,i)=>{const x=34+i*212,q=bottes[i].act?0:bottes[i].q,L=200;tx(g,i?'Droite':'Gauche',x+(i?L:0),228,38,CLAIR,700,i?'right':'left');for(const[v,y,e,c]of[[a.force,290,44,teinteV(a.force)],[q,418,28,teinteQ(q)]]){g.fillStyle='rgba(238,247,251,.18)';g.beginPath();g.roundRect(x,y,L,e,10);g.fill();if(v>.03){g.fillStyle=c;g.beginPath();g.roundRect(x+(i?0:L*(1-v)),y,L*v,e,10);g.fill()}}});
    tx(g,'bras',w/2,262,36,CLAIR,500,'center');tx(g,'pieds',w/2,388,36,CLAIR,500,'center');if(LIEU==='roche'&&!ma&&Va.mou<50){const m=Math.max(0,Va.mou);tx(g,`coinceurs ${Va.stock}`,34,494,42,Va.stock>1?CLAIR:Va.stock?AMBRE:CORAIL,700);tx(g,`corde ${Math.floor(m)} m`,w-34,494,42,m>3.5?CLAIR:m>1?AMBRE:CORAIL,700,'right')}else tx(g,`protections : ${Va.stock}`,w/2,494,40,CLAIR,500,'center')}})}

/* boîtier au poignet, plaies et bandes sur la main (repère du poignet : -Z les doigts, +Y le dos) */
{const L=[[new T3.CylinderGeometry(.5,.54,1,4,1),0x1a242b,M4([0,.045,.078],[0,Math.PI/4,0],[.142,.017,.156])],[new T3.TorusGeometry(.0535,.0055,6,22),0x26343f,M4([0,.001,.078],[0,0,0],[.81,.72,2.6])],[new T3.CylinderGeometry(.006,.006,.012,8),0x9aa6ae,M4([.052,.044,.078],[0,0,Math.PI/2])]],m=new T3.Mesh(fusion(L),matDecor());m.frustumCulled=false;P[0].bras.add(m);montre.m.position.set(0,.0552,.078);montre.m.renderOrder=13;
 const to=new T3.CylinderGeometry(.04,.04,.0125,26,1,true);to.rotateX(Math.PI/2);
 Vie.plaies=P.map(a=>{const e=new T3.SphereGeometry(1,8,6),L=[];for(const[x,z,s]of[[.002,-.052,.013],[.017,-.043,.009],[-.016,-.060,.009],[.008,-.068,.007],[-.006,-.034,.007]])L.push([e,0xa3141c,M4([x*a.k,Mains.dos(x,z)-.0015,z],[0,0,0],[s,.0042,s*1.5])]);const m=new T3.Mesh(fusion(L),matDecor({brille:true,lampe:true}));m.frustumCulled=false;m.visible=false;a.mi.add(m);return m});
 Vie.linges=P.map(a=>{const m=new T3.InstancedMesh(fusion([[to,0xf1ece0]]),matDecor({lampe:true}),7);for(let i=0;i<7;i++)m.setMatrixAt(i,M4([-.003*a.k,-.0085,-.034-i*.0068],[.13*(i%2?1:-1),.13*(i%3-1),0],[1.10+.022*(i%3),.62+.016*(i%2),1]));m.frustumCulled=false;m.visible=false;a.mi.add(m);return m});
 /* givre : cristaux qui poussent depuis les bords de la vue */
 const g=Vie.givre=new T3.Mesh(new T3.SphereGeometry(.31,24,16),new T3.ShaderMaterial({side:T3.BackSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{uN:U.uN,uQ:{value:0},uJ:U.uJ},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D uN;uniform float uQ,uJ;varying vec3 vP;void main(){vec3 d=normalize(vP);float c=-d.z;vec2 q=d.xy/(.25+max(c,0.));vec4 a=texture2D(uN,q*1.1),b=texture2D(uN,q*3.1+.3),f=texture2D(uN,q*7.3+.6);float cr=max(a.g*.55,max(b.g*.6,f.g*.5)),n=a.r*.45+b.r*.35+f.r*.2;
     float h=mix(.62,.955,uQ),e=1.-smoothstep(h-.2,h,c-(n-.5)*.26-cr*.05);if(e<.01)discard;gl_FragColor=vec4(mix(vec3(.50,.64,.78),vec3(.93,.98,1.),clamp(cr*.9+smoothstep(.35,.75,n)*.55,0.,1.))*(.55+.45*uJ),e*(.38+.3*cr+.5*smoothstep(.3,.7,n))*min(1.,uQ*3.));}`}));g.renderOrder=98;g.frustumCulled=false;g.visible=false;cam.add(g)}

/* ----- Fondu au noir et quelques mots dessus ----- */
const noir=(a,d=.6)=>{const u=voile.material.uniforms.uD,v=u.value;return tween(d,k=>{u.value=lerp(v,a,k)})};
const Nuit={p:panneau(1000,300,.8,.24,sc,true),dire(a,b){this.p.m.visible=!!a;if(!a)return;this.p.d((g,w,h)=>{tx(g,a,w/2,110,96,CLAIR,800,'center',w-40);if(b)tx(g,b,w/2,210,58,EAU,500,'center',w-40)});this.pose()},
  pose(){const m=this.p.m;if(!m.visible)return;m.position.copy(tete.f).multiplyScalar(1.1).add(tete.p);m.up.set(0,1,0);m.lookAt(tete.p)}};
Nuit.p.m.visible=false;Nuit.p.m.renderOrder=120;

/* ===================== Sac à dos =====================
   Une main par-dessus l'épaule, on serre, on le ramène devant soi : il s'ouvre. La même main attrape ce qu'elle veut. */
const VIVRES={barre:4,thermos:3,bandage:2,topo:1,tente:1},NOMS={barre:'Barre énergétique',thermos:'Thermos de thé',bandage:'Bandage',topo:'Topo de la falaise',tente:'Tente'};
const objG={
  barre:fusion([[new T3.BoxGeometry(.036,.12,.018),0xe8641e],[new T3.BoxGeometry(.0365,.03,.0185),0xffd27a,M4([0,.012,0])],[new T3.BoxGeometry(.04,.01,.006),0xc9d4da,M4([0,.063,0])],[new T3.BoxGeometry(.04,.01,.006),0xc9d4da,M4([0,-.063,0])]]),
  thermos:fusion([[new T3.CylinderGeometry(.032,.032,.17,14),0x1d6f86],[new T3.CylinderGeometry(.0325,.0325,.022,14),0xeef3f5,M4([0,.03,0])],[new T3.CylinderGeometry(.026,.03,.034,14),0xc3ced5,M4([0,.1,0])],[new T3.CylinderGeometry(.033,.031,.012,14),0x26343f,M4([0,-.086,0])]]),
  bandage:fusion([[new T3.CylinderGeometry(.034,.034,.062,16),0xf4efe3],[new T3.CylinderGeometry(.013,.013,.064,10),0xb9ae98],[new T3.BoxGeometry(.03,.009,.064),0xc9322e,M4([0,0,.03],[Math.PI/2,0,0],[1,.6,.5])],[new T3.BoxGeometry(.03,.009,.02),0xc9322e,M4([0,0,.0345],[0,0,0],[.9,1,.2])],[new T3.BoxGeometry(.009,.03,.02),0xc9322e,M4([0,0,.0345],[0,0,0],[1,1,.2])]]),
  tente:fusion([[new T3.CylinderGeometry(.058,.058,.3,14),0xe8641e],[new T3.CylinderGeometry(.05,.05,.306,14),0xb7430f],[new T3.TorusGeometry(.0595,.006,6,18),0xffd23d,M4([0,.08,0],[Math.PI/2,0,0])],[new T3.TorusGeometry(.0595,.006,6,18),0xffd23d,M4([0,-.08,0],[Math.PI/2,0,0])],[new T3.TorusGeometry(.03,.005,6,14),0x26343f,M4([0,.16,0])]]),
  topo:fusion([[new T3.CylinderGeometry(.019,.019,.2,12,1),0xe9dcbd],[new T3.CylinderGeometry(.0125,.0125,.202,10),0xb59f78],[new T3.CylinderGeometry(.0205,.0205,.016,12),0xa8371f,M4([0,-.02,0])]]),
  neige:fusion([[new T3.IcosahedronGeometry(.036,1),0xeaf4fb],[new T3.IcosahedronGeometry(.024,1),0xf6fbff,M4([.022,.016,.01])],[new T3.IcosahedronGeometry(.02,1),0xdcebf5,M4([-.024,.01,-.008])]]),
  casserole:fusion([[new T3.LatheGeometry([[.001,-.037],[.056,-.037],[.0625,.037],[.0585,.037],[.053,-.031],[.001,-.031]].map(p=>new T3.Vector2(...p)),20),0xaab6be],[new T3.BoxGeometry(.012,.012,.1),0xe8641e,M4([0,.022,.106])],[new T3.TorusGeometry(.062,.003,6,24),0xdfe7eb,M4([0,.037,0],[Math.PI/2,0,0])]])};
const objM=matDecor({brille:true,lampe:true});
const Sac={ouvert:false,ou:0,st:{...VIVRES},X:{barre:-.205,thermos:-.108,bandage:-.012,topo:.077,tente:.19},Y:{barre:.05,thermos:.05,bandage:.045,topo:.055,tente:.06},p:V(),q:Q(),vu:null,t:0,ferme:0,
  neuf(){this.st={...VIVRES};this.ouvert=false;this.lacher()},
  lacher(){for(const a of P)a.oc=null;this.ouvert=false},
  /* zone derrière l'épaule, dans le repère du corps */
  derriere(a){const r=t0.copy(a.hp).sub(tete.p).applyAxisAngle(HAUTY,-Jeu.cap);return r.z>.03&&r.z<.5&&r.y>-.36&&r.y<.3&&Math.abs(r.x)<.5},
  place(n,o){return o.set(this.X[n],this.Y[n],0).applyQuaternion(this.q).add(this.p)},
  proche(p,r=.105){let b=null,d=r;for(const n in this.X){if(!this.reste(n))continue;const e=this.place(n,tv).distanceTo(p);if(e<d){d=e;b=n}}return b},
  reste(n){return this.st[n]-0},
  qObj(a,o=Q()){return Jeu.vr?o.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(tmpQ.setFromAxisAngle(V(1,0,0),-Math.PI/2)):o.copy(a.hq)},
  prendre(a,n,par){a.oc={k:'obj',n,par,t:0,u:0};this.st[n]--;S.prise(a.hp,.7);hap(a,.5,40);note('obj');note(n);if(Jeu.etat!=='tente')this.ferme=.45;if(n==='tente')Tente.vu=null},
  rendre(a){const o=a.oc;a.oc=null;if(!o)return;if(o.k==='obj'&&o.n in VIVRES&&!o.fini){this.st[o.n]++;S.clic()}else if(o.n==='casserole')Tente.rendre(o)},
  /* appelé pour chaque main, chaque image, avant ses gestes habituels. Vrai : la main est occupée */
  main(a,dt){
    if(Jeu.intro||Vie.ko||!['sol','grimpe','corde','marche','tente','four'].includes(Jeu.etat)||a.etat==='plante'&&a.tenu){if(a.oc)this.rendre(a);return false}
    const g=a.b.gach&&!a.pb.gach,s=a.b.serre&&!a.pb.serre,auto=M().auto,app=g||s;
    const v=a.hl.distanceTo(a.lp2||(a.lp2=V()))/Math.max(dt,.004);a.lp2.copy(a.hl);a.vs=damp(a.vs||0,v,12,dt);
    const o=a.oc;
    if(o){o.t+=dt;const rel=auto?app&&o.t>.15:!a.b[o.par];return this[o.k](a,o,dt,rel)}
    const der=this.derriere(a);a.dr=der?(a.dr||0)+dt:0;
    /* un piolet en main : la gâchette suffit ; la poignée seulement si la main est posée là, pas en plein élan */
    const arme=LIEU==='glace'&&Jeu.etat!=='marche'&&Jeu.etat!=='tente'&&a.etat==='main';
    if(der&&a.dr-dt<=0)hap(a,.18,18);
    /* dans une cheminée, on a des prises à hauteur d'épaule : elles passent avant le sac */
    if(der&&app&&Jeu.etat!=='tente'&&!(LIEU==='roche'&&trouver(a.pp.x,a.pp.y,a.pp.z,Jeu.etat==='sol'?.10:.14))&&(g||!arme||a.vs<.6&&a.dr>.18)){if(this.ouvert){this.ouvert=false;S.zip();hap(a,.4,40);return true}a.oc={k:'tire',par:g?'gach':'serre',t:0};S.toile(.6);hap(a,.7,80);return true}
    if(this.ouvert){const n=this.proche(a.hp);if(n!==a.vuO){a.vuO=n;if(n)hap(a,.2,18)}if(n){this.vu={n,t:.15};if(app){this.prendre(a,n,g?'gach':'serre');return true}}else if(app&&a.hp.distanceTo(this.p)<.24)return true}
    const par=g?'gach':'serre';a.mar=false;if(Jeu.etat==='four')return Four.mainDedans(a,dt,app,par);
    return Four.main(a,dt,app,par)||Vlog.main(a,dt,app)||Va.main(a,dt,app,par)||!a.mar&&Tente.main(a,dt,app,par)},
  tresor(a,o,dt,rel){return Four.tresor(a,o,dt,rel)},
  hisse(a,o,dt,rel){return Va.hisser(a,o,dt,rel)},
  /* le sac suit la main, et s'ouvre dès qu'il est devant */
  tire(a,o,dt,rel){const r=t0.copy(a.hp).sub(tete.p).applyAxisAngle(HAUTY,-Jeu.cap);if(r.z<-.17){a.oc=null;this.ouvert=true;this.t=0;this.ferme=0;S.zip();S.zip();hap(a,.6,60);note('sac');return true}if(rel&&!M().auto){a.oc=null;S.clic()}return true},
  /* un objet en main */
  obj(a,o,dt,rel){
    const n=o.n,b=bouche(t1),haut=tv.set(0,1,0).applyQuaternion(this.qObj(a));
    if(n==='barre'){const d=t0.copy(haut).multiplyScalar(.05).add(a.hp).distanceTo(b);o.m=(o.m||0)-dt;if(Math.min(d,a.hp.distanceTo(b))<.15&&o.m<=0){o.m=.5;o.u++;S.croque();hap(a,.4,45);Vie.nourrir(.13);if(o.u>=3){o.fini=true;note('mange');this.dit(a,'Tu reprends des forces',`il reste ${this.st.barre} barre${this.st.barre>1?'s':''}`);a.oc=null;return true}}}
    else if(n==='thermos'||n==='casserole'){const y=haut.y,d=t0.copy(haut).multiplyScalar(n==='thermos'?.1:.03).add(a.hp).distanceTo(b),boit=d<.17&&(y<.86||n==='casserole');if(boit){o.u+=dt;if((o.m=(o.m||0)-dt)<=0){o.m=.5;S.gorgee();hap(a,.3,60)}Vie.chauffer(dt*(n==='thermos'?.24:.3));Vie.nourrir(dt*(n==='thermos'?.04:.22));if(o.u>1.6){o.fini=true;if(n==='thermos'){note('boit');this.dit(a,'Ça réchauffe',`encore ${this.st.thermos} fois`)}else{note('soupe');this.dit(a,'Bonne soupe','chaud et rassasié');Tente.vider()}a.oc=null;return true}}}
    else if(n==='bandage')return this.bander(a,o,dt,rel);
    else if(n==='tente')return Tente.presenter(a,o,dt,rel);
    else if(n==='neige'){if(Tente.verser(a))return true}
    if(rel)this.rendre(a);return true},
  /* tourner le bandage autour de l'autre main */
  bander(a,o,dt,rel){const c=P[1-a.i];if(Vie.bl===a.i){if(!o.dit){o.dit=true;this.dit(a,'C\u2019est cette main la blessée','prends-le de l\u2019autre')}if(rel)this.rendre(a);return true}
    const r=t0.copy(a.hp).sub(c.hp),l=r.length();o.r??=r.clone();if(l<.24){const d=r.distanceTo(o.r);if(d<.15)o.u+=d;Vie.bandes[c.i]=clamp(o.u/1.25);if((o.m=(o.m||0)-d)<0&&d>.001){o.m=.16;S.bande();hap(a,.25,25);hap(c,.2,25)}if(o.u>=1.25){o.fini=true;Vie.soigner(c.i);a.oc=null;return true}}o.r.copy(r);
    if(rel){if(!o.fini)Vie.bandes[c.i]=0;this.rendre(a)}return true},
  dit(a,x,y,c=EAU,t=1.8){etiquette(a.hp.clone().add(V(0,.17,0)),x,y,c,t)},
  maj(dt){
    const E=Jeu.etat,te=E==='tente';if(['menu','sommet','chute','crev'].includes(E)){if(P.some(a=>a.oc))for(const a of P)this.rendre(a);this.ouvert=false}
    if(te)this.ouvert=!Tente.dodo;this.ou=damp(this.ou,this.ouvert?1:0,10,dt);
    const t=P.find(a=>a.oc?.k==='tire');
    if(te){Tente.pt(.6,.24,.36,this.p);this.q.setFromAxisAngle(HAUTY,Tente.rot+Math.PI-.75)}
    else if(t){this.p.lerp(tv.copy(t.hp).add(cote(0,-.1,.05)),1-Math.exp(-20*dt));this.q.setFromAxisAngle(HAUTY,Jeu.cap)}
    else if(this.ouvert){this.t+=dt;tv.copy(cote(0,-.4,-.34)).add(tete.p);this.p.lerp(tv,1-Math.exp(-(this.t<.4?12:9)*dt));this.q.setFromEuler(eu.set(.42,Jeu.cap,0,'YXZ'));eu.order='XYZ';
      if(this.ferme>0&&(this.ferme-=dt)<=0)this.ouvert=false;const loin=!P.some(a=>a.hp.distanceTo(this.p)<.42);this.oubli=loin?(this.oubli||0)+dt:0;if(this.oubli>7)this.ouvert=false;if(!this.ouvert)S.zip()}
    const vis=te&&!Tente.dodo||!!t||this.ou>.04;this.g.visible=vis;if(vis){this.g.position.copy(this.p);this.g.quaternion.copy(this.q);this.g.scale.setScalar(te||t?1:Math.max(.05,this.ou))}
    for(const n in this.X){const m=this.ob[n];m.visible=vis&&!t&&this.reste(n)>0;if(m.visible){this.place(n,m.position);m.quaternion.copy(this.q);m.scale.setScalar((this.vu?.n===n&&this.vu.t>0?1.22+.05*Math.sin(now*9):1)*Math.max(.05,te?1:this.ou))}}
    /* étiquette de l'objet sous la main */
    if(this.vu){this.vu.t-=dt;const m=this.lab.m,on=this.vu.t>0&&vis;m.visible=on;if(on){if(this.vu.n!==this.ln||this.ls!==this.st[this.vu.n]){this.ln=this.vu.n;this.ls=this.st[this.ln];this.lab.d((g,w,h)=>{fond(g,w,h);tx(g,NOMS[this.ln],w/2,54,58,AMBRE,800,'center',w-40);tx(g,this.ln==='tente'?'accroche-la au mur':this.ln==='topo'?'toutes les voies connues':`il en reste ${this.ls}`,w/2,112,42,CLAIR,500,'center',w-40)})}this.place(this.ln,m.position);m.position.y+=.17;m.up.set(0,1,0);m.lookAt(tete.p)}}
    /* objets tenus */
    for(const n in this.ma){const a=P.find(a=>a.oc?.k==='obj'&&a.oc.n===n),m=this.ma[n];m.visible=!!a&&n!=='topo';if(a){const u=n==='barre'?1-.22*a.oc.u:1;m.scale.set(1,u,1);Mains.objet(a,GROS[n],m.position,m.quaternion).addScaledVector(tv.set(0,1,0).applyQuaternion(m.quaternion),(HORS[n]||0)-.065*(1-u));if(n==='casserole')m.quaternion.multiply(tmpQ.setFromAxisAngle(HAUTY,Math.PI))}}}};
{const L=[],b=(w,h,d,c,p,r)=>L.push([new T3.BoxGeometry(w,h,d),c,M4(p,r)]);b(.54,.03,.2,0x9c3d0f,[0,-.3,0]);b(.54,.3,.02,0xe8641e,[0,-.16,-.1]);b(.54,.3,.02,0xd4581c,[0,-.16,.1]);b(.02,.3,.2,0xc94f16,[-.27,-.16,0]);b(.02,.3,.2,0xc94f16,[.27,-.16,0]);b(.5,.004,.17,0x1a1210,[0,-.1,0]);
 for(const z of[-.1,.1])L.push([new T3.CylinderGeometry(.014,.014,.55,8),0xffb54d,M4([0,-.008,z],[0,0,Math.PI/2])]);b(.24,.13,.03,0x26343f,[0,-.2,.115]);b(.18,.012,.034,0xc3ced5,[0,-.145,.118]);for(const x of[-.12,.12])b(.035,.34,.02,0x26343f,[x,-.17,-.12]);L.push([new T3.TorusGeometry(.035,.007,6,14,Math.PI),0x26343f,M4([0,0,-.115])]);
 Sac.g=new T3.Mesh(fusion(L),matDecor({lampe:true}));Sac.g.frustumCulled=false;Sac.g.visible=false;sc.add(Sac.g);Sac.ob={};Sac.ma={};
 for(const n in objG){if(n in VIVRES){const m=Sac.ob[n]=new T3.Mesh(objG[n],objM);m.frustumCulled=false;m.visible=false;sc.add(m)}const m=Sac.ma[n]=new T3.Mesh(objG[n],objM);m.frustumCulled=false;m.visible=false;sc.add(m)}
 {const s=new T3.Mesh(new T3.CircleGeometry(.056,18),new T3.MeshBasicMaterial({color:0x9c4a1c}));s.rotation.x=-Math.PI/2;s.position.y=.012;Sac.ma.casserole.add(s)}
 Sac.lab=panneau(560,150,.2,.0536,sc,true);Sac.lab.m.visible=false}
Object.assign(S,{
  /* le ventre qui gargouille */
  ventre(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime+.15;for(let i=0;i<6;i++)this.to(o,t+i*.12+rnd(.05),.16,.17,70+rnd(60),105+rnd(80),'triangle',.03)}});
