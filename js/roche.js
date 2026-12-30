/* ===================== Falaise de pierre =====================
   On grimpe à mains nues. Chaque prise a une forme, donc une qualité, et la position du corps compte autant que la prise.
   Seuls les coinceurs posés arrêtent une chute. */
let LIEU='glace';
const FIS=[{a:1.1,b:9.35,X:y=>.62+.3*Math.sin(y*.62+.4)+.11*Math.sin(y*1.9)},{a:3.9,b:8.5,X:y=>-1.28+.2*Math.sin(y*.8+2)}];
function facettes(x,y,sx,sy,g,pl){ /* blocs taillés : le plus haut de plusieurs plans inclinés */
  const i=Math.floor(x/sx),j=Math.floor(y/sy);let b=-9;
  for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const I=i+u,J=j+v,dx=x-(I+.2+.6*h2(I+300+g,J))*sx,dy=y-(J+.2+.6*h2(I,J+300+g))*sy,ax=Math.abs(dx)/sx,ay=Math.abs(dy)/sy;
    const z=h2(I+77,J+31+g)*pl+((h2(I+11,J+7+g)-.5)*dx/sx+(h2(I+5,J+23+g)-.42)*dy/sy)*pl*1.9-pl*2.6*Math.max(0,Math.max(ax,ay)-.4);if(z>b)b=z}
  return b}
const VIRES=[[2.72,.5,-1.7,.4],[4.95,.42,-.6,1.9],[7.75,.5,-2.1,.2]];
function reliefRoche(x,y){
  const w=x+.22*(n2(x*.9+70,y*.5)-.5),v=y+.3*(n2(x*.6+30,y*.7)-.5);
  let z=-.1-y*.035+.34*Math.exp(-((y-6.5)**2)/.9)*(.55+.45*Math.cos(x*.9-.4))+facettes(w,v,1.25,1.0,0,.3)+facettes(w+4+v*.25,v,.5,.4,50,.1)+.02*(fb(x*6,y*6,2)-.5);
  for(const[h,l,a,b]of VIRES){const k=ss(a-.3,a+.25,x)*ss(b+.3,b-.25,x);if(k>0)z+=l*.4*k*ss(h-.42,h-.03,y)*ss(h+.075,h+.01,y)}     /* petites vires où la neige s'accroche */
  for(const f of FIS)if(y>f.a-.2&&y<f.b+.2){const d=(x-f.X(y))/.075;z-=.09*Math.exp(-d*d)}
  z-=1.5*ss(2.3,3.5,Math.abs(x+.3*(n2(y*.6,14)-.5)))**1.5;z+=.4*Math.exp(-Math.max(y,0)*2.2);
  if(y>HAUT)z-=1.05*(y-HAUT)**2+.12*(y-HAUT);return z}
const fissure=(x,y)=>{let b=null;for(const f of FIS)for(let t=f.a;t<=f.b;t+=.05){const fx=f.X(t),d=Math.hypot(fx-x,t-y);if(!b||d<b.d)b={d,x:fx,y:t}}return b};

/* ----- Prises ----- */
const FORMES={
  bac:{nom:'Bac',q:1,mini:.78},reglette:{nom:'Réglette',q:.74,mini:.4},plat:{nom:'Plat',q:.6,mini:.2},
  fissure:{nom:'Fissure',q:.9,mini:.65},inversee:{nom:'Inversée',q:.85,mini:.3}};
const prises=[];
function semer(){prises.length=0;
  const P0=[['bac','bac','reglette','bac','inversee'],['reglette','plat','bac','reglette','inversee','plat'],['bac','reglette','plat','reglette','bac']],X0=[-.95,-.05,1.35];
  for(let r=0;r<3;r++)for(let k=0,y=1.35+r*.13;y<HAUT+.1;k++,y+=.36+.1*h2(k,r+40)){const L=P0[r],ty=L[Math.floor(h2(k*3+1,r*7+5)*L.length)],x=X0[r]+(r?.24:.42)*Math.sin(y*(.8+r*.23)+r*2)+(h2(k,r+9)-.5)*.34;prises.push({x,y,ty,fragile:r===1&&(k===7||k===15)||r===2&&k===11})}
  for(const f of FIS)for(let y=f.a+.15;y<f.b;y+=.36)prises.push({x:f.X(y),y,ty:'fissure'});
  for(let x=-1.6;x<=1.7;x+=.42)prises.push({x:x+(h2(x*50|0,3)-.5)*.2,y:HAUT+.12+.16*h2(x*50|0,8),ty:'bac',som:true});
  for(const p of prises){p.n=normale(p.x,p.y,.09);p.n.y*=.4;p.n.normalize();p.p=V(p.x,p.y,F(p.x,p.y));p.roll=(h2(p.x*90|0,p.y*90|0)-.5)*.5;
    p.d=p.ty==='inversee'?V(0,1,0):V(-Math.sin(p.roll)*1.2,-1,0).normalize();p.m=null;p.usee=0;p.cassee=false}}
/* qualité d'une prise pour ce corps-là : on tire dans le bon sens, ou pas. « fc » : alignement de la main dans une fissure (0 à 1) */
function qualite(h,bx,by,fc=1){const f=FORMES[h.ty],dx=bx-h.x,dy=by-h.y,l=Math.hypot(dx,dy)||1,k=h.ty==='inversee'?ss(-.75,.15,dy):ss(-.1,.9,(dx*h.d.x+dy*h.d.y)/l);return clamp(f.q*lerp(f.mini,1,k)*(h.ty==='fissure'?lerp(.45,1,fc):1)*(h.som?1:1))}

/* ----- Matière : aplats de couleur, traits d'encre dans les fissures et sur les arêtes, neige à bord net ----- */
function matRoche(){return new T3.ShaderMaterial({defines:{},uniforms:{...U,uB:{value:.0011}},vertexColors:true,
  vertexShader:GL+`attribute float aE,aM;uniform float uB;varying vec3 vW,vN,vC;varying vec4 vF;varying float vE,vM;void main(){vE=aE;vM=aM;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform float uM;varying vec3 vW,vN,vC;varying vec4 vF;varying float vE,vM;
  void main(){vec3 N=normalize(vN),Vd=cameraPosition-vW;float ds=length(Vd);Vd/=ds;
  vec2 p=vW.xy+vec2(vW.z*.55,vW.z*.35);
  #ifdef SOCLE
  p=vec2(vW.x+vW.z*.6,vW.y*.8+vW.z*.5)*.36;
  #endif
  float a=texture2D(uN,p*.21).r,b=texture2D(uN,p*.83+.37).r;vec4 t1=texture2D(uN,p*vec2(.27,.2)+b*.018);
  #ifdef LEGER
  vec4 t2=vec4(0.);
  #else
  vec4 t2=texture2D(uN,p*vec2(.9,.66)+.4+a*.03);
  #endif

  float k=a*.62+b*.38;vec3 c=vC;
  c*=mix(vec3(.66,.68,.78),vec3(1.),smoothstep(.455,.475,k));c=mix(c,vC*vec3(1.42,1.26,1.05)+.012,smoothstep(.57,.585,k));
  #ifndef LEGER
  vec4 t3=texture2D(uN,p*vec2(1.9,1.5)+.2);float li=smoothstep(.80,.815,t3.r)*smoothstep(.56,.66,a);c=mix(c,vec3(.33,.31,.17),li*.7);
  float ro=smoothstep(.62,.64,texture2D(uN,vec2(p.x*.55,p.y*.09)).r);c=mix(c,vec3(.30,.155,.075),ro*.42);                /* coulures de rouille */
  #endif
  float ar=smoothstep(.36,.62,vE*(.45+1.1*b)),tr=max(smoothstep(.30,.52,t1.g),smoothstep(.42,.72,t2.g)*.75);
  float enc=max(tr,ar*.85)*mix(1.,.55,smoothstep(6.,40.,ds));
  float ne=smoothstep(.40,.46,N.y+(b-.5)*.42-smoothstep(12.,60.,ds)*.12);
  float g=1.-max(dot(N,Vd),0.);enc=max(enc,smoothstep(.80,.93,g)*.7*(1.-ne))*(1.-ne*.85);
  float mg=0.;if(vM>.02){float st=texture2D(uN,vW.xy*vec2(4.6,1.1)+vW.z).r*.6+b*.4;mg=smoothstep(.40,.72,vM*uM+(st-.5)*.75)*step(.01,uM);ne*=1.-min(1.,vM*2.5)*step(.01,uM);}
  c=mix(c,vec3(.80,.87,.95),ne);c=mix(c,vec3(.72,.73,.74),mg*.72);
  float o=smoothstep(-.7,.7,vW.y-uL+(a-.5)*1.4),l=dot(N,uS);float bd=smoothstep(.0,.05,l+(b-.5)*.22)*.55+smoothstep(.42,.48,l+(b-.5)*.22)*.45;
  vec3 amb=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.0),uJ),N.y*.5+.5);
  c=mix(c*(amb*1.3+soleil()*bd*o*.92),vec3(.012,.014,.026)+c*.10,enc*.92);
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`})}

function dur(g){const h=g.index?g.toNonIndexed():g;h.computeVertexNormals();return h}
const falaise={pret:false,
  faire(sc){if(this.pret)return;this.pret=true;const L=LIEU;LIEU='roche';
    const nx=124,ny=216,P=[],N=[],C=[],I=[],E=[],n=V(),c=new T3.Color(),X=i=>{const u=i/nx*2-1;return Math.sign(u)*Math.pow(Math.abs(u),1.12)*3.7},Y=j=>-.35+j/ny*(HAUT+2.25);
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=X(i),y=Y(j);normale(x,y,.035,n);const e=.075,z0=F(x,y),cr=(F(x+e,y)+F(x-e,y)+F(x,y+e)+F(x,y-e))/4-z0;P.push(x,y,z0);E.push(y<HAUT+.2&&y>.25?clamp(cr>0?cr/.028:-cr/.05):0);N.push(n.x,n.y,n.z);this.teinte(x,y,c);if(y>HAUT+.25||y<.12)c.setRGB(.8,.87,.95);C.push(c.r,c.g,c.b)}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;(i+j)%2?I.push(a,b,d,b,e,d):I.push(a,b,e,a,e,d)}
    {const o=E.slice(),w=nx+1;for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){const k=j*w+i;E[k]=o[k]*.34+(o[k-1]+o[k+1]+o[k-w]+o[k+w])*.13+(o[k-w-1]+o[k-w+1]+o[k+w-1]+o[k+w+1])*.035}}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aE',new T3.Float32BufferAttribute(E,1));g.setIndex(I);
    const G=this.g=new T3.Group(),mat=this.mat=matRoche(),m=new T3.Mesh(g,mat);m.frustumCulled=false;G.add(m);sc.add(G);semer();
    /* prises : le relief de la paroi lui-même, sculpté. La trace de magnésie est un attribut du sommet, elle épouse donc la forme */
    const Lp=[];prises.forEach((p,k)=>{if(p.ty==='fissure')return;const o=this.sculpter(p,k);if(p.fragile){p.m=new T3.Mesh(this.coudre([o]),mat);p.m.frustumCulled=false;G.add(p.m)}else Lp.push(o)});
    const mp=new T3.Mesh(this.coudre(Lp),mat);mp.frustumCulled=false;G.add(mp);
    /* fissures : ruban noir au fond du sillon */
    {const P=[],I=[],Cc=[],Nn=[];let o=0;for(const f of FIS){let k=0;for(let y=f.a;y<=f.b;y+=.045,k++){const x=f.X(y)+.008*(n2(y*9,f.a)-.5),w=(.004+.007*n2(y*2.3,f.a*9)+.007*n2(y*11,f.a*5))*ss(0,.4,y-f.a)*ss(0,.4,f.b-y)+.003,z=F(x,y)+.02;P.push(x-w,y,z,x+w,y,z);Nn.push(0,0,1,0,0,1);Cc.push(.004,.005,.01,.004,.005,.01);if(k)I.push(o-2,o-1,o,o-1,o+1,o);o+=2}}
     const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(Nn,3));g.setAttribute('color',new T3.Float32BufferAttribute(Cc,3));g.setIndex(I);const m=new T3.Mesh(g,new T3.MeshBasicMaterial({color:0x07090f,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-40}));m.frustumCulled=false;G.add(m)}
    LIEU=L;G.visible=LIEU==='roche'},
  /* une prise : une petite grille posée sur la paroi, resserrée sur l'arête où passent les doigts, qui se fond dans la roche au bord */
  sculpter(p,k){const ty=p.ty,U=[-.25,-.185,-.14,-.11,-.065,-.02,.03,.075,.112,.145,.19,.25],T={bac:[.036,.082,.13],reglette:[.014,.047,.112],plat:[.02,.08,.13],inversee:[-.05,.074,.105]}[ty],g=p.som?1.25:.86+.34*h2(k,51),
      W=ty==='plat'?[-.2,-.15,-.105,-.065,-.02,.025,.065,.1,.14,.19]:ty==='inversee'?[-.12,-.06,-.026,-.004,.018,.05,.09,.14,.19,.25]:[-.24,-.17,-.115,-.07,-.032,-.004,.016,.034,.07,.13],
      nu=U.length,nv=W.length,co=Math.cos(p.roll*.8),si=Math.sin(p.roll*.8),P=[],N=[],C=[],E=[],A=[],I=[],n=V(),c=new T3.Color(),craie=p.fragile?0:.35+.65*h2(k,17);
    const haut=(u,v)=>{const ax=ss(T[2]+.045,T[2]-.035,Math.abs(u+.02*(h2(k,3)-.5)));if(ty==='plat')return T[1]*ss(1.12,.2,Math.hypot(u/.155,v/.125));
      if(ty==='inversee')return T[1]*ax*(v<0?ss(-.026,-.002,v):1-ss(0,.2,v)**.75);
      return ax*(v>0?T[1]*ss(.018,0,v)-(ty==='bac'?.016:.006)*Math.exp(-(((v-.034)/.018)**2)):T[1]*Math.pow(1-ss(0,ty==='bac'?.23:.15,-v),.8))};
    const pt=(i,j,o)=>{const u=U[i]*g,v=W[j]*(ty==='plat'||ty==='inversee'?1:.7+.5*h2(k,29)*(v0=>v0<0?1:.6)(W[j])),m=Math.max(Math.abs(i/(nu-1)*2-1),Math.abs(j/(nv-1)*2-1)),b=m>.99?1:0,du=u+(b?0:.022*(n2(v*22+k,k)-.5)),dv=v+(b?0:.03*(n2(u*15+k*3,4)-.5)+.014*(n2(u*41+k,9)-.5)),y0=ty==='plat'?0:T[0],x=p.x+du*co-(dv+y0)*si,y=p.y+du*si+(dv+y0)*co;const fi=ss(.045,.11,fissure(x,y).d);return o.set(x,y,F(x,y)+(b?-.018:haut(U[i],W[j])*(.82+.3*n2(u*13+k,v*13))*fi+lerp(-.012,.006,fi)))};
    const G=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)G.push(pt(i,j,V()));const du=V(),dv=V();
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=G[j*nu+i],bo=!i||!j||i===nu-1||j===nv-1;if(bo)normale(q.x,q.y,.035,n);else n.crossVectors(du.subVectors(G[j*nu+i+1],G[j*nu+i-1]),dv.subVectors(G[(j+1)*nu+i],G[(j-1)*nu+i])).normalize();
      P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);this.teinte(q.x,q.y,c);if(p.fragile)c.multiplyScalar(.74);C.push(c.r,c.g,c.b);const ax=ss(T[2]+.02,T[2]-.04,Math.abs(U[i])),v=W[j];
      E.push(bo||ty==='plat'?0:ax*(Math.abs(v+.004)<.003?.62:0)+(p.fragile&&j===3?.8:0));
      A.push(bo?0:craie*(ty==='plat'?ss(.95,.35,Math.hypot(U[i]/.13,(v-.02)/.09)):ax*Math.exp(-(((v-(ty==='inversee'?-.012:.0))/.036)**2))))}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i,b=a+1,d=a+nu,e=d+1;(i+j)%2?I.push(a,b,d,b,e,d):I.push(a,b,e,a,e,d)}
    return{P,N,C,E,A,I}},
  coudre(L){const g=new T3.BufferGeometry(),r={P:[],N:[],C:[],E:[],A:[],I:[]};for(const o of L){const b=r.P.length/3;for(const k of['P','N','C','E','A'])for(const v of o[k])r[k].push(v);for(const i of o.I)r.I.push(i+b)}
    for(const[k,n,t]of[['P','position',3],['N','normal',3],['C','color',3],['E','aE',1],['A','aM',1]])g.setAttribute(n,new T3.Float32BufferAttribute(r[k],t));g.setIndex(r.I);return g},
  teinte(x,y,c){const q=fb(x*.55+3,y*.4,3);c.setRGB(.185,.162,.155);c.lerp(new T3.Color(.27,.215,.165),ss(.45,.62,q));c.lerp(new T3.Color(.135,.15,.19),ss(.52,.36,q)*.8);return c}};

/* ----- Mains nues ----- repère : +Y = les doigts, -Z = la paume, pouce vers -X pour la main droite */
function geoMain(prise){
  const s=new T3.SphereGeometry(1,9,7),PEAU=0xd9a07c,MAG=0xe9e4dd,TAPE=0xf1efe9,L=[[s,PEAU,M4([0,-.002,.004],[0,0,0],[.041,.046,.018])],[s,PEAU,M4([-.026,-.012,-.008],[0,0,.5],[.017,.03,.016])]];
  const os=(a,b,r,k)=>{const d=V(...b).sub(V(...a)),l=d.length(),m=V(...a).add(V(...b)).multiplyScalar(.5),q=Q().setFromUnitVectors(V(0,1,0),d.divideScalar(l));L.push([new T3.CapsuleGeometry(r,l,2,7),k,new T3.Matrix4().compose(m,q,V(1,1,1))])};
  for(let j=0;j<4;j++){const x=-.0285+j*.019,y=.041-Math.abs(j-1.2)*.0045,lo=1-Math.abs(j-1.3)*.09;
    if(prise){os([x,y,.002],[x,y+.033*lo,-.006],.0092,PEAU);os([x,y+.033*lo,-.006],[x,y+.044*lo,-.031],.0086,j%2?TAPE:PEAU);os([x,y+.044*lo,-.031],[x,y+.03*lo,-.046],.0082,MAG)}
    else{os([x,y,.002],[x*1.08,y+.036*lo,-.003],.0092,PEAU);os([x*1.08,y+.036*lo,-.003],[x*1.12,y+.062*lo,-.012],.0086,j%2?TAPE:PEAU);os([x*1.12,y+.062*lo,-.012],[x*1.14,y+.079*lo,-.024],.008,MAG)}}
  if(prise){os([-.036,.0,-.006],[-.047,.026,-.02],.0102,PEAU);os([-.047,.026,-.02],[-.035,.043,-.034],.0092,MAG)}else{os([-.036,-.002,-.006],[-.062,.02,-.012],.0102,PEAU);os([-.062,.02,-.012],[-.071,.044,-.018],.0092,MAG)}
  return fusion(L)}
const repere=(doigts,paume,o=Q())=>{const y=doigts.clone().normalize(),z=paume.clone().negate();z.addScaledVector(y,-z.dot(y)).normalize();const x=V().crossVectors(y,z);return o.setFromRotationMatrix(new T3.Matrix4().makeBasis(x,y,z))};
function poseMain(h,k,p,q){ /* main posée sur la prise h */
  const n=h.n,i=n.clone().negate();let d,pa;
  if(h.ty==='bac'){d=V(0,.86,0).addScaledVector(i,.5);pa=V(0,-.5,0).addScaledVector(i,.86)}else if(h.ty==='fissure'){d=V(0,.3,0).addScaledVector(i,.95);pa=V(-k,0,0)}else if(h.ty==='inversee'){d=i.clone().add(V(0,.1,0));pa=V(0,1,0)}else{d=V(0,1,0).addScaledVector(i,h.ty==='plat'?.35:.12);pa=i.clone()}
  repere(d,pa,q);q.premultiply(Q().setFromAxisAngle(n,h.ty==='fissure'?0:h.roll*.8-k*.12));
  p.copy(h.p).addScaledVector(n,h.ty==='plat'?.095:h.ty==='fissure'?.05:h.ty==='inversee'?.075:.075).add(V(0,h.ty==='bac'?-.018:h.ty==='inversee'?-.055:h.ty==='fissure'?0:-.03,0))}

/* ----- Coinceurs ----- */
function geoCoinceur(){const c=(r,h,k,p,o)=>[new T3.CylinderGeometry(r,r,h,9),k,M4(p,o)],Z=[0,0,Math.PI/2];return fusion([[new T3.CylinderGeometry(.021,.021,.007,10,1,false,0,3.9),0xc6d0d6,M4([-.011,.012,0],[0,0,Math.PI/2])],[new T3.CylinderGeometry(.021,.021,.007,10,1,false,2.6,3.9),0xb3bec5,M4([-.003,.012,0],Z)],[new T3.CylinderGeometry(.021,.021,.007,10,1,false,0,3.9),0xc6d0d6,M4([.006,.012,0],Z)],[new T3.CylinderGeometry(.021,.021,.007,10,1,false,2.6,3.9),0xb3bec5,M4([.014,.012,0],Z)],c(.0035,.036,0x3a444c,[0,.012,0],Z),c(.0045,.09,0x5a666e,[0,-.036,0]),[new T3.BoxGeometry(.036,.01,.012),0xf0b429,M4([0,-.045,0])],[new T3.TorusGeometry(.013,.0035,6,12),0x3a444c,M4([0,-.09,0])],[new T3.BoxGeometry(.012,.07,.003),0xd8432b,M4([0,-.135,0])],[new T3.TorusGeometry(.015,.004,6,12),0xc3ced5,M4([0,-.183,0],[0,0,0],[.8,1.3,1])]])}
/* broche à glace : tube fileté, la pointe vers -Z, la tête à l'origine */
function geoBroche(){const X=[Math.PI/2,0,0],L=[[new T3.CylinderGeometry(.0085,.0085,.165,10,1,true),0xb9c5cc,M4([0,0,-.084],X)],[new T3.CylinderGeometry(.0088,.0055,.012,8,1,true),0xdfe7ea,M4([0,0,-.171],[-Math.PI/2,0,0])]];
  for(let i=0;i<9;i++)L.push([new T3.TorusGeometry(.0098,.0016,4,10),0xe3eaee,M4([0,0,-.045-i*.0135],[.16,.1,0])]);
  L.push([new T3.CylinderGeometry(.015,.015,.012,8),0x8b969e,M4([0,0,.004],X)],[new T3.BoxGeometry(.03,.062,.004),0xc3ced5,M4([0,-.022,.012])],[new T3.BoxGeometry(.012,.052,.006),0xf0b429,M4([.012,.026,.018],[0,0,-.5])],[new T3.CylinderGeometry(.007,.007,.024,8),0xf0b429,M4([.026,.047,.028],X)]);return fusion(L)}
function geoDegaine(){return fusion([[new T3.TorusGeometry(.017,.0042,6,14),0xc3ced5,M4([0,-.055,0],[0,.4,0],[.8,1.35,1])],[new T3.BoxGeometry(.014,.085,.004),0x18a0a8,M4([0,-.118,.004])],[new T3.TorusGeometry(.017,.0042,6,14),0xe8641e,M4([0,-.182,.006],[0,-.4,0],[.8,1.35,1])]])}
/* relais du bas : deux points, une sangle, un anneau */
function geoRelais(){const L=[];for(const x of[-.12,.12])L.push([new T3.BoxGeometry(.045,.06,.008),0x9aa6ae,M4([x,.06,.0])],[new T3.TorusGeometry(.018,.005,6,12),0xc3ced5,M4([x,.03,.015])]);for(const k of[-1,1])L.push([new T3.BoxGeometry(.014,.145,.004),0xf0b429,M4([k*.06,-.03,.02],[0,0,k*-1.05])]);L.push([new T3.TorusGeometry(.024,.006,7,14),0xe8641e,M4([0,-.085,.03],[0,0,0],[.85,1.25,1])]);return fusion(L)}
