/* ===================== L'ascension : cinq longueurs, du refuge au sommet =====================
   On grimpe les cinq murs l'un après l'autre. Entre deux murs, le terrain est facile : on le saute, le temps de regarder l'arête de loin et de voir où l'on va.
   Pendant ce temps, le mur suivant se fabrique, par petites tranches. Le reste du jeu (corde, faim, froid, tente, animaux) est celui de la page principale. */
const RECIT=[,
  {h:'6 h 50',d:'Juste au-dessus du refuge. Le soleil se lève, le rocher est encore froid.',v:'Tu remontes l\u2019arête, de gradin en gradin.'},
  {h:'7 h 40',d:'Un donjon de roche rousse planté sur l\u2019arête, et quatre vires pour souffler.',v:'Tu passes l\u2019Épaule et sa crête de neige. Devant toi, la paroi se redresse.'},
  {h:'8 h 20',d:'Côté nord, à l\u2019ombre, presque vertical. C\u2019est ici que les guides ont scellé leurs grosses cordes.',v:'Pas de répit : le mur continue.'},
  {h:'8 h 40',d:'La face nord plonge de mille mètres sous tes pieds. Quatre vires encore, puis le Toit.',v:'Tu traverses le Toit, la longue pente de neige. Il reste un mur, puis le ciel.'},
  {h:'11 h',d:'Les vingt-quatre derniers mètres, au soleil. En haut, l\u2019Italie d\u2019un côté, la Suisse de l\u2019autre.'}];
const metres=v=>`${Math.round(v).toString().replace(/(\d)(\d{3})$/,'$1\u202f$2')} m`;
/* ni four à cristaux ni bouquetins à cette altitude, et rien du décor de la cascade */
Object.assign(Four,{faire(){},chauffer(){},maj(){},neuf(){},vitrine(){},clic:()=>false,main:()=>false,ligne:()=>'',rouvrir(){}});Object.assign(Bouquetins,{maj(){},neuf(){}});
for(const m of[Decor.cotes,Decor.replat,Decor.stalac])m.geometry=new T3.BufferGeometry();Decor.sac.visible=false;Decor.camp.clear();
/* le ciel fait tout le tour : au sommet, on regarde aussi derrière le mur, là où l'image se refermait */
for(const m of sc.children){const f=m.material?.fragmentShader;if(f?.includes('pow(s,900.)')){m.material.fragmentShader=f.replace('texture2D(uN,vec2(atan(d.x,d.z)*.5,d.y*1.7)+.1)','texture2DLodEXT(uN,vec2(atan(d.x,d.z)*.4774648,d.y*1.7)+.1,0.)');m.material.needsUpdate=true}}
/* tout ce qui est déjà là prend la lumière de midi, lui aussi */
sc.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.fragmentShader&&!m.fragmentShader.includes('uMer),uJ)')){m.fragmentShader=midi(m.fragmentShader);m.vertexShader=midi(m.vertexShader);m.needsUpdate=true}});
solSommet=.36;Meteo.tirer=function(){this.plan=this.battue=null};Fc.pente=true;Object.assign(CERV,{x:0,z:1000});cam.near=.05;cam.far=12000;cam.updateProjectionMatrix();
Jeu.alti=1.5;{const c0=Vie.cout;Vie.cout=function(a){return c0.call(this,a)*(hard()?1.12:1.4)}}

const Asc={d0:1,mis:0,et:[],inter:null,hors:true,voile:false,charge:false,jeton:0,cours:null,J:.36,L:4.2,M:0,alt:0,S:[],
  /* ----- Changer de mur ----- */
  async batir(k,avance){while(this.cours)await this.cours;let fin;this.cours=new Promise(r=>fin=r);try{for(const a of P){a.etat='main';a.tenu=false;a.h=null}viderCoins();Tente.annuler();Traces.vide();return await falaise.monter(k,avance)}finally{this.cours=null;fin()}},
  /* la montagne tourne pour que le mur soit droit devant */
  installer(D){this.la=false;this.mis=D.L.k;Vide.poser(D);Vide.placer(D.L);this.hors=false;this.net=true;if(Va.reliefs){sc.remove(Va.reliefs);Va.reliefs=null}Object.assign(Va,{camp:'pied',baseId:'pied',ou:'',tir:0});Va.vus.clear();Va.par.length=0;Topo.c=null;Topo.niv='';this.titre();CordesFixes.faire(D.L);if(LIEU==='roche')appliquerMur();falaise.tirer()},
  titre(){const L=LONGUEURS[Long.k-1];PARCOURS.roche=[L.nom,`${metres(L.alt)} : longueur ${L.k} sur ${NBL}${L.k<NBL?', puis la suite jusqu\u2019au sommet':''}`]},
  /* les morceaux de montagne qu'il faut d'ici, avant d'ouvrir les yeux */
  async remplir(){for(let n=0;n<600&&Mont.choisir(tete.p,Jeu.vr?7:14)>0;n++)await wait(.0001)},
  async preparer(k){const j=++this.jeton;while(this.cours)await this.cours;if(j!==this.jeton)return false;if(this.mis!==k||Long.k!==k||!falaise.g||this.hors){const D=Long.k===k&&falaise.g?Long.cur:await this.batir(k);if(j!==this.jeton)return false;this.installer(D)}return true},
  /* choisi au menu */
  async choisir(k){this.d0=k;memo.ecrire({long:k});if(await this.preparer(k)&&Jeu.etat==='menu')dessineConsigne()},
  /* une montée neuve repart du mur choisi, même si l'on est tombé trois longueurs plus haut */
  async revenir(k){const j=this.jr=(this.jr||0)+1;await null;if(this.charge||j!==this.jr)return;this.voile=true;const ok=await this.preparer(k);if(!ok||j!==this.jr)return;partir0();await this.remplir();this.voile=false;uA.value=1;fondu(0,.7);if(!Tuto.cour&&!Jeu.intro)Tuto.lancer('longueur')},
  neuf(){this.et=[]},
  /* ----- Le jour avance avec l'altitude ----- */
  jour(){const k=Long.k,a=Math.max(0,rig.position.y);if(this.inter){const i=this.inter.k,f=ss(0,1,this.inter.u);return[lerp(...[[.80,.86],[.88,.90],[.92,.93],[.95,1]][i-1],f),-400]}if(Jeu.etat==='sommet')return[1,-400];return k===1?[Jeu.etat==='menu'?.40:.36+.44*clamp(a/19),Jeu.etat==='menu'?6:lerp(9,-14,ss(0,1,a/11))]:[[,,.86,.90,.93,1][k]+.02*clamp(a/20),-400]},
  midi(){const m=[0,0,.16,.34,.42,.86,1],k=this.inter?this.inter.k:Long.k;return this.inter?lerp(m[k],m[k+1],ss(0,1,this.inter.u)):Jeu.etat==='sommet'?1:m[k]},
  image(){const dt=Math.min(.05,Math.max(0,now-(this.tn??now)));this.tn=now;const[j,l]=this.jour();this.J=damp(this.J,j,this.net?99:.8,dt);this.L=damp(this.L,l,this.net?99:1.2,dt);this.M=damp(this.M,this.midi(),this.net?99:.8,dt);this.net=false;U.uJ.value=this.J;U.uL.value=this.L;U.uMer.value=this.M;
    {const m=Jeu.etat==='sommet'?20:11;if(Jeu.leger&&Mont.KA>m)Mont.regler(m)}Mont.choisir(tete.p,Jeu.vr?1.6:3);CordesFixes.sentir();Horizon.maj(dt);if(this.inter)this.animer(dt);if(this.voile){uA.value=1;voile.visible=true}},

  /* ----- Entre deux longueurs ----- un caillou posé dans le vide, face à l'arête : la ligne orange est faite, la bleue reste à faire */
  scene(){if(this.g)return;const G=this.g=new T3.Group();sc.add(G);G.visible=false;
    {const g=new T3.CylinderGeometry(1.25,.55,1.1,11,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.34*(n2(x*2.3+7,z*2.3+y*1.7)-.5);p.setXYZ(i,x*k,y>.5?.5+.05*(n2(x*3,z*3)-.5):y-.25*n2(x*2,z*2+3),z*k)}const n=new T3.CylinderGeometry(1.10,1.22,.07,16,1),q=n.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),k=1+.25*(n2(x*2+3,z*2)-.5);q.setX(i,x*k);q.setZ(i,z*k)}n.computeVertexNormals();
     const m=new T3.Mesh(fusion([[dur(g),0x6f6a62,M4([0,-.54,0])],[n,0xdce8f4,M4([0,-.035,0])]]),matDecor({lampe:true}));m.frustumCulled=false;G.add(m)}
    /* le fil de l'arête, du refuge au sommet */
    {const F=ARETE.fil.map(p=>V(...p)),h=V(-2.95,24.33,-14.95),i0=F.reduce((b,p,i)=>p.distanceTo(h)<F[b].distanceTo(h)?i:b,0),L=this.fil=F.slice(i0),S=this.sf=[0];for(let i=1;i<L.length;i++)S.push(S[i-1]+L[i].distanceTo(L[i-1]));
     const P=[],N=[],A=[],I=[],n=6;L.forEach((p,i)=>{const d=V().subVectors(L[Math.min(L.length-1,i+1)],L[Math.max(0,i-1)]).normalize(),u=V(0,1,0).cross(d).normalize(),w=V().crossVectors(d,u);for(let q=0;q<n;q++){const t=q/n*6.2832,v=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t));P.push(p.x,p.y+2,p.z);N.push(v.x,v.y,v.z);A.push(S[i]);if(i<L.length-1){const e=i*n+q,f=i*n+(q+1)%n;I.push(e,e+n,f,f,e+n,f+n)}}});
     const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('aS',new T3.Float32BufferAttribute(A,1));g.setIndex(I);
     const m=this.trait=new T3.Mesh(g,new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{...U,uP:{value:0},uF:{value:1}},vertexShader:`attribute float aS;varying float vS;void main(){vS=aS;vec4 w=modelMatrix*vec4(position,1.);float d=length(w.xyz-cameraPosition);w.xyz+=mat3(modelMatrix)*normal*max(.10,d*.0030);w.xyz-=normalize(w.xyz-cameraPosition)*min(4.,d*.02);gl_Position=projectionMatrix*viewMatrix*w;}`,
       fragmentShader:GL+`uniform float uP,uF;varying float vS;void main(){float f=step(vS,uP);vec3 c=mix(vec3(.16,.62,.70)*(.72+.28*step(.5,fract((vS-uT*9.)/26.))),vec3(1.,.55,.14),f);c+=vec3(1.,.8,.5)*exp(-abs(vS-uP)*.12);gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
       }`}));m.frustumCulled=false;m.visible=false;Vide.lieux.add(m)}
    this.point=new T3.Mesh(new T3.SphereGeometry(1,16,12),new T3.MeshBasicMaterial({color:0xfff0d0}));G.add(this.point);
    this.p=panneau(1000,470,1.06,.498,G,true);this.noms=[0,1,2].map(()=>{const p=panneau(620,150,1,.242,G,true);p.m.renderOrder=30;return p});
    /* pied et sommet de chaque longueur, dans le repère du refuge, et leur place sur le fil */
    const bout=(L,y,z)=>{Repere.mettre(L);return Repere.la(V(0,y,z))};this.B=[,...LONGUEURS.map(L=>{const b=bout(L,.5,.6),h=bout(L,24.4,L.zt-1);return{b,h,sb:this.sur(b),sh:this.sur(h)}})];},
  /* abscisse du fil la plus proche d'un point, et le point à une abscisse */
  sur(p){let b=1e9,s=0;const L=this.fil,q=V();for(let i=1;i<L.length;i++){const a=L[i-1],d=q.subVectors(L[i],a),l=d.length(),k=clamp(V().subVectors(p,a).dot(d)/l/l),e=a.clone().addScaledVector(d,k).distanceTo(p);if(e<b){b=e;s=this.sf[i-1]+k*l}}return s},
  au(s,o=V()){const L=this.fil,S=this.sf;let i=1;while(i<L.length-1&&S[i]<s)i++;return o.copy(L[i-1]).lerp(L[i],clamp((s-S[i-1])/(S[i]-S[i-1])))},
  /* d'où regarder : azimut depuis l'arête, distance, et hauteur du regard */
  VUES:[,{az:150,d:210,m:.42,b:18},{az:158,d:250,m:.45,b:26},{az:20,d:150,m:.5,b:16},{az:128,d:330,m:.42,b:40}],
  async relais(){if(this.inter)return;const k=Long.k,s=Jeu.st,I=this.inter={k,u:0,t:0,a:0,pret:false};Jeu.etat='sommet';s.t=now-s.t0;const avant=this.et.reduce((a,e)=>a+e.t,0);this.et.push({k,t:s.t-avant});$('#aide').hidden=true;S.neige(tete.p);S.bravo();const rec=memo.lire(),c='L'+k+Jeu.mode+Jeu.niv,t=s.t-avant;I.rec=rec[c]&&t<rec[c];if(!rec[c]||t<rec[c])memo.ecrire({[c]:t});I.t1=t;Sauve.suivante(k+1);
    await fondu(1,.5);if(this.inter!==I)return;this.libres();this.scene();this.regarder(k);await this.remplir();if(this.inter!==I)return;await fondu(0,.9);if(this.inter!==I)return;
    /* le mur suivant se fabrique pendant que le point monte */
    I.D=await this.batir(k+1,a=>I.a=a);if(this.inter===I)I.pret=true},
  libres(){for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.h=null;a.vise=null;a.coin=false;a.br=null;a.force=1}Sac.lacher();Topo.plat(false)},
  regarder(k){const A=this.B[k],B=this.B[k+1],v=this.VUES[k],C=A.h.clone().lerp(B.b,v.m),a=v.az/DEG,o=[Math.sin(a),Math.cos(a)],E0=391,N0=928,a0=AZ0/DEG,z=C.z+ZD0,E=E0-C.x*Math.cos(a0)+z*Math.sin(a0),N=N0+C.x*Math.sin(a0)+z*Math.cos(a0);
    const L={k:'vue',E:E+o[0]*v.d,N:N+o[1]*v.d,az:v.az,alt:ALT0+C.y-v.b,zd:0,h:HEURES[k+1]};this.hors=true;this.net=true;Vide.placer(L,false);if(falaise.g)falaise.g.visible=false;CordesFixes.vider();if(Va.reliefs)Va.reliefs.visible=false;Va.baseId='';
    for(const e of Choucas.L){if(e.blanc){e.pose=false;e.parti=9}else if(e.pose){e.pose=false;e.env=1.6;e.v.set(-1.2,2.2,2.6)}}
    Mont.regler(Jeu.vr?30:52);this.g.visible=this.trait.visible=true;placer(0,0,0,false);for(const b of bottes)b.p.set(b.k*.13,.02,.05);this.p.m.position.set(0,tete.p.y-(Jeu.vr?.50:ETROIT()?.78:.47),Jeu.vr?-1.2:ETROIT()?-2:-1.5);this.p.m.rotation.set(Jeu.vr?-.42:-.16,0,0);
    const serre=Repere.ici(A.h).distanceTo(Repere.ici(B.b))<v.d*.3;[[A.b.clone().lerp(A.h,.5),LONGUEURS[k-1],1],[B.b,LONGUEURS[k],0],[this.fil[this.fil.length-1].clone().add(V(0,3,0)),null,0]].forEach(([p,l,f],i)=>{const n=this.noms[i];n.m.visible=!(i===2&&k===NBL-1);const q=Repere.ici(p),d=q.distanceTo(tete.p);n.d((g,w,h)=>{const c=f?AMBRE:l?EAU:CLAIR;fond(g,w,h-34,'rgba(10,24,34,.82)',22);g.fillStyle=c;g.beginPath();g.moveTo(w/2-16,h-36);g.lineTo(w/2+16,h-36);g.lineTo(w/2,h-4);g.closePath();g.fill();tx(g,l?l.nom:'Le sommet',w/2,38,50,c,800,'center',w-40);tx(g,(l?metres(l.alt+(f?24:0)):'4\u202f478 m')+(f?' : fait':''),w/2,86,40,CLAIR,600,'center',w-40)});n.m.scale.setScalar(d*.36);n.m.position.copy(q);n.m.position.y+=d*.046+2;if(serre&&i<2)n.m.position.x+=(i?1:-1)*d*.15;n.m.lookAt(tete.p)})},
  animer(dt){const I=this.inter;if(!this.g?.visible||uA.value>.9)return;I.t+=dt;const A=this.B[I.k],B=this.B[I.k+1],but=I.pret?1:Math.min(.94,I.a*.94);I.u=Math.min(I.u+dt/6.5,Math.max(I.u,but));const u=doux(clamp(I.u)),s=lerp(A.sh,B.sb,u),q=Repere.ici(this.au(s)).add(V(0,2,0));this.trait.material.uniforms.uP.value=s;const d=q.distanceTo(tete.p);this.point.position.copy(q);this.point.scale.setScalar(d*.0062*(1+.16*Math.sin(now*6)));this.alt=lerp(LONGUEURS[I.k-1].alt+24,LONGUEURS[I.k].alt,u);
    if(I.u>=1&&I.pret&&!I.ok){I.ok=true;Jeu.fin=true;S.bravo()}
    if((I.r=(I.r||0)-dt)<0){I.r=.12;const L=LONGUEURS[I.k],s=Jeu.st;this.p.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.90)',34);tx(g,`${LONGUEURS[I.k-1].nom}, c\u2019est fait !`,50,62,60,AMBRE,900,'left',w-250);tx(g,`${I.k} sur ${NBL}`,w-50,62,50,CLAIR,700,'right');g.fillStyle='rgba(127,227,230,.5)';g.fillRect(50,106,w-100,3);tx(g,`${chrono(I.t1)}${I.rec?', ton record':''}${s.chutes?`, ${s.chutes} chute${s.chutes>1?'s':''} depuis le départ`:', sans tomber'}`,50,146,40,CLAIR,600,'left',w-100);
        plier(g,RECIT[I.k].v,50,206,w-100,42,48,CLAIR,500,2);tx(g,metres(this.alt),50,342,104,CLAIR,900);tx(g,'Ensuite',w-50,312,36,EAU,600,'right');tx(g,L.nom,w-50,360,52,EAU,800,'right',w-460);
        const X=50,W=w-100;if(I.ok){g.fillStyle=AMBRE;g.beginPath();g.roundRect(X,h-72,W,54,14);g.fill();tx(g,Jeu.vr?'Gâchette quand tu es prêt':'Clique quand tu es prêt',w/2,h-44,40,ENCRE,800,'center')}else{g.fillStyle='rgba(238,247,251,.16)';g.beginPath();g.roundRect(X,h-50,W,14,7);g.fill();g.fillStyle=EAU;g.beginPath();g.roundRect(X,h-50,Math.max(14,W*I.u),14,7);g.fill()}})}},
  finInter(){if(!this.inter)return;this.inter=null;Jeu.fin=false;this.cacher()},
  cacher(){if(this.g)this.g.visible=this.trait.visible=false;Mont.regler(finesseM())},
  /* la gâchette : on repart, reposé et nourri */
  async suite(){const I=this.inter;if(!I?.ok||I.part)return;I.part=true;Jeu.fin=false;await fondu(1,.4);if(this.inter!==I)return;const s={...Jeu.st};this.inter=null;this.cacher();this.net=true;this.installer(I.D);Vie.nourrir(.30);Vie.chauffer(.35);Choucas.neuf();Faune.neuf();Dangers.neuf();depart(true);Object.assign(Jeu.st,s,{t0:now-s.t});await this.remplir();await fondu(0,.8);Tuto.lancer('longueur');Sauve.noter()},

  /* ----- Le sommet ----- */
  async sommet(){Sauve.effacer();$('#aide').hidden=true;Jeu.etat='sommet';const s=Jeu.st;s.t=now-s.t0;const avant=this.et.reduce((a,e)=>a+e.t,0);this.et.push({k:NBL,t:s.t-avant});const tout=this.et.length===NBL,c=(tout?'S':'L'+NBL)+Jeu.mode+Jeu.niv,rec=memo.lire()[c],t=tout?s.t:s.t-avant,neuf=!rec||t<rec;if(neuf)memo.ecrire({[c]:t});S.neige(tete.p);await fondu(1,.5);this.libres();
    const so=sommet(),y=HAUT+solSommet,z=-1.55+so.z;placer(so.x,y,z,false);for(const b of bottes)b.p.set(so.x,y,z);const d=new Date(),an=d.getMonth()===11&&d.getDate()===31?'Bonne année !':d.getMonth()===0&&d.getDate()<6?`Bonne année ${d.getFullYear()} !`:'';
    bilan.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.90)',34);tx(g,'CERVIN',60,96,118,CLAIR,900);tx(g,'4\u202f478 m',w-60,100,92,AMBRE,900,'right');g.fillStyle=EAU;g.fillRect(60,170,w-120,4);
      [[tout?'Du refuge':'Depuis',tout?chrono(s.t)+(neuf&&rec?'  (record)':''):`la longueur ${this.et[0].k}, en ${chrono(s.t)}`],...(this.et.length>1?[['Longueurs',this.et.map(e=>chrono(e.t)).join(' · ')]]:[]),['Prises',`${s.prises||0}, et ${s.coins||0} coinceurs`],['Chutes',s.chutes?`${s.chutes}, jusqu\u2019à ${fr(s.vol)} m${Cause.resume()?' : '+Cause.resume():''}`:'aucune'],['Niveau',NIVEAUX[Jeu.niv].nom.toLowerCase()]].forEach(([a,b],i)=>{tx(g,a,60,228+i*74,48,AMBRE,700);tx(g,b,340,228+i*74,50,CLAIR,700,'left',w-400)});
      if(an)tx(g,an,w-60,h-70,64,CORAIL,900,'right');tx(g,Jeu.vr?'Gâchette pour recommencer':'Clique pour recommencer',60,h-64,44,EAU,500)});
    {const[a,b,c]=Jeu.vr?[-.98,1.42,-1]:ETROIT()?[0,1.12,-2.35]:[-.66,1.40,-1.5];bilan.m.position.set(so.x+a,y+b,z+c);bilan.m.lookAt(so.x,y+1.62,z)}bilan.m.visible=true;Faune.sommet();this.la=true;/* là-haut, on ne grimpe plus : tout l'effort va au paysage */Mont.regler(Jeu.vr?32:60);await this.remplir();await wait(.3);S.cor();await fondu(0,1.4);await wait(.5);Jeu.fin=true;await wait(1.2);if(Jeu.etat==='sommet')etiquette(tete.p.clone().add(cote(.12,.16,-.62)),'Regarde autour de toi',Jeu.vr?'les montagnes disent leur nom':'glisse pour tourner, elles disent leur nom',EAU,4.5)}};
const ETROIT=()=>innerWidth<innerHeight*.9,NBL=LONGUEURS.length,finesseM=()=>Jeu.vr?17:innerWidth>1100?34:24;

/* ----- On se branche sur le jeu ----- */
const partir0=()=>depart0();const depart0=depart;
depart=function(suite){if(suite||Asc.charge){depart0(suite);return}Tuto.retirer('longueur');Asc.la=false;Asc.neuf();Asc.finInter();const b=Jeu.intro&&Sauve.choisi?Sauve.lire()?.k||Asc.d0:Asc.d0;Mont.regler(finesseM());depart0();if(Long.k!==b||Asc.hors)Asc.revenir(b)};
arrivee=function(){return Long.k<NBL?Asc.relais():Asc.sommet()};
{const r0=recommencer;recommencer=function(){return Asc.inter?Asc.suite():r0()}}
/* écran plat : au sommet, on fait glisser le paysage pour se tourner ; un simple clic recommence */
{let g=null;const la=()=>!Jeu.vr&&Jeu.etat==='sommet'&&Asc.la&&!Asc.inter;
 addEventListener('pointerdown',e=>{if(!la()||e.target!==R.domElement)return;e.stopImmediatePropagation();g={id:e.pointerId,x:e.clientX,x0:e.clientX,y0:e.clientY,b:0}},true);
 addEventListener('pointermove',e=>{if(g?.id!==e.pointerId)return;const d=e.clientX-g.x;g.x=e.clientX;g.b=Math.max(g.b,Math.hypot(e.clientX-g.x0,e.clientY-g.y0));if(g.b>7&&la())pivoter(d/innerHeight*1.9)},true);
 addEventListener('pointerup',e=>{if(g?.id!==e.pointerId)return;const c=g.b<=7;g=null;if(c&&la()&&Jeu.fin)recommencer()},true);addEventListener('pointercancel',()=>{g=null},true)}
/* A ou X à l'accueil : longueur suivante, et la montée enregistrée après la dernière */
{const c0=changerMur;changerMur=async function(l){if(LIEU!=='roche')return c0('roche');if(l==='aventure'){Asc.d0=1}else if(Asc.d0===NBL&&Jeu.intro&&Sauve.lire()){Asc.d0=1;Sauve.choisi=true;await Asc.preparer(Sauve.lire().k);dessineConsigne();return}else Asc.d0=Asc.d0%NBL+1;memo.ecrire({long:Asc.d0});await Asc.preparer(Asc.d0);await Asc.remplir()}}
{const a0=falaise.affiner;falaise.affiner=function(p){Asc.image();a0.call(this,p)}}
Meteo.alt=()=>Asc.inter?Asc.alt:Repere.alt+Math.max(-3,Jeu.etat==='tente'?Tente.y+.7:rig.position.y);
/* la montée enregistrée retient aussi la longueur */
Sauve.cle='verglas-sommet-montee';
{const n0=Sauve.noter,l0=Sauve.lire,c0=Sauve.charger;
 Sauve.noter=function(){const r=!Asc.inter&&!Asc.hors&&n0.call(this);if(r)try{const s=JSON.parse(localStorage.getItem(this.cle));localStorage.setItem(this.cle,JSON.stringify({...s,k:Long.k,d0:Asc.d0,et:Asc.et}))}catch(e){}return r};
 /* pendant l'interlude, on peut déjà tout quitter : on reprendra au pied du mur suivant */
 Sauve.suivante=function(k){const e=Jeu.etat;Jeu.etat='sol';const r=n0.call(this);Jeu.etat=e;if(r)try{const s=JSON.parse(localStorage.getItem(this.cle));localStorage.setItem(this.cle,JSON.stringify({...s,k,d0:Asc.d0,et:Asc.et,camp:'pied',x:0,y:0,vus:[],par:[],tente:null,n:0,o:[],f:[],c:[],vie:{...s.vie,en:Math.min(1,s.vie.en+.30),ch:Math.min(1,s.vie.ch+.35)}}))}catch(e){}return r};
 Sauve.lire=function(){const s=l0.call(this);return s&&LONGUEURS[s.k-1]?s:null};
 Sauve.ou=s=>{const L=LONGUEURS[s.k-1];return s.tente?`dans ta tente, à ${metres(L.alt+s.y)}`:`${L.nom}, à ${metres(L.alt+s.y)}`};
 Sauve.charger=async function(){const s=this.lire();if(!s||this.occupe||Asc.charge)return false;Asc.charge=true;try{Asc.finInter();Asc.voile=true;await Asc.preparer(s.k);Asc.net=true;Asc.voile=false;uA.value=1;const r=await c0.call(this);Asc.d0=s.d0||s.k;Asc.et=s.et||[];return r}finally{Asc.charge=Asc.voile=false}}}

/* ----- Le topo ----- gravé d'après le vrai relief de chaque longueur, comme sur les anciennes cartes suisses */
Topo.dessiner=function(){const cle=Jeu.niv+Long.k;if(this.niv===cle&&this.c)return;this.niv=cle;const cv=this.c||(this.c=document.createElement('canvas'));cv.width=this.L;cv.height=this.H;const g=cv.getContext('2d'),X=x=>this.x(x),Y=y=>this.y(y),W=this.L,H=this.H,EN='#2b2722',dur=hard(),L=LONGUEURS[Long.k-1];let k=0;const al=(a=1)=>(h2(k++,77)-.5)*2*a;
  g.fillStyle='#eadfc4';g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.fillStyle=`rgba(${120+60*h2(i,1)},${90+40*h2(i,2)},50,${.018+.03*h2(i,3)})`;g.beginPath();g.ellipse(W*h2(i,4),H*h2(i,5),20+110*h2(i,6),14+80*h2(i,7),i,0,7);g.fill()}
  if(CARTE.H){const im=g.getImageData(0,0,W,H),d=im.data,e=.11;for(let j=60;j<H-70;j++)for(let i=0;i<W;i++){const x=(i-this.L/2-4)/this.e,y=(this.H-96-j)/this.e;if(Math.abs(x)>7.35||y<-1.5||y>cime(x)+.3)continue;
     const nx=F(x-e,y)-F(x+e,y),ny=F(x,y-e)-F(x,y+e),l=(-nx*.75+(ny-.09)*.85+2*e*.55)/Math.hypot(nx,ny,2*e),s=clamp(.78-l*.95+(n2(x*7,y*7)-.5)*.16),b=ss(7.35,6.9,Math.abs(x)),t=((i+j*1.7)%6)/6,u=((i*1.6-j)%7+7)%7/7;
     const a=b*(Math.max(ss(s*1.05-.12,s*1.05-.30,t),s>.62?ss((s-.55)*1.3,(s-.55)*1.3-.2,u):0)*.62+.10*s),q=(j*W+i)*4;d[q]+=(43-d[q])*a;d[q+1]+=(39-d[q+1])*a;d[q+2]+=(34-d[q+2])*a}g.putImageData(im,0,0)}
  for(const[a,b,c,e]of[[0,H/3,W,H/3],[0,H*2/3,W,H*2/3],[W/2,0,W/2,H]]){g.strokeStyle='rgba(90,70,40,.20)';g.lineWidth=2.5;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.stroke();g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=2;g.beginPath();g.moveTo(a+(b===e?0:3),b+(b===e?3:0));g.lineTo(c+(b===e?0:3),e+(b===e?3:0));g.stroke()}
  g.lineCap=g.lineJoin='round';const trait=(P,w=3,c=EN,t=1.6)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();P.forEach(([x,y],i)=>{if(!i){g.moveTo(X(x),Y(y));return}const[u,v]=P[i-1],n=Math.max(1,Math.round(Math.hypot(x-u,y-v)*2.2));for(let q=1;q<=n;q++)g.lineTo(lerp(X(u),X(x),q/n)+al(t),lerp(Y(v),Y(y),q/n)+al(t))});g.stroke()};
  const mot=(t,x,y,s,c=EN,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);g.font=`${o.w||700} ${s}px ${FN}`;const l=Math.min(o.mw||999,g.measureText(t).width),a=o.al==='right'?-l:o.al==='center'?-l/2:0;g.fillStyle='rgba(234,223,196,.88)';g.beginPath();g.roundRect(a-6,-s*.56,l+12,s*1.1,6);g.fill();tx(g,t,0,0,s,c,o.w||700,o.al||'left',o.mw);g.restore()};
  {const cr=[];for(let x=-7.3;x<=7.3;x+=.4)cr.push([x,cime(x)+.12*(n2(x*2,3)-.5)]);trait(cr,4.5)}for(const p of PLATS)trait([[p.x0,p.y],[p.x1,p.y+.02]],5.5);for(const f of FIS)trait(f.pts,4.2,'#15120f',2.2);for(const c of L.cordes||[]){trait(c,10,EN,.3);trait(c,5.5,'#dcb772',.3);g.fillStyle=EN;g.beginPath();g.arc(X(c[1][0]),Y(c[1][1]),8,0,7);g.fill()}
  mot(L.nom.toUpperCase(),22,34,40,EN,{w:900,mw:W-190});mot(metres(L.alt+24),W-22,34,34,'#a8371f',{w:800,al:'right'});mot(metres(L.alt),W-22,Y(-1.05),26,'#a8371f',{w:800,al:'right'});mot(`longueur ${L.k} sur ${NBL}`,22,Y(-1.05),24,'#6b4a33',{w:600});
  if(!dur){const D=.33;VOIES.filter(v=>v.pts&&v.n).forEach(v=>{g.fillStyle=v.c;let s=0;for(let i=1;i<v.pts.length;i++){const[u,w]=v.pts[i-1],[p,q]=v.pts[i],l=Math.hypot(p-u,q-w);for(;s<l;s+=D){const f=s/l;g.beginPath();g.arc(X(lerp(u,p,f))+al(1),Y(lerp(w,q,f))+al(1),5,0,7);g.fill()}s-=l}});
    /* le nom de chaque voie est au bord de la feuille, relié à elle par un trait fin */
    const xa=(v,y)=>{const P=v.pts;for(let i=1;i<P.length;i++)if(y<=P[i][1]||i===P.length-1){const[u,w]=P[i-1],[p,q]=P[i];return lerp(u,p,clamp((y-w)/(q-w)))}};
    PLATS.forEach((p,i)=>{const y0=p.y,y1=PLATS[i+1]?.y??24,R=VOIES.filter(v=>v.pts&&v.n&&v.pts[0][1]>y0&&v.pts[0][1]<y0+2).sort((a,b)=>a.pts[0][0]-b.pts[0][0]),m=R.reduce((s,v)=>s+v.pts[1][0],0)/R.length;R.forEach((v,j)=>{const ga=R.length===3?j===0||j===1&&m>0:j===0,y=lerp(y0+1.5,y1-1.1,R.length===3?[.32,ga?.84:.80,.40][j]:[.55,.62][j]),x=xa(v,y),bx=ga?-7.05:7.05;trait([[ga?bx+1.2:bx-1.2,y],[x,y]],1.6,v.c,.6);mot(v.nom,X(bx),Y(y),24,v.c,{al:ga?'left':'right',mw:205})})
      ;R.forEach(v=>{const[a,b]=v.pts[0];g.fillStyle='#f4ecd8';g.strokeStyle=v.c;g.lineWidth=4;g.beginPath();g.arc(X(a),Y(b)+4,17,0,7);g.fill();g.stroke();tx(g,String(v.n),X(a),Y(b)+5,v.n>9?22:27,v.c,900,'center')})})}
  else mot('Le reste, à toi de le trouver.',W/2,Y(13.6),32,'#a8371f',{al:'center',r:-.05});
  for(const p of PLATS)if(p.y){const gx=(p.x0+p.x1)/2<0;mot(p.nom,gx?X(p.x0+.1):X(p.x1-.1),Y(p.y)+20,21,EN,{w:800,al:gx?'left':'right'});if(!dur){g.fillStyle='#f4ecd8';g.strokeStyle=EN;g.lineWidth=3;g.beginPath();g.moveTo(X(p.rx),Y(p.ry)-9);g.lineTo(X(p.rx)-8,Y(p.ry)+6);g.lineTo(X(p.rx)+8,Y(p.ry)+6);g.closePath();g.fill();g.stroke()}}
  mot('relief : swisstopo',22,H-20,18,'#6b5d48',{w:600});if(this.t)this.t.needsUpdate=true};
Topo.niv='';

/* ----- Les mots du guide ----- */
{const r0=ETAPES.roche,L=()=>LONGUEURS[Long.k-1],rep={t:'Replie ta tente',s:'',b:'grip',k:()=>Tente.phase==='sac'?1:.02,saut:()=>Tente.phase==='sac'},nuit=()=>[{...rep,s:Jeu.vr?'Serre une des poignées jaunes sur le côté, et garde la main fermée. Elle retourne dans ton sac.':'Dans ton sac, choisis « Replier la tente ».'},{t:'Repars',s:'Attrape une prise ou la corde, et continue vers le haut.',info:5}];
 ETAPES.roche=()=>{const R=r0();R[0]={...R[0],t:L().nom,s:RECIT[Long.k].d,info:6};if(Long.k===1)R.splice(1,0,{t:'Retourne-toi',s:`Le mont Rose est dans ton dos, et le refuge Solvay juste en dessous de toi.${Jeu.vr?'':' Tourne avec les flèches.'}`,b:'stickD',k:()=>tete.f.z>.72?1:clamp(.5+tete.f.z*.5)*.9,tenir:1.6,su:'vue',saut:parti});if(L().cordes)R.splice(1,0,{t:'La corde des guides',s:'Attrape-la n\u2019importe où, comme une prise, et hisse-toi. Elle épargne tes doigts, pas ton souffle.',info:7});return R};
 ETAPES.longueur=()=>[{t:L().nom,s:RECIT[Long.k].d,info:7},...(L().cordes?[{t:'La corde des guides',s:Jeu.vr?'Ferme ta main dessus n\u2019importe où, et hisse-toi, main sur main. Elle épargne tes doigts, pas ton souffle.':'Clique dessus n\u2019importe où et hisse-toi. Elle épargne tes doigts, pas ton souffle.',info:8}]:[])];ETAPES.matin=ETAPES.haut=ETAPES.fin=nuit}

/* ----- Au chargement : la montagne, le premier mur, puis les commandes ----- */
(async()=>{const c=$('#charge'),dit=a=>{if(c)c.textContent=`Je prépare la montagne : ${Math.round(a*100)} %`};
  try{const m=+new URLSearchParams(location.search).get('l')||memo.lire().long;Asc.d0=LONGUEURS[m-1]?m:1;const[D]=await Promise.all([falaise.monter(Asc.d0,a=>dit(.1+.9*a)),Mont.charger()]);
    /* la croix du sommet italien */
    {const C=Vide.croixM,p=suisse(2616967,1091695,4476.3),q=suisse(2617046,1091674,4477.3);p.y=Mont.sol(p.x,p.z)-.12;C.position.copy(p);C.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)}
    Asc.installer(D);const e=document.createElement('script');e.src='../js/commandes.js';await new Promise((o,n)=>{e.onload=o;e.onerror=n;document.body.append(e)});
    /* à l'écran : l'altitude vraie, et le choix de la longueur */
    {const a0=affiche;affiche=function(a){a0(a);if(!Jeu.vr)$('#alt').textContent=metres(Meteo.alt())}}{const q0=quitter,b=$('#bq');b.removeEventListener('click',q0);b.addEventListener('click',()=>quitter());quitter=function(){const i=Asc.inter||Asc.voile||Long.k!==Asc.d0;Asc.finInter();Asc.jr=(Asc.jr||0)+1;Asc.voile=false;q0();coche();if(i)Asc.choisir(Asc.d0)}}
    const R=[...document.querySelectorAll('input[name=long]')],coche=()=>{for(const r of R)r.checked=+r.value===Asc.d0};for(const r of R)r.addEventListener('change',()=>Asc.choisir(+r.value));coche();c?.remove();window.PRET=true}
  catch(e){console.error(e);if(c){c.textContent='La montagne n\u2019a pas pu se charger. Vérifie ta connexion et recharge la page.';c.style.color='var(--corail)'}}})();
