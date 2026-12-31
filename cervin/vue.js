/* ===================== La vraie vue depuis la cabane Solvay =====================
   Près de nous, le vrai relief en trois anneaux de triangles. Plus loin, un panorama calculé une fois pour toutes : mont Rose droit derrière, Zermatt en bas à gauche, le Weisshorn au nord.
   Les images ne contiennent pas de couleurs mais des informations (rocher, forêt, soleil, altitude, distance) : la lumière du jeu les éclaire en direct, du petit matin à la tempête. */
/* le soleil descend sur les montagnes : hauteur de la limite d'ombre, en mètres depuis le pied du mur */
const GV=`float ligne(){return mix(210.,-1500.,smoothstep(.34,.80,uJ));}`;
const matTerre=(s,encre,pres)=>new T3.ShaderMaterial({defines:pres?{PRES:1}:{},uniforms:{...U,uB:{value:1/26000},uE:{value:s},uI:{value:encre}},vertexColors:true,
  vertexShader:GL+`uniform float uB;varying vec3 vW,vN,vC;varying vec4 vF;
  #ifdef PRES
  attribute vec3 aT;varying vec3 vT;
  #endif
  void main(){
  #ifdef PRES
  vT=aT;
  #endif
  vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+GV+`uniform float uE,uI;varying vec3 vW,vN,vC;varying vec4 vF;
  #ifdef PRES
  varying vec3 vT;
  #endif
  void main(){vec3 Nf=normalize(cross(dFdx(vW),dFdy(vW))),N=normalize(normalize(vN)+Nf*.8);float ds=length(cameraPosition-vW),q=length(vW),lo=smoothstep(60.,500.,q);
  /* le grain du rocher suit les lames du gneiss, qui montent vers la droite */
  const vec3 T1=vec3(.80,.46,-.38),T2=vec3(-.42,.85,.31);vec2 p=vec2(dot(vW,T1),dot(vW,T2))*uE;
  vec4 A=texture2D(uN,p*vec2(.21,.46)),B=texture2D(uN,p*vec2(.70,1.9)+.37),D=texture2D(uN,p*vec2(2.1,6.1)+.11);float a=A.r,b=B.r,k=a*.62+b*.38,pr=1.-smoothstep(5.,40.,ds)*(1.-lo);
  float ne=vC.r;ne=1.-smoothstep(.46,.53,ne+((b-.5)*.85+(a-.5)*.45)*min(1.,ne*(1.-ne)*3.4+.06));
  vec3 g=(B.b-.5)*T1*1.5+(B.a-.5)*T2*2.1+((D.b-.5)*T1+(D.a-.5)*T2)*pr*1.3;N=normalize(N+g*mix(1.,.25,ne));
  /* rocher en trois tons, neige à bord net */
  float t=k+(vC.b-.5)*.30+(D.r-.5)*.10*pr;vec3 r=mix(vec3(.120,.128,.148),vec3(.180,.178,.174),smoothstep(.42,.44,t));r=mix(r,vec3(.262,.252,.224),smoothstep(.535,.555,t));r=mix(r,vec3(.290,.215,.142),smoothstep(.56,.60,texture2D(uN,p*vec2(.12,.31)+.6).r)*.6);
  vec3 n=mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k));
  float en=smoothstep(.30,.52,texture2D(uN,p*vec2(.33,.30)+b*.03).g)*uI*(1.-ne)*mix(1.,.3,smoothstep(20.,200.,ds));
  #ifdef PRES
  /* autour du mur que l'on grimpe, exactement le même rocher que lui : on ne voit pas où l'un finit et où l'autre commence */
  {float W=1.-smoothstep(10.5,16.5,length(vW.xz));vec2 w=vec2(vW.x+vW.z*.12,vW.y*.8-vW.z*.6),fe=vec2(w.x*.866+w.y*.5,w.y*.866-w.x*.5);float a2=texture2D(uN,w*.21).r,b2=mix(texture2D(uN,w*.83+.37).r,a2,.65*smoothstep(7.,20.,ds)),k2=a2*.62+b2*.38,f1=texture2D(uN,fe*vec2(.13,1.05)).r,f2=texture2D(uN,fe*vec2(.31,2.9)+.4).r;
  vec3 c2=mix(vT*mix(vec3(.66,.68,.78),vec3(1.),smoothstep(.455,.475,k2)),vT*vec3(1.42,1.26,1.05)+.012,smoothstep(.57,.585,k2))*mix(.80,1.10,smoothstep(.46,.485,f1*.6+f2*.4));
  float n2=smoothstep(.67,.73,N.y+(b2-.5)*.40-smoothstep(12.,60.,ds)*.10),e2=max(smoothstep(.30,.52,texture2D(uN,w*vec2(.27,.2)+b2*.018).g)*mix(1.,.55,smoothstep(6.,40.,ds)),smoothstep(.014,.002,abs(f1-.515))*.62)*(1.-n2);
  r=mix(r,c2,W);n=mix(n,mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k2)),W);ne=mix(ne,max(ne,n2),W);en=mix(en,e2,W);b=mix(b,b2,W);}
  #endif
  float l=dot(N,uS)+(b-.5)*mix(.05,.16,smoothstep(.1,.5,N.y)),bd=(smoothstep(.0,.05,l)*.55+smoothstep(.42,.48,l)*.45)*smoothstep(.3,.7,vC.g);
  float o=smoothstep(-1.,1.,(vW.y-mix(uL,ligne(),smoothstep(30.,260.,q))+(a-.5)*mix(1.4,160.,smoothstep(30.,400.,q)))/mix(.7,70.,smoothstep(30.,400.,q)));
  vec3 am=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.0),uJ),N.y*.5+.5),al=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5);
  vec3 c=mix(r*(am*1.3+soleil()*bd*o*.92),mix(n*(am*.98+soleil()*bd*o*.86),vec3(.80,.87,.95)*(al+soleil()*bd*o),lo),ne);c=mix(c,vec3(.012,.014,.026)+c*.10,en*.9);
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`});
/* le panorama : une bande de ciel et de montagnes, toujours à l'infini */
const HMI=-27,HMA=6.5;
const matLoin=(A,B)=>new T3.ShaderMaterial({uniforms:{...U,tA:{value:A},tB:{value:B}},transparent:true,depthWrite:false,side:T3.DoubleSide,
  vertexShader:`varying vec2 u;varying vec3 vD;void main(){u=uv;vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
  fragmentShader:GL+GV+`uniform sampler2D tA,tB;varying vec2 u;varying vec3 vD;void main(){vec3 d=normalize(vD),A=texture2D(tA,u).rgb,B=texture2D(tB,u).rgb;float al=smoothstep(.10,.22,A.g);if(al<.01)discard;
    float alt=B.r*3900.+900.,di=1900.*exp(B.g*3.7149),t=B.b,fo=clamp((A.g-.32)/.68,0.,1.);
    vec3 r=mix(vec3(.13,.125,.15),vec3(.26,.235,.215),smoothstep(.45,.55,t)),k=mix(vec3(.80,.87,.95),r,smoothstep(.35,.65,A.r));k=mix(k,vec3(.10,.16,.18),.85*smoothstep(.3,.7,fo));
    vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),.85);
    float o=smoothstep(-220.,220.,alt-3979.-ligne()+(t-.5)*500.);vec3 c=k*(amb+soleil()*A.b*o);
    /* brume dans les vallées au petit matin ; après la tempête, une mer de nuages les remplit */
    float n=texture2D(uN,vec2(u.x*22.+uT*.0009,u.y*5.)).r*.6+texture2D(uN,vec2(u.x*61.-uT*.0013,u.y*13.)).r*.4,m=smoothstep(mix(1950.,3050.,uMer)+(n-.5)*500.,mix(1500.,2750.,uMer),alt)*mix(.42*(1.-uJ*.5),.97,uMer);
    c=mix(c,mix(vec3(.30,.36,.56),vec3(.78,.82,.95),uJ)*(.75+.5*n)+soleil()*smoothstep(.42,.62,n)*.22*o,m);
    c=mix(c,brumeB(d),1.-exp(-di/mix(26000.,5200.,max(uO,min(1.,uG*30.)))));gl_FragColor=vec4(fin(c),al);
    #include <colorspace_fragment>
    }`});
/* coordonnées suisses (est, nord, altitude) vers le repère du mur */
const suisse=(E,N,h,o=V())=>{const e=E-2617391,n=N-1091928,a=106/DEG,s=Math.sin(a),c=Math.cos(a);return o.set(-e*c+n*s,h-ALT0,e*s+n*c-10.4)};
Vide.menu=[-7.5,4.5,17];
Vide.faire=function(sc){const G=this.sol.roche=new T3.Group();this.sol.glace=new T3.Group();sc.add(G);this.loin=G;this.bas=[];
  /* trois anneaux de relief, découpés en parts pour ne dessiner que ce qu'on regarde */
  for(const[k,s,en,parts]of[['P',.42,1,3],['A',.30,1,4],['B',.10,.75,6],['C',.022,.4,8]]){const D=CERVIN[k],q=new Int16Array(octets(D.p)),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=q[i]*D.e;
    const at={position:new T3.BufferAttribute(P,3),normal:new T3.BufferAttribute(new Int8Array(octets(D.n)),3,true),color:new T3.BufferAttribute(new Uint8Array(octets(D.c)),3,true)},I=new Uint16Array(octets(D.i)),L=[...Array(parts)].map(()=>[]),m=matTerre(s,en,k==='P');
    if(k==='P'){const A=new Float32Array(P.length),co=new T3.Color();for(let i=0;i<P.length;i+=3){teinte0(P[i],P[i+1],co);A[i]=co.r;A[i+1]=co.g;A[i+2]=co.b}at.aT=new T3.BufferAttribute(A,3)}
    for(let i=0;i<I.length;i+=3){let x=0,z=0;for(let j=0;j<3;j++){x+=P[I[i+j]*3];z+=P[I[i+j]*3+2]}const a=Math.floor((Math.atan2(x,z)/Math.PI/2+.5)*parts*.9999);L[a].push(I[i],I[i+1],I[i+2])}
    for(const l of L){if(!l.length)continue;const g=new T3.BufferGeometry();for(const n in at)g.setAttribute(n,at[n]);g.setIndex(l);const b=new T3.Box3(),v=V();for(const i of l)b.expandByPoint(v.fromArray(P,i*3));g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new T3.Sphere());G.add(new T3.Mesh(g,m))}}
  /* le panorama */
  {const ch=(f)=>{const t=new T3.TextureLoader().load(f);t.flipY=false;t.wrapS=T3.RepeatWrapping;t.colorSpace=T3.NoColorSpace;t.anisotropy=4;return t},n=120,m=8,P=[],W=[],I=[];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n*2-1)*Math.PI,e=lerp(HMA,HMI,j/m)/DEG;P.push(Math.sin(a)*Math.cos(e)*900,Math.sin(e)*900,Math.cos(a)*Math.cos(e)*900);W.push(i/n,j/m)}
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,c,b,b,c,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(W,2));g.setIndex(I);const b=new T3.Mesh(g,matLoin(ch('loin_a.jpg'),ch('loin_b.jpg')));b.frustumCulled=false;b.renderOrder=-5;G.add(b)}
  /* Zermatt : quelques lumières, tant qu'il fait sombre */
  {const W=[],v=V();for(let i=0;i<90;i++){const s=h2(i,1)*2-1,t=(h2(i,2)+h2(i,3)-1);suisse(2624250+s*180+t*330,1096900+s*1050-t*120,1610+Math.abs(t)*90,v).sub(tv0.set(0,16,0)).normalize().multiplyScalar(1500);W.push(v.x,v.y,v.z)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(W,3));const pt=new T3.Points(g,new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,
     vertexShader:`varying float a;void main(){vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.99998,p.w);a=.5+.5*fract(position.x*7.3);gl_PointSize=2.6;}`,
     fragmentShader:`uniform float uJ,uO,uG;varying float a;void main(){gl_FragColor=vec4(vec3(1.,.66,.30)*a*(1.-smoothstep(.35,.75,uJ))*(1.-uO)*.9,1.);}`}));pt.frustumCulled=false;pt.renderOrder=-4;G.add(pt)}
  this.cabane(G)};
const tv0=V();
/* la cabane : sa place, son orientation et sa hauteur sont celles du relevé laser ; on l'a reculée d'un mètre pour pouvoir se tenir devant */
Vide.cabane=function(G){const g=new T3.Group();g.position.set(-2.95,HR+.33,-14.95);g.rotation.y=38/DEG;G.add(g);const L=[],bx=new T3.BoxGeometry(1,1,1),B=(c,p,s,r=[0,0,0])=>L.push([bx,c,M4(p,r,s)]),l=4.3,w=5.7,h=2.75,f=1.28;
  /* murs de planches, posés sur un socle de pierre */
  B(0x5c5a55,[0,-.35,0],[l+.25,1.0,w+.25]);
  for(let i=0;i<14;i++){const y=.18+i*.19,k=.86+.28*h2(i,3),c=new T3.Color(0x4b3b31).multiplyScalar(k);B(c,[0,y,w/2],[l,.178,.07]);B(c,[0,y,-w/2],[l,.178,.07]);B(c,[l/2,y,0],[.07,.178,w]);B(c,[-l/2,y,0],[.07,.178,w])}
  for(const a of[-1,1])for(const b of[-1,1])B(0x3f3128,[a*l/2,h/2,b*w/2],[.14,h,.14]);
  /* pignons et toit à deux pans : tôle grise, neige sur le versant de derrière */
  const pi=new T3.BufferGeometry();pi.setAttribute('position',new T3.Float32BufferAttribute([0,0,-w/2,0,f,0,0,0,w/2],3));pi.setAttribute('normal',new T3.Float32BufferAttribute([1,0,0,1,0,0,1,0,0],3));const pj=pi.clone();pj.setAttribute('position',new T3.Float32BufferAttribute([0,0,w/2,0,f,0,0,0,-w/2],3));pj.setAttribute('normal',new T3.Float32BufferAttribute([-1,0,0,-1,0,0,-1,0,0],3));
  L.push([pi,0x46382e,M4([l/2+.01,h,0])],[pj,0x46382e,M4([-l/2-.01,h,0])]);const pe=Math.atan2(f,w/2),lo=Math.hypot(f,w/2)+.32;
  for(const s of[-1,1]){B(0x77838c,[0,h+f/2-.02,s*w/4+s*.06],[l+.5,.06,lo],[s*pe,0,0]);for(let i=0;i<8;i++)B(0x8d99a2,[-l/2-.12+i*(l+.24)/7,h+f/2+.02,s*w/4+s*.06],[.035,.05,lo],[s*pe,0,0])}
  B(0xdbe6f2,[0,h+f/2+.10,-w/4-.04],[l+.42,.20,lo-.1],[-pe,0,0]);B(0x9aa5ad,[0,h+f+.03,0],[l+.5,.07,.24]);
  /* porte, deux fenêtres à volets, un banc */
  B(0x2e241d,[-.55,1.0,w/2+.03],[.98,2.05,.06]);B(0x64261f,[-.55,.98,w/2+.055],[.82,1.92,.05]);B(0xd8d2c4,[-.23,.98,w/2+.10],[.05,.05,.07]);
  for(const x of[.95,-1.65]){B(0x2e241d,[x,1.55,w/2+.03],[.66,.66,.06]);for(const s of[-1,1])B(0x64261f,[x+s*.50,1.55,w/2+.05],[.32,.68,.045]);B(0xd8d2c4,[x,1.55,w/2+.075],[.035,.56,.03]);B(0xd8d2c4,[x,1.55,w/2+.075],[.56,.035,.03])}
  B(0x4a3a2e,[1.0,.42,w/2+.42],[1.5,.06,.34]);B(0x3a2d24,[.4,.2,w/2+.42],[.07,.42,.3]);B(0x3a2d24,[1.6,.2,w/2+.42],[.07,.42,.3]);
  /* l'annexe, au bout */
  B(0x6a7780,[l/2+.95,1.05,-.2],[1.8,2.3,2.7]);B(0x8d99a2,[l/2+.95,2.24,-.2],[1.95,.08,2.9],[.06,0,0]);
  /* mât et drapeau */
  L.push([new T3.CylinderGeometry(.025,.03,5.4,7),0xb9c2c8,M4([-l/2-.35,1.2,w/2-.2])]);const m=new T3.Mesh(fusion(L),matDecor({lampe:true}));g.add(m);
  const dr=new T3.Mesh(new T3.PlaneGeometry(.95,.95,10,6),new T3.ShaderMaterial({uniforms:U,side:T3.DoubleSide,vertexShader:`uniform float uT;varying vec2 u;varying float s;void main(){u=uv;vec3 p=position;float k=uv.x;s=sin(uT*6.+uv.x*7.+uv.y*1.3);p.z+=s*.09*k;p.y-=.07*k*k;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:GL+`varying vec2 u;varying float s;void main(){vec2 q=abs(u-.5);float c=step(max(min(q.x,q.y)-.10,max(q.x,q.y)-.31),0.);vec3 k=mix(vec3(.70,.03,.03),vec3(.9),c)*(.86+.14*s)*(mix(vec3(.42,.46,.62),vec3(.62,.70,.86),uJ)+soleil()*.5);gl_FragColor=vec4(fin(k),1.);
    #include <colorspace_fragment>
    }`}));dr.position.set(-l/2-.35+.5,3.38,w/2-.2);g.add(dr);
  /* fenêtres allumées avant le jour, et la plaque au-dessus de la porte */
  this.vitres=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.ShaderMaterial({uniforms:U,vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:GL+`void main(){gl_FragColor=vec4(fin(mix(vec3(1.5,.86,.36),vec3(.10,.15,.22),smoothstep(.40,.85,uJ))),1.);
    #include <colorspace_fragment>
    }`}));this.vitres.scale.set(.56,.56,1);this.vitres.position.set(.95,1.55,w/2+.062);g.add(this.vitres);const v2=this.vitres.clone();v2.position.x=-1.65;g.add(v2);
  const cv=document.createElement('canvas');cv.width=512;cv.height=120;const x=cv.getContext('2d');x.fillStyle='#e9e2d0';x.fillRect(0,0,512,120);x.strokeStyle='#3a2d24';x.lineWidth=8;x.strokeRect(6,6,500,108);x.fillStyle='#2b2019';x.font='800 62px "Saira Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('SOLVAYHÜTTE  4003 m',256,64,470);const t=new T3.CanvasTexture(cv);t.colorSpace=T3.SRGBColorSpace;
  const pl=new T3.Mesh(new T3.PlaneGeometry(1.5,.35),new T3.MeshBasicMaterial({map:t,color:0xb8b8b8}));pl.position.set(-.35,2.36,w/2+.07);g.add(pl)};
Vide.voir=function(l){this.sol.roche.visible=l==='roche';if(Decor.camp)Decor.camp.visible=false};
