/* ===================== Le glacier =====================
   On avance avec les bâtons et on sonde la neige : elle cache des crevasses. Un pont creux cède sous les pieds.
   Il faut alors planter un piolet pendant la chute : plus on tarde, plus on remonte.
   Dans la crevasse, tout le moteur de la cascade sert tel quel : c'est le glacier qui se déplace pour présenter sa paroi devant la glace grimpable. */
const lieu=()=>Jeu.aventure?'aventure':Jeu.glacier?'glacier':Jeu.tempete?'bivouac':LIEU,epreuve=()=>Jeu.glacier?'glacier':Jeu.biv?'bivouac':LIEU;
const SAUT=HAUT+.45,FINZ=-66,ZM=-70.6,YM=(6-ZM)*.035,SUD=U.uS.value.clone();
const Glacier={pret:false,L:26,k:{},
  /* sept fentes possibles ; à chaque partie, quatre ou cinq seulement s'ouvrent sous la neige, avec un pont solide tiré au sort */
  NX:74,C:[-8,-16.5,-25,-33.5,-42,-50.5,-58.5].map((z,i)=>({z,i,w:1.9+.7*h2(i,77),on:false,b:0,h:1,creux:0})),
  /* o : place du glacier dans le monde. Dans l'aventure il est décalé pour que la cascade se dresse exactement à son bout (z = ZM) */
  o:V(),zl(){return tete.p.z-this.o.z},
  sol(x,z){const v=(6-z)*.035+(fb(x*.06+3,z*.06,3)-.5)*1.3+(n2(x*.5,z*.5)-.5)*.13+ss(9,24,Math.abs(x))*7*(.6+.7*n2(z*.08,x>0?3:8));return lerp(v,YM,ss(-60,-66,z)*ss(9,5,Math.abs(x)))},
  larg(c,x){return c.w*ss(17.5,13,Math.abs(x))*(.88+.24*n2(x*.45,c.z))},
  axe(c,x){return c.z+.3*Math.sin(x*.4+c.z)},
  bords(c,x){const a=this.axe(c,x),w=this.larg(c,x)/2;return[a+w,a-w]},            /* bord proche, bord lointain */
  solide(c,x){return ss(c.h+.55,c.h-.1,Math.abs(x-c.b))},
  /* ce qu'il y a sous un point : null = glacier plein, sinon la crevasse, la solidité du pont et la profondeur du creux */
  dessous(X,Z){const x=X-this.o.x,z=Z-this.o.z;for(const c of this.C){if(!c.on)continue;const[a,b]=this.bords(c,x);if(z<a-.02&&z>b+.02){const j=this.col(x),u=(a-z)/(a-b),l=c.lis[j];return{c,j,s:c.tombe[j]||l&&Math.abs(u-.5)<(l<2?.38:.18)?-1:this.solide(c,x),u}}}return null},
  X(i){const u=i/this.NX*2-1;return Math.sign(u)*Math.pow(Math.abs(u),1.25)*this.L},
  col(x){const u=Math.sign(x)*Math.pow(Math.min(1,Math.abs(x)/this.L),.8);return clamp(Math.floor((u+1)/2*this.NX),0,this.NX-1)},
  haut(X,Z){const d=this.dessous(X,Z);return this.o.y+this.sol(X-this.o.x,Z-this.o.z)-(d&&d.s>=0?d.c.creux*Math.sin(Math.PI*d.u)**2:0)},
  faire(sc){if(this.pret)return;this.pret=true;const G=this.g=new T3.Group(),c=new T3.Color(),v=V(),L=this.L,nx=this.NX,X=i=>this.X(i),bleu=new T3.Color(.40,.60,.74),ombre=o=>{const m=matDecor(o);m.uniforms.uL={value:400};return m};
    for(const k of this.C){k.tombe=new Uint8Array(nx);k.lis=new Uint8Array(nx)}
    /* une seule nappe de neige, crevasses comprises : rien ne trahit un pont. Les cellules au-dessus des fentes sont rangées à la fin, pour pouvoir les retirer */
    {const P=[],C=[],I=[],J=[],w=nx+1;let r0=0;const rang=(f,n,k)=>{for(let j=k?1:0;j<=n-(k?1:0);j++){for(let i=0;i<=nx;i++){const x=X(i),z=f(x,j/n),bout=!r0&&!j||z<-79.9;P.push(x,this.sol(x,z)-(bout?26:0),z);const q=fb(x*.11+8,z*.11,3);c.setRGB(.62,.70,.80);c.lerp(bleu,ss(.56,.7,q)*.75);C.push(c.r,c.g,c.b)}if(k&&j===1)k.r=r0;r0++}};
     const cellules=(T,j0,n)=>{for(let j=j0;j<j0+n;j++)for(let i=0;i<nx;i++){const a=j*w+i;T.push(a,a+1,a+w,a+1,a+w+1,a+w)}};
     for(let r=0;r<=this.C.length;r++){const A=x=>r?this.bords(this.C[r-1],x)[1]:15,B=x=>r<this.C.length?this.bords(this.C[r],x)[0]:-80,n=Math.ceil((A(0)-B(0))/.6),d=r0;rang((x,u)=>lerp(A(x),B(x),u),n);cellules(I,d,n);if(r<this.C.length){const k=this.C[r];rang((x,u)=>lerp(...this.bords(k,x),u),5,k)}}
     /* ponts : cinq rangées par fente, colonne par colonne */
     for(const k of this.C){k.o=I.length+J.length;for(let i=0;i<nx;i++)for(let j=0;j<5;j++){const a=(k.r-1+j)*w+i;J.push(a,a+1,a+w,a+1,a+w+1,a+w)}}
     const g=maille(P,C,[...I,...J]),m=new T3.Mesh(g,matDecor({neige:true}));m.material.side=T3.DoubleSide;m.frustumCulled=false;G.add(m);this.n={g,y0:g.attributes.position.array.slice(),i0:g.index.array.slice(),w}}
    /* parois et fond des crevasses */
    {const P=[],C=[],I=[],K=7;let o=0;for(const k of this.C)for(const s of[0,1]){const N=60;for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const x=(i/N*2-1)*17.4,z=this.bords(k,x)[s],h=Math.pow(j/K,1.3)*(SAUT+.1),r=((n2(x*.9+s*9,h*.5+k.z)-.5)*.35*ss(0,2,h)+(s?-.35:.3)*ss(.2,1.5,h))*ss(17.4,14.5,Math.abs(x))+(s?.05:-.05)*ss(16.9,17.4,Math.abs(x))*ss(0,.4,h);P.push(x,this.sol(x,z)-.05-h,z+r);c.setRGB(.34,.62,.77).lerp(v3c.setRGB(.008,.06,.15),ss(-.2,3.1,h+n2(x*1.3,h)*1.1));C.push(c.r,c.g,c.b)}
      for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=o+j*(N+1)+i,b=a+1,d=a+N+1,e=d+1;s?I.push(a,d,b,b,d,e):I.push(a,b,d,b,e,d)}o+=(K+1)*(N+1)}
     const m=new T3.Mesh(maille(P,C,I),ombre());m.frustumCulled=false;G.add(m)}
    {const P=[],C=[],I=[];let o=0;for(const k of this.C){for(let i=0;i<=60;i++){const x=(i/60*2-1)*17.4,[a,b]=this.bords(k,x);for(const z of[a+.4,b-1.6]){P.push(x,this.sol(x,(a+b)/2)-SAUT,z);C.push(.10,.17,.28)}}for(let i=0;i<60;i++){const a=o+i*2;I.push(a,a+2,a+1,a+2,a+3,a+1)}o+=122}const m=new T3.Mesh(maille(P,C,I),ombre());m.frustumCulled=false;G.add(m)}
    /* séracs sur les côtés, jalons au départ et à l'arrivée */
    {const b=dur(new T3.BoxGeometry(1,1,1,2,2,2)),p=b.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=h2(Math.round((x+2)*9+(y+3)*70),Math.round((z+2)*33));p.setXYZ(i,x*(1.05-.3*(y+.5))+(q-.5)*.22,y+(h2(q*99|0,3)-.5)*.16,z*(1.05-.35*(y+.5))+(h2(5,q*99|0)-.5)*.22)}b.computeVertexNormals();
     const N=54,m=new T3.InstancedMesh(fusion([[b,0x9fd0e2]]),matDecor({brille:true}),N);m.frustumCulled=false;for(let i=0;i<N;i++){const s=i%2?1:-1,z=10-86*h2(i,2),x=s*((z<-56?18:9.5)+(z<-56?6:13)*h2(i,1)),h=1+3.6*h2(i,3)*ss(8,15,Math.abs(x))+.4;m.setMatrixAt(i,new T3.Matrix4().compose(V(x,this.sol(x,z)+h*.3,z),Q().setFromEuler(new T3.Euler((h2(i,5)-.5)*.5,h2(i,4)*6,(h2(i,6)-.5)*.5)),V(h*.75,h,h*.65)))}G.add(m);
     const L=[];for(const z of[4.5,FINZ])for(const x of[-2.5,2.5]){const y=this.sol(x,z);L.push([new T3.CylinderGeometry(.018,.018,1.9,6),0x2b3a44,M4([x,y+.85,z])],[new T3.BoxGeometry(.42,.26,.01),0xe8641e,M4([x+.2,y+1.62,z])])}const j=new T3.Mesh(fusion(L),matDecor());j.frustumCulled=false;G.add(j)}
    /* bâtons */
    {const mt=matDecor(),cy=(a,b,h,k,y,n=12)=>[new T3.CylinderGeometry(a,b,h,n),k,M4([0,y,0])],po=fusion([cy(.0185,.0165,.014,0xe8641e,.066),cy(.0165,.0150,.052,0x20282e,.033),cy(.0158,.0168,.040,0x20282e,-.013),cy(.0168,.0150,.046,0x20282e,-.056),cy(.0125,.0105,.03,0x9aa6ae,-.092)]),tu=(()=>{const g=new T3.CylinderGeometry(.0085,.0060,1,10);g.translate(0,-.5,0);return fusion([[g,0xe8641e]])})(),bo=fusion([cy(.0065,.0055,.10,0x9aa6ae,.09),cy(.045,.05,.008,0x20282e,.10,14),[new T3.ConeGeometry(.0062,.062,8),0xc3ced5,M4([0,.031,0],[Math.PI,0,0])]]);
    this.b=[0,1].map(()=>{const[m,t,u]=[po,tu,bo].map(g=>{const m=new T3.Mesh(g,mt);m.frustumCulled=false;return m});m.add(t,u);sc.add(m);return{m,tube:t,bout:u,pl:false,a:V(),r0:V(),ref:V(),q:Q(),t:9,p:V()}});for(const b of this.b)this.tube(b,1.17)}
    sc.add(G);G.visible=false},
  tube(b,L){b.L=L;b.tube.scale.y=L-.10;b.bout.position.y=-L},
  /* ce qu'on voit : le glacier seul, ou sa crevasse avec la paroi grimpable */
  voir(){const on=Jeu.glacier,av=Jeu.aventure,marche=['marche','sommet','menu'].includes(Jeu.etat),fente=on&&!marche,gla=on||av&&LIEU==='glace',murs=!on||av&&marche;
    if(this.g)this.g.visible=!!gla;for(const m of Vide.bas)m.visible=!gla;Vide.loin.rotation.y=gla?(this.dos?.31:Math.PI+.31):0;if(!gla)U.uS.value.copy(SUD);
    Decor.cotes.visible=murs&&LIEU!=='roche';Decor.replat.visible=murs;Decor.replat.position.copy(sommet());Vide.gv?.setDrawRange(0,gla?Infinity:Vide.devant);Decor.sac.visible=false;if(gla){mur.m.visible=murs||fente;Vide.sol.glace.visible=Vide.sol.roche.visible=Decor.camp.visible=false;Decor.stalac.visible=murs;Decor.glacon.visible=murs&&!Jeu.st.glacon;Va.pied.visible=false}
    if(this.b)for(const b of this.b)b.m.visible=!!on&&Jeu.etat==='marche'},
  /* retire la neige au-dessus d'une fente, colonne i */
  percer(k,i){const I=this.n.g.index;I.array.fill(0,k.o+i*30,k.o+i*30+30);k.tombe[i]=1;k.lis[i]=0;I.needsUpdate=true},
  /* bouts du trou : il se referme en pointe, sur deux colonnes (n : sens dans lequel il rétrécit) */
  pointe(k,i,n){for(let e=1;e<3;e++,i+=n){if(i<0||i>=this.NX||k.tombe[i])return;const I=this.n.g.index.array,w=this.n.w;for(let j=0;j<5;j++){const o=k.o+(i*5+j)*6,a=(k.r-1+j)*w+i,b=a+1,c=a+w,d=c+1,pres=j===e-1,loin=j===5-e;if(!pres&&!loin&&(j<e||j>4-e))continue;I.fill(0,o,o+6);if(pres&&loin)continue;if(pres)I.set(n>0?[a,b,d]:[a,b,c],o);else if(loin)I.set(n>0?[b,d,c]:[a,d,c],o)}k.lis[i]=e}this.n.g.index.needsUpdate=true},
  tirage(){const n=this.n,p=n.g.attributes.position,al=(a,b)=>lerp(a,b,Math.random());p.array.set(n.y0);n.g.index.array.set(n.i0);
    const L=[...this.C].sort(()=>Math.random()-.5).slice(0,facile()?4:5);let vue=false;for(const k of this.C){k.tombe.fill(0);k.lis.fill(0);k.on=L.includes(k);k.b=al(-4.6,4.6);k.h=facile()?al(1.5,1.9):hard()?al(.8,1):al(1,1.35);
      /* la première se devine toujours ; ensuite, une sur trois à peu près */
      k.type=!k.on?'':!vue||Math.random()<.34?'ouverte':'cachee';if(k.on)vue=true;k.creux=!k.on?0:k.type==='ouverte'?.07:Math.random()<.4?.05:.012;
      if(k.creux){for(let j=1;j<5;j++)for(let i=0;i<n.w;i++){const x=this.X(i),q=(k.r-1+j)*n.w+i;p.setY(q,p.getY(q)-k.creux*Math.sin(Math.PI*j/5)**2)}}}
    p.needsUpdate=true;n.g.index.needsUpdate=true;n.g.computeVertexNormals();
    for(const k of L)if(k.type==='ouverte'){const s=k.b>0?-1:1,x0=k.b+s*al(2.6,3.6),x1=x0+s*al(3.5,9),a=this.col(Math.min(x0,x1)),b=this.col(Math.max(x0,x1));for(let i=a;i<=b;i++)this.percer(k,i);this.dechirer(k,a,b)}},
dechirer(k,a,b){this.pointe(k,a-1,-1);this.pointe(k,b+1,1)},
  debut(){placer(this.o.x,this.o.y+this.sol(0,6),this.o.z+6,false)},
  depart(){Jeu.aventure?this.o.set(0,-YM,-ZM):this.o.set(0,0,0);this.poser0();this.tirage();this.vus=0;Jeu.etat='marche';this.mal=0;this.pas=0;this.sondes=0;this.maxi=0;this.debut();this.tb=0;for(const b of this.b){b.pl=false;b.t=9}this.voir()},
  /* le glacier à sa place, dans son sens normal */
  poser0(){this.g.position.copy(this.o);this.g.rotation.y=0;U.uS.value.copy(SUD);this.dos=false},
  /* ----- Marcher ----- */
  bouger(dx,dz){const p=rig.position,l=Math.hypot(dx,dz);if(!l)return;p.x+=dx;p.z+=dz;tete.p.x+=dx;tete.p.z+=dz;const zl=this.zl(),xm=Jeu.aventure?lerp(2,8.5,ss(-65,-58,zl)):8.5,ex=clamp(tete.p.x,-xm,xm)-tete.p.x,ez=clamp(zl,Jeu.aventure?ZM+1.15:FINZ-4,9)-zl;p.x+=ex;p.z+=ez;tete.p.x+=ex;tete.p.z+=ez;this.pas+=l;if(l>.0008)this.vt=now;if(this.pas>.62){this.pas=0;this.cote=-(this.cote||1);S.neige(V(tete.p.x,p.y,tete.p.z))}},
  marche(dt){const p=rig.position;if(Jeu.fin||Jeu.etat==='sommet')return;let vx=0,vz=0;
    if(!Jeu.intro){
      if(Jeu.vr){this.batons(dt);const a=P[0].b;if(Math.hypot(a.sx||0,a.sy||0)>.25){const y=Math.atan2(-tete.f.x,-tete.f.z),c=Math.cos(y),s=Math.sin(y);vx=(a.sx*c+a.sy*s)*1.15;vz=(-a.sx*s+a.sy*c)*1.15}}
      else{const k=this.k,av=(k.KeyW||k.KeyZ||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),co=(k.KeyD?1:0)-(k.KeyA||k.KeyQ?1:0),y=Math.atan2(-tete.f.x,-tete.f.z);if(this.va){const dx=this.va.x-tete.p.x,dz=this.va.z-tete.p.z,l=Math.hypot(dx,dz)||1;vx=dx/l*1.5;vz=dz/l*1.5;const c=Math.atan2(2*rig.quaternion.w*rig.quaternion.y,1-2*rig.quaternion.y**2);let e=Math.atan2(-dx,-dz)-c;e=Math.atan2(Math.sin(e),Math.cos(e));pivoter(e*Math.min(1,dt*.9));this.va.x+=vx*dt;this.va.z+=vz*dt}else{vx=co*1.2*Math.cos(y)-av*1.5*Math.sin(y);vz=-co*1.2*Math.sin(y)-av*1.5*Math.cos(y)}this.batonsPlat(dt,Math.hypot(vx,vz)>.1)}}
    else for(const b of this.b){this.tenir(b,P[this.b.indexOf(b)])}
    if(vx||vz)note('marche',Math.hypot(vx,vz)*dt);this.bouger(vx*dt,vz*dt);p.y=damp(p.y,this.haut(tete.p.x,tete.p.z),9,dt);this.pont(dt);
    if(Jeu.etat==='marche'&&this.zl()<(Jeu.aventure?ZM+1.4:FINZ))Jeu.aventure?Av.cascade():this.fin()},
  pont(dt){const x=tete.p.x,d=this.dessous(x,tete.p.z);this.maxi=Math.min(this.maxi,tete.p.z);if(Jeu.etat!=='marche')return;
    if(!d||d.s>.5||facile()&&d.s>=0&&d.s>.25){if(this.mal>.12){etiquette(tete.p.clone().add(V(0,-.2,-.6)),'Ouf','le pont a tenu, de justesse',EAU,1.3)}this.mal=0;return}
    if(d.s<0){this.ceder(d);return}
    const m0=this.mal;this.mal+=dt;if(!m0){S.craque(V(x,rig.position.y,tete.p.z),1);for(const a of P)hap(a,.7,140);etiquette(tete.p.clone().add(V(0,-.2,-.6)),'Ça craque !','recule, vite',CORAIL,.9)}
    if(this.mal>(facile()?1.3:hard()?.45:.75))this.ceder(d)},
  /* ----- Sonder : la neige pleine sonne sec, le creux est mou ----- */
  sonde(p,a){const d=this.dessous(p.x,p.z);this.sondes++;Cause.sonder(p,!!d&&d.s<=.5);note(!d||d.s>.5?'sec':'creux');const n=V(0,1,0);if(!d||d.s>.5){if(this.S.x){const o=S.ou(p),t=S.x.currentTime;S.br(o,t,.06,.5,1500,1.4);S.to(o,t,.06,.28,210,130)}hap(a,.75,28);Traces.une(p,n,.05);if(facile()&&d)etiquette(p.clone().add(V(0,.3,0)),'Solide','le pont tient',EAU,1.4);return 0}
    if(this.S.x){const o=S.ou(p),t=S.x.currentTime;S.to(o,t,.5,.95,96,44);S.to(o,t+.09,.45,.4,70,38);S.br(o,t,.34,.45,300,.8,'lowpass');for(let i=0;i<5;i++)S.br(o,t+.18+rnd(.5),.05,.07,1800+rnd(1500),2)}hap(a,.3,190);Eclats.poudre(p,8,.05,.3,.6,.4);if(facile()||!hard()&&!this.vus)etiquette(p.clone().add(V(0,.3,0)),d.s<0?'Le vide':'Creux !',facile()?'passe ailleurs':'retiens ce bruit sourd',CORAIL,facile()?1.6:2.6);this.vus++;return d.s<0?1:.16},
  S,
  tenir(b,a){const m=b.m;b.q.copy(rig.quaternion).multiply(a.grip?a.grip.quaternion:Q()).multiply(tmpQ.setFromAxisAngle(V(1,0,0),-Math.PI/2));m.position.copy(a.hp);m.quaternion.copy(b.q)},
  /* longueur des bâtons : ils sont télescopiques. Quelle que soit ta taille, assis ou debout, la pointe s'arrête juste au-dessus de la neige
     dans la position habituelle de tes mains : il suffit de les baisser un peu pour taper. Main levée ou bâton couché, la longueur ne bouge plus */
  tb:0,
  allonger(dt){this.tb+=dt;this.b.forEach((b,i)=>{const d=-t1.set(0,-1,0).applyQuaternion(b.q).y,h=P[i].hp.y-this.haut(P[i].hp.x,P[i].hp.z),but=d>(Pos.assis?.35:.55)&&h<tete.p.y-rig.position.y-.28?clamp((h-.03)/d,.95,2.1):b.L;
    this.tube(b,b.L+(but-b.L)*(1-Math.exp(-dt/(this.tb<2.5?.35:4))))})},
  batons(dt){let dx=0,dz=0,n=0;this.allonger(dt);
    this.b.forEach((b,i)=>{const a=P[i];a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);this.tenir(b,a);if(Sac.main(a,dt)){b.pl=false;b.t=0;b.m.visible=false;return}b.m.visible=true;
      /* la main tend l'index : le bâton pend au poignet, par sa dragonne */
      if(b.dr=Oiseau.tient(a)){b.pl=false;b.t=0;const w=Mains.ou(a,0,tv);b.pd=(b.pd||V()).lerp(t1.copy(w).sub(b.pw||w),.2);b.pw=(b.pw||V()).copy(w);b.m.position.set(w.x,w.y-.115,w.z);b.m.quaternion.setFromUnitVectors(HAUTY,t1.set(clamp(b.pd.x*22,-.5,.5),1,clamp(b.pd.z*22,-.5,.5)).normalize());return}const Lb=b.L,dir=t1.set(0,-1,0).applyQuaternion(b.q),tip=t0.copy(a.hp).addScaledVector(dir,Lb),g=this.haut(tip.x,tip.z);b.t+=dt;
      const serre=M().auto||a.b.serre,ty=tip.y;b.p.copy(tip);
      if(!b.pl&&tip.y<g&&dir.y<-.25&&serre){const t=clamp((a.hp.y-this.haut(tip.x,tip.z))/-dir.y,.3,Lb);b.a.copy(a.hp).addScaledVector(dir,t);b.a.y=this.haut(b.a.x,b.a.z);b.pl=true;if(b.t>.12)b.e=this.sonde(b.a.clone(),a);b.t=0;b.ref.copy(a.hl)}
      else if(b.pl&&(ty>g+.035||!serre)){b.pl=false;b.t=0}
      if(b.pl){const o=tv.copy(b.ref).sub(a.hl).applyQuaternion(rig.quaternion);if(Math.hypot(o.x,o.z)>.004){dx+=o.x;dz+=o.z;n++}b.ref.copy(a.hl);
        /* le bâton planté pivote autour de sa pointe ; dans un creux il s'enfonce */
        t0.copy(b.a);t0.y-=.03+(b.e||0);const v=tv.copy(a.hp).sub(t0);if(v.length()>Lb+.33)b.pl=false;b.m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())}});
    if(n){const k=(Pos.assis?2.9:1.75)/n,l=Math.hypot(dx,dz)*k,mx=2.6*dt,f=l>mx?mx/l:1;note('pousse',l*f);this.bouger(dx*k*f,dz*k*f)}},
  /* souris : les bâtons suivent la marche, un clic près de soi sonde */
  batonsPlat(dt,va){const t=now*5.2;this.b.forEach((b,i)=>{const a=P[i],k=a.k,s=va?Math.sin(t+(i?Math.PI:0)):0;a.hp.lerp(tv.set(k*.3,-.5+.05*Math.max(0,s),-.42-.16*s).applyQuaternion(tete.w).setY(-.5+.05*Math.max(0,s)).add(tete.p),1-Math.exp(-12*dt));const w=b.w;let c;
      if(w){w.t+=dt;const u=clamp(w.t/.16),r=clamp((w.t-.5)/.25);c=t0.copy(w.p);c.y+=.35*(1-u)-(u>=1?(w.e||0)*(1-r):0);a.hp.lerp(tv.copy(w.p).add(V(-(w.p.x-tete.p.x)*.55,1.02+.3*(1-u),(tete.p.z-w.p.z)*.5)),1-Math.exp(-18*dt));if(u>=1&&!w.f){w.f=true;w.e=this.sonde(w.p.clone(),a)}if(r>=1)b.w=null}
      else{c=t0.copy(cote(k*.07,0,.18-.3*s)).add(a.hp);c.y=this.haut(c.x,c.z)+.1*Math.max(0,-s)}
      a.hq.setFromEuler(eu.set(-1.2,0,k*.2)).premultiply(rig.quaternion);b.m.position.copy(a.hp);b.m.quaternion.setFromUnitVectors(V(0,1,0),tv.copy(a.hp).sub(c).normalize())})},
  viser(e){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(v2,cam);const o=ray.ray.origin,d=ray.ray.direction,p=V();for(let t=.3;t<30;t+=.12){p.copy(o).addScaledVector(d,t);if(p.y<this.haut(p.x,p.z)){p.y=this.haut(p.x,p.z);return p}}return d.y>-.35?p.copy(o).addScaledVector(d,9):null},
  clic(e){if(Jeu.etat!=='marche')return;const p=this.viser(e);if(!p)return;const l=Math.hypot(p.x-tete.p.x,p.z-tete.p.z);if(l<3.4){if(l>2.3){p.x=tete.p.x+(p.x-tete.p.x)*2.3/l;p.z=tete.p.z+(p.z-tete.p.z)*2.3/l;p.y=this.haut(p.x,p.z)}const b=this.b[p.x<tete.p.x?0:1];if(!b.w)b.w={p,t:0}}else this.va=p},
  /* ----- Tomber ----- */
  ceder(d){const zl0=this.zl();const k=d.c,o=this.o,x=tete.p.x-o.x,j0=this.col(x),a=Math.max(0,j0-2),b=Math.min(this.NX-1,j0+2);for(let j=a;j<=b;j++)this.percer(k,j);this.dechirer(k,a,b);
    const[pr,lo]=this.bords(k,x),dos=this.dos=tete.f.z>.05;this.x0=x;this.c=k;this.sz=dos?pr+.75:lo-.75;const bz=dos?pr:lo;
    /* on glisse le glacier pour amener le bord d'en face sur le haut de la glace grimpable ; si le marcheur revenait en arrière, tout le paysage tourne avec lui, soleil compris */
    const s=V(dos?x:-x,SAUT-this.sol(x,bz),-.55+(dos?bz:-bz)),av=v=>{v.sub(o);if(dos){v.x*=-1;v.z*=-1}v.add(s)};this.g.position.copy(s);if(dos){this.g.rotation.y=Math.PI;U.uS.value.set(-SUD.x,SUD.y,-SUD.z);rig.quaternion.premultiply(tmpQ.setFromAxisAngle(HAUTY,Math.PI))}
    av(rig.position);av(tete.p);for(const a of P){av(a.hp);a.etat='main';a.tenu=false;a.vise=null;a.tr=0;a.arme=true;a.hh.length=0;a.tl.length=0}Traces.vide();
    for(let i=0;i<3;i++)Eclats.poudre(V(tete.p.x,rig.position.y,tete.p.z),26,.6,1.1,1.2,.7);Eclats.plaque(V(tete.p.x,rig.position.y,tete.p.z),V(0,0,1),.4);S.casse(V(tete.p.x,rig.position.y,tete.p.z),1);S.chute(1);for(const a of P)hap(a,1,260);
    Cause.pont(d,x,zl0);Jeu.etat='crev';Jeu.vy=.4;Jeu.st.chutes++;this.y0=rig.position.y;this.mal=0;Va.base.set(0,0,F(0,.3)+.05);this.voir();note('chute');Tuto.ajouter('crevasse');etiquette(tete.p.clone().add(V(0,.05,-.62)),'Plante tes piolets !',Jeu.vr?'frappe la glace devant toi':'glisse vers le bas sur la glace',CORAIL,1.6)},
  tombe(dt){const p=rig.position;Jeu.vy=Math.min(7.5,Jeu.vy+(facile()?2.6:3.6)*dt);p.y-=Jeu.vy*dt;tete.p.y=p.y+tete.l.y;const e=tete.p.z-F(clamp(tete.p.x,-2,2),tete.p.y);p.z+=clamp((Jeu.vr?.58:.8)-e,-2.2*dt,2.2*dt);const dx=clamp(tete.p.x,-1.4,1.4)-tete.p.x;p.x+=dx*Math.min(1,dt*3);if(Jeu.vr&&Math.random()<dt*20)for(const a of P)hap(a,.15+.05*Jeu.vy,25);
    if(p.y<=0){p.y=0;Jeu.st.vol=Math.max(Jeu.st.vol,this.y0);Jeu.etat='sol';S.impact();S.neige(p);Vie.blesser(Math.min(.4,.06*this.y0),Math.random()<.5?0:1);for(const a of P)hap(a,1,220);Eclats.poudre(V(tete.p.x,.1,tete.p.z),30,.4,1.2,1,.6);etiquette(tete.p.clone().add(V(0,0,-.6)),'Tout au fond',`${fr(this.y0)} m à remonter`,CORAIL,2.2);rebase();if(hard()){wait(1.2).then(()=>{if(Jeu.glacier&&Jeu.etat==='sol')recommencer()})}}},
  arret(a){const D=this.y0-rig.position.y;Jeu.st.vol=Math.max(Jeu.st.vol,D);a.tenue=clamp(a.tenue-.035*Jeu.vy,.3,1);S.corde();for(const b of P)hap(b,1,240);Jeu.vy=0;etiquette(tete.p.clone().add(V(0,-.2,-.55)),`Arrêté en ${fr(D)} m`,'remonte, le bord est là-haut',EAU,2.2)},
  async sortie(){if(Jeu.etat==='sommet')return;Jeu.etat='sommet';S.neige(tete.p);await fondu(1,.35);for(const a of P){a.etat='main';a.tenu=false;a.tr=0;a.vise=null;a.br=null}reparer();Traces.vide();viderCoins();const dos=this.dos,z=this.sz;this.poser0();Jeu.el=null;Jeu.etat='marche';const o=this.o;placer(this.x0+o.x,this.sol(this.x0,z)+o.y,z+o.z,dos);for(const b of this.b){b.pl=false;b.t=0}this.voir();etiquette(V(this.x0+o.x,rig.position.y+1.5,z+o.z+(dos?.8:-.8)),'Sorti !','reprends tes bâtons',EAU,1.8);Cause.dire(2.4);await fondu(0,.5)},
  async fin(){$('#aide').hidden=true;Jeu.etat='sommet';Jeu.st.t=now-Jeu.st.t0;const s=Jeu.st,k='G'+Jeu.niv+'T',old=memo.lire()[k],neuf=!old||s.t<old;if(neuf)memo.ecrire({[k]:s.t});
    bilan.d((g,w,h)=>{fond(g,w,h,'rgba(12,28,39,.9)',34);tx(g,'TRAVERSÉE !',60,100,120,CLAIR,900);tx(g,NIVEAUX[Jeu.niv].nom,w-60,108,58,AMBRE,800,'right');g.fillStyle=EAU;g.fillRect(60,176,w-120,4);
      [['70 m en',chrono(s.t)+(neuf&&old?'  (record)':'')],['Sondages',String(this.sondes)],['Crevasses',s.chutes?`${s.chutes} chute${s.chutes>1?'s':''}, jusqu\u2019à ${fr(s.vol)} m${Cause.resume()?' : '+Cause.resume():''}`:'aucune chute']].forEach(([a,b],i)=>{tx(g,a,60,254+i*90,54,AMBRE,700);tx(g,b,400,254+i*90,58,CLAIR,700,'left',w-440)});tx(g,Jeu.vr?'Gâchette pour recommencer':'Clique pour recommencer',60,h-66,50,EAU,500)});
    bilan.m.position.copy(cote(-.5,.1,-1.6)).add(tete.p);bilan.m.lookAt(tete.p);bilan.m.visible=true;S.cor();for(const b of this.b)b.m.visible=false;await wait(.8);Jeu.fin=true},
  /* pieds, gants et bras pendant la marche */
  corps(dt){for(const a of P){const b=this.b[a.i];a.p.copy(a.hp);if(b.m.visible&&!b.dr){/* la main suit le bâton : son axe est le sien, l'avant-bras reste du côté du corps */if(Jeu.vr)a.q.copy(b.q);else a.q.copy(rig.quaternion);tv.set(0,1,0).applyQuaternion(a.q);a.q.premultiply(tmpQ.setFromUnitVectors(tv,t1.set(0,1,0).applyQuaternion(b.m.quaternion)))}imageMain(a,dt,b.m.visible&&!b.dr?'baton':'main')}
    /* à l'arrêt, les deux pieds se rejoignent sous les hanches */const f=Jeu.cap,u=clamp(this.pas/.62),mv=now-(this.vt||-9)<.35;this.fo=damp(this.fo||0,mv?1:0,mv?9:3.5,dt);for(const b of bottes){const av=(b.k===(this.cote||1)?1:-1)*(u-.5)*.36*this.fo-.040,x=tete.d.x+b.k*.115*Math.cos(f)-Math.sin(f)*av,z=tete.d.z-b.k*.115*Math.sin(f)-Math.cos(f)*av;b.p.lerp(tv.set(x,this.haut(x,z)+.03+(b.k===(this.cote||1)?.05*Math.sin(u*Math.PI)*this.fo:0),z),1-Math.exp(-26*dt));b.m.position.copy(b.p);b.m.rotation.set(0,f,0);b.t=1;b.q=1;b.man=false;b.pend=false}}
};
const v3c=new T3.Color();
addEventListener('keydown',e=>{if(Jeu.etat==='marche'&&!hud.hidden){Glacier.k[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}});
addEventListener('keyup',e=>{Glacier.k[e.code]=false});addEventListener('blur',()=>{Glacier.k={};Glacier.va=null});
