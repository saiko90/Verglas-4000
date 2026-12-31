/* ===================== La vue, du refuge au sommet =====================
   Près du mur, l'anneau de relief fin de la longueur. Autour, toute la montagne (montagne.js). Au fond, le panorama calculé depuis le sommet, corrigé pour l'endroit d'où l'on regarde.
   La journée avance avec l'altitude : l'aube au refuge, le plein soleil au sommet. */
Vide.menu=[-6.5,5,15];
/* azimut et hauteur du soleil à chaque longueur ; tr : part des ombres portées relevées à l'aube qui ne valent plus */
const HEURES=[,{as:68,hs:10.5,tr:0},{as:77,hs:18,tr:.55},{as:80,hs:21,tr:1},{as:85,hs:26,tr:1},{as:121,hs:47,tr:1}];
/* le soleil, dans le repère d'une longueur tournée vers l'azimut az */
const Soleil={mettre(as,hs,az,tr=0){const d=(az-as)/DEG,h=hs/DEG;SUD.set(Math.sin(d)*Math.cos(h),Math.sin(h),Math.cos(d)*Math.cos(h)).normalize();U.uS.value.copy(SUD);UM.uOm.value=tr}};
Vide.faire=function(sc){const G=this.sol.roche=new T3.Group();this.sol.glace=new T3.Group();this.loin=new T3.Group();this.bas=[];sc.add(G,this.loin);G.add(Mont.g,this.anneau=new T3.Group(),this.lieux=new T3.Group());
  this.mA=matMont({value:1},true);
  /* ce qui a une vraie place sur la montagne est posé dans le repère du refuge ; on tourne le tout avec elle */
  this.lieux.matrixAutoUpdate=false;this.cabane(this.lieux);this.croix(this.lieux);
  /* le panorama : une bande de montagnes, toujours à l'infini. Pour chaque direction, on cherche quel point de l'image s'y trouve vraiment, vu d'ici */
  {const ch=f=>{const t=new T3.TextureLoader().load(f);t.flipY=false;t.wrapS=T3.RepeatWrapping;t.colorSpace=T3.NoColorSpace;t.anisotropy=4;return t},n=120,m=8,P=[],W=[],I=[],HA=7,HI=-27;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n*2-1)*Math.PI,e=lerp(HA,HI,j/m)/DEG;P.push(Math.sin(a)*Math.cos(e)*900,Math.sin(e)*900,Math.cos(a)*Math.cos(e)*900)}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,c,b,b,c,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);
   const b=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:{...U,...UM,tA:{value:ch('loin_a.jpg')},tB:{value:ch('loin_b.jpg')}},transparent:true,depthWrite:false,side:T3.DoubleSide,
     vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
     fragmentShader:GM+GA+`uniform sampler2D tA,tB;uniform vec2 uRo;uniform vec3 uT0;uniform float uOm;varying vec3 vD;
      vec3 tourne(vec3 v){return vec3(uRo.x*v.x-uRo.y*v.z,v.y,uRo.y*v.x+uRo.x*v.z);}
      vec2 ou(vec3 x){return vec2(atan(x.x,x.z)*.15915494+.5,(2.6-degrees(atan(x.y,length(x.xz))))/26.6);}
      void main(){vec3 d=normalize(vD),e=tourne(d),P=tourne(cameraPosition-uT0)-vec3(-339.3,500.6,-272.);float dh=max(length(e.xz),.2),di=16000.;vec2 w=ou(e);for(int i=0;i<4;i++){w=ou(P+e*(di/dh));di=mix(di,max(7600.,1900.*exp(texture2DLodEXT(tB,w,0.).g*3.7149)),.7);}if(w.y<.003||w.y>.997)discard;vec3 A=texture2DLodEXT(tA,w,0.).rgb,B=texture2DLodEXT(tB,w,0.).rgb;float al=smoothstep(.10,.22,A.g);di=1900.*exp(B.g*3.7149);if(al<.01||di<7000.)discard;
       float alt=B.r*3900.+900.,t=B.b,fo=clamp((A.g-.32)/.68,0.,1.);vec3 r=mix(vec3(.13,.125,.15),vec3(.26,.235,.215),smoothstep(.45,.55,t)),k=mix(vec3(.80,.87,.95),r,smoothstep(.35,.65,A.r));k=mix(k,vec3(.10,.16,.18),.85*smoothstep(.3,.7,fo));
       vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),.85);float o=smoothstep(-220.,220.,alt-uA0-ligne()+(t-.5)*500.);
       vec3 c=k*(amb+soleil()*mix(A.b,.42+.55*A.b,uOm)*o);
       float n=texture2DLodEXT(uN,vec2(w.x*22.+uT*.0009,w.y*5.),0.).r*.6+texture2DLodEXT(uN,vec2(w.x*61.-uT*.0013,w.y*13.),0.).r*.4,m=smoothstep(1950.+(n-.5)*500.,1500.,alt)*.42*(1.-uJ*.6);
       c=mix(c,mix(vec3(.30,.36,.56),vec3(.78,.82,.95),uJ)*(.75+.5*n)+soleil()*smoothstep(.42,.62,n)*.22*o,m);
       c=mix(c,brumeB(d),1.-exp(-di/26000.));gl_FragColor=vec4(fin(c),al);
       #include <colorspace_fragment>
       }`}));b.frustumCulled=false;b.renderOrder=-5;G.add(b)}};
/* la croix de fer du sommet italien, quatre-vingts mètres plus loin sur la crête. Sa place est vraie, son dessin est inventé */
Vide.croix=function(G){const L=[],fe=0x2b2f33,B=(p,s,r)=>L.push([new T3.BoxGeometry(1,1,1),fe,M4(p,r||[0,0,0],s)]);
  /* deux montants en treillis, une traverse, et trois haubans */
  for(const s of[-1,1]){B([s*.10,1.6,0],[.035,3.2,.05]);B([0,2.35+s*.10,0],[1.7,.035,.05])}
  for(let i=0;i<13;i++)B([0,.16+i*.235,0],[.012,.31,.012],[0,0,(i%2?1:-1)*.72]);for(let i=0;i<7;i++)if(i!==3)B([-.75+i*.25,2.35,0],[.012,.30,.012],[0,0,(i%2?1:-1)*.78]);
  for(const[x,y]of[[0,3.22],[.88,2.35],[-.88,2.35]])L.push([new T3.SphereGeometry(.07,10,8),0x4a5056,M4([x,y,0])]);
  const m=this.croixM=new T3.Mesh(fusion(L),matDecor({lampe:true}));G.add(m)};
/* l'anneau de relief fin autour du mur */
Vide.poser=function(D){for(const m of this.anneau.children)m.geometry.dispose();this.anneau.clear();const n=D.P.length,P=new Float32Array(n),L=new Uint8Array(n/3),A=new Float32Array(n),co=new T3.Color();for(let i=0;i<n;i++)P[i]=D.P[i]/900;
  for(let i=0;i<n;i+=3){L[i/3]=D.C[i+1];teinte0(P[i],P[i+1],co);A[i]=co.r;A[i+1]=co.g;A[i+2]=co.b}
  const at={position:new T3.BufferAttribute(P,3),normal:new T3.BufferAttribute(D.N,3,true),aL:new T3.BufferAttribute(L,1,true),aT:new T3.BufferAttribute(A,3)},I=D.I,p=4,S=[...Array(p)].map(()=>[]);
  for(let i=0;i<I.length;i+=3){let x=0,z=0;for(let j=0;j<3;j++){x+=P[I[i+j]*3];z+=P[I[i+j]*3+2]}S[Math.floor((Math.atan2(x,z)/Math.PI/2+.5)*p*.9999)].push(I[i],I[i+1],I[i+2])}
  for(const l of S){if(!l.length)continue;const g=new T3.BufferGeometry();for(const n in at)g.setAttribute(n,at[n]);g.setIndex(l);const b=new T3.Box3(),v=V();for(const i of l)b.expandByPoint(v.fromArray(P,i*3));g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new T3.Sphere());const m=new T3.Mesh(g,this.mA);m.renderOrder=-8;this.anneau.add(m)}};
/* tout tourner pour une longueur (ou pour un point de vue sans mur : fermer = false) */
Vide.placer=function(L,mur=true){Repere.mettre(L);Mont.tourner();this.lieux.matrix.copy(Repere.G);this.lieux.matrixWorldNeedsUpdate=true;UM.uTr.value=mur?1:0;UM.uOu.value.set(Math.cos(L.az/DEG),-Math.sin(L.az/DEG));this.anneau.visible=mur;
  if(L.k>0){const t=TONS[L.k];UM.uTo.value.set(t[3]??1,t[4]??1,t[5]??1,L.k*.31);UM.uTq.value.set(t[1],t[2]);UM.uZt.value=L.zt}const h=HEURES[L.k]||L.h;Soleil.mettre(h.as,h.hs,L.az,h.tr)};
Vide.voir=function(l){this.sol.roche.visible=l==='roche';if(Decor.camp)Decor.camp.visible=false};
