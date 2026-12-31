/* ===================== Pieds et niveaux =====================
   On baisse la tête, chaque joystick bouge son pied, on lâche pour le poser. La couleur dit si l'appui est bon.
   De bons pieds soulagent les avant-bras ; de mauvais pieds les brûlent, et peuvent glisser. */
const NIVEAUX={facile:{nom:'Facile',dit:'pieds automatiques, rien ne lâche'},normal:{nom:'Normal',dit:'5 protections, 13 m de corde'},hardcore:{nom:'Hardcore',dit:'3 protections, une seule vie'}};
const facile=()=>Jeu.niv==='facile',hard=()=>Jeu.niv==='hardcore';
const teinteQ=q=>q>.65?EAU:q>.38?AMBRE:CORAIL;

/* qualité d'un appui de pied, de 0 à 1 */
const PRISE_PIED={bac:1,reglette:.86,plat:.72,fissure:.7,inversee:.5};
function appui(x,y){
  if(y<.1&&(LIEU!=='roche'||x>PLAT.pied.x0-.3))return 1;
  if(LIEU==='glace'){if(y>HAUT-.1)return .9;const g=glace(x,y),n=normale(x,y,.09);return clamp((g.fin>.5?.2:lerp(.9,.6,g.blanc)*(1-.45*g.casse))+.25*ss(.1,.4,n.y))}
  let q=.2+.75*ss(.08,.6,normale(x,y,.06).y);const h=sousPied(x,y);if(h)q=Math.max(q,PRISE_PIED[h.ty]);if(fissure(x,y).d<.07)q=Math.max(q,.7);return clamp(q)}
const sousPied=(x,y)=>{let b=null,bd=.15;for(const h of prises){if(h.cassee||h.ty==='fissure')continue;const dx=Math.abs(h.x-x),dy=y-h.y-.04;if(dx<.14&&Math.abs(dy)<.11&&dx+Math.abs(dy)*.8<bd){bd=dx+Math.abs(dy)*.8;b=h}}return b};
const poseP=(x,y,o)=>o.set(x,y,F(x,y+.1)+.158+(LIEU==='roche'&&sousPied(x,y)?.045:0));

/* anneau de couleur sur la paroi */
const halos=[0,1].map(()=>{const g=new T3.Group(),mk=(a,b,o)=>{const m=new T3.Mesh(new T3.RingGeometry(a,b,30),new T3.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,opacity:o,side:T3.DoubleSide}));m.renderOrder=30;g.add(m);return m};mk(.062,.08,1);mk(.001,.062,.32);g.visible=false;sc.add(g);return g});
for(const b of bottes)Object.assign(b,{q:1,man:false,act:false,pend:false,gl:0,tp:V(),cat:null,lache:0});

/* de bons pieds : les bras tiennent deux fois plus longtemps ; dans le vide : deux fois moins */
function facteurPieds(){const q=(bottes[0].act?0:bottes[0].q)*.5+(bottes[1].act?0:bottes[1].q)*.5;return q>.55?lerp(1,.5,(q-.55)/.45):lerp(2.2,1,q/.55)}
const limiter=b=>{b.tp.x=clamp(b.tp.x,tete.p.x+(b.k<0?-.6:-.28),tete.p.x+(b.k<0?.28:.6));const f=solSous(tete.p.x,rig.position.y),bx=bordX()+.8;b.tp.x=clamp(b.tp.x,-bx,bx);b.tp.y=clamp(b.tp.y,Math.max(f+.03,tete.p.y-1.86),tete.p.y-1.06)};
const aPortee=b=>{const h=tete.p.y-.84,dx=b.p.x-tete.p.x-b.k*.085,dy=h-(b.p.y+.31),dz=tete.p.z+.04-b.p.z-.075;return Math.hypot(dx,dy,dz)<.83&&b.p.y<tete.p.y-.92};

function prendrePied(b){if(b.act)return;b.act=true;b.lache=0;b.cat=null;b.tp.copy(b.p);limiter(b);b.pend=false;S.pied(b.p)}
function poserPied(b){note('pied');
  b.act=false;const h=LIEU==='roche'&&sousPied(b.tp.x,b.tp.y);if(h){b.tp.y=h.y+.045;b.tp.x=lerp(b.tp.x,h.x,.4)}
  b.q=appui(b.tp.x,b.tp.y);b.man=true;b.pend=false;b.a.copy(b.p);poseP(b.tp.x,b.tp.y,b.b);b.t=0;b.gl=b.q<.38?1.4+b.q*7:1e9;b.dit=true}
function perdrePied(b,mot){b.man=false;b.q=hard()?0:.3;b.pend=hard();b.t=1;if(mot){S.glisse(b.p);S.pied(b.p);for(const a of P){hap(a,.6,110);a.force=clamp(a.force-.07)}(LIEU==='roche'?Eclats.pierre:Eclats.glace).call(Eclats,b.p.clone().add(V(0,0,-.12)),V(0,0,1),6);etiquette(tete.p.clone().add(V(b.k*.12,-.2,-.5)),'Ton pied glisse !',hard()?'repose-le':'mauvais appui',CORAIL,1.2)}}

function pieds(dt){
  const y=rig.position.y,sm=Jeu.etat==='sommet',vol=Jeu.etat==='chute'||Jeu.etat==='crev',f=solSous(tete.p.x,y),bx=bordX()+.7,sol=y<f+.08&&Jeu.etat!=='corde',bas=Jeu.vr?tete.f.y<(Jeu.regarde?-.50:-.56):Jeu.bas||tete.f.y<-.6;
  /* debout sur du plat, baisser la tête sert à ramasser ou à regarder le vide : les pieds ne se choisissent qu'accroché au mur */
  Jeu.regarde=!facile()&&joue()&&Jeu.etat!=='corde'&&!Jeu.intro&&bas&&!sol;const q=V();Regard.maj(dt);
  for(const b of bottes){
    const a=P[b.k>0?1:0];
    /* joystick : il bouge le pied, on le lâche pour le poser */
    if(Jeu.vr&&Jeu.regarde&&!Regard.actif()){const m=Math.hypot(a.b.sx||0,a.b.sy||0);if(m>.28){b.yx=false;prendrePied(b);b.lache=0;b.tp.x+=a.b.sx*.75*dt;b.tp.y-=a.b.sy*.75*dt;limiter(b)}else if(b.act&&!b.yx&&(b.lache+=dt)>.07)poserPied(b)}
    else if(Jeu.vr&&b.act&&!b.yx)poserPied(b);
    if((vol||sm||Jeu.etat==='menu')&&b.act)b.act=false;
    if(b.act){poseP(b.tp.x,b.tp.y,q);q.z+=.085;b.p.lerp(q,1-Math.exp(-16*dt));b.t=1;const c=teinteQ(appui(b.tp.x,b.tp.y));if(b.cat&&c!==b.cat)hap(a,.25,22);b.cat=c}
    else if(sm){q.copy(cote(b.k*.13,0,.02)).add(tete.p);q.y=y+.03;b.p.lerp(q,1-Math.exp(-10*dt));b.man=false;b.q=1}
    else if(vol){q.set(clamp(tete.p.x+b.k*.15,-bx,bx),y+.03,tete.p.z-.1);b.p.lerp(q,1-Math.exp(-14*dt));b.man=false;b.pend=false;b.t=1}
    else if(b.man){if(b.t>=1){if(!aPortee(b))perdrePied(b,false);else if(!sol&&b.gl<1e8&&(b.gl-=dt)<0)perdrePied(b,true)}}
    else if(sol){q.copy(cote(b.k*.15,0,-.05)).add(tete.p);q.y=y+.03;b.p.lerp(q,1-Math.exp(-10*dt));b.t=1;b.q=1;b.pend=false;b.sol=true}
    else if(hard()){ /* rien ne bouge tout seul : le pied reste où il est, puis pend dans le vide */
      if(b.sol){b.sol=false;b.man=true;b.q=.8;b.gl=1e9}
      else{b.pend=true;b.q=0;q.set(tete.p.x+b.k*.12+.02*Math.sin(now*1.7+b.k),tete.p.y-1.78,Math.max(tete.p.z-.02,F(clamp(tete.p.x,-bx,bx),tete.p.y-1.7)+.3));b.p.lerp(q,1-Math.exp(-6*dt))}}
    else{ /* automatique : le pied suit le corps */
      b.sol=false;const x=clamp(tete.p.x+b.k*.15,-bx,bx),y0=y+.03+(b.k>0?.05:0);q.set(x,y0,0);
      if(b.t>=1){const o=bottes[b.k>0?0:1];if((Math.abs(q.y-b.p.y)>.27||Math.abs(q.x-b.p.x)>.27)&&(o.t>=1||o.man)){ /* il cherche autour de lui, sans génie */
        let m=null;for(let i=0;i<9;i++){const u=x+((i%3)-1)*.1,v=y0+(Math.floor(i/3)-1)*.09,s=appui(u,v)-.8*Math.hypot(u-x,v-y0);if(!m||s>m.s)m={u,v,s}}
        b.a.copy(b.p);poseP(m.u,m.v,b.b);b.t=0;b.q=facile()?.95:clamp(appui(m.u,m.v),.42,.55);b.dit=false}}}
    if(b.t<1&&!b.act&&!vol){b.t=Math.min(1,b.t+dt/(b.dit?.16:.2));const k=doux(b.t);b.p.lerpVectors(b.a,b.b,k);b.p.z+=Math.sin(k*Math.PI)*(b.dit?.05:.12);
      if(b.t>=1){const pt=b.p.clone().add(V(0,.02,-.15));if(LIEU==='roche')S.pied(b.p);else{S.crampon(b.p);Eclats.glace(pt,V(0,0,1),b.dit?5:2,.6)}
        if(b.dit){b.dit=false;hap(a,.3+.5*b.q,40);etiquette(b.p.clone().add(Regard.actif()?V(b.k*.38,.10,.05):V(b.k*.16,.22,.05)),`Pied ${Math.round(b.q*100)} %`,b.q>.65?'il soulage tes bras':b.q>.38?'':'il va glisser',teinteQ(b.q),1.1)}}}
    b.m.position.copy(b.p);b.m.rotation.set(sol&&!b.act||sm?0:b.pend?.35:b.act?.12:-.12,(sol||sm?Jeu.cap:0)-b.k*.09,0);
    /* anneau : sous le pied qu'on bouge, et discret sous l'autre quand on regarde en bas */
    const h=halos[b.k>0?1:0],voir=!b.yx&&(b.act||Jeu.regarde&&!sol&&!b.pend);h.visible=voir;if(voir){const x=b.act?b.tp.x:b.p.x,yy=(b.act?b.tp.y:b.p.y)+.03,n=normale(x,yy,.08),c=b.act?b.cat:teinteQ(b.q);h.position.set(x,yy,F(x,yy)).addScaledVector(n,.03);h.quaternion.setFromUnitVectors(V(0,0,1),n);h.scale.setScalar(b.act?1+.1*Math.sin(now*9):.72);for(const m of h.children)m.material.color.set(c);h.children[0].material.opacity=b.act?1:.7;h.children[1].material.opacity=b.act?.34:.12}}
}
const resetPieds=()=>{for(const b of bottes)Object.assign(b,{q:1,man:false,act:false,pend:false,gl:0,t:1,sol:true,yx:false});Regard.b=null;Jeu.gp=null;for(const h of halos)h.visible=false};

/* ----- Souris ou doigt : on attrape le pied, on le glisse, on lâche ----- */
function saisirPied(e,c){let b=null,bd=9;for(const o of bottes){const d=Math.hypot(c.x-o.p.x,(c.y-o.p.y)*.8)+(Math.sign(c.x-tete.p.x)===o.k?0:.12);if(d<bd){bd=d;b=o}}if(!b)return;prendrePied(b);b.tp.set(c.x,c.y,0);limiter(b);Jeu.gp={b,id:e.pointerId}}
function glisserPied(e){const c=surGlace(e.clientX,e.clientY);if(c){const b=Jeu.gp.b;b.tp.set(c.x,c.y,0);limiter(b)}}
function regarderPieds(v){Jeu.bas=v??!Jeu.bas;if(Jeu.bas)$('#aide').hidden=true;$('#bp').setAttribute('aria-pressed',String(!!Jeu.bas))}
/* magnésie : en facile, elle montre la bonne voie ; en normal, elle est aussi dans les culs-de-sac, où d'autres se sont trompés */
function changerNiveau(n){Jeu.niv=n;if(!Va.coins.length)Va.stock=dot();if(falaise.g)P.some(a=>a.etat==='plante')?falaise.craies():falaise.tirer();memo.ecrire({niv:n});dessineConsigne()}
