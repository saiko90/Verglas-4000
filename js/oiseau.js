/* ===================== L'oiseau sur le doigt =====================
   Un geste que personne n'explique : le bras levé, le poing fermé, l'index tendu à l'horizontale. On ne bouge plus.
   Au bout de trois secondes, un petit oiseau vient s'y poser. On peut l'approcher tout doucement pour le regarder ; au premier geste vif, il s'envole.
   Sur le rocher, c'est le tichodrome, le « papillon des rochers », aux ailes rouge carmin. Sur la neige, la niverolle des sommets.
   Repère du modèle, en mètres : il regarde vers -z ; ses doigts se referment sur un cylindre couché le long de x, dont le haut est à y = 0. */

/* ----- Le modèle ----- trois morceaux : le corps (avec la queue, les ailes pliées et les pattes), la tête, et les ailes ouvertes. Tout ce qui bouge est calculé dans la carte graphique
   aP : morceau et ses réglages ; aT : place dans le plumage (le long de la plume, en travers), nature (0 duvet, 1 grande plume, 2 corne, 3 œil), ombre */
const ESPECES={
  tichodrome:{nom:'Tichodrome échelette',mot:'le papillon des rochers',dos:[.27,.285,.315],flanc:[.20,.21,.235],ventre:[.105,.108,.125],gorge:[.022,.022,.026],tete:[.25,.265,.295],oeil:[.10,.10,.11],bec:{l:.0275,c:.0052,r:.0017,k:[.020,.019,.021]},patte:[.022,.020,.022],
    aile:(s,t)=>s<.09?[.24,.255,.285]:s<.52&&t<.62&&t>-.92?[.44,.013,.044]:s<.60&&t<.2?[.24,.012,.030]:[.040,.036,.044],q:.038,bout:.0036,
    ouverte:(r,c,i)=>{if(r<.10)return[.24,.25,.28];const d=(a,b,e)=>Math.hypot((r-a)*1.35,(c-b)*.62)<e;if(i&&(d(.66,.40,.045)||d(.76,.42,.045)||d(.70,.72,.042)||d(.80,.66,.04)))return[.82,.82,.84];return c<.50&&r<.88-.35*c||c<.66&&r<.52?[.46,.014,.046]:[.042,.038,.046]},queue:k=>Math.abs(k)>.6?[.60,.61,.64]:[.030,.028,.034]},
  niverolle:{nom:'Niverolle alpine',mot:'elle vit toute l\u2019année là-haut',dos:[.205,.140,.092],flanc:[.70,.665,.61],ventre:[.80,.775,.73],gorge:[.55,.53,.50],tete:[.255,.265,.290],oeil:[.12,.11,.10],bec:{l:.0125,c:.0010,r:.0036,k:[.78,.47,.07]},patte:[.030,.024,.022],
    aile:(s,t)=>s<.30&&t<.55?[.190,.128,.082]:s<.64&&t>-.55?[.80,.80,.81]:[.034,.032,.038],q:.052,bout:.0030,
    ouverte:(r,c)=>r<.16||c<.22&&r<.40?[.200,.136,.090]:r<.60||c<.42&&r<.78?[.82,.82,.83]:[.036,.034,.040],queue:k=>Math.abs(k)<.3?[.036,.034,.040]:[.80,.80,.81]}};
function geoOiseau(E){const D=Math.PI*2,bloc=()=>({P:[],C:[],A:[],T:[],I:[],co:[]});
  /* une nappe de (nu+1) x (nv+1) points. f(u,v) rend [x,y,z], couleur, [morceau et réglages], [plume le long, en travers, nature, ombre] ; ferme : les deux bords en v se touchent */
  const nappe=(B,nu,nv,f,ferme,dos)=>{const b=B.P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const[p,c,a,t]=f(i/nu,j/nv);B.P.push(...p);B.C.push(...c);B.A.push(...a);B.T.push(...t)}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,q=a+1,c=a+nv+1,d=c+1;dos?B.I.push(a,c,q,q,c,d):B.I.push(a,q,c,q,d,c)}if(ferme)for(let i=0;i<=nu;i++)B.co.push([b+i*(nv+1),b+i*(nv+1)+nv])};
  const mix=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],k));
  /* tube entre deux points : tarses, doigts, griffes */
  const tube=(B,L,r,c,a,t,n=6)=>{const p=L.map(q=>V(...q)),d=p.map((q,i)=>p[Math.min(i+1,p.length-1)].clone().sub(p[Math.max(0,i-1)]).normalize());nappe(B,L.length-1,n,(u,v)=>{const i=Math.round(u*(L.length-1)),x=V(1,0,0).addScaledVector(d[i],-d[i].x);if(x.lengthSq()<.02)x.set(0,0,1);x.normalize();const y=V().crossVectors(d[i],x),R=typeof r==='function'?r(u):r,o=p[i].clone().addScaledVector(x,Math.cos(v*D)*R).addScaledVector(y,Math.sin(v*D)*R);return[o.toArray(),typeof c==='function'?c(u):c,a,t]},true,true)};
  const fini=B=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(B.P,3));g.setIndex(B.I);g.computeVertexNormals();const N=g.attributes.normal;for(const[a,b]of B.co){const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;for(const k of[a,b])N.setXYZ(k,x/l,y/l,z/l)}
    g.setAttribute('color',new T3.Float32BufferAttribute(B.C,3));g.setAttribute('aP',new T3.Float32BufferAttribute(B.A,4));g.setAttribute('aT',new T3.Float32BufferAttribute(B.T,4));return g};
  /* ----- le corps : une suite d'ovales le long de l'échine, du cou au croupion [z, y, demi-largeur, demi-épaisseur] ----- */
  const E0=[[-.0165,.0845,.0112,.0116],[-.0172,.0765,.0158,.0160],[-.0160,.0675,.0202,.0204],[-.0115,.0565,.0232,.0240],[-.0030,.0450,.0245,.0250],[.0075,.0352,.0232,.0222],[.0190,.0274,.0188,.0168],[.0305,.0214,.0132,.0112],[.0410,.0164,.0086,.0062],[.0505,.0122,.0046,.0022]],
    cr=new T3.CatmullRomCurve3(E0.map(([z,y])=>V(0,y,z))),dim=new T3.CatmullRomCurve3(E0.map(([,,a,b])=>V(a,b,0))),NS=44,ech=[...Array(NS+1)].map((_,i)=>{const u=i/NS,c=cr.getPoint(u),t=cr.getTangent(u),d=dim.getPoint(u);return{y:c.y,z:c.z,dy:t.z,dz:-t.y,ty:t.y,tz:t.z,a:d.x,b:d.y}});
  /* demi-largeur du corps en un point du profil : l'aile pliée s'y appuie */
  const flanc=(z,y)=>{let m=9,s=null;for(const e of ech){const d=Math.abs((z-e.z)*e.tz+(y-e.y)*e.ty)+.15*Math.hypot(z-e.z,y-e.y);if(d<m){m=d;s=e}}const v=((z-s.z)*s.dz+(y-s.y)*s.dy)/s.b;return Math.abs(v)<1?s.a*Math.sqrt(1-v*v):0};
  const Bc=bloc(),fro=(x,k)=>x*(1+.05*(h2(k,7)-.5));
  nappe(Bc,NS,30,(u,v)=>{const e=ech[Math.round(u*NS)],a=v*D+Math.PI,s=Math.sin(a),c=Math.cos(a),h=(c+1)/2,g=1+.018*Math.sin(u*46+3*Math.sin(a*3));
    /* c = 1 : le dos ; c = -1 : la gorge et le ventre */
    let k=mix(E.ventre,E.flanc,ss(.05,.42,h));k=mix(k,E.dos,ss(.50,.78,h));k=mix(k,E.gorge,ss(.34,.14,u)*ss(.62,.38,h));k=mix(k,E.ventre,ss(.80,.95,u)*ss(.6,.3,h)*.6);const q=.88+.24*fb(u*9+4,v*14,2);
    return[[e.a*s*g,e.y+e.dy*e.b*c*g,e.z+e.dz*e.b*c*g],k.map(x=>x*q),[0,u,0,0],[u*30,v*36,0,lerp(.62,1,ss(-.9,.2,c+.35*(1-u)))]]},true);
  /* ----- la queue : onze plumes en éventail serré, celles du milieu par-dessus ----- */
  for(let i=0;i<11;i++){const k=(i-5)/5,l=E.q*(1-.10*Math.abs(k)**3),w=.0034,c=E.queue(k);nappe(Bc,8,4,(u,v)=>{const x=(v*2-1),b=w*Math.min(1,.45+u*1.1)*Math.sqrt(Math.max(0,1-Math.max(0,(u-.80)/.2)**2*.96)),bo=u>.86&&E.bout>.0032?ss(.86,.93,u):0;return[[x*b,.0196-.0012*Math.abs(k)-.0004*x*x-u*(l+.006)*.42,.034+u*(l+.006)*.907],bo?mix(c,[.55,.56,.60],bo*(Math.abs(k)>.25?1:.5)):c,[1,k,0,0],[u*6,v+i,1,lerp(.7,1,ss(0,.3,u))]]})}
  /* ----- les ailes pliées, plaquées sur les flancs : elles partent de l'épaule et leurs pointes se croisent sur le croupion ----- */
  for(const s of[-1,1])nappe(Bc,26,14,(u,v)=>{const t=v*2-1,ax=u,z0=lerp(-.0185,.0680,ax),y0=lerp(.0690,.0150,ax)+.0075*Math.sin(ax*Math.PI),dz=.0680+.0185,dy=.0150-.0690+.0075*Math.PI*Math.cos(ax*Math.PI),l=Math.hypot(dz,dy),nz=dy/l,ny=-dz/l,h=.0215*Math.min(1,Math.pow((ax+.012)/.20,.55))*Math.pow(Math.max(0,1-ax),.62)*1.02,
      z=z0+nz*h*t,y=y0+ny*h*t,f=flanc(z,y),b=.0016+.0034*Math.sqrt(Math.max(0,1-t*t))*ss(0,.10,ax)*ss(1.02,.7,ax),x=Math.max(f+b,.0030+.0060*ss(1,.55,ax))*(1-.10*Math.max(0,-t)*ss(.2,.8,ax));
    const c=E.aile(ax,t),n=ax>.36?1:0;return[[s*x,y,z],c.map(q=>q*(.9+.2*h2(Math.floor(v*7),Math.floor(u*5)))),[2,s,ax,t],n?[u*4,v*7.5,1,lerp(.80,1,v)]:[u*40,v*15,0,1]]},false,s>0);
  /* ----- les pattes : trois doigts devant, un derrière, refermés sur le doigt du grimpeur ----- */
  for(const s of[-1,1]){const x=s*.0088,R=.0088,A=[3,s,0,0],T=[0,0,2,1],k=E.patte;tube(Bc,[[x*.86,.0260,.0035],[x*.95,.0140,.0050],[x,.0012,.0006]],u=>lerp(.0021,.00115,ss(0,.35,u)),k,A,T);
    for(const[a,l,b]of[[-.42,1.75,-1],[0,2.0,-1],[.42,1.75,-1],[.1,1.55,1]]){const L=[];for(let i=0;i<=8;i++){const q=i/8*l,r=R+.0007-(i>6?.0003*(i-6):0);L.push([x+a*.0075*Math.min(1,i/3),-R+r*Math.cos(q)+.0004,b*r*Math.sin(q)])}tube(Bc,L,u=>u>.8?lerp(.0009,.00025,(u-.8)/.2):.00105,u=>u>.78?[.012,.011,.012]:k,A,T,5)}}
  /* ----- la tête : pivot au creux du cou ----- */
  const Bt=bloc(),C=[0,.0040,-.0050],bz=-.0158;
  nappe(Bt,20,28,(u,v)=>{const f=u*Math.PI,a=v*D+Math.PI,s=Math.sin(f),av=ss(.62,1,u),x=.0150*s*Math.sin(a)*(1-.30*av)*(1+.10*Math.max(0,-Math.cos(a))*(1-u)),y=.0139*s*Math.cos(a)*(1-.34*av)*(1+.42*Math.max(0,-Math.cos(a))*ss(.75,.35,u))-.0012*av,z=.0176*Math.cos(f)-.0012*av,h=(Math.cos(a)+1)/2;
    let k=mix(E.tete,E.gorge,ss(.52,.30,h)*ss(.30,.52,u));/* lores sombres, du bec à l'œil */const o=Math.hypot(y-.0014,z+.0100);k=mix(k,k.map(q=>q*.42),ss(.0062,.0030,o)*.75);k=mix(k,k.map(q=>q*.5),ss(.86,.97,u)*.8);const q=.90+.20*fb(x*170+9,(y+z)*150+9,2);return[[C[0]+x,C[1]+y,C[2]+z],k.map(r=>r*q),[0,0,0,0],[(1-u)*20,v*34,0,1]]},true);
  /* bec : deux mandibules, celle du bas s'ouvre pour chanter */
  {const{l,c,r,k}=E.bec,m=(dy,ry,lo,mo)=>nappe(Bt,9,10,(u,v)=>{const a=v*D,e=Math.pow(1-u,.72)*(1-.12*u)+.05,y=C[1]-.0008+dy*(1-.75*u)-c*u*u+Math.sin(a)*ry*e;return[[Math.cos(a)*r*e,y,C[2]+bz+.0010-u*lo],k.map(q=>q*(.8+.4*(Math.sin(a)*.5+.5))),[mo,0,0,0],[0,0,2,1]]},true);m(r*.42,r*.72,l,0);m(-r*.46,r*.56,l*.95,1)}
  /* yeux : une perle noire dans un fin anneau clair */
  for(const s of[-1,1]){const o=[s*.0108,C[1]+.0020,C[2]-.0080];nappe(Bt,10,14,(u,v)=>{const f=u*Math.PI,a=v*D,r=.0031;return[[o[0]+s*Math.cos(f)*r*.95,o[1]+Math.sin(f)*Math.cos(a)*r,o[2]+Math.sin(f)*Math.sin(a)*r-s*0],[.006,.005,.005],[2,s,0,0],[0,0,3,1]]},true,s<0);
    nappe(Bt,2,18,(u,v)=>{const a=v*D,r=lerp(.0030,.0036,u);return[[o[0]+s*lerp(.0016,.0004,u),o[1]+Math.cos(a)*r,o[2]+Math.sin(a)*r],mix(E.tete,E.oeil,.7),[2,s,0,0],[0,0,2,1]]},true,s<0)}
  /* ----- les ailes ouvertes : bras et main, dix grandes plumes au bout ----- */
  const Ba=bloc(),L=E===ESPECES.tichodrome?.138:.158;
  for(const s of[-1,1])nappe(Ba,52,12,(u,v)=>{const r=u,av=-.014-.019*Math.sin(clamp(r/.5)*Math.PI*.5)+.034*ss(.58,1,r)**1.5,nb=13,f=fract_(r*nb),de=(.004+.012*ss(.45,.95,r))*(1-Math.sqrt(Math.max(0,1-(2*f-1)**2))),ar=.050+.007*Math.sin(r*3.1)-.024*ss(.74,1,r)**1.5-de,z=lerp(av,ar,v),i=Math.floor(r*nb),c=E.ouverte(r,v,true);
    return[[r*L*s,.0035*Math.sin(Math.PI*Math.min(1,v*1.3))*(1-r*.6),z],c.map(q=>q*(.88+.24*h2(i,3))),[s,r,v,L],v>.30?[v*5,r*nb,1,1]:[v*20,r*20,0,1]]},false,s>0);
  return[fini(Bc),fini(Bt),fini(Ba)]}
const fract_=x=>x-Math.floor(x);
const OU={oVo:{value:0},oSf:{value:0},oQe:{value:0},oQh:{value:0},oFl:{value:0},oTi:{value:0},oBe:{value:0},oCl:{value:0},oAa:{value:0},oAf:{value:0},oAx:{value:1}};
const matPlume=quoi=>new T3.ShaderMaterial({vertexColors:true,side:T3.DoubleSide,defines:{[quoi]:1},uniforms:{...U,...OU,uB:{value:.0011}},
  vertexShader:GL+`uniform float uB,oVo,oSf,oQe,oQh,oFl,oTi,oBe,oCl,oAa,oAf,oAx;attribute vec4 aP,aT;varying vec3 vC,vW,vN,vP;varying vec4 vT,vF;
    void rx(inout vec3 p,float a){float s=sin(a),c=cos(a);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);}void ry(inout vec3 p,float a){float s=sin(a),c=cos(a);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);}void rz(inout vec3 p,float a){float s=sin(a),c=cos(a);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
    void main(){vec3 p=position,n=normal,b,q;
    #ifdef CORPS
    if(aP.x<.5){/* il respire */p+=n*oSf*.0011*smoothstep(.05,.35,aP.y)*smoothstep(.95,.6,aP.y);}
    else if(aP.x<1.5){/* la queue s'ouvre et se balance */b=vec3(0.,.0192,.034);q=p-b;ry(q,-aP.y*oQe);ry(n,-aP.y*oQe);rx(q,oQh);rx(n,oQh);p=q+b;}
    else if(aP.x<2.5){/* l'aile pliée s'entrouvre autour de l'épaule, et disparaît quand les vraies ailes s'ouvrent */b=vec3(aP.y*.0125,.0700,-.0150);q=p-b;float a=aP.y*oFl;ry(q,a*.75);ry(n,a*.75);rz(q,a*.45);rz(n,a*.45);p=b+q*(1.-oVo);}
    else{/* les pattes suivent la pente du doigt ; en vol il les replie */p.y+=p.x*oTi*smoothstep(.016,.004,p.y);vec3 h=vec3(aP.y*.0078,.0250,.0060);p=mix(p,h+(p-h)*vec3(1.,.42,.42)+vec3(0.,.003,.004),oVo);}
    #endif
    #ifdef TETE
    if(aP.x>1.5){/* il cligne */b=vec3(aP.y*.0108,.0060,-.0130);p=b+(p-b)*vec3(1.,1.-.92*oCl,1.);}else if(aP.x>.5){b=vec3(0.,.0027,-.0195);q=p-b;rx(q,-oBe);rx(n,-oBe);p=q+b;}
    #endif
    #ifdef AILES
    {float r=aP.y,L=aP.w,s=aP.x,a=oAa*sin(oAf)+.10+(1.-oAx)*.9,e=a+oAa*.75*sin(oAf-1.05)*smoothstep(.35,1.,r)*r;float x=r*L*oAx;p=vec3(s*(.0105+x*cos(e)),.0700+x*sin(e)+position.y,-.0060+position.z*mix(.45,1.,oAx)+(1.-oAx)*r*.05+oAa*.018*cos(oAf)*r*(position.z>0.?1.:-.3));
      n=normalize(vec3(-s*sin(e),cos(e),normal.z*.6));}
    #endif
    vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vC=color;vP=position;vT=aT;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`varying vec3 vC,vW,vN,vP;varying vec4 vT,vF;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing)N=-N;float k=vT.z,nv=max(dot(N,V),0.),co=0.;vec3 c=vC;
    float m=k<.5?texture2D(uN,vec2(vP.x*7.+vP.y*2.,vP.z*3.+vP.y*1.5)*2.2).r:texture2D(uN,vT.xy*vec2(.06,.42)+.7).r,m2=texture2D(uN,vT.xy*vec2(.02,.13)+.2).r;
    if(k<.5){/* duvet : des rangs de petites plumes arrondies, chacune sur la suivante */float r=floor(vT.x);vec2 g=vec2(fract(vT.x),fract(vT.y+.5*mod(r,2.)+.3*sin(r*7.3))-.5);float e=.60+.36*sqrt(max(0.,1.-4.*g.y*g.y)),de=smoothstep(e-.02,e+.05,g.x),fr=smoothstep(e-.30,e-.02,g.x)*(1.-de);c*=mix(1.,.85,de);c=mix(c,c*1.16+.008,fr*.5);c*=.86+.28*smoothstep(.34,.66,m);c*=.90+.20*m2;}
    else if(k<1.5){/* grandes plumes : une tige claire, des barbes, un bord dans l'ombre */float f=fract(vT.y)-.5;c*=mix(.46,1.,smoothstep(.50,.36,abs(f)));c=mix(c,c*1.5+.02,smoothstep(.07,.01,abs(f))*.40);c*=.86+.28*smoothstep(.36,.64,m);}
    else co=1.;
    float l=dot(N,uS),b=smoothstep(-.20,.20,l+(m-.5)*.25)*.5+smoothstep(.28,.52,l+(m-.5)*.25)*.5,o=smoothstep(-.7,.7,vW.y-uL);vec3 amb=mix(mix(vec3(.19,.20,.29),vec3(.36,.36,.42),uJ),mix(vec3(.33,.43,.66),vec3(.56,.74,.98),uJ),N.y*.5+.5),so=soleil()*o,e=c*(amb*1.10+so*b)*vT.w;
    if(co<.5)e+=(c*.55+.030)*pow(1.-nv,2.6)*(amb*.55+so*(.25+.45*max(dot(-V,uS),0.)));
    else{vec3 R=reflect(-V,N);float f=pow(1.-nv,4.);e+=cielB(R)*(k>2.5?.10+.6*f:.03+.30*f)+so*pow(max(dot(R,uS),0.),70.)*(k>2.5?3.:.8);if(k>2.5)e+=vec3(.95,.97,1.)*smoothstep(.93,.965,dot(R,normalize(vec3(.25,.85,.45))))*.9;}
    #ifndef AILES
    /* un trait d'encre sur le contour, comme sur tout le reste */
    e*=mix(.40,1.,smoothstep(.08,.26,nv+(m-.5)*.08));
    #endif
    e=mix(e,vF.rgb,vF.a);gl_FragColor=vec4(fin(e),1.);
    #include <colorspace_fragment>
    }`});

/* ----- La vie de l'oiseau ----- et : 0 personne, 1 il arrive, 2 il est posé, 3 il s'en va */
const Oiseau={et:0,t:0,rep:0,a:null,m:null,L:{},esp:'tichodrome',p:V(),v:V(),cap:0,cote:1,ta:1.12,vol:0,ax:1,am:0,ph:0,pi:0,ro:0,mal:0,
  p6:V(),p8:V(),d:V(),f:V(),ha:V(),q:Q(),e:new T3.Euler(0,0,0,'YXZ'),re:{y:0,p:0,r:0,by:0,bp:0,br:0,t:0},
  faire(){if(this.m)return;const M=[matPlume('CORPS'),matPlume('TETE'),matPlume('AILES')],G=this.m=new T3.Group();for(const n in ESPECES){const g=geoOiseau(ESPECES[n]),H=new T3.Group(),c=new T3.Mesh(g[0],M[0]),t=new T3.Mesh(g[1],M[1]),a=new T3.Mesh(g[2],M[2]);for(const e of[c,t,a]){e.frustumCulled=false;H.add(e)}t.position.set(0,.0830,-.0165);t.rotation.order='YXZ';H.visible=false;G.add(H);this.L[n]={H,c,t,a}}G.scale.setScalar(this.ta);G.visible=false;sc.add(G)},
  neuf(){this.et=0;this.rep=0;this.a=null;for(const a of P){a.oi=0;a.oia=false}if(this.m)this.m.visible=false},
  /* un premier passage à la carte graphique, minuscule et derrière la tête : la première visite ne fait pas de secousse */
  chauffer(){this.ch=3},
  /* ----- Le geste ----- strict pour l'appeler, plus tolérant une fois l'oiseau posé */
  geste(a,pose){if(a.etat!=='main'||a.oc||a.coin||a.br||a.vise)return false;const n=a.mn.nue,d=this.d;
    if(n){if(!n.vu)return pose&&(a.oip=(a.oip||0)+1)<70;a.oip=0;if(Mains.pli(n.o,1)>(pose?75:50)||n.pl<(pose?95:115))return false;d.copy(Mains.ou(a,9,this.p8)).sub(Mains.ou(a,6,this.p6)).normalize()}
    else{const b=a.b;if(!b||b.ti||!(b.vs>(pose?.25:.45)))return false;d.set(0,0,-1).applyQuaternion(this.q.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.w0q))}
    if(Math.abs(d.y)>(pose?.66:.42))return false;const h=a.hp.y-tete.p.y;return h>(pose?-.62:-.38)&&h<.55&&(pose||Math.hypot(a.hp.x-tete.p.x,a.hp.z-tete.p.z)>.24)},
  /* cette main attend l'oiseau, ou le porte : sur le glacier, son bâton pend à la dragonne */
  tient(a){return a.oi>.35||this.a===a&&(this.et===1||this.et===2)},
  /* où il se pose : le dessus de l'index, au milieu. f : l'axe du doigt */
  perche(a,o){const f=this.f.copy(Mains.ou(a,8,this.p8)).sub(Mains.ou(a,6,this.p6)).normalize(),h=this.ha.copy(HAUTY).addScaledVector(f,-f.y).normalize();return o.copy(this.p6).lerp(this.p8,.42).addScaledVector(h,.0082+.0038*(a.mn.gant||0))},
  /* il se tient en travers du doigt, d'un côté ou de l'autre */
  capDoigt(){return Math.atan2(-this.f.x,-this.f.z)+this.cote*Math.PI/2},
  ecart(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))},
  /* ----- Il arrive ----- de côté, en contrebas à la fin, et se redresse pour se poser */
  venir(a){this.et=1;this.t=0;this.a=a;const gl=LIEU==='glace',haut=Jeu.etat==='sommet';this.esp=gl||haut?'niverolle':'tichodrome';for(const n in this.L)this.L[n].H.visible=n===this.esp;const T=this.perche(a,V()),c=cote(a.k*(gl||haut?2.6:4.6),rnd(1.5,2.4),gl||haut?-5.2:.9);this.P0=T.clone().add(c);if(LIEU==='roche'&&!haut)this.P0.z=Math.max(this.P0.z,F(clamp(this.P0.x,-7,7),this.P0.y)+.7);
    this.dir=T.clone().sub(this.P0).setY(0).normalize();const f=this.f;this.cote=Math.cos(Math.atan2(-f.x,-f.z)+Math.PI/2-Math.atan2(-this.dir.x,-this.dir.z))>0?1:-1;this.p.copy(this.P0);this.cap=Math.atan2(-this.dir.x,-this.dir.z);this.ro=0;this.mal=0;this.m.visible=true;S.oisVole(this.P0,1.8)},
  arriver(dt){const a=this.a,D=1.9,u=this.t/D,g=this.geste(a,true);this.mal=g&&a.oiv<.40?0:this.mal+dt;if(this.mal>.16){this.partir(.5);return}
    const T=this.perche(a,tv),s=1-(1-clamp(u))**1.55,q=1-s,A=this.P0,d=this.dir,k1=3*q*q*s,k2=3*q*s*s,k0=q*q*q,k3=s*s*s,x=this.p.x,y=this.p.y,z=this.p.z,l=A.distanceTo(T);
    this.p.set(k0*A.x+k1*(A.x+d.x*l*.42)+k2*(T.x-d.x*.62)+k3*T.x,k0*A.y+k1*(A.y+.25)+k2*(T.y-.22)+k3*T.y,k0*A.z+k1*(A.z+d.z*l*.42)+k2*(T.z-d.z*.62)+k3*T.z);
    /* vol bondissant : trois battements, une glissade */
    this.p.y+=.09*Math.sin(u*17)*(1-s)*Math.min(1,u*5);this.v.set(this.p.x-x,this.p.y-y,this.p.z-z).divideScalar(Math.max(dt,.004));
    const fr=ss(.62,.97,u),vh=Math.hypot(this.v.x,this.v.z)||1e-3,cv=vh>.15?Math.atan2(-this.v.x,-this.v.z):this.cap,cb=this.capDoigt(),c=cv+this.ecart(cb,cv)*fr,e=this.ecart(c,this.cap);this.cap+=e*Math.min(1,dt*14);this.ro=damp(this.ro,clamp(e*2.2,-.6,.6)*(1-fr),7,dt);
    const bat=fr>.05||Math.sin(u*17)<.45;this.am=damp(this.am??1,bat?lerp(.95,1.15,fr):.10,12,dt);this.ph=(this.ph||0)+dt*(bat?82:26);
    this.vol=1;this.pi=lerp(-.66+clamp(Math.atan2(this.v.y,vh)*.8,-.5,.5),.30*Math.sin(Math.PI*fr)-.66*(1-fr)*(1-fr),fr);OU.oQe.value=lerp(.16,.62,fr);OU.oQh.value=-.35*fr;this.regard(0,.55*(1-fr),0,dt,18);
    if(u>=1){this.et=2;this.t=0;this.tp=0;this.dit=0;this.sa=null;this.pos=this.p.clone();hap(a,.5,38);S.oisPose(this.p);const r=this.re;r.t=.35;this.tf=rnd(.5,1);this.tc=.75;this.th=rnd(5,8);this.cl=1.2;note('oiseau');memo.ecrire({oiseaux:(memo.lire().oiseaux||0)+1})}},
  /* ----- Il est posé ----- */
  regard(y,p,r,dt,k=26){const R=this.re;R.y+=(y-R.y)*(1-Math.exp(-k*dt));R.p+=(p-R.p)*(1-Math.exp(-k*dt));R.r+=(r-R.r)*(1-Math.exp(-k*dt));this.L[this.esp].t.rotation.set(R.p,R.y,R.r)},
  poser(dt){const a=this.a,ti=this.esp==='tichodrome',R=this.re,T=this.perche(a,tv),g=this.geste(a,true);this.tp+=dt;
    /* il supporte qu'on l'approche tout doucement, pas qu'on bouge */
    const ef=!g||a.oiv>.30||tete.p.distanceTo(T)<.13;this.mal=ef?this.mal+dt:Math.max(0,this.mal-dt*2);if(this.mal>(g?.045:.12)){this.partir(1);return}
    this.pos.lerp(T,1-Math.exp(-34*dt));this.p.copy(this.pos);let c=this.capDoigt();
    /* un petit saut pour se retourner */
    if(!this.sa&&(this.th-=dt)<0){this.th=rnd(5,10);this.sa={t:0,c:this.cap};this.cote*=-1;c=this.capDoigt();S.oisAiles(this.p,3)}
    let bat=0;if(this.sa){const q=this.sa;q.t+=dt;const u=clamp(q.t/.27);this.cap=q.c+this.ecart(c,q.c)*doux(u);this.p.y+=.030*Math.sin(Math.PI*u);bat=Math.sin(Math.PI*u);if(u>=1){this.sa=null;hap(a,.22,18)}}else this.cap+=this.ecart(c+.22*Math.sin(this.tp*.7),this.cap)*(1-Math.exp(-9*dt));
    /* au moment où il se pose, les ailes se referment en un éclair */
    const fe=1-ss(0,.20,this.tp);bat=Math.max(bat*.8,fe);this.vol=bat;this.am=.9*bat;this.ph+=dt*80;this.ax=lerp(.30,1,bat);this.pi=-.10*bat+.05*Math.sin(this.tp*1.3)*(1-bat);this.ro=0;
    /* la tête : des mouvements secs, puis plus rien. Il regarde souvent celui qui le porte, de face ou d'un seul œil */
    if((R.t-=dt)<0){const o=t0.copy(tete.p).sub(this.p),y=this.ecart(Math.atan2(-o.x,-o.z),this.cap),p=Math.atan2(o.y-.09,Math.hypot(o.x,o.z)),q=Math.random();R.t=rnd(.35,1.5);R.br=Math.random()<.3?rnd(-.42,.42):0;
      if(q<.30){R.by=y;R.bp=p*.8}else if(q<.58){R.by=y+(Math.random()<.5?1:-1)*.95;R.bp=p*.5}else if(q<.88){R.by=rnd(-1.5,1.5);R.bp=rnd(-.25,.35)}else{R.by=rnd(-.3,.3);R.bp=-1.15;R.t=.22;this.pic=.11}R.by=clamp(R.by,-2.2,2.2);if(Math.random()<.4)this.ac=1}
    if(this.pic>0&&(this.pic-=dt)<=0)hap(a,.16,12);
    this.regard(R.by,R.bp,R.br,dt);this.ac=Math.max(0,(this.ac||0)-dt*5.5);this.p.y-=.0030*Math.sin(Math.PI*this.ac);
    /* l'aile s'entrouvre d'un coup sec et laisse voir le rouge ; la niverolle, elle, hoche la queue */
    if((this.tf-=dt)<0){this.fl=1;this.tf=Math.random()<.35?.22:rnd(1.1,3)}this.fl=Math.max(0,(this.fl||0)-dt*(ti?5.2:6.5));const fl=Math.sin(Math.PI*this.fl);OU.oFl.value=ti?.72*fl:.10*fl;OU.oQh.value=damp(OU.oQh.value,ti?0:.34*fl,30,dt);OU.oQe.value=damp(OU.oQe.value,.12+.10*fl,16,dt);
    /* il chante */
    if((this.tc-=dt)<0){this.tc=rnd(2.6,6);this.be=.62;S.oiseau(this.p,this.esp)}this.be=Math.max(0,(this.be||0)-dt);OU.oBe.value=this.be>0?.30*Math.abs(Math.sin(this.be*21)):0;
    if((this.cl-=dt)<0)this.cl=rnd(1.4,4.2);OU.oCl.value=this.cl<.10?1:0;OU.oSf.value=.5+.5*Math.sin(this.tp*8.5);{const x=t0.set(1,0,0).applyAxisAngle(HAUTY,this.cap),h=Math.hypot(this.f.x,this.f.z)||1;OU.oTi.value=clamp(this.f.y/h*Math.sign(this.f.x*x.x+this.f.z*x.z),-.8,.8)}
    if(this.tp>1.6&&!this.dit){this.dit=1;const n=memo.lire();if(!(n.especes||{})[this.esp]){memo.ecrire({especes:{...(n.especes||{}),[this.esp]:1}});etiquette(this.p.clone().add(V(0,.19,0)),ESPECES[this.esp].nom,ESPECES[this.esp].mot,EAU,4)}}},
  /* ----- Il s'en va ----- */
  partir(k){const a=this.a;this.et=3;this.t=0;this.a=null;this.sa=null;const d=cote((a?a.k:1)*1.5,0,-.5);if(LIEU==='roche'&&Jeu.etat!=='sommet')d.set(Math.sign(d.x||1)*1.3,0,1.1);this.v.multiplyScalar(k<1?.5:0).add(d.multiplyScalar(1.1)).add(t1.set(0,1.9,0));this.but=d.normalize().multiplyScalar(6.4).clone().setY(1.0);if(k===1&&a){hap(a,.42,30);this.rep=1.2}else this.rep=.6;S.oisAiles(this.p,9);S.oiseau(this.p,this.esp,true);for(const a of P){a.oi=0;a.oia=false}},
  fuir(dt){this.v.lerp(this.but,1-Math.exp(-1.15*dt));this.p.addScaledVector(this.v,dt);this.p.y+=.10*Math.cos(this.t*9)*dt*3;const vh=Math.hypot(this.v.x,this.v.z)||1e-3,c=Math.atan2(-this.v.x,-this.v.z),e=this.ecart(c,this.cap);this.cap+=e*Math.min(1,dt*11);this.ro=damp(this.ro||0,clamp(e*1.6,-.7,.7),8,dt);const bat=this.t<.9||Math.sin(this.t*9)>-.35;this.am=damp(this.am??1,bat?1:.08,12,dt);this.ph+=dt*(bat?88:24);this.vol=1;this.ax=1;this.pi=damp(this.pi??0,-.66+clamp(Math.atan2(this.v.y,vh),-.6,.9)*.8,9,dt);OU.oQe.value=damp(OU.oQe.value,.16,5,dt);OU.oQh.value=damp(OU.oQh.value,0,8,dt);OU.oFl.value=OU.oBe.value=OU.oCl.value=0;this.regard(0,.45,0,dt,12);if(this.t>4.2){this.et=0;this.m.visible=false}},
  maj(dt){const ok=Jeu.vr&&!Jeu.intro&&['sol','grimpe','corde','marche','sommet'].includes(Jeu.etat)&&Meteo.te<.25&&!Vie.ko&&!(LIEU==='glace'&&!Jeu.glacier);
    if(this.ch>0&&Jeu.vr){this.faire();const v=--this.ch>0;this.m.visible=v;for(const n in this.L)this.L[n].H.visible=v;this.m.position.copy(tete.p).addScaledVector(tete.f,-3);if(v)return}
    if(!ok){if(this.et){this.et=0;this.a=null;this.m.visible=false}for(const a of P)a.oi=0;return}
    let b=null;for(const a of P){const g=this.geste(a,false);/* vitesse de la main dans le monde, lissée */const l=a.oil;if(l){const v=Math.min(3,l.distanceTo(a.hp)/Math.max(dt,.004));a.oiv=lerp(a.oiv||0,v,1-Math.exp(-dt*16));l.copy(a.hp)}else{a.oil=a.hp.clone();a.oiv=0}
      a.oi=g&&a.oiv<.13?(a.oi||0)+dt:Math.max(0,(a.oi||0)-dt*(g?1.5:6));if(!a.oi)a.oia=false;if(a.oi>0&&(!b||a.oi>b.oi))b=a}
    this.rep=Math.max(0,this.rep-dt);
    if(!this.et){if(b&&!this.rep){/* un appel au loin : quelqu'un a vu ton doigt */if(b.oi>.45&&!b.oia){b.oia=true;S.oiseau(tv.copy(b.hp).add(cote(b.k*5,2,-1)),LIEU==='glace'||Jeu.etat==='sommet'?'niverolle':'tichodrome')}if(b.oi>1.15){this.faire();this.venir(b)}}if(!this.et)return}
    this.t+=dt;this.ax=1;if(this.et===1)this.arriver(dt);else if(this.et===2)this.poser(dt);if(this.et===3)this.fuir(dt);if(!this.et)return;
    const G=this.m,L=this.L[this.esp];G.position.copy(this.p);G.quaternion.setFromEuler(this.e.set(this.pi||0,this.cap,this.ro||0));L.a.visible=this.vol>.02;OU.oVo.value=this.vol;OU.oAa.value=this.am;OU.oAf.value=this.ph;OU.oAx.value=this.ax}};
Object.assign(S,{
  /* le chant : des sifflements très hauts, très fins, qui montent. court : un cri d'alarme */
  oiseau(p,esp,court){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime,k=rnd(.95,1.06);o.gain.value=2.2;if(court){for(const u of[0,.09])this.to(o,t+u,.06,.13,4900*k,3700*k,'sine',.012);return}
    (esp==='niverolle'?[[0,.07,4300,3700],[.11,.07,4500,3800],[.22,.16,3300,4700],[.40,.05,5200,4300],[.46,.05,5200,4300],[.52,.05,5200,4300]]:[[0,.10,2650,3150],[.13,.10,2950,3550],[.26,.11,3350,4050],[.39,.24,3900,5200],[.62,.10,4700,3500]]).forEach(([u,d,a,b])=>{this.to(o,t+u,d,.15,a*k,b*k,'sine',.02);this.to(o,t+u,d*.8,.022,a*k*2,b*k*2,'sine',.02)})},
  oisAiles(p,n=6){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;o.gain.value=3.2;for(let i=0;i<n;i++)this.br(o,t+i*.043,.032,.34*(1-i/n*.7),1500+rnd(500),1.1)},
  /* il approche : des battements par rafales, de plus en plus près */
  oisVole(p,d){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;o.gain.value=6;for(let g=0;g<4;g++)for(let i=0;i<5;i++)this.br(o,t+.25+g*d*.24+i*.043,.03,.05+.045*g,1700+rnd(500),1.2)},
  oisPose(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;o.gain.value=2;for(let i=0;i<4;i++)this.br(o,t+i*.040,.03,.30*(1-i*.2),1300+rnd(400),1);this.br(o,t+.02,.02,.18,3800,2)}});
