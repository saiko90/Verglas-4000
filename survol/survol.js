/* ===================== Repérage : le Cervin en drone =====================
   Toute la montagne à taille réelle, d'après le relief de swisstopo, pour choisir ce qu'on va grimper. Ce n'est pas le jeu : aucune prise, aucun danger, on vole.
   Le relief est un arbre de carreaux (relief.bin) : 1 m par maille le long de l'arête, 512 m au loin. Chaque carreau se fond dans le suivant avec la distance : rien ne saute. */
const ALT0=3979.4,NIV=10,CEL=l=>512/2**l;
const c0=$('#c'),R=new T3.WebGLRenderer({canvas:c0,antialias:true,powerPreference:'high-performance'}),sc=new T3.Scene(),rig=new T3.Group(),cam=new T3.PerspectiveCamera(70,1,.2,26000);
sc.add(rig);rig.add(cam);U.uN.value=texBruit();U.uJ.value=.86;
let KA=56;                                                                    /* finesse : un carreau est coupé en quatre quand on est à moins de KA mailles */
const RL=Array.from({length:NIV},()=>({value:0})),regler=k=>{KA=k;for(let l=0;l<NIV;l++)RL[l].value=l?k*CEL(l-1):1e9};
/* ----- La matière ----- la même gouache que le jeu, à une échelle qui grandit avec la distance */
/* au loin, deux images donnent la vraie pente (rouge, vert) et le vrai rocher (bleu) : 16 km autour au pas de 10 m, et le Cervin lui-même au pas de 1,4 m, avec la neige des vraies vires. Voir outils/cervin/autour.py et face.py ; même code que sommet/montagne.js */
const AUTOUR={value:null},FACE={value:null};
const LOINTAIN=`uniform sampler2D tV,tC;
  vec4 pente(vec2 g,float ds,out float w){vec2 u=(g-vec2(-339.,-272.))/2560.;float c=smoothstep(.498,.450,max(abs(u.x),abs(u.y)));w=smoothstep(mix(200.,90.,c),mix(560.,280.,c),ds);if(w<.004)return vec4(0.);vec3 q=vec3(0.);if(c<.996)q=texture2D(tV,g/16384.+.5).rgb*(1.-c);if(c>.004)q+=texture2D(tC,u+.5).rgb*c;q.xy=q.xy*2.-1.;return vec4(q.x,sqrt(max(.02,1.-dot(q.xy,q.xy))),q.y,q.z);}`;
const matSol=l=>new T3.ShaderMaterial({uniforms:{...U,uR:RL[l],tV:AUTOUR,tC:FACE},
  vertexShader:GL+`uniform float uR;attribute float aM,aL;attribute vec3 aQ;varying vec3 vW,vN;varying float vL;varying vec4 vF;
  void main(){vec4 w=modelMatrix*vec4(position,1.);float m=smoothstep(.68,.95,length(w.xyz-cameraPosition)/uR);w.y+=(aM-position.y)*m;vW=w.xyz;vN=mix(normal,aQ,m);vL=aL;
    vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l/26000.));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+LOINTAIN+`varying vec3 vW,vN;varying float vL;varying vec4 vF;
  void main(){float ds=length(cameraPosition-vW),wT,ro;vec3 Nd=normalize(vN);vec4 pt=pente(vW.xz,ds,wT);ro=pt.w;if(wT>.004)Nd=normalize(mix(Nd,pt.xyz,wT));
  vec3 Nf=normalize(cross(dFdx(vW),dFdy(vW))),N=normalize(Nd+Nf*.75*(1.-wT));float alt=vW.y+3979.4,lo=smoothstep(60.,600.,ds);
  const vec3 T1=vec3(.80,.46,-.38),T2=vec3(-.42,.85,.31);vec2 p=vec2(dot(vW,T1),dot(vW,T2));
  /* deux échelles de dessin, fondues l'une dans l'autre */
  float L=max(log2(ds/11.)*.5,0.),l0=floor(L),q=smoothstep(.2,.8,L-l0),s0=.40*exp2(-2.*l0),s1=s0*.25;
  vec4 A=mix(texture2D(uN,p*s0*vec2(.21,.46)),texture2D(uN,p*s1*vec2(.21,.46)),q),B=mix(texture2D(uN,p*s0*vec2(.70,1.9)+.37),texture2D(uN,p*s1*vec2(.70,1.9)+.37),q);float a=A.r,b=B.r,k=a*.62+b*.38;
  float ny=Nd.y,ne=mix(smoothstep(.83,.71,ny+(b-.5)*.10),ro,wT)*smoothstep(1750.,2350.,alt);ne=1.-smoothstep(.46,.53,ne+((b-.5)*.85+(a-.5)*.45)*min(1.,ne*(1.-ne)*3.4+.06));
  float fo=smoothstep(2260.,2020.,alt+(a-.5)*420.)*smoothstep(.50,.72,ny+(b-.5)*.3);
  vec3 g=(B.b-.5)*T1*1.5+(B.a-.5)*T2*2.1;N=normalize(N+g*mix(1.,.25,ne));
  vec3 r=mix(vec3(.120,.128,.148),vec3(.180,.178,.174),smoothstep(.42,.44,k));r=mix(r,vec3(.262,.252,.224),smoothstep(.535,.555,k));r=mix(r,vec3(.290,.215,.142),smoothstep(.56,.60,texture2D(uN,p*s1*vec2(.31,.80)+.6).r)*.6);
  vec3 n=mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k));
  /* les bancs de gneiss : de longues strates presque horizontales, sombres et claires ; de près, la neige s'y accroche (comme dans sommet/montagne.js) */
  float pe=smoothstep(.88,.62,ny)*(1.-smoothstep(1500.,3600.,ds))*smoothstep(2350.,2900.,alt);
  if(pe>.004){const vec2 O=vec2(-.2756,-.9613);float G=texture2D(uN,vW.xz*.00061+.2).r,h=dot(vW.xz,vec2(.9613,-.2756)),st=alt+.17*dot(vW.xz,O)+(G-.5)*46.,b1=texture2D(uN,vec2(h*.0011,st*.0125)).r,b2=.49;if(ds<900.)b2=mix(texture2D(uN,vec2(h*.0068+(texture2D(uN,vW.zx*.0021).r-.5)*.10,st*.052)+.31).r,.49,smoothstep(220.,900.,ds));
   r*=mix(1.,mix(.76,.98,smoothstep(.41,.50,b1))*mix(.88,1.06,smoothstep(.44,.52,b2))*mix(1.,1.12,smoothstep(.58,.65,b1)),pe);
   ne=max(ne,smoothstep(.655,.685,b2*.72+b1*.28+(b-.5)*.20+(a-.5)*.46)*smoothstep(.24,.46,ny+(a-.5)*.2)*pe*(1.-wT));}
  float en=smoothstep(.30,.52,texture2D(uN,p*s0*vec2(.33,.30)+b*.03).g)*(1.-ne)*(1.-q)*(1.-smoothstep(70.,260.,ds));
  float l=dot(N,uS)+(b-.5)*mix(.05,.16,smoothstep(.1,.5,N.y)),bd=(smoothstep(.0,.05,l)*.55+smoothstep(.42,.48,l)*.45)*smoothstep(.3,.7,vL);
  vec3 am=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.0),uJ),N.y*.5+.5),al=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5);
  vec3 c=mix(r*(am*1.3+soleil()*bd*.92),mix(n*(am*.98+soleil()*bd*.86),vec3(.80,.87,.95)*(al+soleil()*bd),lo),ne);c=mix(c,vec3(.10,.16,.18)*(al+soleil()*bd),fo*.9);c=mix(c,vec3(.012,.014,.026)+c*.10,en*.9);
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`});
/* ----- L'arbre de carreaux ----- */
const Relief={T:[],M:new Map(),mats:[],file:[],vus:0,g:new T3.Group(),n:0,
  cle:(l,i,j)=>l*1e8+i*1e4+j,
  async charger(suivi){const lit=f=>new T3.TextureLoader().loadAsync(f).then(t=>{t.flipY=false;t.colorSpace=T3.NoColorSpace;t.anisotropy=4;return t}),im=Promise.all([lit('../sommet/autour.jpg'),lit('../sommet/cervin.jpg')]),r=await fetch('relief.bin');if(!r.ok)throw new Error('relief '+r.status);const tot=+r.headers.get('content-length')||2.05e6;let lu=0;
    const s=r.body.pipeThrough(new TransformStream({transform(b,c){lu+=b.byteLength;suivi(Math.min(1,lu/tot));c.enqueue(b)}})).pipeThrough(new DecompressionStream('gzip')),b=await new Response(s).arrayBuffer(),[t,f]=await im;AUTOUR.value=t;FACE.value=f;this.lire(b)},
  /* hauteurs : différences ligne à ligne, octets forts et faibles séparés */
  lire(b){const[n,H,S]=new Int32Array(b,0,3),E=new Int32Array(b,12,n*5),o=12+n*20,m=H*H,hi=new Uint8Array(b,o,n*m),lo=new Uint8Array(b,o+n*m,n*m),su=new Uint8Array(b,o+2*n*m,n*S*S);
    for(let k=0;k<n;k++){const[l,i,j,b0,q0]=E.subarray(k*5,k*5+5),c=CEL(l),pas=.015*c,h=new Float32Array(m);let g=q0,y0=1e9,y1=-1e9;
      for(let v=0;v<H;v++){let q=0;for(let u=0;u<H;u++){const a=k*m+v*H+u,e=hi[a]<<8|lo[a],d=e&1?-(e+1)/2:e/2;if(!u){g+=d;q=g}else q+=d;const y=(q+b0)*pas;h[v*H+u]=y;if(y<y0)y0=y;if(y>y1)y1=y}}
      const t={l,i,j,c,s:32*c,x:-8192+i*32*c,z:-8192+j*32*c,h,su:su.subarray(k*S*S,(k+1)*S*S),y0,y1,enf:null,par:null,m:null,vu:0};this.T.push(t);this.M.set(this.cle(l,i,j),t)}
    for(const t of this.T)if(t.l){const p=t.par=this.M.get(this.cle(t.l-1,t.i>>1,t.j>>1));(p.enf??=[]).push(t)}
    for(let l=0;l<NIV;l++)this.mats.push(matSol(l));this.g.matrixAutoUpdate=false},
  /* hauteur du sol, lue dans le carreau le plus fin */
  sol(x,z){let t=this.T[0];if(Math.abs(x)>8180||Math.abs(z)>8180)return -2400;while(t.enf){const a=x>=t.x+t.s/2?1:0,b=z>=t.z+t.s/2?1:0;t=t.enf[a*2+b]}
    const u=(x-t.x)/t.c+1,v=(z-t.z)/t.c+1,i=Math.min(33,u|0),j=Math.min(33,v|0),a=u-i,b=v-j,h=t.h,k=j*35+i;return(h[k]*(1-a)+h[k+1]*a)*(1-b)+(h[k+35]*(1-a)+h[k+36]*a)*b},
  normale(x,z,o=V(),e=1.5){return o.set(this.sol(x-e,z)-this.sol(x+e,z),2*e,this.sol(x,z-e)-this.sol(x,z+e)).normalize()},
  idx:(()=>{const I=[];for(let v=0;v<32;v++)for(let u=0;u<32;u++){const a=v*33+u,b=a+1,d=a+33,e=d+1;(u+v)&1?I.push(a,d,b,b,d,e):I.push(a,d,e,a,e,b)}
    /* une jupe tout autour, pour qu'aucun jour ne passe entre deux finesses */
    const B=[u=>u,u=>u*33+32,u=>1088-u,u=>(32-u)*33];B.forEach((f,k)=>{const o=1089+k*33;for(let u=0;u<32;u++)I.push(f(u),f(u+1),o+u,f(u+1),o+u+1,o+u)});Relief_B=B;return new T3.BufferAttribute(new Uint16Array(I),1)})(),
  batir(t){const n=1089+132,P=new Float32Array(n*3),M=new Float32Array(n),N=new Int8Array(n*4),Q=new Int8Array(n*4),L=new Uint8Array(n),h=t.h,p=t.par,c=t.c,ph=p?.h,pc=c*2,A=(t.i&1)*16,B=(t.j&1)*16;
    const lit=(U,W)=>{const i=Math.floor(U),j=Math.floor(W),k=(j+1)*35+i+1,a=U-i,b=W-j;if(!a&&!b)return ph[k];if(!b)return(ph[k]+ph[k+1])/2;if(!a)return(ph[k]+ph[k+35])/2;return(i+j)&1?(ph[k+1]+ph[k+35])/2:(ph[k]+ph[k+36])/2},
      met=(T,k,gx,gz)=>{const l=127/Math.hypot(gx,1,gz);T[k*4]=-gx*l;T[k*4+1]=l;T[k*4+2]=-gz*l};
    for(let v=0,k=0;v<33;v++)for(let u=0;u<33;u++,k++){const q=(v+1)*35+u+1;P[k*3]=u;P[k*3+1]=h[q];P[k*3+2]=v;met(N,k,(h[q+1]-h[q-1])/(2*c),(h[q+35]-h[q-35])/(2*c));L[k]=t.su[k]*17;
      if(p){const X=A+u/2,Z=B+v/2,i=Math.floor(X),j=Math.floor(Z),w=(j+1)*35+i+1,a=X-i,b=Z-j,g=(q,s)=>(ph[q+s]-ph[q-s])/(2*pc),bi=s=>(g(w,s)*(1-a)+(a?g(w+1,s)*a:0))*(1-b)+(b?(g(w+35,s)*(1-a)+(a?g(w+36,s)*a:0))*b:0);M[k]=lit(X,Z);met(Q,k,bi(1),bi(35))}else{M[k]=h[q];met(Q,k,0,0)}}
    Relief_B.forEach((f,e)=>{for(let u=0;u<33;u++){const a=f(u),k=1089+e*33+u,d=c*2.5;P[k*3]=P[a*3];P[k*3+1]=P[a*3+1]-d;P[k*3+2]=P[a*3+2];M[k]=M[a]-d;for(let z=0;z<3;z++){N[k*4+z]=N[a*4+z];Q[k*4+z]=Q[a*4+z]}L[k]=L[a]}});
    const g=new T3.BufferGeometry(),at=(n,b,s,z)=>g.setAttribute(n,new T3.BufferAttribute(b,s,z)),it=(n,b)=>g.setAttribute(n,new T3.InterleavedBufferAttribute(new T3.InterleavedBuffer(b,4),3,0,true));at('position',P,3);at('aM',M,1);it('normal',N);it('aQ',Q);at('aL',L,1,true);g.setIndex(this.idx);
    const dy=(t.y1-t.y0)/2+c*3;g.boundingSphere=new T3.Sphere(V(16,(t.y0+t.y1)/2,16),Math.hypot(16*c,dy,16*c)/Math.max(c,1)*1.02);const m=t.m=new T3.Mesh(g,this.mats[t.l]);m.renderOrder=-6-t.l*.1;/* du plus proche au plus lointain : ce qui est caché n'est jamais calculé */m.matrixAutoUpdate=false;m.matrix.set(c,0,0,t.x,0,1,0,0,0,0,c,t.z,0,0,0,1);m.matrixWorld.copy(m.matrix);m.matrixWorldAutoUpdate=false;m.visible=false;this.g.add(m);this.n++},
  dist:(t,o)=>Math.hypot(Math.max(t.x-o.x,0,o.x-t.x-t.s),Math.max(t.y0-o.y,0,o.y-t.y1),Math.max(t.z-o.z,0,o.z-t.z-t.s)),
  /* quels carreaux montrer d'ici ; ce qui manque est fabriqué petit à petit, le parent attend à sa place */
  choisir(o,temps=3){const im=++this.vus,F=this.file;F.length=0;const va=t=>{t.vu=im;if(t.enf&&this.dist(t,o)<KA*t.c){let pret=true;for(const e of t.enf)if(!e.m){pret=false;F.push([this.dist(e,o)/e.c,e])}if(pret){t.m&&(t.m.visible=false);for(const e of t.enf)va(e);return}}if(!t.m)this.batir(t);t.m.visible=true;t.m.im=im};va(this.T[0]);
    for(const m of this.g.children)if(m.visible&&m.im!==im)m.visible=false;
    if(F.length){F.sort((a,b)=>a[0]-b[0]);const t0=performance.now();for(const[,t]of F){if(performance.now()-t0>temps)break;this.batir(t)}}
    /* la mémoire du casque n'est pas infinie : on oublie ce qu'on n'a plus vu depuis longtemps */
    else if(this.n>760&&!(im%30)){let k=0;for(const t of this.T)if(t.m&&im-t.vu>400&&k++<30){this.g.remove(t.m);t.m.geometry.dispose();t.m=null;this.n--}}return F.length}};
var Relief_B;
/* ----- Le lointain et le ciel : ceux de l'essai du vrai mur ----- */
function lointain(){const ch=f=>{const t=new T3.TextureLoader().load(f);t.flipY=false;t.wrapS=T3.RepeatWrapping;t.colorSpace=T3.NoColorSpace;t.anisotropy=4;return t},n=120,m=8,P=[],W=[],I=[],HA=10,HI=-31;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n*2-1)*Math.PI,e=lerp(HA,HI,j/m)/DEG;P.push(Math.sin(a)*Math.cos(e)*900,Math.sin(e)*900,Math.cos(a)*Math.cos(e)*900);W.push(i/n,j/m)}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(W,2));g.setIndex(I);
  const b=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:{...U,tA:{value:ch('../cervin/loin_a.jpg')},tB:{value:ch('../cervin/loin_b.jpg')}},transparent:true,depthWrite:false,side:T3.DoubleSide,
    vertexShader:`varying vec2 u;varying vec3 vD;void main(){u=uv;vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
    fragmentShader:GL+`uniform sampler2D tA,tB;varying vec2 u;varying vec3 vD;
      /* l'image est prise du refuge : on cherche quel point de l'image se trouve vraiment dans cette direction, vu d'ici */
      vec2 ou(vec3 x){return vec2(atan(x.x,x.z)*.15915494+.5,(6.5-degrees(atan(x.y,length(x.xz))))/33.5);}
      void main(){vec3 d=normalize(vD),P=cameraPosition-vec3(0.,16.,0.);float dh=max(length(d.xz),.2),di=16000.;vec2 w=u;for(int i=0;i<4;i++){w=ou(P+d*(di/dh));di=mix(di,max(7600.,1900.*exp(texture2DLodEXT(tB,w,0.).g*3.7149)),.7);}if(w.y<.003||w.y>.997)discard;vec3 A=texture2DLodEXT(tA,w,0.).rgb,B=texture2DLodEXT(tB,w,0.).rgb;float al=smoothstep(.10,.22,A.g);di=1900.*exp(B.g*3.7149);if(al<.01||di<7000.)discard;
      float alt=B.r*3900.+900.,t=B.b,fo=clamp((A.g-.32)/.68,0.,1.);vec3 r=mix(vec3(.13,.125,.15),vec3(.26,.235,.215),smoothstep(.45,.55,t)),k=mix(vec3(.80,.87,.95),r,smoothstep(.35,.65,A.r));k=mix(k,vec3(.10,.16,.18),.85*smoothstep(.3,.7,fo));
      vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),.85);vec3 c=k*(amb+soleil()*A.b);c=mix(c,brumeB(d),1.-exp(-di/26000.));gl_FragColor=vec4(fin(c),al);
      #include <colorspace_fragment>
      }`}));b.frustumCulled=false;b.renderOrder=-5;sc.add(b);
  const s=new T3.Mesh(new T3.SphereGeometry(900,28,18),new T3.ShaderMaterial({uniforms:U,side:T3.BackSide,depthWrite:false,vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
    fragmentShader:GL+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=d.y<-.02?brumeB(d):cielB(d);float s=max(dot(d,uS),0.);c+=soleil()*(pow(s,900.)*3.+pow(s,60.)*.35)*mix(.35,1.,uJ);
      float n=texture2DLodEXT(uN,vec2(atan(d.x,d.z)*.4774648,d.y*1.7)+.1,0.).r;c=mix(c,vec3(1.25,.86,.66),smoothstep(.55,.82,n)*smoothstep(.02,.1,d.y)*smoothstep(.42,.12,d.y)*.55);gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`}));s.renderOrder=5;s.frustumCulled=false;sc.add(s)}
/* ----- Le fil de l'arête : orange de la cabane du Hörnli au refuge, bleu du refuge au sommet ----- */
const FIL=ARETE.fil.map(p=>V(...p)),LG=[0];for(let i=1;i<FIL.length;i++)LG.push(LG[i-1]+FIL[i].distanceTo(FIL[i-1]));
const HUTTE=V(-2.95,24.33,-14.95),KH=FIL.reduce((b,p,i)=>p.distanceTo(HUTTE)<FIL[b].distanceTo(HUTTE)?i:b,0),BAS='#ffb54d',HAUT_='#7fe3e6';
const surFil=(s,o=V())=>{s=clamp(s,0,LG[LG.length-1]);let i=1;while(i<LG.length-1&&LG[i]<s)i++;return o.copy(FIL[i-1]).lerp(FIL[i],clamp((s-LG[i-1])/(LG[i]-LG[i-1])))};
const Traces={g:new T3.Group(),faire(){for(const[a,b,k]of[[0,KH,BAS],[KH,FIL.length-1,HAUT_]]){const P=[],N=[],I=[],n=6;for(let i=a;i<=b;i++){const p=FIL[i],d=V().subVectors(FIL[Math.min(b,i+1)],FIL[Math.max(a,i-1)]).normalize(),u=V(0,1,0).cross(d).normalize(),w=V().crossVectors(d,u);
      for(let q=0;q<n;q++){const t=q/n*Math.PI*2,v=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w,Math.sin(t));P.push(p.x,p.y+1.6,p.z);N.push(v.x,v.y,v.z);if(i<b){const e=(i-a)*n+q,f=(i-a)*n+(q+1)%n;I.push(e,e+n,f,f,e+n,f+n)}}}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setIndex(I);const m=new T3.Mesh(g,new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:{...U,uK2:{value:new T3.Color(k)}},vertexShader:`varying float vD;void main(){float d=length(position-cameraPosition);vD=d;vec3 p=position+normal*max(.16,d*.0017);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        fragmentShader:GL+`uniform vec3 uK2;varying float vD;void main(){vec3 c=uK2*1.15;gl_FragColor=vec4(mix(c,vec3(.45,.55,.7),1.-exp(-vD/9000.)),1.);
        #include <colorspace_fragment>
        }`}));m.frustumCulled=false;this.g.add(m)}sc.add(this.g)}};
/* ----- Étiquettes : une taille constante à l'œil, comme dans des lunettes d'alpiniste ----- */
const FNT='"Saira Condensed","Arial Narrow",sans-serif';
function panneau(L,o={}){const c=document.createElement('canvas'),g=c.getContext('2d'),S=L.map((l,i)=>l.s||(i?30:44));g.font=`800 44px ${FNT}`;let w=0;L.forEach((l,i)=>{g.font=`${l.w||(i?600:800)} ${S[i]}px ${FNT}`;w=Math.max(w,g.measureText(l.t).width)});const h=S.reduce((a,b)=>a+b*1.12,0)+20;c.width=Math.ceil(w)+36;c.height=Math.ceil(h);
  if(!o.nu){g.fillStyle='rgba(12,28,39,.84)';g.beginPath();g.roundRect(0,0,c.width,c.height,12);g.fill();g.fillStyle=o.c||'#7fe3e6';g.fillRect(0,12,6,c.height-24)}g.textBaseline='middle';let y=10;L.forEach((l,i)=>{g.font=`${l.w||(i?600:800)} ${S[i]}px ${FNT}`;g.fillStyle=l.c||(i?'#d6e6ee':'#eef7fb');if(o.nu){g.shadowColor='rgba(8,18,28,.9)';g.shadowBlur=8}g.fillText(l.t,20,y+S[i]*.6);y+=S[i]*1.12});
  const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.minFilter=T3.LinearFilter;t.generateMipmaps=false;const s=new T3.Sprite(new T3.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true}));s.rap=c.width/c.height;s.ht=c.height;s.renderOrder=20;s.frustumCulled=false;return s}
const Lieux={L:[],monts:[],faire(){const alt=h=>`${Math.floor(h/1000)} ${String(h%1000).padStart(3,'0')} m`,fa=a=>FIL.findIndex(p=>p.y+ALT0>=a);
    for(const[n,p,a,k]of[['Cabane du Hörnli',V(...ARETE.hornli).add(V(0,9,0)),3260,BAS],['Refuge Solvay',HUTTE.clone().add(V(0,6,0)),4003,HAUT_],['L\u2019Épaule',FIL[fa(4200)].clone().add(V(0,5,0)),4200,HAUT_],['Cordes fixes',FIL[fa(4290)].clone().add(V(0,5,0)),0,HAUT_],['Sommet',FIL[FIL.length-1].clone().add(V(0,6,0)),4478,HAUT_]]){const s=panneau([{t:n},...(a?[{t:alt(a)}]:[])],{c:k});s.p=p;s.rang={Sommet:0,'Refuge Solvay':1,'Cabane du Hörnli':2}[n]??3+this.L.length;sc.add(s);this.L.push(s);
      const l=new T3.Line(new T3.BufferGeometry().setFromPoints([p.clone().add(V(0,-6,0)),p]),new T3.LineBasicMaterial({color:k}));l.frustumCulled=false;sc.add(l)}
    /* une petite marque tous les cent mètres d'altitude */
    for(let a=3300;a<4450;a+=100){if(a===4000||a===4200)continue;const i=fa(a);if(i<0)continue;const s=panneau([{t:alt(a),s:30,c:i<KH?BAS:HAUT_}],{nu:true});s.p=FIL[i].clone().add(V(0,3.4,0));s.petit=true;sc.add(s);this.L.push(s)}
    for(const[n,x,y,z]of ARETE.monts){const s=panneau([{t:n,s:32,c:'#f3f8fb'}],{nu:true});s.p=V(x,y,z);s.mont=true;sc.add(s);this.monts.push(s)}},
  montrer:true,k:0,
  /* la montagne est-elle entre l'œil et ce point ? */
  libre(o,p,D){const d=o.distanceTo(p),m=Math.min(D,d)/d,n=30;for(let i=1;i<n;i++){const t=(i/n)**1.5*m;if(Relief.sol(lerp(o.x,p.x,t),lerp(o.z,p.z,t))>lerp(o.y,p.y,t)+3+22*ss(.8,1,i/n))return false}return true},
  maj(o,dt){const v=tv1,T=this.tous??=[...this.L,...this.monts];for(let i=0;i<4;i++){const s=T[this.k++%T.length];s.lib=this.libre(o,s.p,s.mont?5200:9e9)}
    /* de loin, les noms se marchent dessus : le plus important reste */
    const G=this.G??=this.L.filter(s=>!s.petit);for(const s of G){s.d=s.p.distanceTo(o);s.gene=false}for(const s of G)for(const e of G)if(e.rang<s.rang&&!e.gene&&e.lib!==false&&tv2.subVectors(s.p,o).normalize().dot(tv3.subVectors(e.p,o).normalize())>.9965)s.gene=true;
    for(const s of this.L){const d=s.p.distanceTo(o),k=s.petit?520:3200,a=s.op=damp(s.op??0,this.montrer&&s.lib&&!s.gene?ss(k,k*.7,d)*ss(4,9,d):0,7,dt);s.visible=a>.01;if(!s.visible)continue;s.material.opacity=a;const h=d*s.ht*(s.petit?.00066:.00066);s.scale.set(h*s.rap,h,1);s.position.copy(s.p);s.center.set(.5,-.12)}
    for(const s of this.monts){s.op=damp(s.op??0,this.montrer&&s.lib?.85:0,5,dt);s.visible=s.op>.01;if(!s.visible)continue;v.subVectors(s.p,o);const D=v.length();v.multiplyScalar(Math.min(1,6000/D));s.position.copy(o).add(v);const d=v.length(),h=d*s.ht*.00068;s.scale.set(h*s.rap,h,1);s.center.set(.5,-.9);s.material.opacity=s.op*ss(500,1500,D)}}};
const tv1=V(),tv2=V(),tv3=V();
/* ----- Les deux cabanes ----- à leur vraie place ; leur dessin est simplifié */
function cabanes(){const bx=new T3.BoxGeometry(1,1,1),M=[],B=(c,p,s,G)=>M.push([bx,c,new T3.Matrix4().multiplyMatrices(G,M4(p,[0,0,0],s))]),toit=(l,w,h,f,G,c)=>{const pe=Math.atan2(f,w/2),lo=Math.hypot(f,w/2)+.35;for(const s of[-1,1])M.push([bx,c,new T3.Matrix4().multiplyMatrices(G,M4([0,h+f/2,s*w/4],[s*pe,0,0],[l+.5,.12,lo]))])};
  {const G=M4([HUTTE.x,HUTTE.y,HUTTE.z],[0,38/DEG,0]);B(0x4b3b31,[0,1.4,0],[4.3,2.8,5.7],G);toit(4.3,5.7,2.75,1.28,G,0x8d99a2);B(0x6a7780,[3.1,1.05,-.2],[1.8,2.3,2.7],G)}
  {const h=ARETE.hornli,G=M4([h[0],Relief.sol(h[0],h[2])-1.2,h[2]],[0,Math.atan2(-(FIL[8].z-FIL[0].z),FIL[8].x-FIL[0].x),0]);B(0x8d8272,[0,4.6,0],[17,9.2,11],G);toit(17,11,9.2,3.2,G,0x4d5860);B(0x8b979f,[-17.5,4.4,1],[16,8.8,10],G);B(0x46525a,[-17.5,8.9,1],[16.6,.5,10.6],G);
   /* des rangées de fenêtres, pour l'échelle : un étage fait trois mètres */
   for(const s of[-1,1])for(let e=0;e<3;e++){for(let i=0;i<6;i++)B(i%3===1&&e?0x8a3a2c:0x232c33,[-6.6+i*2.65,1.9+e*2.9,s*5.53],[1.05,1.35,.08],G);for(let i=0;i<5;i++)B(0x1f2a31,[-23.6+i*3.05,1.9+e*2.8,1+s*5.03],[2.2,1.25,.08],G)}for(let e=0;e<3;e++)for(let i=0;i<3;i++)B(0x232c33,[8.53,1.9+e*2.9,-3.2+i*3.2],[.08,1.35,1.05],G);B(0x9a8f7d,[-8,-1.2,9],[40,2.6,9],G)}
  sc.add(new T3.Mesh(fusion(M),matDecor({lampe:true})))}
/* ----- Le drone ----- */
const Drone={p:V(),v:V(),cap:0,tan:0,om:0,turbo:0,cmd:{lx:0,ly:0,rx:0,ry:0,t:0},auto:true,t:0,PA:null,h:0,
  /* vol automatique : le long de l'arête, côté soleil, puis un tour du sommet */
  chemin(){const N=700,A=[],D=LG[LG.length-1],clef=(t,K)=>{let i=1;while(i<K.length-1&&K[i][0]<t)i++;const[a,x]=K[i-1],[b,y]=K[i];return lerp(x,y,ss(a,b,t))},c=V(),d=V(),v=V(),s=V();
    for(let k=0;k<N;k++){const t=k/(N-1),f=clamp(t/.80),q=-190+f*(D+150);surFil(q,c);if(q<0)c.add(V().subVectors(FIL[0],FIL[6]).setY(0).normalize().multiplyScalar(-q));surFil(q+210,v);surFil(q+60,d).sub(surFil(q-60,s)).setY(0).normalize();s.set(d.z,0,-d.x);
      const co=clef(f,[[0,30],[.12,52],[.30,26],[.42,34],[.54,20],[.62,46],[.74,24],[.86,58],[1,80]])*(clef(f,[[0,1],[.44,1],[.52,1],[.76,1],[1,1]])),up=clef(f,[[0,34],[.12,16],[.30,20],[.46,8],[.55,15],[.70,12],[.86,30],[1,44]]);
      let p=c.clone().addScaledVector(s,co);p.y+=up;let r=v.clone().add(V(0,4,0));
      if(t>.80){const w=(t-.80)/.20,S=FIL[FIL.length-1],a0=Math.atan2(A[Math.floor(.80*N)-1].p.x-S.x,A[Math.floor(.80*N)-1].p.z-S.z),a=a0-w*Math.PI*2*.93,ra=lerp(Math.hypot(A[Math.floor(.80*N)-1].p.x-S.x,A[Math.floor(.80*N)-1].p.z-S.z),105,ss(0,.4,w));p=V(S.x+Math.sin(a)*ra,lerp(A[Math.floor(.80*N)-1].p.y,S.y+26,ss(0,.3,w)),S.z+Math.cos(a)*ra);r=S.clone().add(V(0,-8,0))}
      A.push({p,r})}
    const li=(g,w)=>{const B=A.map(a=>a[g].clone());for(let i=0;i<N;i++){const o=V();let n=0;for(let e=-w;e<=w;e++){const j=clamp(i+e,0,N-1),z=w+1-Math.abs(e);o.addScaledVector(B[j],z);n+=z}A[i][g].copy(o.divideScalar(n))}};li('p',16);li('r',20);
    for(const a of A)a.p.y=Math.max(a.p.y,Relief.sol(a.p.x,a.p.z)+11);li('p',7);this.PA=A},
  enPath(t){const A=this.PA,u=clamp(t)*(A.length-1),i=Math.min(A.length-2,u|0);return{p:tv2.copy(A[i].p).lerp(A[i+1].p,u-i),r:tv3.copy(A[i].r).lerp(A[i+1].r,u-i)}},
  duree:118,
  poser(p,vers){this.p.copy(p);this.v.set(0,0,0);this.cap=Math.atan2(-(vers.x-p.x),-(vers.z-p.z));this.tan=clamp(Math.atan2(vers.y-p.y,Math.hypot(vers.x-p.x,vers.z-p.z)),-.7,.5)},
  maj(dt){const c=this.cmd;if(this.auto){this.t+=dt/this.duree;if(this.t>=1)this.t=0;const e=this.enPath(this.t),p0=tv1.copy(this.p);this.p.copy(e.p);this.v.subVectors(this.p,p0).divideScalar(Math.max(dt,.001));if(this.v.length()>200)this.v.set(0,0,0);const k=Math.atan2(-(e.r.x-e.p.x),-(e.r.z-e.p.z));let d=k-this.cap;d=Math.atan2(Math.sin(d),Math.cos(d));this.om=d/Math.max(dt,.001);this.cap+=d;this.tan=clamp(Math.atan2(e.r.y-e.p.y,Math.hypot(e.r.x-e.p.x,e.r.z-e.p.z)),-.9,.9)}
    else{this.turbo=damp(this.turbo,c.t,4,dt);const V1=lerp(13,52,this.turbo),VY=lerp(7,24,this.turbo),e=x=>Math.sign(x)*x*x,s=Math.sin(this.cap),k=Math.cos(this.cap),av=e(c.ry)*V1,la=e(c.rx)*V1;
      this.v.x=damp(this.v.x,-s*av+k*la,2.1,dt);this.v.z=damp(this.v.z,-k*av-s*la,2.1,dt);this.v.y=damp(this.v.y,e(c.ly)*VY,2.6,dt);this.om=damp(this.om,-e(c.lx)*1.25,6,dt);this.cap+=this.om*dt;this.p.addScaledVector(this.v,dt);
      /* on ne traverse pas la montagne : on glisse le long, à trois mètres */
      const h=Relief.sol(this.p.x,this.p.z),n=Relief.normale(this.p.x,this.p.z,tv1),d=(this.p.y-h)*n.y;if(d<3){this.p.addScaledVector(n,Math.min(3-d,6*dt+Math.max(0,-d)));const w=this.v.dot(n);if(w<0)this.v.addScaledVector(n,-w)}
      const m=Relief.sol(this.p.x,this.p.z)+.6;if(this.p.y<m)this.p.y=m;this.p.y=Math.min(this.p.y,1500);const r=Math.hypot(this.p.x,this.p.z);if(r>2900){this.p.x*=2900/r;this.p.z*=2900/r}}
    this.h=Math.max(0,this.p.y-Relief.sol(this.p.x,this.p.z))}};
/* le drone lui-même, sous les yeux dans le casque : un repère fixe, on a moins le tournis */
const Cabine={g:new T3.Group(),faire(){const L=[],bx=new T3.BoxGeometry(1,1,1),cy=new T3.CylinderGeometry(1,1,1,14),B=(g,c,p,r,s)=>L.push([g,c,M4(p,r,s)]);B(bx,0x2b343b,[0,-.80,-.30],[0,0,0],[.30,.09,.62]);B(bx,0x39444c,[0,-.745,-.36],[0,0,0],[.19,.05,.36]);B(bx,0xc85a2a,[0,-.72,-.56],[0,0,0],[.10,.02,.05]);
    this.hel=[];for(const s of[-1,1])for(const z of[-1,1]){const x=s*.52,q=-.34+z*.46;B(bx,0x323c44,[s*.29,-.80,-.34+z*.25],[0,s*z*.80,0],[.56,.045,.05]);B(cy,0x1d2429,[x,-.765,q],[0,0,0],[.045,.10,.045]);const d=new T3.Mesh(new T3.CircleGeometry(.27,28).rotateX(-Math.PI/2),new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:U,vertexShader:`varying vec2 p;void main(){p=position.xz/.27;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;varying vec2 p;void main(){float r=length(p),a=atan(p.y,p.x);float k=.16+.10*smoothstep(.6,1.,cos(a*2.-uT*37.));gl_FragColor=vec4(vec3(.75,.82,.88),k*smoothstep(1.,.96,r)*smoothstep(.10,.2,r)+.35*smoothstep(.93,.98,r)*smoothstep(1.,.985,r));}`}));d.position.set(x,-.70,q);d.renderOrder=12;this.g.add(d);this.hel.push(d)}
    this.g.add(new T3.Mesh(fusion(L),matDecor({lampe:true})));const c=this.c=document.createElement('canvas');c.width=768;c.height=250;this.t=new T3.CanvasTexture(c);this.t.colorSpace=T3.SRGBColorSpace;this.t.minFilter=T3.LinearFilter;this.t.generateMipmaps=false;const m=new T3.Mesh(new T3.PlaneGeometry(.62,.202),new T3.MeshBasicMaterial({map:this.t,transparent:true}));m.position.set(0,-.545,-.80);m.rotation.x=-.62;m.renderOrder=14;this.g.add(m);this.g.visible=false;rig.add(this.g)},
  ecran(){const g=this.c.getContext('2d'),w=768,h=250,[a,b,k]=info();g.clearRect(0,0,w,h);g.fillStyle='rgba(12,28,39,.88)';g.beginPath();g.roundRect(0,0,w,h,26);g.fill();g.textBaseline='middle';const T=(t,x,y,s,c,p=800,al='left')=>{g.font=`${p} ${s}px ${FNT}`;g.fillStyle=c;g.textAlign=al;g.fillText(t,x,y)};T(alti(),30,66,92,'#eef7fb',900);T(`Sol à ${Math.round(Drone.h)} m`,w-30,42,38,'#d6e6ee',700,'right');T(`${Math.round(Drone.v.length()*3.6)} km/h`,w-30,88,38,'#d6e6ee',700,'right');g.fillStyle=k;g.fillRect(30,128,w-60,4);T(a,30,164,40,k,800);T(b,30,210,34,'#d6e6ee',600);this.t.needsUpdate=true}};
const alti=()=>{const a=Math.round(Drone.p.y+ALT0);return`${Math.floor(a/1000)} ${String(a%1000).padStart(3,'0')} m`};
/* où est-on le long de l'arête ? */
function info(){let b=0,d=1e9;const y=Drone.p.y;for(let i=0;i<FIL.length;i+=2){const e=FIL[i].distanceToSquared(Drone.p);if(e<d){d=e;b=i}}return b<KH?['Le bas : de la cabane au refuge','743 m de haut, pente moyenne 33°',BAS]:['Le haut : du refuge au sommet','475 m de haut, pente moyenne 47°',HAUT_]}
/* ----- Bord de vue assombri quand on tourne ou qu'on fonce : contre le mal des transports ----- */
const Voile=new T3.Mesh(new T3.SphereGeometry(.4,24,16),new T3.ShaderMaterial({side:T3.BackSide,transparent:true,depthTest:false,depthWrite:false,uniforms:{uV:{value:0},uA:{value:0}},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uV,uA;varying vec3 vP;void main(){float c=-normalize(vP).z;gl_FragColor=vec4(.02,.05,.08,max(uA,uV*smoothstep(mix(.35,.86,uV),mix(.1,.66,uV),c)));}`}));Voile.renderOrder=30;Voile.frustumCulled=false;cam.add(Voile);
const fondu=(v,s)=>{const a=Voile.material.uniforms.uA,d=a.value;return tween(s,k=>{a.value=lerp(d,v,k)})};
/* ----- Le bruit du drone et du vent ----- */
const Son={x:null,on:true,ouvrir(){if(this.x){this.x.resume?.();return}try{const x=this.x=new(window.AudioContext||window.webkitAudioContext)(),m=this.m=x.createGain();m.gain.value=0;m.connect(x.destination);this.O=[0,1,2,3].map(i=>{const o=x.createOscillator(),g=x.createGain();o.type='sawtooth';o.frequency.value=150+i*3.1;g.gain.value=.055;o.connect(g);o.start();return[o,g]});const f=this.f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=900;for(const[,g]of this.O)g.connect(f);f.connect(m);
      const n=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const b=x.createBufferSource();b.buffer=n;b.loop=true;const v=this.w=x.createBiquadFilter();v.type='bandpass';v.frequency.value=420;v.Q.value=.6;const g=this.vg=x.createGain();g.gain.value=.05;b.connect(v);v.connect(g);g.connect(m);b.start()}catch(e){this.x=null}},
  maj(dt){if(!this.x)return;const t=this.x.currentTime,v=Drone.v.length(),e=clamp(v/30+Math.max(0,Drone.v.y)/14);this.m.gain.setTargetAtTime(this.on&&Vol.actif?.5:0,t,.25);this.O.forEach(([o],i)=>o.frequency.setTargetAtTime(148+i*3.4+e*62+Math.sin(now*2.3+i)*2,t,.12));this.f.frequency.setTargetAtTime(700+e*900,t,.15);this.vg.gain.setTargetAtTime(.03+.16*clamp(v/45),t,.3)}};
/* ----- Commandes ----- */
const Vol={actif:false,vr:false,sess:null,pres:{},etapes:[()=>[V(...ARETE.hornli).add(V(70,34,78)),surFil(260)],()=>[HUTTE.clone().add(V(26,9,44)),HUTTE],()=>[surFil(LG[KH]+260).add(V(46,22,46)),surFil(LG[KH]+430)],()=>[FIL[FIL.length-1].clone().add(V(50,22,74)),FIL[FIL.length-1]]],ie:-1,
  async aller(i){this.ie=(i+4)%4;await fondu(1,.22);const[p,v]=this.etapes[this.ie]();p.y=Math.max(p.y,Relief.sol(p.x,p.z)+6);Drone.auto=false;Drone.poser(p,v);if(this.vr)caler();for(let k=0;k<40&&Relief.choisir(Drone.p,30);k++);boutons();await fondu(0,.45)},
  automatique(v){Drone.auto=v;if(v){let b=0,d=1e9;Drone.PA.forEach((a,i)=>{const e=a.p.distanceToSquared(Drone.p);if(e<d){d=e;b=i}});Drone.t=d<250*250?b/(Drone.PA.length-1):0}else{Drone.v.multiplyScalar(.5)}boutons()},
  vrai(){const g=this.sess?.inputSources;if(!g)return;const c=Drone.cmd;c.lx=c.ly=c.rx=c.ry=c.t=0;for(const s of g){const G=s.gamepad;if(!G)continue;const x=G.axes[2]||0,y=G.axes[3]||0,z=v=>Math.abs(v)<.14?0:(v-Math.sign(v)*.14)/.86;if(s.handedness==='left'){c.lx=z(x);c.ly=-z(y)}else if(s.handedness==='right'){c.rx=z(x);c.ry=-z(y)}c.t=Math.max(c.t,G.buttons[0]?.value||0);
      const e=(n,b,f)=>{const k=s.handedness+n,p=!!b?.pressed;if(p&&!this.pres[k])f();this.pres[k]=p};e('A',G.buttons[4],()=>this.aller(this.ie+1));e('B',G.buttons[5],()=>this.automatique(!Drone.auto));e('J',G.buttons[3],()=>{Son.on=!Son.on});e('G',G.buttons[1],()=>{Lieux.montrer=!Lieux.montrer;Traces.g.visible=Lieux.montrer})}
    if(Drone.auto&&(Math.abs(c.lx)+Math.abs(c.ly)+Math.abs(c.rx)+Math.abs(c.ry))>.5)this.automatique(false)}};
const boutons=()=>{const b=$('#bauto');b.textContent=Drone.auto?'Je pilote':'Vol automatique';b.setAttribute('aria-pressed',Drone.auto)};
/* dans le casque : la tête devient le centre du drone, tournée comme lui */
let recaler=0;const caler=()=>{recaler=2};
const K={};addEventListener('keydown',e=>{if(!Vol.actif)return;K[e.code]=true;if(/^(Arrow|Space)/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false});
const Pad={L:{x:0,y:0},R:{x:0,y:0}};
function clavier(){const c=Drone.cmd,b=(...k)=>k.some(k=>K[k])?1:0;c.ry=clamp(b('KeyW','KeyZ','ArrowUp')-b('KeyS','ArrowDown')-Pad.R.y,-1,1);c.rx=clamp(b('KeyD')-b('KeyA','KeyQ')+Pad.R.x,-1,1);c.lx=clamp(b('ArrowRight','KeyE')-b('ArrowLeft')+Pad.L.x,-1,1);c.ly=clamp(b('Space','KeyR')-b('KeyF','ControlLeft','KeyC')-Pad.L.y,-1,1);c.t=b('ShiftLeft','ShiftRight')||Math.max(Math.hypot(Pad.R.x,Pad.R.y),0)>.97?1:0;if(Drone.auto&&(c.lx||c.ly||c.rx||c.ry)&&Vol.actif)Vol.automatique(false)}
/* manches tactiles, comme sur une radiocommande */
for(const[id,k]of[['#jg','L'],['#jd','R']]){const e=$(id),b=e.firstElementChild;let q=null;const f=ev=>{const r=e.getBoundingClientRect(),m=r.width*.36;let x=(ev.clientX-r.left-r.width/2)/m,y=(ev.clientY-r.top-r.height/2)/m;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}Pad[k].x=x;Pad[k].y=y;b.style.transform=`translate(${x*m}px,${y*m}px)`},z=()=>{q=null;Pad[k].x=Pad[k].y=0;b.style.transform=''};e.addEventListener('pointerdown',ev=>{q=ev.pointerId;e.setPointerCapture(q);f(ev);ev.preventDefault()});e.addEventListener('pointermove',ev=>{if(ev.pointerId===q)f(ev)});e.addEventListener('pointerup',z);e.addEventListener('pointercancel',z)}
/* glisser sur l'image : tourner et incliner la caméra */
{let q=null,x=0,y=0;c0.addEventListener('pointerdown',e=>{if(!Vol.actif)return;q=e.pointerId;x=e.clientX;y=e.clientY;c0.setPointerCapture(q)});c0.addEventListener('pointermove',e=>{if(e.pointerId!==q)return;const k=1.5/innerHeight;if(Drone.auto){Look.x+=(e.clientX-x)*k;Look.y+=(e.clientY-y)*k}else{Drone.cap+=(e.clientX-x)*k;Drone.tan=clamp(Drone.tan+(e.clientY-y)*k,-1.4,1.2)}x=e.clientX;y=e.clientY});const f=()=>q=null;c0.addEventListener('pointerup',f);c0.addEventListener('pointercancel',f)}
const Look={x:0,y:0};
/* dans le casque, la finesse du relief s'adapte toute seule pour rester fluide */
const Allure={n:0,s:0,but:72,neuf(b){this.but=b;this.n=this.s=0;this.moy=0},maj(dt){if(dt>.2)return;this.s+=dt;this.n++;if(this.s<1.5)return;const f=this.moy=this.n/this.s;this.n=this.s=0;if(f<this.but*.93&&KA>17)regler(KA*.92);else if(f>this.but*.985&&KA<34)regler(KA*1.02)}};
/* ----- La boucle ----- */
const oeil=V(),qe=Q();let t0=0,te=0;
function image(t,fr_){if(Vol.vr)Allure.maj((t-t0)/1000);const dt=Math.min(.05,Math.max(.001,(t-t0)/1000));t0=t;horloge(dt);U.uT.value=now;
  if(Vol.vr)Vol.vrai();else clavier();Drone.maj(dt);
  if(Vol.vr){const vp=fr_?.getViewerPose?.(R.xr.getReferenceSpace());if(recaler&&vp){recaler--;const a=vp.transform.position,o=vp.transform.orientation;qe.set(o.x,o.y,o.z,o.w);const f=tv1.set(0,0,-1).applyQuaternion(qe);Cabine.dy=Math.atan2(-f.x,-f.z);Cabine.o=V(a.x,a.y,a.z)}
    /* le casque peut être posé n'importe où dans la pièce : on ramène la tête au centre du drone */
    const o=Cabine.o||tv1.set(0,0,0),dy=Cabine.dy||0;rig.rotation.set(0,Drone.cap-dy,0);tv2.copy(o).applyAxisAngle(tv3.set(0,1,0),Drone.cap-dy);rig.position.copy(Drone.p).sub(tv2);Cabine.g.position.copy(o);Cabine.g.rotation.y=dy;
    const u=Voile.material.uniforms.uV,vg=clamp(Math.abs(Drone.om)*.9+Math.max(0,Drone.v.length()-16)/60)*(Drone.auto?.55:1);u.value=damp(u.value,Math.min(.85,vg),5,dt)}
  else{rig.position.copy(Drone.p);rig.rotation.set(0,Drone.cap+Look.x,0);Look.x=damp(Look.x,0,Drone.auto?.5:9,dt);Look.y=damp(Look.y,0,Drone.auto?.5:9,dt);const s=Math.sin(Drone.cap),k=Math.cos(Drone.cap),la=Drone.v.x*k-Drone.v.z*s,av=-Drone.v.x*s-Drone.v.z*k,rl=calme||Drone.auto?0:clamp(-la*.006-Drone.om*.0,-.16,.16);cam.rotation.set(Drone.tan+Look.y-(Drone.auto||calme?0:clamp(av*.0022,-.05,.10)),0,rl,'YXZ')}
  rig.updateMatrixWorld();(Vol.vr?R.xr.getCamera():cam).getWorldPosition(oeil);if(Vol.vr&&oeil.lengthSq()<.01)oeil.copy(Drone.p);
  Relief.choisir(oeil,Vol.vr?2.2:4);Lieux.maj(oeil,dt);Son.maj(dt);
  if((te-=dt)<0){te=.2;if(Vol.vr)Cabine.ecran();else if(Vol.actif){const[a,b,k]=info();$('#alt').textContent=alti();$('#vit').textContent=`Sol à ${Math.round(Drone.h)} m · ${Math.round(Drone.v.length()*3.6)} km/h`;const e=$('#zone');e.style.color=k;e.innerHTML=`${a}<span>${b}</span>`}}
  R.render(sc,cam)}
const taille=()=>{if(R.xr.isPresenting)return;R.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth>1100?1.5:2));R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=innerWidth<innerHeight?82:66;cam.updateProjectionMatrix()};addEventListener('resize',taille);
/* ----- Entrer, sortir ----- */
const menu=$('#menu'),hud=$('#hud'),er=$('#err');
function voler(){Son.ouvrir();menu.hidden=true;hud.hidden=false;Vol.actif=true;$('#aide').hidden=false;clearTimeout(voler.t);voler.t=setTimeout(()=>{$('#aide').hidden=true},11000);boutons()}
function quitter(){Vol.actif=false;menu.hidden=false;hud.hidden=true;Drone.auto=true;Look.x=Look.y=0;boutons()}
async function casque(){er.hidden=true;let s;try{s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']})}catch(e){er.textContent='Le casque a refusé l\u2019entrée en VR. Recharge la page et accepte la demande.';er.hidden=false;return}
  Son.ouvrir();Vol.sess=s;R.xr.enabled=true;R.xr.setReferenceSpaceType('local');R.xr.setFoveation(1);await R.xr.setSession(s);menu.hidden=true;hud.hidden=true;Vol.actif=Vol.vr=true;Vol.pres={};regler(27);Allure.neuf(s.frameRate||72);cam.rotation.set(0,0,0);Cabine.g.visible=true;Voile.visible=true;Vol.ie=-1;R.xr.getReferenceSpace()?.addEventListener?.('reset',caler);Vol.aller(0).then(()=>{Vol.automatique(true);Drone.t=0});Aide.ouvrir();
  s.addEventListener('end',()=>{Vol.sess=null;Vol.vr=false;R.xr.enabled=false;Cabine.g.visible=false;Voile.material.uniforms.uV.value=0;rig.rotation.set(0,0,0);regler(finesse());quitter();taille()})}
/* les commandes, affichées devant soi au départ dans le casque */
const Aide={s:null,ouvrir(){if(!this.s){const L=(t,c)=>({t,s:34,w:600,c:c||'#eef7fb'});this.s=panneau([{t:'Ton drone',s:58,w:900,c:'#ffb54d'},L('Joystick gauche : monter, descendre, tourner'),L('Joystick droit : avancer, reculer, de côté'),L('Gâchette : vite'),L('A ou X : étape suivante, de la cabane au sommet'),L('B ou Y : vol automatique, ou à toi'),L('Poignée : cacher les noms. Clic du joystick : couper le son')],{c:'#ffb54d'});this.s.scale.set(.0011*this.s.ht*this.s.rap,.0011*this.s.ht,1);this.s.position.set(0,.10,-1.5);Cabine.g.add(this.s)}this.s.visible=true;this.s.material.opacity=1;wait(9).then(()=>tween(.8,k=>{this.s.material.opacity=1-k})).then(()=>{this.s.visible=false})}};
const finesse=()=>matchMedia('(pointer:coarse)').matches?40:66;
$('#bplat').addEventListener('click',voler);$('#bvr').addEventListener('click',casque);$('#bq').addEventListener('click',quitter);$('#bauto').addEventListener('click',()=>Vol.automatique(!Drone.auto));$('#bnoms').addEventListener('click',e=>{Lieux.montrer=!Lieux.montrer;Traces.g.visible=Lieux.montrer;e.currentTarget.textContent=Lieux.montrer?'Cacher les noms':'Montrer les noms'});$('#bson').addEventListener('click',e=>{Son.on=!Son.on;e.currentTarget.textContent=Son.on?'Son activé':'Son coupé'});
document.querySelectorAll('[data-etape]').forEach(b=>b.addEventListener('click',()=>Vol.aller(+b.dataset.etape)));
(async()=>{const ch=$('#charge');try{await Promise.race([document.fonts?.load?.(`800 40px "Saira Condensed"`),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});await Relief.charger(k=>{ch.textContent=`Je charge la montagne : ${Math.round(k*100)} %`});ch.textContent='Je dresse le relief…';await new Promise(r=>setTimeout(r,30));
    sc.add(Relief.g);regler(finesse());lointain();Traces.faire();Lieux.faire();cabanes();Cabine.faire();Drone.chemin();Drone.t=calme?.12:.02;const e=Drone.enPath(Drone.t);Drone.poser(e.p,e.r);for(let k=0;k<60&&Relief.choisir(Drone.p,40);k++);taille();Voile.visible=true;
    if(calme)Drone.duree=1e9;R.setAnimationLoop(image);ch.hidden=true;for(const b of['#bplat','#bvr'])$(b).disabled=false}
  catch(e){ch.hidden=true;er.textContent='La montagne n\u2019a pas pu se charger. Recharge la page.';er.hidden=false;console.error(e);return}
  try{if(await navigator.xr?.isSessionSupported?.('immersive-vr')){$('#bvr').hidden=false;$('#novr').hidden=true}else $('#novr').hidden=false}catch(e){$('#novr').hidden=false}})();
