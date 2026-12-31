/* ===================== La grimpe =====================
   « rig » est le corps : il porte la tête et les mains. Un piolet planté ne bouge plus ; c'est la main qui tire le corps. */
const reg=memo.lire();
const Jeu={etat:'menu',vr:false,mode:MODES[reg.mode]?reg.mode:'doux',tilt:reg.tilt??8,niv:['facile','normal','hardcore'].includes(reg.niv)?reg.niv:'normal',bas:false,regarde:false,rafale:0,vy:0,lib:0,ips:0,pause:false,st:{},
  neuf(){this.st={t0:now,t:0,coups:0,ok:0,best:0,chutes:0,glacon:false,coulee:false,haut:0,vol:0,coins:0,prises:0}}};
Jeu.neuf();
const cv=$('#c'),R=new T3.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),sc=new T3.Scene(),rig=new T3.Group(),cam=new T3.PerspectiveCamera(70,1,.04,2600);
R.outputColorSpace=T3.SRGBColorSpace;rig.add(cam);sc.add(rig);U.uN.value=texBruit();
mur.faire(sc);Decor.faire(sc);Eclats.faire(sc);Traces.faire(sc);
const tete={l:V(0,1.62,0),q:Q(),p:V(),f:V(0,0,-1),w:Q(),d:V()};
/* tete.d : où serait la tête si le regard était à l'horizontale. En baissant les yeux, la tête avance ; le corps, lui, ne bouge pas */
const droite=()=>tete.d.set(0,-.10,.09).applyQuaternion(tete.w).add(tete.p).add(cote(0,.10,-.09));

/* ----- Panneaux ----- */
function panneau(w,h,pw,ph,par=sc,dessus=false){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;
  const m=new T3.Mesh(new T3.PlaneGeometry(pw,ph),new T3.MeshBasicMaterial({map:t,transparent:true,depthTest:!dessus,depthWrite:false}));m.renderOrder=dessus?40:12;par.add(m);return{m,g,w,h,t:0,d(f){g.clearRect(0,0,w,h);f(g,w,h);t.needsUpdate=true}}}
const FN='"Saira Condensed",sans-serif',ENCRE='#0c1c27',CLAIR='#eef7fb',EAU='#7fe3e6',AMBRE='#ffb54d',CORAIL='#ff7557';
/* sans manettes, les mots changent : on ferme le poing, on pince, on lève le pouce */
const MOTS=[[/Serre les deux poignées avec tes majeurs, et garde-les serrées/,'Ferme les deux poings, et garde-les fermés'],[/ : la manette vibre\. Serre la poignée et garde-la serrée/,', ferme les doigts dessus et garde-les fermés'],[/Ou marche au joystick/,'Ou marche en pinçant'],[/Serre la poignée et garde-la serrée/g,'Ferme le poing et garde-le fermé'],[/serre la poignée et garde-la serrée/g,'ferme le poing et garde-le fermé'],[/Desserre la poignée/g,'Ouvre la main'],[/desserre une seule poignée/,'ouvre une seule main'],[/Serre la poignée/g,'Ferme le poing'],[/serre la poignée/g,'ferme le poing'],[/garde la poignée serrée/,'garde le poing fermé'],[/oignée desserrée/,'oing ouvert'],
  [/la manette frémit, puis tape un petit coup/,'un petit bruit sec te le dit'],[/ La gâchette marche aussi\./,''],[/Pousse le joystick droit d\u2019un côté, puis de l\u2019autre/,'Pince le pouce et l\u2019index de la main droite, et déplace-la d\u2019un côté, puis de l\u2019autre'],[/Le joystick gauche te fait avancer aussi, en secours/,'Pince de la main gauche et pousse devant toi : tu avances aussi'],[/Joystick gauche vers le bas/,'Pince de la main gauche et baisse-la'],[/joystick gauche vers le bas/,'pince de la main gauche et baisse-la'],[/Joystick gauche pour avancer/,'Pince de la main gauche et pousse pour avancer'],[/Joystick gauche\. Place-toi/,'Pince de la main gauche et déplace-la pour marcher. Place-toi'],[/Avance au joystick gauche/,'Avance en pinçant de la main gauche'],[/Accroché au mur, baisse la tête vers tes pieds, pousse un joystick, puis lâche-le\./,'Baisse la tête et regarde un pied : il se lève. Regarde où le poser, sans le quitter des yeux.'],
  [/un joystick chacun, lâche/,'pince et déplace, puis relâche'],[/joystick, lâche pour poser/,'pince et déplace, puis relâche'],[/^Joysticks$/,'Pincer'],[/^Poignée$/,'Poing'],[/^serrée : tu tiens le piolet\.$/,'fermé : tu tiens le piolet.'],[/^joystick droit$/,'pince, main droite'],[/gauche pour marcher, droit pour tourner/,'à gauche pour marcher, à droite pour tourner'],[/Gâchette (pour|quand)/,'Pince $1'],[/gâchette, et tire/,'pince, et tire'],[/A ou X : passer/,'pouce levé : passer'],[/^(A ou X.*|B ou Y|clic joystick (droit|gauche))$/,'']],
  motsVus=new Map(),mots=t=>{if(!Jeu.nues||typeof t!=='string')return t;let r=motsVus.get(t);if(r===undefined){r=t;for(const[a,b]of MOTS)r=r.replace(a,b);if(motsVus.size>400)motsVus.clear();motsVus.set(t,r)}return r};
const tx=(g,t,x,y,s,c=CLAIR,w=700,al='left',mw)=>{t=mots(t);g.font=`${w} ${s}px ${FN}`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(t,x,y,mw)};
const fond=(g,w,h,c='rgba(12,28,39,.88)',r=26)=>{g.fillStyle=c;g.beginPath();g.roundRect(2,2,w-4,h-4,r);g.fill()};
const etiq=[...Array(4)].map(()=>{const p=panneau(560,190,.3,.102,sc,true);p.m.visible=false;return p});let ie=0;
function etiquette(p,gros,petit,coul,k=1.7){const e=etiq[ie++%4];e.d((g,w,h)=>{fond(g,w,h);g.fillStyle=coul;g.beginPath();g.roundRect(2,2,16,h-4,[26,0,0,26]);g.fill();tx(g,gros,42,petit?68:h/2,82,coul,800,'left',w-60);if(petit)tx(g,petit,42,144,42,CLAIR,500,'left',w-60)});e.m.position.copy(p);e.m.scale.setScalar(clamp(p.distanceTo(tete.p)/.62,.85,2.1));e.t=k;e.m.visible=true;Jeu.der={gros,petit,coul,t:now}}
const consigne=panneau(1000,860,1.12,.963),montre=panneau(480,540,.083,.0934),bilan=panneau(1000,700,1.25,.875);
function poseConsigne(){const m=consigne.m,f=Jeu.intro;m.material.depthTest=!f;m.renderOrder=f?39:12;m.scale.setScalar(f?.58:1);if(f){m.position.set(tete.p.x,tete.p.y-(Jeu.nues?.10:.04),tete.p.z-(Jeu.nues?.47:.6));m.rotation.set(0,0,0)}else if(Jeu.glacier){m.position.set(-1.5,Glacier.sol(-1.5,4.4)+1.45,4.4).add(Glacier.o);m.rotation.set(0,.75,0)}else{m.position.set(-1.22,1.5,1.05);m.rotation.set(0,1.2,0)}dessineConsigne()}
bilan.m.visible=false;
const PARCOURS={aventure:['Aventure complète','Glacier, cascade, grande falaise, nuit dans la tempête'],glacier:['Glacier seul','Bâtons, neige et crevasses'],glace:['Cascade seule','Piolets et broches'],roche:['Grande falaise','Huit voies, trois vires, à mains nues'],bivouac:['Tempête et bivouac','La nuit sur la Grande Vire, puis le sommet']};
function dessineAccueil(){const sv=Sauve.choisi?Sauve.lire():null,M=MODES[Jeu.mode],N=NIVEAUX[sv?.niv||Jeu.niv],[pn,pd]=sv?['Reprendre ta montée',`${Sauve.ou(sv)}, ${Sauve.quand(sv)}`]:PARCOURS[lieu()];const nu=Jeu.nues,tch='touche ici';consigne.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.95)',34);tx(g,'VERGLAS 4000',60,84,92,CLAIR,900);if(nu)tx(g,'mains nues',w-60,92,50,EAU,700,'right');
  [[pn,pd,nu?tch:'A ou X'],[M.nom,nu?'Tu fermes le poing pour tenir':M.auto?'Petits mouvements, rien à serrer':'Tu serres la poignée pour tenir',nu?tch:'B ou Y'],[`Niveau ${N.nom.toLowerCase()}`,sv?'celui de cette montée':N.dit,sv?'':nu?tch:'clic joystick droit'],[`Position : ${Pos.nom().toLowerCase()}`,Pos.assis?'Le personnage est debout, toi tu restes assis':'Tu joues debout',nu?tch:'clic joystick gauche']].forEach(([a,b,c],i)=>{const y=152+i*140;g.fillStyle='rgba(127,227,230,.13)';g.beginPath();g.roundRect(40,y,w-80,126,18);g.fill();tx(g,a,70,y+42,54,i?CLAIR:AMBRE,800,'left',590);tx(g,b,70,y+92,38,CLAIR,500,'left',620);tx(g,c,w-70,y+44,38,EAU,700,'right',330)});
  g.fillStyle=AMBRE;g.beginPath();g.roundRect(40,h-136,w-80,96,18);g.fill();tx(g,nu?sv?'Touche ici pour reprendre':'Touche ici pour commencer':sv?'Gâchette pour reprendre':'Gâchette pour commencer',w/2,h-86,60,ENCRE,800,'center')})}
function dessineConsigne(){if(Jeu.intro&&Jeu.vr)return dessineAccueil();const M=MODES[Jeu.mode],ro=LIEU==='roche';consigne.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.94)',34);g.fillStyle=EAU;g.fillRect(60,146,w-120,4);tx(g,'VERGLAS 4000',60,88,92,CLAIR,900);if(!Jeu.aventure)tx(g,'A ou X : autre lieu',w-60,96,46,EAU,500,'right');
  const pi=facile()?['Pieds','ils se placent tout seuls.']:['Pieds',Jeu.nues?'regarde un pied, puis où le poser.':hard()?'regarde-les, un joystick chacun, lâche.':'regarde-les, joystick, lâche pour poser.'];
  const L=Jeu.glacier?[['Bâtons','plante-les et pousse vers l\u2019arrière.'],['Joysticks','gauche pour marcher, droit pour tourner.'],['Sonde','tape la neige devant toi avant de passer.'],['Creux','bruit sourd, vibration molle : contourne.'],['Chute','frappe la glace tout de suite !']]:ro?[['Prends',facile()?M.auto?'une prise d\u2019un appui, lâche-la d\u2019un autre.':'une prise en serrant la poignée.':M.auto?'appuie sur la poignée, attends le déclic.':'serre la poignée, attends le déclic.'],['Tire','la main vers le bas pour monter.'],['Secoue','un bras relâché : il récupère.'],['Coinceur','à ta taille, puis dans la fissure noire.'],pi]:[['Frappe','du poignet, lame droite, dans le bleu foncé.'],['Tire','la main vers le bas pour monter.'],['Décoince','lève le manche et tire vers toi.'],['Broche',M.auto?'gâchette à ta taille, puis appuie sur la glace.':'main libre, à ta taille, puis appuie sur la glace.'],pi,...(M.auto?[]:[['Poignée','serrée : tu tiens le piolet.']])];
  L.forEach(([a,b],i)=>{const n=L.length,y=192+i*(n<6?68:57),f=n<6?.96:.88;tx(g,a,60,y,56*f,AMBRE,800);tx(g,b,290,y,50*f,CLAIR,500,'left',w-340)});
  g.fillStyle='rgba(127,227,230,.14)';g.beginPath();g.roundRect(40,h-216,w-80,184,22);g.fill();
  const N=NIVEAUX[Jeu.niv];[[M.nom,'B ou Y'],[`Niveau ${N.nom.toLowerCase()}`,'clic joystick droit'],Jeu.glacier?[facile()?'le pont prévient longtemps avant de céder':hard()?'rien ne t\u2019aide, une seule vie':'ça craque juste avant de céder','']:ro?[N.dit,'']:[`Piolets inclinés de ${Math.round(Jeu.tilt)}°`,'joystick droit']].forEach(([a,b],i)=>{const y=h-182+i*58;tx(g,a,68,y,i===1?50:46,i===1?AMBRE:i?CLAIR:EAU,i===2&&(ro||Jeu.glacier)?500:800,'left',b?560:w-140);if(b)tx(g,b,w-68,y,40,CLAIR,500,'right')})})}
const chrono=s=>s<60?`${Math.floor(s)} s`:`${Math.floor(s/60)} min ${String(Math.floor(s%60)).padStart(2,'0')}`;

/* ----- Piolets, bottes, corde, camp de base (les mains sont dans mains.js) ----- */
const TEINTES=[0xe8641e,0x18a0a8],gMat=matOutil();
const P=[0,1].map(i=>{const g=new T3.Mesh(geoPiolet(TEINTES[i]),gMat);g.frustumCulled=false;sc.add(g);
  return{i,k:i?1:-1,g,etat:'main',tenu:false,tenue:0,force:1,p:V(),q:Q(),hp:V(0,1,.5),hq:Q(),hl:V(),ref:V(),r0:V(),tl:[],arme:true,sol:0,dg:0,tr:0,tp:V(),tq:Q(),cr:0,src:null,b:{},pb:{},vise:null,c:V(),hh:[]}});
const botteG=geoBotte(),botteR=geoBotte(false),bottes=[0,1].map(i=>{const m=new T3.Mesh(botteG,matDecor());m.frustumCulled=false;sc.add(m);return{m,k:i?1:-1,p:V((i?1:-1)*.14,0,.5),a:V(),b:V(),t:1,mur:false}});
const cordeG=new T3.CylinderGeometry(.0052,.0052,1,6,1,true);cordeG.translate(0,.5,0);const cordeM=()=>{const m=new T3.Mesh(fusion([[cordeG,0xf0452e]]),matDecor());m.frustumCulled=false;sc.add(m);return m};
const tendre=(m,a,b)=>{const d=b.clone().sub(a),l=d.length();m.position.copy(a);m.quaternion.setFromUnitVectors(V(0,1,0),d.divideScalar(l));m.scale.set(1,l,1)};
/* camp de base : on grimpe seul, il ne reste en bas que le sac, la corde lovée et la tente */
{const c=(a,b,h,k,p,o,n=9)=>[new T3.CylinderGeometry(a,b,h,n),k,M4(p,o)],L=[[new T3.BoxGeometry(.34,.5,.22),0xe8641e,M4([0,.26,0],[-.12,.3,0])],[new T3.SphereGeometry(1,10,8),0xd4581c,M4([0,.52,.02],[-.12,.3,0],[.17,.09,.12])],[new T3.BoxGeometry(.24,.2,.07),0x26343f,M4([.03,.2,-.13],[-.12,.3,0])],c(.055,.055,.4,0x1d6f86,[-.02,.63,.03],[0,.3,Math.PI/2])];
 for(let i=0;i<5;i++)L.push([new T3.TorusGeometry(.15+.012*(i%2),.013,6,22),0xf0452e,M4([-.62,.03+i*.021,.1],[Math.PI/2+.05*(i-2),0,i])]);
 const m=new T3.Mesh(fusion(L),matDecor());m.position.set(1.7,terrain(1.7,1.5)-.02,1.5);sc.add(Decor.sac=m);
 /* tente orange, à quelques pas */
 const g=new T3.BufferGeometry(),A=[-1.05,0,-.75],B=[1.05,0,-.75],C=[1.05,0,.75],D=[-1.05,0,.75],E=[-.75,1.1,0],G=[.75,1.1,0];g.setAttribute('position',new T3.Float32BufferAttribute([D,C,G,D,G,E,B,A,E,B,E,G,A,D,E,C,B,G].flat(),3));g.computeVertexNormals();
 const pc=[[1.2,1.55],[-1.2,1.55]].map(([x,z])=>c(.012,.012,1.5,0x9aa6ae,[x*.72,.62,0],[0,0,x*.32]));
 const t=new T3.Mesh(fusion([[g,0xe88a2a],[new T3.BoxGeometry(.02,.62,.5),0x3a2a22,M4([-.95,.3,0],[0,0,-.3])],...pc]),matDecor());t.position.set(-4.6,terrain(-4.6,5.2)-.05,5.2);t.rotation.y=.9;Decor.camp.add(t)}

/* ----- Voile : fondu blanc et rétrécissement du champ pendant une chute (contre la nausée) ----- */
const voile=new T3.Mesh(new T3.SphereGeometry(.3,24,16),new T3.ShaderMaterial({side:T3.BackSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{uA:{value:0},uV:{value:0},uD:{value:0}},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uA,uV,uD;varying vec3 vP;void main(){float c=-normalize(vP).z;float v=uV*smoothstep(mix(.2,.93,uV),mix(-.1,.72,uV),c);gl_FragColor=vec4(mix(vec3(.01,.03,.05),vec3(.93,.96,1.),step(.001,uA)*uA/max(uA+v,.001)),max(uA,v));gl_FragColor=mix(gl_FragColor,vec4(.004,.008,.016,1.),uD);}`}));voile.renderOrder=100;voile.frustumCulled=false;voile.visible=false;cam.add(voile);
const uA=voile.material.uniforms.uA,uV=voile.material.uniforms.uV;let vv=0;

const hap=(a,f,ms)=>{try{const h=a.src?.gamepad?.hapticActuators?.[0];h?.pulse?.(clamp(f),ms)}catch(e){}};
/* à l'abri : dans la tente ou dans le four à cristaux, le corps ne grimpe plus */
/* la vire dont on dépasse le bord : la tête est déjà au-dessus, les pieds encore dessous */
const bordVire=(x,py,ty)=>LIEU==='roche'?PLATS.find(q=>q.y&&py<q.y-.002&&ty>q.y-.35&&ty<q.y+2&&x>q.x0-.05&&x<q.x1+.05):null;
/* la paroi telle que le corps la sent. La niche aux cristaux n'attire pas la tête à l'intérieur ; au bord d'une vire, on reste dehors tant que les jambes ne sont pas passées */
const Fc=(x,y,py)=>{let z=F(x,y);if(LIEU!=='roche')return z;z=Math.max(z,Four.bord(x,y));/* paroi couchée : ni les hanches, ni les genoux, ni les tempes ne rentrent dans la pierre */if(Fc.pente)z=Math.max(z,F(x,y-.65)-.30,F(x,y-1.5)-.76,F(x-.16,y)-.24,F(x+.16,y)-.24);const q=py===undefined?null:bordVire(x,py,y);if(q)z=Math.max(z,lerp(F(clamp(x,q.x0,q.x1),q.y-.14),z,ss(q.y-.95,q.y-.1,py)));return z};
const clos=()=>Jeu.etat==='tente'||Jeu.etat==='four';
/* mains nues, il n'y a rien à appuyer : on tient tant que le poing est fermé */
const MNUES=Object.fromEntries(Object.entries(MODES).map(([k,m])=>[k,{...m,auto:false}])),M=()=>(Jeu.nues?MNUES:MODES)[Jeu.mode],tenus=()=>P.filter(a=>a.etat==='plante'&&a.tenu),auSol=()=>Jeu.etat==='marche'||rig.position.y<=solSous(tete.p.x,rig.position.y)+.002;
/* « cap » : direction du corps. Libre au sol, sur le glacier et au sommet ; face au mur dès qu'on grimpe */
const HAUTY=V(0,1,0),cote=(x,y,z)=>new T3.Vector3(x,y,z).applyAxisAngle(HAUTY,Jeu.cap);Jeu.cap=0;
const libreCap=()=>['marche','sommet','sol','tente','four'].includes(Jeu.etat)&&!P.some(a=>a.etat==='plante'&&a.tenu)||Jeu.etat==='corde';
function majCap(dt){const f=tete.f,but=libreCap()&&Jeu.etat!=='corde'?(Math.hypot(f.x,f.z)>.3?Math.atan2(-f.x,-f.z):Jeu.cap):0;let d=but-Jeu.cap;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)>.5||Jeu.tourne>0||!libreCap()||Jeu.etat==='marche'){Jeu.cap+=d*(1-Math.exp(-7*dt))}Jeu.tourne=Math.max(0,(Jeu.tourne||0)-dt)}
/* tourner autour de sa propre tête */
function pivoter(da){note('tourne',Jeu.vr?1:Math.abs(da));rig.updateMatrixWorld();const o=tete.l.clone().applyQuaternion(rig.quaternion).add(rig.position);rig.quaternion.premultiply(tmpQ.setFromAxisAngle(HAUTY,da));const n=tete.l.clone().applyQuaternion(rig.quaternion).add(rig.position);rig.position.x+=o.x-n.x;rig.position.z+=o.z-n.z;Jeu.tourne=.6;rebase();for(const a of P)a.tl.length=0}
const joue=()=>['sol','grimpe','corde'].includes(Jeu.etat);
function rebase(){for(const a of P){a.r0.copy(rig.position);a.ref.copy(a.hl)}}

/* ----- Un coup arrive sur la glace ----- */
function impact(a,c,n,v,lat,att){
  const enChute=Jeu.etat==='crev',r=frappe({x:c.x,y:c.y,v,lat,att,mode:Jeu.mode}),pt=c.clone(),st=Jeu.st,eq=c.clone().addScaledVector(n,.1).add(V(0,.1,0));a.arme=false;st.coups++;
  const petit=`${r.g.nom} · ${fr(v)} m/s · ${Math.round(lat)}°`;Jeu.res={...r,t:now};
  if(r.type==='tient'){
    st.ok++;note('plante');st.best=Math.max(st.best,r.tenue);const d=.016+.034*r.tenue;a.etat='plante';a.tenu=Jeu.vr?(M().auto||!!a.b.serre):true;a.grace=.5;a.tenue=r.tenue;a.coince=r.coince;a.dg=0;a.hh.length=0;a.sol=.11;a.c.copy(c);
    a.q.copy(a.hq);a.p.copy(c).addScaledVector(LAME.clone().applyQuaternion(a.q),d).sub(POINTE.clone().applyQuaternion(a.q));a.s0=V(0,1,0).applyQuaternion(a.hq);
    S.tchok(pt,r.tenue);hap(a,.55+.45*r.tenue,45+45*r.tenue);Eclats.glace(pt,n,5+Math.round(7*(1-r.tenue)));Eclats.poudre(pt,5,.02,.5,.5,.45);Traces.une(pt,n,.085);trous.push({x:c.x,y:c.y});
    etiquette(eq,`${r.msg} ${Math.round(r.tenue*100)} %`,petit,r.tenue>.6?EAU:r.tenue>.36?AMBRE:CORAIL);
    if(Jeu.etat!=='sol')Jeu.etat='grimpe';rebase();Jeu.lib=0;if(enChute)Glacier.arret(a);if(st.ok===2)$('#aide').hidden=true;
  }else{
    if(r.type==='casse'){const rr=rnd(.12,.19);cratere(c.x,c.y,rr,.035+.02*Math.random());S.casse(pt);hap(a,1,170);Eclats.plaque(pt,n,rr);Eclats.poudre(pt,16,.09,.8,.9,.6);
      for(const b of P)if(b!==a&&b.etat==='plante'&&Math.hypot(b.c.x-c.x,b.c.y-c.y)<rr*.9)arrache(b,'glace')}
    else if(r.type==='roche'){S.ting(pt,true);hap(a,1,60);Eclats.feu(pt,n);Eclats.glace(pt,n,7);Traces.une(pt,n,.06)}
    else if(r.type==='glisse'){S.glisse(pt);hap(a,.5,90);Eclats.glace(pt,n,5,.7);Traces.une(pt,n,.045)}
    else{S.ting(pt);hap(a,.35,30);Eclats.glace(pt,n,2,.6)}
    etiquette(eq,r.msg,petit,r.type==='mou'?AMBRE:CORAIL)}
  return r}
function libere(a){a.etat='main';a.tenu=false;a.dg=0;a.tr=.16;a.tp.copy(a.p);a.tq.copy(a.q);a.arme=false;a.tl.length=0;rebase()}
function degager(a){note('degage');Cause.noter('retire',a);S.degage(a.c);hap(a,.4,40);Eclats.glace(a.c,V(0,0,1),4,.8);libere(a)}
function arrache(a,k='plan'){Cause.noter(k,a);S.casse(a.c,.45);hap(a,1,140);Eclats.glace(a.c,V(0,0,1),10);etiquette(a.c.clone().add(V(0,.1,.12)),'Ça lâche !','ce piolet tenait mal',CORAIL);libere(a)}

/* ----- Le corps ----- */
function chuter(){if(Jeu.etat==='chute')return;Cause.chute();for(const a of P){a.h=null;a.vise=null;a.br=null;a.coin=false;if(a.etat==='plante')libere(a)}lancerChute()}
function corps(dt){
  const p=rig.position;
  if(Jeu.etat==='chute'){voler(dt);return}if(Jeu.etat==='crev'){Glacier.tombe(dt);return}
  if(Jeu.etat==='corde'&&Jeu.el)balancer(dt);
  const T=tenus(),f=solSous(tete.p.x,p.y);          /* f : hauteur du sol ou de la vire sous les pieds */
  if(Jeu.vr&&T.length){
    const c=V(0,-99,0),o=V(),g=M().gain;for(const a of T){if(a.sol>0){a.sol-=dt;a.r0.copy(p);a.ref.copy(a.hl);if(a.sol<=0)rebase()}o.copy(a.hl).sub(a.ref).applyQuaternion(rig.quaternion);c.x+=(a.r0.x-o.x)/T.length;c.z+=(a.r0.z-o.z*.5)/T.length;c.y=Math.max(c.y,a.r0.y-o.y*g)}                 /* c'est la main qui tire le plus qui hisse */
    if(c.y<f){const e=f-c.y;c.y=f;for(const a of T)a.r0.y+=e}p.copy(c);
    if(p.y>f+.03&&Jeu.etat==='sol'){Jeu.etat='grimpe';if(!Jeu.st.parti){Jeu.st.parti=true;Jeu.st.t0=now}}
  }else if(Jeu.etat==='sol'&&p.y>f+.03)Jeu.etat='grimpe';
  /* pendu juste devant une vire, la poitrine plus haut que le bord : on n'y reste pas coincé, on monte dessus */
  if(Jeu.etat==='corde'&&!Jeu.el&&!T.length){const q=bordVire(tete.p.x,p.y,p.y+tete.l.y);if(q&&p.y+tete.l.y>q.y+.45&&tete.p.x>q.x0&&tete.p.x<q.x1){Jeu.pv=(Jeu.pv||0)+dt;if(Jeu.pv>1.2){Jeu.pv=0;Jeu.etat='grimpe';Jeu.retab=q;Jeu.rv=0;Jeu.nh=(Jeu.nh||0)+1;S.pied(tete.p);for(const a of P)hap(a,.35,90)}}else Jeu.pv=0}
  /* rétablissement : la poitrine passe le bord d'une vire, on pousse sur les bras, les jambes suivent toutes seules */
  if(Jeu.etat==='grimpe'){if(!Jeu.retab&&T.length){const y=p.y+tete.l.y,q=bordVire(tete.p.x,p.y,y);
    /* on voit le dessus de la vire mais on reste pendu au bord : dire comment finir */
    if(q&&y>q.y-.1&&!hard()){Jeu.bord=(Jeu.bord||0)+dt;if(Jeu.bord>2.6&&Jeu.vr&&Va.dit!==q.id){Va.dit=q.id;etiquette(tete.p.clone().add(V(.05,.12,-.5)),'Encore un effort',M().auto?'tire vers le bas, tu passes sur la vire':'tire tes mains jusqu\u2019à la taille',EAU,2.6)}}else Jeu.bord=0;
    if(q&&y>q.y+.5&&tete.p.x>q.x0&&tete.p.x<q.x1){Jeu.retab=q;Jeu.rv=0;Jeu.nh=(Jeu.nh||0)+1;S.pied(tete.p);for(const a of P)hap(a,.35,90)}}
    if(Jeu.retab){const q=Jeu.retab;Jeu.rv=Math.min(1.15,(Jeu.rv||0)+2.6*dt);const d=Math.min(Jeu.rv*dt,q.y-p.y);p.y+=d;for(const a of P)a.r0.y+=d;if(p.y>=q.y-.001){p.y=q.y;Jeu.retab=null;S.neige(p)}}}else Jeu.retab=null;
  if(!T.length&&p.y>f+.002&&Jeu.etat==='grimpe'&&!Jeu.retab){Jeu.lib+=dt;if(Jeu.lib>.35)chuter()}else Jeu.lib=0;
  if(Jeu.etat==='grimpe'&&p.y<=f+.002){p.y=f;Jeu.etat='sol'}if(Jeu.etat==='sol'&&LIEU==='roche')Va.arrive(platSous(tete.p.x,p.y));
  /* distance au mur : jamais la tête dans la glace, et assez de place pour frapper */
  if(Jeu.vr&&Jeu.etat!=='sommet'){tete.p.copy(tete.l).applyQuaternion(rig.quaternion).add(p);let e=tete.p.z-Fc(tete.p.x,tete.p.y,p.y),d=0,d0=0;
    /* paroi couchée : le corps suit la pente en même temps qu'il monte, sans retard */
    if(Fc.pente){let s=0;for(let i=-2;i<3;i++)s+=Fc(tete.p.x,tete.p.y+i*.25,p.y)/5;if(Jeu.fs!==undefined&&T.length&&p.y>f+.05){d0=clamp(s-Jeu.fs,-dt*1.4,dt*1.4);e+=d0}Jeu.fs=s}
    if(e<.3)d=(.3-e)*Math.min(1,dt*14);else if(p.y>f+.05){if(e<.46)d=Dangers.pi&&!Dangers.pi.fait?0:Math.min(.46-e,dt*.22);else if(e>(Fc.pente?.52:LIEU==='roche'?.6:.68))d=Math.max((Fc.pente?.52:LIEU==='roche'?.6:.68)-e,-dt*(e>1?.75:Fc.pente?.4:.3))}
    else if(LIEU==='roche'&&p.y>-1){const q=platSous(tete.p.x,p.y),zl=F(clamp(tete.p.x,-XR,XR),p.y)+(q&&q.y?.4:1e3);if(q&&q.y&&tete.p.z>zl)d=Math.max(zl-tete.p.z,-dt*2)}   /* debout sur une vire : on peut se pencher, pas marcher dans le vide */
    d+=d0;if(d){p.z+=d;for(const a of P)a.r0.z+=d}const pl=LIEU==='roche'&&Jeu.etat==='sol'&&!T.length?platSous(tete.p.x,p.y):null,bx=bordX(),dx=(pl?clamp(tete.p.x,pl.x0,pl.x1):clamp(tete.p.x,-bx,bx))-tete.p.x;if(dx){p.x+=dx;for(const a of P)a.r0.x+=dx}}
  Va.retenir();fatigue(dt,T);
  /* tenue : un mauvais coup glisse sous la charge */
  if(p.y>f+.05&&LIEU==='glace'&&!facile())for(const a of T){if(a.etat!=='plante')continue;const ch=T.length>1?.45:1;if(a.tenue<.6){a.tenue-=dt*ch*(.68-a.tenue)*.3;a.cr-=dt*ch;if(a.cr<0){a.cr=.35+a.tenue*1.9*Math.random()+.1;S.craque(a.c,clamp(.75-a.tenue));hap(a,.55-a.tenue*.5,70);Eclats.glace(a.c,V(0,0,1),2,.6);a.p.y-=.004}}
    if(Jeu.vr&&Jeu.mode==='amples'&&a.s0){const s=V(0,1,0).applyQuaternion(a.hq),lv=Math.acos(clamp(s.dot(a.s0),-1,1))*DEG;if(lv>58){a.leve=now;a.tenue-=dt*.45;a.lv=(a.lv||0)-dt;if(a.lv<0){a.lv=1;S.craque(a.c,.7);hap(a,.6,80);etiquette(a.c.clone().add(V(0,.1,.12)),'Tu fais levier','garde le manche contre la glace',AMBRE,1.1)}}}
    if(a.tenue<.14)arrache(a,now-(a.leve||-9)<1?'levier':'plan')}
}

/* ----- Réglages, au bouton ou du bout du doigt ----- */
function changerMode(){Jeu.mode=Jeu.mode==='doux'?'amples':'doux';memo.ecrire({mode:Jeu.mode});dessineConsigne()}
function niveauSuivant(){const L=Object.keys(NIVEAUX);changerNiveau(L[(L.indexOf(Jeu.niv)+1)%3])}
function demarrer(a){Pos.regler();Jeu.intro=false;poseConsigne();if(Sauve.choisi)Sauve.charger();else Tuto.lancer(epreuve());Jeu.st.t0=now;if(a)a.pb=a.b}
function autreParcours(){let l={aventure:'glacier',glacier:'glace',glace:'roche',roche:'bivouac',bivouac:'aventure'}[lieu()];const i=Jeu.intro;/* une montée enregistrée est un choix de plus, entre le dernier parcours et le premier */if(i&&Sauve.choisi){Sauve.choisi=false;l='aventure';if(lieu()===l){S.clic();dessineConsigne();return}}else if(i&&l==='aventure'&&Sauve.lire()){Sauve.choisi=true;S.clic();dessineConsigne();return}S.clic();fondu(1,.2).then(async()=>{await changerMur(l);depart();if(!i)Tuto.lancer(epreuve());return fondu(0,.5)})}

/* ----- Mains du casque ----- */
const mapQ=Q(),tmpQ=Q(),t0=V(),t1=V(),tv=V();
function mains(dt){
  mapQ.setFromAxisAngle(V(1,0,0),-Math.PI/2-Jeu.tilt/DEG);
  for(const a of P){
    a.pb=a.b;const nue=a.mn.nue,gp=nue?null:a.src?.gamepad,B=gp?.buttons||[],X=gp?.axes||[];/* manette posée ou endormie : la main ne lâche rien pendant quelques secondes */a.sans_=a.src?0:(a.sans_||0)+dt;a.b=nue?Mains.gestes(a,dt):!a.src&&a.sans_<(Jeu.nues?40:5)?{...a.pb,sx:0,sy:0}:{gach:(B[0]?.value||0)>.5,serre:(B[1]?.value||0)>.4,haut:!!B[5]?.pressed,sx:X[2]||0,sy:X[3]||0,
      /* capteurs pour les doigts : gâchette, poignée, index posé, pouce posé */vi:B[0]?.value||0,vs:B[1]?.value||0,ti:!!(B[0]?.touched||B[0]?.value>.02),tp:[3,4,5,6].some(i=>B[i]?.touched||B[i]?.pressed)};
    a.hl.copy(a.grip.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(mapQ);
    tv.copy(POINTE).applyQuaternion(tmpQ.copy(a.grip.quaternion).multiply(mapQ)).add(a.hl);a.tl.push({p:tv.clone(),t:Jeu.tx});if(a.tl.length>7)a.tl.shift();
    if(a.b.haut&&!a.pb.haut&&auSol()&&!clos()){changerMode();S.clic();hap(a,.4,40)}
    if(Jeu.intro&&a.b.gach&&!a.pb.gach){S.clic();hap(a,.4,40);demarrer(a)}
    /* A ou X : changer de parcours avant de partir, passer une étape du tuto ensuite (maintenu : tout passer) */
    {const A=!!B[4]?.pressed;
      if(Jeu.intro){if(A&&!a.pa)autreParcours()}else if(Tuto.actif||a.ta){if(A){a.ta=(a.ta||0)+dt;if(a.ta>.9&&!a.tf){a.tf=true;Tuto.passer(true)}}else{if(a.pa&&!a.tf)Tuto.passer();a.ta=0;a.tf=false}}else if(A&&!a.pa&&auSol()&&!Jeu.aventure&&!clos()&&(LIEU!=='roche'||rig.position.y<.1))autreParcours()}
    a.pa=!!B[4]?.pressed;
    if(B[3]?.pressed&&!a.pc&&auSol()&&['sol','marche'].includes(Jeu.etat)){if(a.i){if(!Jeu.intro||!Sauve.choisi)niveauSuivant()}else Pos.suivant();S.clic();hap(a,.4,40)}a.pc=!!B[3]?.pressed;
    /* joystick droit : on tourne par crans de 30°, et ça répète si on le garde poussé */
    if(a.i&&!Jeu.intro&&!Jeu.regarde&&libreCap()&&Jeu.etat!=='corde'){const x=a.b.sx;if(Math.abs(x)>.6&&Math.abs(x)>Math.abs(a.b.sy)){if((a.cran=(a.cran||0)-dt)<=0){pivoter(-Math.sign(x)*Math.PI/6);a.cran=a.cran<-9?0:.42;S.clic();hap(a,.15,15)}}else if(Math.abs(x)<.35)a.cran=0}
    if(Jeu.etat==='corde'&&!a.i&&a.b.sy>.35)Va.descendre(a.b.sy*dt);
    if(Jeu.etat==='four'&&!a.i&&!Four.occupe&&Math.hypot(a.b.sx,a.b.sy)>.3)Four.bouger(a.b.sx,a.b.sy,dt);
    if(auSol()&&Jeu.etat==='sol'&&!Jeu.regarde){if(LIEU==='glace'&&a.i&&Math.abs(a.b.sy)>.35&&Math.abs(a.b.sy)>Math.abs(a.b.sx)*1.6){Jeu.tilt=clamp(Jeu.tilt-a.b.sy*dt*30,-40,50);if((Jeu.dt0=(Jeu.dt0||0)-dt)<0){Jeu.dt0=.12;dessineConsigne();memo.ecrire({tilt:Jeu.tilt})}}
      if(!a.i&&!tenus().length&&(Math.abs(a.b.sy)>.3||Math.abs(a.b.sx)>.3)){const pl=platSous(tete.p.x,rig.position.y)||PIED0,w=tv.set(a.b.sx,0,a.b.sy).applyAxisAngle(HAUTY,Math.atan2(-tete.f.x,-tete.f.z)).multiplyScalar(dt*(LIEU==='roche'&&!pl.y?1.3:.9)),m=LIEU==='roche'?pl.y?F(tete.p.x,pl.y)+.05:PLAT.pied.d:5.2;w.z=clamp(tete.p.z+w.z,-4,m)-tete.p.z;w.x=clamp(tete.p.x+w.x,pl.x0,pl.x1)-tete.p.x;rig.position.x+=w.x;rig.position.z+=w.z;note('pas',Math.hypot(w.x,w.z))}}
  }}
/* Décoincer sans bouton : on lève le manche et on tire vers soi, d'un même geste. En grimpant, la main qui tire descend :
   elle ne fait jamais ce mouvement-là. Le dernier appui ne se retire pas ainsi, pour ne pas tomber par mégarde. */
function levier(a){
  const h=a.hh;tv.copy(a.hl).applyQuaternion(rig.quaternion);h.push({y:tv.y,z:tv.z,t:Jeu.tx});while(Jeu.tx-h[0].t>340)h.shift();
  const f=.06+.045*a.tenue*a.tenue+(a.coince?.05:0);let k=0;for(const o of h){const dy=tv.y-o.y,dz=tv.z-o.z;if(dy>.02)k=Math.max(k,Math.min(dz/f,(dy-.005)/.022))}
  if(k<.55)return;if(k<1){if(Jeu.tx-(a.tk||0)>60){a.tk=Jeu.tx;hap(a,.2+.3*k,18)}return}
  if(tenus().length>1||rig.position.y<.05){degager(a);a.pris=false}
  else if(Jeu.tx-(a.ts||0)>1500){a.ts=Jeu.tx;h.length=0;hap(a,.7,90);etiquette(a.c.clone().add(V(0,.12,.12)),'Ton seul appui','plante l\u2019autre piolet d\u2019abord',AMBRE,1.2)}}
function piolets(dt){
  for(const a of P){
    if(Jeu.vr)a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);
    const occ=Jeu.vr&&Sac.main(a,dt);if(occ){a.br=null;a.arme=false;a.dg=0}else if(Jeu.vr&&a.etat==='main'&&Tente.phase==='clous'&&Tente.frapper(a,dt))a.arme=false;
    if(a.etat==='plante'&&Jeu.vr&&!occ){
      if(!M().auto){if(a.tenu&&!a.b.serre){a.grace-=dt;if(a.grace<=0||a.pris){Cause.noter('poignee',a);a.tenu=false;a.pris=false;a.grace=0;rebase()}}else if(a.tenu)a.pris=true;
        else if(a.b.serre&&!a.pb.serre&&a.hp.distanceTo(a.p)<.2){a.tenu=true;a.pris=true;a.br=null;a.hh.length=0;rebase();hap(a,.3,30);S.clic()}
        else if(!a.br&&a.grace>0&&(a.grace-=dt)>0&&a.b.serre){a.tenu=a.pris=true;rebase()}
        else if(joue()&&!Jeu.intro&&(a.br||a.b.gach||a.b.serre))broches(a,dt)}
      if(!a.br&&a.b.gach&&(a.tenu||a.hp.distanceTo(a.p)<.25)){a.dg+=dt;if(Math.random()<dt*22)hap(a,.25,18);if(a.dg>.09+.16*a.tenue*a.tenue+(a.coince?.55:0)){degager(a);a.pris=false}}else a.dg=0;
      if(a.etat==='plante'&&a.tenu)levier(a)}
    if(a.etat==='main'){
      a.p.copy(a.hp);a.q.copy(a.hq);
      const br=occ||(a.br||Jeu.vr&&joue()&&!Jeu.intro&&a.b.gach?broches(a,dt):false);
      if(Jeu.vr&&!br&&Jeu.etat!=='sommet'){t1.copy(POINTE).applyQuaternion(a.q).add(a.p);const s1=t1.z-F(t1.x,t1.y),dans=Math.abs(t1.x)<2.9&&t1.y>-.05&&t1.y<HAUT+1.5;
        if(s1>.022)a.arme=true;
        if(now<(a.sans||0))a.arme=false;
        if(dans&&s1<=0){const L=a.tl,n=L.length;
          if(a.arme&&(joue()||Jeu.etat==='crev')&&!Jeu.intro&&n>3){
            t0.copy(L[n-2].p).applyQuaternion(rig.quaternion).add(rig.position);let lo=0,hi=1;for(let i=0;i<9;i++){const m=(lo+hi)/2;tv.lerpVectors(t0,t1,m);tv.z>F(tv.x,tv.y)?lo=m:hi=m}const c=t0.clone().lerp(t1,hi);
            let best=V();for(let k=n-1;k>=Math.max(2,n-4);k--){const d=(L[k].t-L[k-2].t)/1000;if(d>.002){const w=L[k].p.clone().sub(L[k-2].p).divideScalar(d);if(w.lengthSq()>best.lengthSq())best=w}}best.applyQuaternion(rig.quaternion);
            const ld=LAME.clone().applyQuaternion(a.q),v=Math.max(0,best.dot(ld))*.72+best.length()*.28;
            if(v>M().vmin*.45){const nn=normaleCoup(c.x,c.y),g=angles(ld,V(0,1,0).applyQuaternion(a.q),best,nn);impact(a,c,nn,v,g.lat,g.att)}else{a.arme=false;hap(a,.15,14)}}
          if(a.etat==='main')a.p.z+=.003-s1}}
      if(a.tr>0){a.tr-=dt;const k=doux(clamp(1-a.tr/.16));a.p.lerpVectors(a.tp,a.p.clone(),k);a.q.copy(a.tq.clone().slerp(a.q.clone(),k))}}
    a.g.position.copy(a.p);a.g.quaternion.copy(a.q);const lache=a.etat==='plante'&&!a.tenu;imageMain(a,dt,lache||occ||a.br?'main':'piolet')}
}
/* ----- Événements de la montée ----- */
async function tombeGlacon(){Jeu.st.glacon=true;const G=Decor.glacon,p=G.position;S.craque(p,1);for(const a of P)hap(a,.3,120);await wait(.75);S.casse(p,.7);Eclats.plaque(p.clone(),V(0,0,1),.16);let v=.6,sp=0;await tween(1.55,k=>{},x=>x,G.chute=true);G.chute=false;G.visible=false}
function majGlacon(dt){const G=Decor.glacon;if(!G.chute)return;G.v=(G.v||.5)+9.2*dt;G.position.y-=G.v*dt;G.position.z=G.home.z+.35;G.rotation.x+=dt*.9;if(G.position.y<.4){G.chute=false;G.visible=false;const p=V(G.home.x,.1,G.home.z+.5);S.casse(p,1);Eclats.plaque(p,V(0,.4,1),.2);Eclats.poudre(p,30,.3,1.2,1.4,.6)}}
async function coulee(){Jeu.st.coulee=true;S.coulee();const t0=now;await tween(4.6,k=>{Jeu.rafale=Math.sin(Math.min(1,k*1.15)*Math.PI)});Jeu.rafale=0}
function majCoulee(dt){if(Jeu.rafale<.05)return;const n=Math.ceil(Jeu.rafale*150*dt);for(let i=0;i<n;i++)Eclats.pt1(V(tete.p.x+rnd(-1.1,1.1),tete.p.y+rnd(.6,1.6),F(clamp(tete.p.x,-2,2),tete.p.y)+rnd(.02,.3)),V(rnd(-.4,.4),rnd(-4,-1.5),rnd(.1,.9)),rnd(.5,.9),rnd(.02,.075),[.86,.92,1],.55*Jeu.rafale,3);if(Math.random()<dt*9)for(const a of P)hap(a,.18*Jeu.rafale,40)}

/* ----- Sommet et départ ----- */
const fondu=(a,d=.45)=>{const u=uA.value;return tween(d,k=>{uA.value=lerp(u,a,k)})};
function placer(x,y,z,versVallee){ /* pose la tête en (x, ·, z), tournée vers le mur ou vers la vallée */
  const e=new T3.Euler().setFromQuaternion(tete.q,'YXZ');rig.rotation.set(0,(versVallee?Math.PI:0)-(Jeu.vr?e.y:0),0);rig.updateMatrixWorld();const o=tete.l.clone().applyQuaternion(rig.quaternion);rig.position.set(x-o.x,y,z-o.z);tete.p.copy(o).add(rig.position);rebase();for(const a of P)a.tl.length=0}
/* le sol du sommet, au-dessus du bord du mur */
let solSommet=.66,titreHaut='EN HAUT !';
async function arrivee(){
  if(Jeu.aventure&&LIEU==='glace')return Av.falaise();if(Jeu.aventure)Av.noter();Sauve.effacer();
  $('#aide').hidden=true;  Jeu.etat='sommet';Jeu.st.t=now-Jeu.st.t0;const s=Jeu.st,rec=memo.lire(),k=(LIEU==='roche'?Jeu.tempete?'B2':'R2':'')+Jeu.mode+Jeu.niv+'T',old=rec[k];const neuf=!old||s.t<old;if(neuf)memo.ecrire({[k]:s.t});S.neige(tete.p);
  await fondu(1,.5);for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.h=null;a.vise=null;a.coin=false;a.br=null}const so=sommet();placer(so.x,HAUT+solSommet,-1.75+so.z,true);for(const b of bottes)b.p.set(so.x,HAUT+solSommet,-1.75+so.z);
  bilan.d((g,w,h)=>{if(Jeu.aventure)return Av.bilan(g,w,h);fond(g,w,h,'rgba(12,28,39,.9)',34);tx(g,titreHaut,60,100,120,CLAIR,900,'left',w-330);tx(g,NIVEAUX[Jeu.niv].nom,w-60,108,58,AMBRE,800,'right');g.fillStyle=EAU;g.fillRect(60,176,w-120,4);
    [[`${HAUT} m en`,chrono(s.t)+(neuf&&old?'  (record)':'')],...(LIEU==='roche'?[['Voie',Va.trajet()],['Prises',`${s.prises||0}, et ${s.coins||0} coinceurs`],['Cristaux',Four.ligne()]]:[['Coups',`${s.coups}, dont ${s.ok} accrochés`],['Broches',`${s.coins} vissées`]]),['Chutes',s.chutes?`${s.chutes}, jusqu\u2019à ${fr(s.vol)} m${Cause.resume()?' : '+Cause.resume():''}`:'aucune']].filter(r=>r[1]).forEach(([a,b],i,L)=>{const p=L.length>4?75:84;tx(g,a,60,236+i*p,p*.64,AMBRE,700);tx(g,b,400,236+i*p,p*.69,CLAIR,700,'left',w-440)});
    tx(g,Jeu.vr?'Gâchette pour recommencer':'Clique pour recommencer',60,h-66,50,EAU,500)});
  bilan.m.position.set(.92+so.x,HAUT+1.98,-.55+so.z);bilan.m.lookAt(so.x,HAUT+2.2,-1.75+so.z);bilan.m.visible=true;Four.vitrine(LIEU==='roche',so);hudFin?.();
  if(LIEU==='roche')Faune.sommet();Vide.gv?.setDrawRange(0,Infinity);await wait(.3);S.cor();await fondu(0,1.4);await wait(.5);Jeu.fin=true}
/* la tempête arrive : on a faim, un peu froid, et une bonne minute pour s'abriter */
function bivouac(){Jeu.biv=true;Vie.en=Math.min(Vie.en,.58);Vie.ch=Math.min(Vie.ch,.8);Meteo.lancer()}
async function recommencer(){Jeu.fin=false;await fondu(1,.4);depart();Tuto.lancer(epreuve());await fondu(0,.6)}
function depart(suite){if(!suite)Sauve.neuve();if(Jeu.aventure&&!suite)Av.debut();if(!suite){Vie.neuf();Sac.neuf();Meteo.neuf();Four.neuf();Vlog.neuf();Jeu.biv=false;Va.camp=Jeu.tempete?'grande':'pied';Va.vus.clear();Va.par.length=0;for(const c of CULS)c.dit=false;Choucas.neuf();Faune.neuf();Oiseau.neuf();if(LIEU==='roche'){falaise.tirer();if(!Jeu.aventure&&!Jeu.tempete)Meteo.tirer()}Dangers.neuf()}Four.vitrine(false);Tente.annuler();Sac.lacher();if(!Jeu.glacier)Vide.gv?.setDrawRange(0,Vide.devant);if(Jeu.tempete)bivouac();if(Jeu.glacier){Jeu.fin=false;bilan.m.visible=false;reparer();Traces.vide();viderCoins();Jeu.neuf();Jeu.rafale=0;Jeu.el=null;for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.vise=null;a.br=null;a.force=1}resetPieds();Glacier.depart();poseConsigne();return}Jeu.fin=false;bilan.m.visible=false;if(LIEU==='glace')reparer();Traces.vide();viderCoins();Jeu.neuf();Jeu.rafale=0;const G=Decor.glacon;G.visible=LIEU==='glace';G.chute=false;G.v=0;G.rotation.set(0,0,0);G.position.copy(G.home);for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.vise=null;a.br=null;a.force=1}Jeu.el=null;Jeu.etat='sol';const pl=LIEU==='roche'&&(Jeu.tempete?PLAT.grande:PLAT[Va.camp]);debout(pl||PIED0,pl?pl===PLAT.pied?.35:pl.x0*.35+pl.x1*.65:0);poseConsigne()}
/* debout au pied du mur ou sur une vire, face à la paroi */
function debout(pl,x){Jeu.ici={x,y:pl.y};Jeu.etat='sol';Jeu.el=null;placer(x,pl.y,F(x,pl.y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(x+b.k*.14,pl.y,F(x,pl.y+.4)+.6);resetPieds();if(LIEU==='roche')Va.arrive(pl,true)}
