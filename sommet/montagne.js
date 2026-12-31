/* ===================== Toute la montagne autour, à n'importe quelle hauteur =====================
   Le relief du survol (survol/relief.bin) sert de décor à chaque longueur. Chaque longueur a son propre repère : le mur droit devant, vers -z. On tourne donc la montagne, le soleil et le lointain, jamais le joueur.
   Près du mur, un anneau de relief plus fin (l1.bin à l5.bin) prend le relais, avec exactement le même rocher que la paroi. */
const AZ0=106,ALT0=3979.4,ZD0=10.4,NIVM=10,CELM=l=>512/2**l;
/* repère d'une longueur : du repère du refuge (celui du survol) vers le sien */
const Repere={k:0,c:1,s:0,tx:0,tz:0,ty:0,alt:ALT0,G:new T3.Matrix4(),
  mettre(L){const a1=L.az/DEG,a0=AZ0/DEG,D=a1-a0,c=Math.cos(D),s=Math.sin(D),dE=2617391-(2617000+L.E),dN=1091928-(1091000+L.N),r1=[-Math.cos(a1),Math.sin(a1)],o1=[Math.sin(a1),Math.cos(a1)];
    this.c=c;this.s=s;this.tx=s*ZD0+r1[0]*dE+r1[1]*dN;this.tz=c*ZD0+o1[0]*dE+o1[1]*dN-L.zd;this.ty=ALT0-L.alt;this.alt=L.alt;this.G.set(c,0,s,this.tx,0,1,0,this.ty,-s,0,c,this.tz,0,0,0,1)},
  /* du repère du refuge vers ici, et retour */
  ici(p,o=V()){return o.set(this.c*p.x+this.s*p.z+this.tx,p.y+this.ty,-this.s*p.x+this.c*p.z+this.tz)},
  la(p,o=V()){const x=p.x-this.tx,z=p.z-this.tz;return o.set(this.c*x-this.s*z,p.y-this.ty,this.s*x+this.c*z)}};
const UM={uRo:{value:new T3.Vector2(1,0)},uA0:{value:ALT0},uTr:{value:0},uOm:{value:0},uT0:{value:V()},uTo:{value:new T3.Vector4(1,1,1,0)},uTq:{value:new T3.Vector2(.75,.7)},uZt:{value:-10},uOu:{value:new T3.Vector2(1,0)},tV:{value:null},tC:{value:null}};
/* deux images du relief, lues au loin (outils/cervin/autour.py et face.py) : 16 km autour au pas de 10 m, et le Cervin lui-même au pas de 1,4 m. Pente en rouge et vert, rocher en bleu */
const LOINTAIN=`uniform sampler2D tV,tC;
  vec4 pente(vec2 g,float ds,out float w){vec2 u=(g-vec2(-339.,-272.))/2560.;float c=smoothstep(.498,.450,max(abs(u.x),abs(u.y)));w=smoothstep(mix(200.,90.,c),mix(560.,280.,c),ds);if(w<.004)return vec4(0.);vec3 q=vec3(0.);if(c<.996)q=texture2D(tV,g/16384.+.5).rgb*(1.-c);if(c>.004)q+=texture2D(tC,u+.5).rgb*c;q.xy=q.xy*2.-1.;return vec4(q.x,sqrt(max(.02,1.-dot(q.xy,q.xy))),q.y,q.z);}`;
/* une seule matière pour la montagne et pour l'anneau proche ; PRES ajoute, autour du mur, le dessin exact de la paroi */
/* ----- L'heure ----- La lumière du jeu va de la nuit à une matinée dorée. Ici la journée continue : uMer (la mer de nuages du jeu, inutile ici) porte la part de plein midi, ciel profond et soleil blanc. */
const MIDI=[['vec3(.07,.22,.52),uJ)','mix(vec3(.07,.22,.52),vec3(.030,.135,.44),uMer),uJ)'],['vec3(.36,.58,.82),uJ)','mix(vec3(.36,.58,.82),vec3(.25,.50,.84),uMer),uJ)'],['vec3(1.0,.62,.36),uJ)','mix(vec3(1.0,.62,.36),vec3(.50,.73,1.0),uMer),uJ)'],['vec3(.95,.52,.2),uJ)','mix(vec3(.95,.52,.2),vec3(.42,.42,.38),uMer),uJ)'],['vec3(2.4,1.7,1.02),uJ)','mix(vec3(2.4,1.7,1.02),vec3(1.74,1.58,1.38),uMer),uJ)'],['vec3(.30,.44,.68),uJ)','mix(vec3(.30,.44,.68),vec3(.30,.48,.76),uMer),uJ)'],['vec3(1.25,.86,.66),uJ)','mix(vec3(1.25,.86,.66),vec3(1.15,1.18,1.22),uMer),uJ)']];
const midi=s=>MIDI.reduce((t,[a,b])=>t.split(a).join(b),s),GM=midi(GL);
/* limite entre l'ombre du matin et le soleil, sur les montagnes : elle descend à une altitude vraie, la même pour toutes les longueurs */
const GA=`uniform float uA0;float ligne(){return 4189.-uA0-1710.*smoothstep(.34,.80,uJ)-1700.*smoothstep(.78,.90,uJ);}`;
const matMont=(R,pres)=>new T3.ShaderMaterial({defines:pres?{PRES:1}:{},uniforms:{...U,...UM,uR:R},
  vertexShader:GM+`uniform float uR,uTr;uniform vec2 uRo;attribute float aL;varying vec3 vW,vN;varying float vL;varying vec4 vF;
  #ifdef PRES
  attribute vec3 aT;varying vec3 vT;
  #else
  attribute float aM;attribute vec3 aQ;uniform vec3 uT0;varying vec2 vG;
  #endif
  void main(){vec4 w=modelMatrix*vec4(position,1.);
  #ifdef PRES
  vN=normal;vT=aT;
  #else
  float m=smoothstep(.68,.95,length(w.xyz-cameraPosition)/uR);w.y+=(aM-position.y)*m;vec3 g=w.xyz-uT0;vG=vec2(uRo.x*g.x-uRo.y*g.z,uRo.y*g.x+uRo.x*g.z);vec3 n=mix(normal,aQ,m);vN=vec3(uRo.x*n.x+uRo.y*n.z,n.y,-uRo.y*n.x+uRo.x*n.z);
  /* sous l'anneau proche, la montagne rentre dans la roche : c'est toujours le plus fin des deux qu'on voit */
  w.xyz-=normalize(vN)*3.5*uTr*(1.-smoothstep(15.4,17.3,length(w.xz)));
  #endif
  vW=w.xyz;vL=aL;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l/26000.-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GM+GA+`uniform float uOm,uTr,uZt;uniform vec4 uTo;uniform vec2 uTq,uOu;varying vec3 vW,vN;varying float vL;varying vec4 vF;
  /* la couleur du gneiss autour du mur : la même recette que teinte0 (mur.js), lue dans l'image de bruit */
  vec3 ton(vec2 f,float z){vec2 a=f*vec2(.35,1.3),b=f*vec2(.22,.7);float q=texture2D(uN,a.yx*.071+uTo.w*1.7).r,r=texture2D(uN,b.yx*.083+uTo.w*2.3).r;if(z<.99){float e=.62*(1.-z);q=mix(q,texture2D(uN,a*.25+uTo.w).r,e);r=mix(r,texture2D(uN,b*.25+uTo.w+.4).r,e);}
   vec3 c=mix(vec3(.205),vec3(.300,.292,.262),smoothstep(.36,.60,q));c=mix(c,vec3(.345,.268,.180),min(1.,smoothstep(.55,.70,r)*uTq.x));return mix(c,vec3(.140,.150,.172),min(1.,smoothstep(.41,.28,r)*uTq.y))*uTo.rgb;}
  #ifdef PRES
  varying vec3 vT;
  #else
  uniform vec2 uRo;varying vec2 vG;
  `+LOINTAIN+`
  #endif
  void main(){float ds=length(cameraPosition-vW),wT=0.,ro=0.;vec3 Nd=normalize(vN);
  #ifndef PRES
  /* au loin, les triangles sont grands : l'image donne la vraie pente, le vrai rocher et la neige des vraies vires */
  {vec4 q=pente(vG,ds,wT);if(wT>.004){ro=q.w;Nd=normalize(mix(Nd,vec3(uRo.x*q.x+uRo.y*q.z,q.y,uRo.x*q.z-uRo.y*q.x),wT));}}
  #endif
  vec3 Nf=normalize(cross(dFdx(vW),dFdy(vW))),N=normalize(Nd+Nf*.75*(1.-wT)),r=vec3(0.),n=vec3(0.);float alt=vW.y+uA0,rq=length(vW),lo=smoothstep(60.,600.,ds),ny=Nd.y,ne=0.,en=0.,fo=0.,a=.5,b=.5,
   W=uTr*(1.-smoothstep(26.,58.,length(vec2(vW.x,vW.z-uZt*clamp(vW.y/24.,0.,1.)))));
  /* de loin : on ne lit que les images qui servent à cette distance, la carte graphique du casque a peu de temps */
  if(W<.996){const vec3 T1=vec3(.80,.46,-.38),T2=vec3(-.42,.85,.31);vec2 p=vec2(dot(vW,T1),dot(vW,T2));
   float L=max(log2(ds/11.)*.5,0.),l0=floor(L),q=smoothstep(.25,.75,L-l0),s0=.40*exp2(-2.*l0),s1=s0*.25;vec4 A=vec4(0.),B=vec4(0.);
   if(q<.998){A=texture2D(uN,p*s0*vec2(.21,.46))*(1.-q);B=texture2D(uN,p*s0*vec2(.70,1.9)+.37)*(1.-q);}if(q>.002){A+=texture2D(uN,p*s1*vec2(.21,.46))*q;B+=texture2D(uN,p*s1*vec2(.70,1.9)+.37)*q;}
   a=A.r;b=B.r;float k=a*.62+b*.38;
   ne=mix(smoothstep(.83,.71,ny+(b-.5)*.10),ro,wT)*smoothstep(1750.,2350.,alt);ne=1.-smoothstep(.46,.53,ne+((b-.5)*.85+(a-.5)*.45)*min(1.,ne*(1.-ne)*3.4+.06));
   vec3 g=(B.b-.5)*T1*1.5+(B.a-.5)*T2*2.1;N=normalize(N+g*mix(1.,.25,ne)*(1.-W));
   r=mix(vec3(.120,.128,.148),vec3(.180,.178,.174),smoothstep(.42,.44,k));r=mix(r,vec3(.262,.252,.224),smoothstep(.535,.555,k));r=mix(r,vec3(.290,.215,.142),smoothstep(.56,.60,texture2D(uN,p*s1*vec2(.31,.80)+.6).r)*.6);
   n=mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k));
   float pe=smoothstep(.88,.62,ny)*(1.-W)*(1.-smoothstep(650.,2300.,ds)),bas=step(alt,2700.);
   if(pe+bas>.004){float G=texture2D(uN,vW.xz*.00061+.2).r,G2=texture2D(uN,vW.zx*.0021).r;if(bas>.5)fo=smoothstep(2215.,2150.,alt+(G-.5)*560.)*smoothstep(.50,.62,ny+(G2-.5)*.3)*smoothstep(.36,.42,G2*.6+G*.4);
    /* les bancs de gneiss : de longues strates presque horizontales, sombres et claires, où la neige s'accroche. De loin, elles se fondent */
    if(pe>.004){float h=dot(vW.xz,vec2(-uOu.y,uOu.x)),s=alt+.17*dot(vW.xz,uOu)+(G-.5)*46.,b1=texture2D(uN,vec2(h*.0011,s*.0125)).r,b2=.49;if(ds<900.)b2=mix(texture2D(uN,vec2(h*.0068+(G2-.5)*.10,s*.052)+.31).r,.49,smoothstep(220.,900.,ds));
     r*=mix(1.,mix(.76,.98,smoothstep(.41,.50,b1))*mix(.88,1.06,smoothstep(.44,.52,b2))*mix(1.,1.12,smoothstep(.58,.65,b1)),pe);
     ne=max(ne,smoothstep(.655,.685,b2*.72+b1*.28+(b-.5)*.20+(a-.5)*.46)*smoothstep(.24,.46,ny+(a-.5)*.2)*smoothstep(2350.,2900.,alt)*pe*(1.-wT));}}
   if(ds<260.)en=smoothstep(.30,.52,texture2D(uN,p*s0*vec2(.33,.30)+b*.03).g)*(1.-ne)*(1.-q)*(1.-smoothstep(70.,260.,ds));}
  /* autour du mur, exactement son rocher : on ne voit pas où l'un finit et où l'autre commence */
  if(W>.004){vec2 w=abs(Nd.x)>abs(Nd.z)*1.2&&abs(vW.x)>8.4?vec2(vW.z,vW.y*.8-vW.x*.6*sign(Nd.x)):vec2(vW.x+vW.z*.12,vW.y*.8-vW.z*(Nd.z<-.12?-.6:.6));vec2 fe=vec2(w.x*.866+w.y*.5,w.y*.866-w.x*.5);/* au-delà de quinze mètres, le même dessin à plus grande échelle : l'image ne se répète pas sous les yeux */float z=smoothstep(13.,32.,ds),a2=0.,b2;if(z<.99)a2=texture2D(uN,w*.21).r*(1.-z);if(z>.01)a2+=texture2D(uN,vec2(w.x*.047+w.y*.013,w.y*.052-w.x*.011)+.23).r*z;b2=a2;if(ds<34.)b2=mix(texture2D(uN,w*.83+.37).r,a2,smoothstep(7.,34.,ds));float k2=a2*.62+b2*.38,f1=texture2D(uN,fe*vec2(.13,1.05)).r,f2=texture2D(uN,fe*vec2(.31,2.9)+.4).r;
  #ifdef PRES
  vec3 T=vT;if(rq>12.)T=mix(vT,ton(vec2(w.x*.866+vW.y*.5,vW.y*.866-w.x*.5),z),smoothstep(12.,17.,rq));
  #else
  vec3 T=ton(vec2(w.x*.866+vW.y*.5,vW.y*.866-w.x*.5),z);
  #endif
  vec3 c2=mix(T*mix(vec3(.66,.68,.78),vec3(1.),smoothstep(.455,.475,k2)),T*vec3(1.42,1.26,1.05)+.012,smoothstep(.57,.585,k2))*mix(.80,1.10,smoothstep(.46,.485,f1*.6+f2*.4));
  float n2=smoothstep(.67,.73,N.y+(b2-.5)*.40-smoothstep(12.,60.,ds)*.10),e2=max(smoothstep(.30,.52,texture2D(uN,w*vec2(.27,.2)+b2*.018).g)*mix(1.,.55,smoothstep(6.,40.,ds)),smoothstep(.014,.002,abs(f1-.515))*.62)*(1.-n2);
  r=mix(r,c2,W);n=mix(n,mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k2)),W);ne=mix(ne,max(ne,n2),W);en=mix(en,e2,W);b=mix(b,b2,W);}
  float l=dot(N,uS)+(b-.5)*mix(.05,.16,smoothstep(.1,.5,N.y)),bd=(smoothstep(.0,.05,l)*.55+smoothstep(.42,.48,l)*.45)*smoothstep(.3,.7,max(max(vL,uOm),W*smoothstep(.45,.2,ny)));
  bd*=mix(1.,.40+.75*clamp(l,0.,1.),uMer);bd*=smoothstep(-1.,1.,(vW.y-mix(uL,ligne(),smoothstep(30.,260.,rq))+(a-.5)*mix(1.4,160.,smoothstep(30.,400.,rq)))/mix(.7,70.,smoothstep(30.,400.,rq)));
  vec3 am=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.0),uJ),N.y*.5+.5),al=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5);
  vec3 c=mix(r*(am*1.3+soleil()*bd*.92),mix(n*(am*.98+soleil()*bd*.86),vec3(.80,.87,.95)*(al+soleil()*bd),lo),ne);c=mix(c,vec3(.10,.16,.18)*(al+soleil()*bd),fo*.9);c=mix(c,vec3(.012,.014,.026)+c*.10,en*.9);
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`});
const Mont={T:[],M:new Map(),mats:[],file:[],vus:0,g:new T3.Group(),n:0,KA:17,RL:Array.from({length:NIVM},()=>({value:0})),
  regler(k){this.KA=k;for(let l=0;l<NIVM;l++)this.RL[l].value=l?k*CELM(l-1):1e9},
  cle:(l,i,j)=>l*1e8+i*1e4+j,
  async charger(){const im=f=>new T3.TextureLoader().loadAsync(f).then(t=>{t.flipY=false;t.colorSpace=T3.NoColorSpace;t.anisotropy=4;return t}),[r,a,c]=await Promise.all([fetch('../survol/relief.bin'),im('autour.jpg'),im('cervin.jpg')]);UM.tV.value=a;UM.tC.value=c;if(!r.ok)throw new Error('relief '+r.status);this.lire(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())},
  lire(b){const[n,H,S]=new Int32Array(b,0,3),E=new Int32Array(b,12,n*5),o=12+n*20,m=H*H,hi=new Uint8Array(b,o,n*m),lo=new Uint8Array(b,o+n*m,n*m),su=new Uint8Array(b,o+2*n*m,n*S*S);
    for(let k=0;k<n;k++){const[l,i,j,b0,q0]=E.subarray(k*5,k*5+5),c=CELM(l),pas=.015*c,h=new Float32Array(m);let g=q0,y0=1e9,y1=-1e9;
      for(let v=0;v<H;v++){let q=0;for(let u=0;u<H;u++){const a=k*m+v*H+u,e=hi[a]<<8|lo[a],d=e&1?-(e+1)/2:e/2;if(!u){g+=d;q=g}else q+=d;const y=(q+b0)*pas;h[v*H+u]=y;if(y<y0)y0=y;if(y>y1)y1=y}}
      const t={l,i,j,c,s:32*c,x:-8192+i*32*c,z:-8192+j*32*c,h,su:su.subarray(k*S*S,(k+1)*S*S),y0,y1,enf:null,par:null,m:null,vu:0};this.T.push(t);this.M.set(this.cle(l,i,j),t)}
    for(const t of this.T)if(t.l){const p=t.par=this.M.get(this.cle(t.l-1,t.i>>1,t.j>>1));(p.enf??=[]).push(t)}
    for(let l=0;l<NIVM;l++)this.mats.push(matMont(this.RL[l]));this.g.matrixAutoUpdate=false;this.regler(this.KA)},
  /* hauteur du sol dans le repère du refuge */
  sol(x,z){let t=this.T[0];if(Math.abs(x)>8180||Math.abs(z)>8180)return -2400;while(t.enf)t=t.enf[(x>=t.x+t.s/2?2:0)+(z>=t.z+t.s/2?1:0)];
    const u=(x-t.x)/t.c+1,v=(z-t.z)/t.c+1,i=Math.min(33,u|0),j=Math.min(33,v|0),a=u-i,b=v-j,h=t.h,k=j*35+i;return(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+35]*(1-a)+h[k+36]*a)*b},
  B:[u=>u,u=>u*33+32,u=>1088-u,u=>(32-u)*33],
  indice(){if(this.idx)return this.idx;const I=[];for(let v=0;v<32;v++)for(let u=0;u<32;u++){const a=v*33+u,b=a+1,d=a+33,e=d+1;(u+v)&1?I.push(a,d,b,b,d,e):I.push(a,d,e,a,e,b)}this.B.forEach((f,k)=>{const o=1089+k*33;for(let u=0;u<32;u++)I.push(f(u),f(u+1),o+u,f(u+1),o+u+1,o+u)});return this.idx=new T3.BufferAttribute(new Uint16Array(I),1)},
  batir(t){const n=1089+132,P=new Float32Array(n*3),M=new Float32Array(n),N=new Int8Array(n*4),Q=new Int8Array(n*4),L=new Uint8Array(n),h=t.h,p=t.par,c=t.c,ph=p?.h,pc=c*2,A=(t.i&1)*16,B=(t.j&1)*16;
    const lit=(U,W)=>{const i=Math.floor(U),j=Math.floor(W),k=(j+1)*35+i+1,a=U-i,b=W-j;if(!a&&!b)return ph[k];if(!b)return(ph[k]+ph[k+1])/2;if(!a)return(ph[k]+ph[k+35])/2;return(i+j)&1?(ph[k+1]+ph[k+35])/2:(ph[k]+ph[k+36])/2},met=(T,k,gx,gz)=>{const l=127/Math.hypot(gx,1,gz);T[k*4]=-gx*l;T[k*4+1]=l;T[k*4+2]=-gz*l};
    for(let v=0,k=0;v<33;v++)for(let u=0;u<33;u++,k++){const q=(v+1)*35+u+1;P[k*3]=u;P[k*3+1]=h[q];P[k*3+2]=v;met(N,k,(h[q+1]-h[q-1])/(2*c),(h[q+35]-h[q-35])/(2*c));L[k]=t.su[k]*17;
      if(p){const X=A+u/2,Z=B+v/2,i=Math.floor(X),j=Math.floor(Z),w=(j+1)*35+i+1,a=X-i,b=Z-j,g=(q,s)=>(ph[q+s]-ph[q-s])/(2*pc),bi=s=>(g(w,s)*(1-a)+(a?g(w+1,s)*a:0))*(1-b)+(b?(g(w+35,s)*(1-a)+(a?g(w+36,s)*a:0))*b:0);M[k]=lit(X,Z);met(Q,k,bi(1),bi(35))}else{M[k]=h[q];met(Q,k,0,0)}}
    this.B.forEach((f,e)=>{for(let u=0;u<33;u++){const a=f(u),k=1089+e*33+u,d=c*2.5;P[k*3]=P[a*3];P[k*3+1]=P[a*3+1]-d;P[k*3+2]=P[a*3+2];M[k]=M[a]-d;for(let z=0;z<3;z++){N[k*4+z]=N[a*4+z];Q[k*4+z]=Q[a*4+z]}L[k]=L[a]}});
    const g=new T3.BufferGeometry(),at=(n,b,s,z)=>g.setAttribute(n,new T3.BufferAttribute(b,s,z)),it=(n,b)=>g.setAttribute(n,new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(b,4),3,0,true));at('position',P,3);at('aM',M,1);it('normal',N);it('aQ',Q);at('aL',L,1,true);g.setIndex(this.indice());
    const dy=(t.y1-t.y0)/2+c*3;g.boundingSphere=new T3.Sphere(V(16,(t.y0+t.y1)/2,16),Math.hypot(16*c,dy+4,16*c)/Math.max(c,1)*1.02);const m=t.m=new T3.Mesh(g,this.mats[t.l]);m.renderOrder=-7+(NIVM-1-t.l)*.1;m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.matrix.set(c,0,0,t.x,0,1,0,0,0,0,c,t.z,0,0,0,1);m.matrixWorld.multiplyMatrices(Repere.G,m.matrix);m.visible=false;this.g.add(m);this.n++},
  tourner(){UM.uRo.value.set(Repere.c,Repere.s);UM.uA0.value=Repere.alt;UM.uT0.value.set(Repere.tx,Repere.ty,Repere.tz);this.g.matrix.copy(Repere.G);this.g.matrixWorldNeedsUpdate=true;for(const m of this.g.children)m.matrixWorld.multiplyMatrices(Repere.G,m.matrix)},
  dist:(t,o)=>Math.hypot(Math.max(t.x-o.x,0,o.x-t.x-t.s),Math.max(t.y0-o.y,0,o.y-t.y1),Math.max(t.z-o.z,0,o.z-t.z-t.s)),
  oL:V(),
  /* tete : dans le repère de la longueur */
  choisir(tete,temps=2){if(!this.T.length)return 0;const o=Repere.la(tete,this.oL),im=++this.vus,F=this.file,KA=this.KA;F.length=0;const va=t=>{t.vu=im;if(t.enf&&this.dist(t,o)<KA*t.c){let pret=true;for(const e of t.enf)if(!e.m){pret=false;F.push([this.dist(e,o)/e.c,e])}if(pret){if(t.m)t.m.visible=false;for(const e of t.enf)va(e);return}}if(!t.m)this.batir(t);t.m.visible=true;t.m.im=im};va(this.T[0]);
    for(const m of this.g.children)if(m.visible&&m.im!==im)m.visible=false;
    if(F.length){F.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[,t]of F){if(performance.now()-t0>temps)break;this.batir(t)}}
    else if(this.n>620&&!(im%30)){let k=0;for(const t of this.T)if(t.m&&im-t.vu>500&&k++<30){this.g.remove(t.m);t.m.geometry.dispose();t.m=null;this.n--}}return F.length}};
