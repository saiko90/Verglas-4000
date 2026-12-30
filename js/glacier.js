/* ===================== Le glacier =====================
   On avance avec les bâtons et on sonde la neige : elle cache des crevasses. Un pont creux cède sous les pieds.
   Il faut alors planter un piolet pendant la chute : plus on tarde, plus on remonte.
   Dans la crevasse, tout le moteur de la cascade sert tel quel : c'est le glacier qui se déplace pour présenter sa paroi devant la glace grimpable. */
const lieu=()=>Jeu.glacier?'glacier':LIEU;
const SAUT=HAUT+.45,FINZ=-66;
const Glacier={pret:false,L:26,k:{},
  /* z : axe ; w : largeur ; b, h : centre et demi-largeur du pont solide ; trou : partie à ciel ouvert */
  C:[{z:-9,w:2,b:1.7,h:1.25,trou:x=>x<-.6||x>4},{z:-22,w:2.4,b:-3.3,h:1.15},{z:-35,w:2.3,b:4,h:1.05,trou:x=>x<-6.5},{z:-49,w:2.6,b:-1.4,h:.95}],
  sol(x,z){return (6-z)*.035+(fb(x*.06+3,z*.06,3)-.5)*1.3+(n2(x*.5,z*.5)-.5)*.13+ss(9,24,Math.abs(x))*7*(.6+.7*n2(z*.08,x>0?3:8))},
  larg(c,x){return c.w*ss(17.5,13,Math.abs(x))*(.88+.24*n2(x*.45,c.z))},
  axe(c,x){return c.z+.3*Math.sin(x*.4+c.z)},
  bords(c,x){const a=this.axe(c,x),w=this.larg(c,x)/2;return[a+w,a-w]},            /* bord proche, bord lointain */
  solide(c,x){if(c.trou?.(x))return -1;return ss(c.h+.55,c.h-.1,Math.abs(x-c.b))},
  /* ce qu'il y a sous un point : null = glacier plein, sinon la crevasse, la solidité du pont et la profondeur du creux */
  dessous(x,z){for(const c of this.C){const[a,b]=this.bords(c,x);if(z<a-.02&&z>b+.02){const j=this.col(x);return{c,j,s:c.tombe[j]?-1:this.solide(c,x),u:(a-z)/(a-b)}}}return null},
  col:x=>clamp(Math.floor((x+18)/.5),0,71),
  haut(x,z){const d=this.dessous(x,z);return this.sol(x,z)-(d?(d.s<0?0:.05+.12*(1-d.s))*4*d.u*(1-d.u):0)},
  faire(sc){if(this.pret)return;this.pret=true;const G=this.g=new T3.Group(),c=new T3.Color(),v=V(),L=this.L,nx=74,X=i=>{const u=i/nx*2-1;return Math.sign(u)*Math.pow(Math.abs(u),1.25)*L},bleu=new T3.Color(.40,.60,.74),ombre=o=>{const m=matDecor(o);m.uniforms.uL={value:400};return m};
    for(const k of this.C)k.tombe=new Uint8Array(72);
    /* neige, d'une crevasse à l'autre, bords ajustés */
    {const P=[],C=[],I=[];let o=0;for(let r=0;r<=this.C.length;r++){const A=x=>r?this.bords(this.C[r-1],x)[1]:15,B=x=>r<this.C.length?this.bords(this.C[r],x)[0]:-80,n=Math.ceil((A(0)-B(0))/.6);
      for(let j=0;j<=n;j++)for(let i=0;i<=nx;i++){const x=X(i),z=lerp(A(x),B(x),j/n),lv=r&&!j||r<this.C.length&&j===n;let y=this.sol(x,z)-(lv?.05:0);if(!r&&!j||r===this.C.length&&j===n)y-=26;P.push(x,y,z);const q=fb(x*.11+8,z*.11,3);c.setRGB(.62,.70,.80);c.lerp(bleu,ss(.56,.7,q)*.75);if(lv)c.lerp(bleu,.35);C.push(c.r,c.g,c.b)}
      for(let j=0;j<n;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;I.push(a,b,d,b,e,d)}o+=(n+1)*(nx+1)}
     const m=new T3.Mesh(maille(P,C,I),matDecor({neige:true}));m.frustumCulled=false;G.add(m)}
    /* parois et fond des crevasses */
    {const P=[],C=[],I=[],K=7;let o=0;for(const k of this.C)for(const s of[0,1]){const N=60;for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*17.4,z=this.bords(k,x)[s],h=Math.pow(j/K,1.3)*(SAUT+.1),r=((n2(x*.9+s*9,h*.5+k.z)-.5)*.35*ss(0,2,h)+(s?-.35:.3)*ss(.2,1.5,h))*ss(17.4,14.5,Math.abs(x))+(s?.05:-.05)*ss(16.9,17.4,Math.abs(x))*ss(0,.4,h);P.push(x,this.sol(x,z)-.05-h,z+r);c.setRGB(.50,.80,.92).lerp(v3c.setRGB(.015,.10,.22),ss(0,4.6,h+n2(x*1.3,h)*1.2));C.push(c.r,c.g,c.b)}
      for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=o+j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;s?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}o+=(K+1)*(N+1)}
     const m=new T3.Mesh(maille(P,C,I),ombre());m.frustumCulled=false;G.add(m)}
    {const P=[],C=[],I=[];let o=0;for(const k of this.C){for(let i=0;i<=60;i++){const x=(i/60*2-1)*17.4,[a,b]=this.bords(k,x);for(const z of[a+.4,b-1.6]){P.push(x,this.sol(x,(a+b)/2)-SAUT,z);C.push(.10,.17,.28)}}for(let i=0;i<60;i++){const a=o+i*2;I.push(a,a+2,a+1,a+2,a+3,a+1)}o+=122}const m=new T3.Mesh(maille(P,C,I),ombre());m.frustumCulled=false;G.add(m)}
    /* ponts de neige : 72 lames par crevasse, chacune peut céder */
    for(const k of this.C){const P=[],C=[],I=[];for(let j=0;j<72;j++){const x0=-18+j*.5,s=this.solide(k,x0+.25);for(let r=0;r<=4;r++)for(const x of[x0,x0+.5]){const[a,b]=this.bords(k,x),u=r/4,z=lerp(a,b,u),sm=this.solide(k,x),y=s<0||this.larg(k,x)<.05?-60:this.sol(x,z)-.05*(r===0||r===4?1:0)-(.05+.12*(1-Math.max(0,sm)))*4*u*(1-u)+.012;P.push(x,y,z);c.setRGB(.62,.70,.80).lerp(bleu,.5*(1-Math.max(0,sm))*(r%4?1:.4));C.push(c.r,c.g,c.b)}
       const o=j*10;for(let r=0;r<4;r++){const a=o+r*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}}
      const g=maille(P,C,I),m=new T3.Mesh(g,matDecor({neige:true}));m.material.side=T3.DoubleSide;m.frustumCulled=false;k.m=m;k.p0=new Float32Array(g.attributes.position.array);G.add(m)}
    /* séracs sur les côtés, jalons au départ et à l'arrivée */
    {const b=dur(new T3.BoxGeometry(1,1,1,2,2,2)),p=b.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=h2(Math.round((x+2)*9+(y+3)*70),Math.round((z+2)*33));p.setXYZ(i,x*(1.05-.3*(y+.5))+(q-.5)*.22,y+(h2(q*99|0,3)-.5)*.16,z*(1.05-.35*(y+.5))+(h2(5,q*99|0)-.5)*.22)}b.computeVertexNormals();
     const N=54,m=new T3.InstancedMesh(fusion([[b,0x9fd0e2]]),matDecor({brille:true}),N);m.frustumCulled=false;for(let i=0;i<N;i++){const s=i%2?1:-1,x=s*(9.5+13*h2(i,1)),z=10-86*h2(i,2),h=1+3.6*h2(i,3)*ss(8,15,Math.abs(x))+.4;m.setMatrixAt(i,new T3.Matrix4().compose(V(x,this.sol(x,z)+h*.3,z),Q().setFromEuler(new T3.Euler((h2(i,5)-.5)*.5,h2(i,4)*6,(h2(i,6)-.5)*.5)),V(h*.75,h,h*.65)))}G.add(m);
     const L=[];for(const z of[4.5,FINZ])for(const x of[-2.5,2.5]){const y=this.sol(x,z);L.push([new T3.CylinderGeometry(.018,.018,1.9,6),0x2b3a44,M4([x,y+.85,z])],[new T3.BoxGeometry(.42,.26,.01),0xe8641e,M4([x+.2,y+1.62,z])])}const j=new T3.Mesh(fusion(L),matDecor());j.frustumCulled=false;G.add(j)}
    /* bâtons */
    this.b=[0,1].map(()=>{const m=new T3.Mesh(fusion([[new T3.CylinderGeometry(.017,.015,.15,8),0x20282e,M4([0,-.01,0])],[new T3.CylinderGeometry(.008,.0055,1.06,7),0xe8641e,M4([0,-.6,0])],[new T3.CylinderGeometry(.045,.05,.008,12),0x20282e,M4([0,-1.06,0])],[new T3.ConeGeometry(.006,.06,6),0xc3ced5,M4([0,-1.15,0],[Math.PI,0,0])]]),matDecor());m.frustumCulled=false;sc.add(m);return{m,pl:false,a:V(),r0:V(),ref:V(),q:Q(),t:9,p:V()}});
    sc.add(G);G.visible=false},
  /* ce qu'on voit : le glacier seul, ou sa crevasse avec la paroi grimpable */
  voir(){const on=Jeu.glacier,mi=on&&Jeu.etat!=='marche'&&!(Jeu.etat==='sommet')&&Jeu.etat!=='menu';if(this.g)this.g.visible=!!on;Vide.loin.rotation.y=on?Math.PI+.31:0;for(const m of[Decor.cotes,Decor.replat,Decor.sac])m.visible=!on;if(on){mur.m.visible=mi;Vide.sol.glace.visible=Vide.sol.roche.visible=false;Decor.stalac.visible=Decor.glacon.visible=Decor.camp.visible=false;Va.pied.visible=false}if(this.b)for(const b of this.b)b.m.visible=!!on&&Jeu.etat==='marche'},
  depart(){this.g.position.set(0,0,0);for(const k of this.C){k.tombe.fill(0);k.m.geometry.attributes.position.array.set(k.p0);k.m.geometry.attributes.position.needsUpdate=true}Jeu.etat='marche';this.mal=0;this.pas=0;this.sondes=0;this.maxi=0;placer(0,this.sol(0,6),6,false);for(const b of this.b){b.pl=false;b.t=9}this.voir()},
  /* ----- Marcher ----- */
  bouger(dx,dz){const p=rig.position,l=Math.hypot(dx,dz);if(!l)return;p.x+=dx;p.z+=dz;tete.p.x+=dx;tete.p.z+=dz;const ex=clamp(tete.p.x,-8.5,8.5)-tete.p.x,ez=clamp(tete.p.z,FINZ-4,9)-tete.p.z;p.x+=ex;p.z+=ez;tete.p.x+=ex;tete.p.z+=ez;this.pas+=l;if(this.pas>.62){this.pas=0;this.cote=-(this.cote||1);S.neige(V(tete.p.x,p.y,tete.p.z))}},
  marche(dt){const p=rig.position;if(Jeu.fin||Jeu.etat==='sommet')return;let vx=0,vz=0;
    if(!Jeu.intro){
      if(Jeu.vr){this.batons(dt);const a=P[0].b;if(Math.hypot(a.sx||0,a.sy||0)>.25){const y=Math.atan2(-tete.f.x,-tete.f.z),c=Math.cos(y),s=Math.sin(y);vx=(a.sx*c+a.sy*s)*1.15;vz=(-a.sx*s+a.sy*c)*1.15}}
      else{const k=this.k;vz=((k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.KeyZ||k.ArrowUp||this.va?1:0))*1.5;vx=((k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.KeyQ||k.ArrowLeft?1:0))*1.2;if(this.va){vx+=clamp((this.va.x-tete.p.x)*.9,-1.1,1.1)}this.batonsPlat(dt,Math.hypot(vx,vz)>.1)}}
    else for(const b of this.b){this.tenir(b,P[this.b.indexOf(b)])}
    this.bouger(vx*dt,vz*dt);p.y=damp(p.y,this.haut(tete.p.x,tete.p.z),9,dt);this.pont(dt);
    if(tete.p.z<FINZ&&Jeu.etat==='marche')this.fin()},
  pont(dt){const x=tete.p.x,d=this.dessous(x,tete.p.z);this.maxi=Math.min(this.maxi,tete.p.z);if(Jeu.etat!=='marche')return;
    if(!d||d.s>.5||facile()&&d.s>=0&&d.s>.25){if(this.mal>.12){etiquette(tete.p.clone().add(V(0,-.2,-.6)),'Ouf','le pont a tenu, de justesse',EAU,1.3)}this.mal=0;return}
    if(d.s<0){this.ceder(d);return}
    const m0=this.mal;this.mal+=dt;if(!m0){S.craque(V(x,rig.position.y,tete.p.z),1);for(const a of P)hap(a,.7,140);etiquette(tete.p.clone().add(V(0,-.2,-.6)),'Ça craque !','recule, vite',CORAIL,.9)}
    if(this.mal>(facile()?1.3:hard()?.45:.75))this.ceder(d)},
  /* ----- Sonder : la neige pleine sonne sec, le creux est mou ----- */
  sonde(p,a){const d=this.dessous(p.x,p.z);this.sondes++;const n=V(0,1,0);if(!d||d.s>.5){if(this.S.x){const o=S.ou(p),t=S.x.currentTime;S.br(o,t,.06,.5,1500,1.4);S.to(o,t,.06,.28,210,130)}hap(a,.75,28);Traces.une(p,n,.05);if(!hard()&&d)etiquette(p.clone().add(V(0,.3,0)),'Solide','le pont tient',EAU,1.4);return 0}
    if(this.S.x){const o=S.ou(p),t=S.x.currentTime;S.to(o,t,.42,.75,92,48);S.br(o,t,.3,.35,320,.8,'lowpass')}hap(a,.3,190);Eclats.poudre(p,8,.05,.3,.6,.4);if(!hard())etiquette(p.clone().add(V(0,.3,0)),d.s<0?'Le vide':'Creux !','passe ailleurs',CORAIL,1.6);return d.s<0?1:.16},
  S,
  tenir(b,a){const m=b.m;b.q.copy(rig.quaternion).multiply(a.grip?a.grip.quaternion:Q()).multiply(tmpQ.setFromAxisAngle(V(1,0,0),-Math.PI/2));m.position.copy(a.hp);m.quaternion.copy(b.q)},
  batons(dt){let dx=0,dz=0,n=0;
    this.b.forEach((b,i)=>{const a=P[i];a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);this.tenir(b,a);const dir=t1.set(0,-1,0).applyQuaternion(b.q),tip=t0.copy(a.hp).addScaledVector(dir,1.17),g=this.haut(tip.x,tip.z);b.t+=dt;
      const serre=M().auto||a.b.serre,ty=tip.y;b.p.copy(tip);
      if(!b.pl&&tip.y<g&&dir.y<-.25&&serre){const t=clamp((a.hp.y-this.haut(tip.x,tip.z))/-dir.y,.3,1.17);b.a.copy(a.hp).addScaledVector(dir,t);b.a.y=this.haut(b.a.x,b.a.z);b.pl=true;if(b.t>.12)b.e=this.sonde(b.a.clone(),a);b.t=0;b.ref.copy(a.hl)}
      else if(b.pl&&(ty>g+.035||!serre)){b.pl=false;b.t=0}
      if(b.pl){const o=tv.copy(b.ref).sub(a.hl).applyQuaternion(rig.quaternion);if(Math.hypot(o.x,o.z)>.004){dx+=o.x;dz+=o.z;n++}b.ref.copy(a.hl);
        /* le bâton planté pivote autour de sa pointe ; dans un creux il s'enfonce */
        t0.copy(b.a);t0.y-=.03+(b.e||0);const v=tv.copy(a.hp).sub(t0);if(v.length()>1.5)b.pl=false;b.m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())}});
    if(n){const k=1.75/n,l=Math.hypot(dx,dz)*k,mx=2.6*dt,f=l>mx?mx/l:1;this.bouger(dx*k*f,dz*k*f)}},
  /* souris : les bâtons suivent la marche, un clic près de soi sonde */
  batonsPlat(dt,va){const t=now*5.2;this.b.forEach((b,i)=>{const a=P[i],k=a.k,s=va?Math.sin(t+(i?Math.PI:0)):0;a.hp.lerp(tv.set(k*.3,-.5+.05*Math.max(0,s),-.42-.16*s).applyQuaternion(cam.quaternion).setY(-.5+.05*Math.max(0,s)).add(tete.p),1-Math.exp(-12*dt));const w=b.w;let c;
      if(w){w.t+=dt;const u=clamp(w.t/.16),r=clamp((w.t-.5)/.25);c=t0.copy(w.p);c.y+=.35*(1-u)-(u>=1?(w.e||0)*(1-r):0);a.hp.lerp(tv.copy(w.p).add(V(-(w.p.x-tete.p.x)*.55,1.02+.3*(1-u),(tete.p.z-w.p.z)*.5)),1-Math.exp(-18*dt));if(u>=1&&!w.f){w.f=true;w.e=this.sonde(w.p.clone(),a)}if(r>=1)b.w=null}
      else{c=t0.set(a.hp.x+k*.07,0,a.hp.z+.18-.3*s);c.y=this.haut(c.x,c.z)+.1*Math.max(0,-s)}
      a.hq.setFromEuler(eu.set(-1.2,0,k*.2));b.m.position.copy(a.hp);b.m.quaternion.setFromUnitVectors(V(0,1,0),tv.copy(a.hp).sub(c).normalize())})},
  viser(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(v2,cam);const o=ray.ray.origin,d=ray.ray.direction,p=V();for(let t=.3;t<30;t+=.12){p.copy(o).addScaledVector(d,t);if(p.y<this.haut(p.x,p.z)){p.y=this.haut(p.x,p.z);return p}}return d.y>-.35?p.copy(o).addScaledVector(d,9):null},
  clic(e){if(Jeu.etat!=='marche')return;const p=this.viser(e);if(!p)return;const l=Math.hypot(p.x-tete.p.x,p.z-tete.p.z);if(l<2.5){const b=this.b[p.x<tete.p.x?0:1];if(!b.w)b.w={p,t:0}}else this.va=p},
  /* ----- Tomber ----- */
  ceder(d){const k=d.c,x=tete.p.x,j0=this.col(x),A=k.m.geometry.attributes.position;for(let j=Math.max(0,j0-3);j<=Math.min(71,j0+3);j++){k.tombe[j]=1;for(let i=0;i<10;i++)A.setY(j*10+i,-60)}A.needsUpdate=true;
    const y=rig.position.y,[pr,lo]=this.bords(k,x);this.x0=x;this.zf=lo;this.c=k;
    /* on glisse le glacier pour amener le bord lointain sur le haut de la glace grimpable */
    const s=V(-x,SAUT-this.sol(x,lo),-.55-lo);this.g.position.copy(s);rig.position.add(s);tete.p.add(s);for(const a of P){a.hp.add(s);a.etat='main';a.tenu=false;a.vise=null;a.tr=0;a.arme=true;a.hh.length=0}Traces.vide();
    for(let i=0;i<3;i++)Eclats.poudre(V(tete.p.x,rig.position.y,tete.p.z),26,.6,1.1,1.2,.7);Eclats.plaque(V(tete.p.x,rig.position.y,tete.p.z),V(0,0,1),.4);S.casse(V(tete.p.x,rig.position.y,tete.p.z),1);S.chute(1);for(const a of P)hap(a,1,260);
    Jeu.etat='crev';Jeu.vy=.4;Jeu.st.chutes++;this.y0=rig.position.y;this.mal=0;Va.base.set(0,0,F(0,.3)+.05);this.voir();etiquette(tete.p.clone().add(V(0,.05,-.62)),'Plante tes piolets !',Jeu.vr?'frappe la glace devant toi':'glisse vers le bas sur la glace',CORAIL,1.6)},
  tombe(dt){const p=rig.position;Jeu.vy=Math.min(7.5,Jeu.vy+(facile()?2.6:3.6)*dt);p.y-=Jeu.vy*dt;tete.p.y=p.y+tete.l.y;const e=tete.p.z-F(clamp(tete.p.x,-2,2),tete.p.y);p.z+=clamp((Jeu.vr?.58:.8)-e,-2.2*dt,2.2*dt);const dx=clamp(tete.p.x,-1.4,1.4)-tete.p.x;p.x+=dx*Math.min(1,dt*3);if(Jeu.vr&&Math.random()<dt*20)for(const a of P)hap(a,.15+.05*Jeu.vy,25);
    if(p.y<=0){p.y=0;Jeu.st.vol=Math.max(Jeu.st.vol,this.y0);Jeu.etat='sol';S.impact();S.neige(p);for(const a of P)hap(a,1,220);Eclats.poudre(V(tete.p.x,.1,tete.p.z),30,.4,1.2,1,.6);etiquette(tete.p.clone().add(V(0,0,-.6)),'Tout au fond',`${fr(this.y0)} m à remonter`,CORAIL,2.2);rebase();if(hard()){wait(1.2).then(()=>{if(Jeu.glacier&&Jeu.etat==='sol')recommencer()})}}},
  arret(a){const D=this.y0-rig.position.y;Jeu.st.vol=Math.max(Jeu.st.vol,D);a.tenue=clamp(a.tenue-.035*Jeu.vy,.3,1);S.corde();for(const b of P)hap(b,1,240);Jeu.vy=0;etiquette(tete.p.clone().add(V(0,-.2,-.55)),`Arrêté en ${fr(D)} m`,'remonte, le bord est là-haut',EAU,2.2)},
  async sortie(){if(Jeu.etat==='sommet')return;Jeu.etat='sommet';S.neige(tete.p);await fondu(1,.35);for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.vise=null;a.br=null}reparer();Traces.vide();viderCoins();this.g.position.set(0,0,0);Jeu.el=null;const z=this.zf-.75;Jeu.etat='marche';placer(this.x0,this.sol(this.x0,z),z,false);for(const b of this.b){b.pl=false;b.t=0}this.voir();etiquette(V(this.x0,rig.position.y+1.5,z-.8),'Sorti !','reprends tes bâtons',EAU,1.8);await fondu(0,.5)},
  async fin(){$('#aide').hidden=true;Jeu.etat='sommet';Jeu.st.t=now-Jeu.st.t0;const s=Jeu.st,k='G'+Jeu.niv+'T',old=memo.lire()[k],neuf=!old||s.t<old;if(neuf)memo.ecrire({[k]:s.t});
    bilan.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.9)',34);tx(g,'TRAVERSÉE !',60,100,120,CLAIR,900);tx(g,NIVEAUX[Jeu.niv].nom,w-60,108,58,AMBRE,800,'right');g.fillStyle=EAU;g.fillRect(60,176,w-120,4);
      [['70 m en',chrono(s.t)+(neuf&&old?'  (record)':'')],['Sondages',String(this.sondes)],['Crevasses',s.chutes?`${s.chutes} chute${s.chutes>1?'s':''}, la pire ${fr(s.vol)} m`:'aucune chute']].forEach(([a,b],i)=>{tx(g,a,60,254+i*90,54,AMBRE,700);tx(g,b,400,254+i*90,58,CLAIR,700,'left',w-440)});tx(g,Jeu.vr?'Gâchette pour recommencer':'Clique pour recommencer',60,h-66,50,EAU,500)});
    bilan.m.position.set(tete.p.x-.5,tete.p.y+.1,tete.p.z-1.6);bilan.m.lookAt(tete.p);bilan.m.visible=true;S.cor();for(const b of this.b)b.m.visible=false;await wait(.8);Jeu.fin=true},
  /* pieds, gants et bras pendant la marche */
  corps(){for(const a of P){a.p.copy(a.hp);a.q.copy(a.hq);a.gant.position.copy(a.hp);a.gant.quaternion.copy(a.hq);brasDe(a)}
    const f=Math.atan2(-tete.f.x,-tete.f.z),u=clamp(this.pas/.62);for(const b of bottes){const av=(b.k===(this.cote||1)?1:-1)*(u-.5)*.36,x=tete.p.x+b.k*.12*Math.cos(f)-Math.sin(f)*av,z=tete.p.z-b.k*.12*Math.sin(f)-Math.cos(f)*av;b.p.lerp(tv.set(x,this.haut(x,z)+.03+(b.k===(this.cote||1)?.05*Math.sin(u*Math.PI):0),z),.35);b.m.position.copy(b.p);b.m.rotation.set(0,f,0);b.t=1;b.q=1;b.man=false;b.pend=false}}
};
const v3c=new T3.Color();
addEventListener('keydown',e=>{if(Jeu.etat==='marche'&&!hud.hidden){Glacier.k[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}});
addEventListener('keyup',e=>{Glacier.k[e.code]=false});addEventListener('blur',()=>{Glacier.k={};Glacier.va=null});
