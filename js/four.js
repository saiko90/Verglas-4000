/* ===================== Le four à cristaux =====================
   Au bout d'une veine de quartz, sous le grand toit. Rien ne l'annonce, sauf ce qui brille.
   Trois coups de piolet ouvrent le bouchon de quartz, puis on se glisse dedans. Les cristaux ne s'arrachent pas : on les fait tourner doucement jusqu'à ce qu'ils viennent.
   Repère de la cavité : l'origine est au milieu du sol, sous l'ouverture ; z négatif = vers le fond. */
const TRESORS={
  fume:{nom:'Quartz fumé',c:[.46,.30,.18],mot:'le classique des hautes parois'},
  clair:{nom:'Cristal de roche',c:[.80,.88,.96],mot:'pas une bulle dedans'},
  chlorite:{nom:'Quartz à chlorite',c:[.36,.62,.40],mot:'un jardin vert dans la pierre'},
  amethyste:{nom:'Améthyste',c:[.56,.30,.86],mot:'rarissime dans les Alpes'},
  fluorine:{nom:'Fluorine rose',c:[.98,.42,.52],mot:'l\u2019octaèdre dont rêvent les cristalliers'},
  gwindel:{nom:'Gwindel',c:[.66,.56,.50],mot:'un quartz qui a poussé en se tordant : une vraie rareté'}};
/* lampe frontale : une lumière qui suit le regard, partagée par la roche et les cristaux */
const LF={uLt:{value:V()},uLd:{value:V(0,0,-1)},uLi:{value:0},uTr:{value:V()},uCl:{value:0}};
const matCristal=(dehors,tresor)=>new T3.ShaderMaterial({vertexColors:true,defines:{...(dehors?{DEHORS:1}:{}),...(tresor?{TRESOR:1}:{})},uniforms:{...U,...LF,uEc:{value:0}},
  vertexShader:`varying vec3 vW,vN,vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uLt,uLd,uTr;uniform float uLi,uCl,uEc;varying vec3 vW,vN,vC;void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vW),L=uLt-vW;float d=dot(L,L);L/=sqrt(d+1e-5);
    float at=uLi*smoothstep(.50,.93,dot(-L,uLd))/(1.+d*.42),nv=max(dot(N,W),0.),fr=pow(1.-nv,3.);
    /* on voit dans la masse : voiles et givres suivent le rayon réfracté, ils glissent quand on bouge la tête */
    vec3 r=refract(-W,N,.66);float v=texture2D(uN,(vW.xy+r.xy*.13+vW.z*.7)*2.9).r,g=texture2D(uN,(vW.zy+r.zy*.2+vW.x*.4)*4.7).g;
    vec3 H=normalize(L+W);float nl=max(dot(N,L),0.);vec3 c=vC*nl*nl*at*1.1;c+=vC*mix(vC,vec3(1.),.12)*(.05+1.15*smoothstep(.42,.70,v+(nl-.5)*.25))*at*1.25;c+=mix(vC,vec3(1.),.6)*g*.30*at;
    c+=mix(vC,vec3(1.,.97,.92),.72)*(pow(max(dot(N,H),0.),26.)*1.5+pow(max(dot(N,H),0.),220.)*7.)*at;c+=mix(vC,vec3(1.),.35)*fr*at*.55;
    #ifdef DEHORS
    vec3 R=reflect(-W,N);c+=vC*(mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ)*.75+soleil()*max(dot(N,uS),0.)*.6)+cielB(R)*(.12+.75*fr)+soleil()*pow(max(dot(R,uS),0.),40.)*2.4+vC*soleil()*.5*smoothstep(.45,.7,v);
    #else
    {vec3 T=uTr-vW;float e=dot(T,T);T/=sqrt(e);c+=mix(vC,vec3(.6,.75,1.),.4)*uCl*(max(dot(N,T),0.)*.8+pow(max(dot(reflect(-W,N),T),0.),24.)*2.)/(1.+e*1.1);}
    #endif
    #ifdef TRESOR
    c+=mix(vC,vec3(1.),.22)*uEc*(.30+1.3*fr+.6*v);                       /* ceux qu'on peut détacher luisent de l'intérieur */
    #endif
    gl_FragColor=vec4(fin(c),1.);
    #include <colorspace_fragment>
    }`});
const matGrotte=()=>new T3.ShaderMaterial({side:T3.BackSide,vertexColors:true,uniforms:{...U,...LF},
  vertexShader:`varying vec3 vW,vN,vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=-normalize(mat3(modelMatrix)*normal);vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uLt,uLd,uTr;uniform float uLi,uCl;varying vec3 vW,vN,vC;void main(){vec3 N=normalize(vN),L=uLt-vW,W=normalize(cameraPosition-vW);float d=dot(L,L);L/=sqrt(d);
    vec3 q=abs(N);q*=q;q*=q;q/=q.x+q.y+q.z;vec3 P=vW*.62;
    vec4 t=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;P=vW*2.1+.3;vec4 t2=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;
    float a=t.r,b=t2.r,k=a*.6+b*.4;vec3 c=vC*mix(vec3(.50,.52,.64),vec3(1.),smoothstep(.45,.475,k));c=mix(c,vC*1.4+.005,smoothstep(.57,.59,k));
    /* filets de quartz blanc */
    float ve=smoothstep(.020,.004,abs(a-.52+(b-.5)*.16))*smoothstep(.50,.66,t2.b);c=mix(c,vec3(.30,.29,.32),ve*.55);
    float at=uLi*(.035+.965*smoothstep(.60,.97,dot(-L,uLd)))/(1.+d*.5),l=max(dot(N,L),0.);vec3 e=c*(.22+.78*(smoothstep(.02,.1,l+(b-.5)*.2)*.5+smoothstep(.42,.5,l+(b-.5)*.2)*.5))*at*1.3*vec3(1.,.93,.82);
    float mo=smoothstep(.55,.62,a);e+=mo*pow(max(dot(N,normalize(L+W)),0.),34.)*at*.35;                                  /* parois mouillées */
    {vec3 T=uTr-vW;float q=dot(T,T);T/=sqrt(q);e+=c*vec3(.55,.72,1.)*uCl*(.15+.85*max(dot(N,T),0.))*2.2/(1.+q*1.5);}
    e*=1.-.75*smoothstep(.34,.56,t.g);e+=ve*pow(max(dot(N,normalize(L+W)),0.),60.)*at*.8*step(.6,fract(sin(dot(floor(vW.xy*90.),vec2(12.99,78.23)))*43758.5));gl_FragColor=vec4(fin(e),1.);
    #include <colorspace_fragment>
    }`});

/* ----- Formes ----- */
/* un cristal de quartz : prisme à six faces, pointe à six pans, facettes nettes. tor : torsion (gwindel) */
function geoQuartz(r,h,o={}){const{pointe=1.15,ec=.85,tor=0,n=1}=o,P=[],c=6,ring=(y,s,t)=>[...Array(c)].map((_,i)=>{const a=i/c*Math.PI*2+t;return[Math.cos(a)*r*s,y,Math.sin(a)*r*s*ec]}),hp=h-r*pointe,R=[];for(let k=0;k<=n;k++)R.push(ring(hp*k/n,1-.1*k/n,tor*k/n));
  for(let k=0;k<n;k++)for(let i=0;i<c;i++){const j=(i+1)%c,a=R[k][i],b=R[k][j],d=R[k+1][i],e=R[k+1][j];P.push(a,d,b,b,d,e)}const s=[r*.12,h,r*.06];for(let i=0;i<c;i++)P.push(R[n][i],s,R[n][(i+1)%c]);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();return g}
const teinter3=(L)=>{const g=fusion(L.map(([g,c,m])=>[g,0xffffff,m])),C=g.attributes.color;let o=0;for(const[q,c]of L){const n=(q.index?q.index.count:q.attributes.position.count);for(let i=0;i<n;i++)C.setXYZ(o++,...c)}return g};
const GEMMES={};
function gemmes(){if(GEMMES.fume)return GEMMES;const q=(c,f)=>c.map(v=>v*f),gr=[.23,.20,.18],caillou=(s,p=[0,0,0])=>[new T3.DodecahedronGeometry(1,0),gr,M4(p,[.4,.7,.2],s)];
  const c=TRESORS;GEMMES.fume=teinter3([[geoQuartz(.026,.145),c.fume.c],[geoQuartz(.016,.085),q(c.fume.c,.85),M4([.03,0,.006],[0,.4,-.35])],[geoQuartz(.011,.05),q(c.fume.c,1.1),M4([-.026,0,.01],[.2,0,.5])],caillou([.034,.016,.026])]);
  GEMMES.clair=teinter3([[geoQuartz(.021,.165,{pointe:1.4}),c.clair.c],[geoQuartz(.012,.07),q(c.clair.c,.9),M4([.024,0,-.006],[0,0,-.42])],caillou([.027,.013,.022])]);
  GEMMES.chlorite=teinter3([[geoQuartz(.024,.13),c.chlorite.c],[geoQuartz(.018,.1),q(c.chlorite.c,.75),M4([-.028,0,.004],[0,.5,.3])],[geoQuartz(.012,.055),q(c.chlorite.c,1.15),M4([.024,0,.012],[.25,0,-.4])],caillou([.034,.015,.026])]);
  {const L=[caillou([.05,.018,.04])];for(let i=0;i<11;i++){const a=i*2.4,r=.008+.032*Math.sqrt(i/11);L.push([geoQuartz(.0095+.006*h2(i,2),.034+.034*h2(i,5),{pointe:1.6}),q(c.amethyste.c,.75+.5*h2(i,8)),M4([Math.cos(a)*r,.008,Math.sin(a)*r*.8],[Math.sin(a)*r*11,0,-Math.cos(a)*r*11])])}GEMMES.amethyste=teinter3(L)}
  {const o=new T3.OctahedronGeometry(1,0);GEMMES.fluorine=teinter3([[o,c.fluorine.c,M4([0,.048,0],[.15,.5,.1],.042)],[o,q(c.fluorine.c,.85),M4([.036,.022,.014],[.5,.2,.4],.021)],[o,q(c.fluorine.c,1.1),M4([-.03,.018,.016],[.2,.9,.3],.015)],[geoQuartz(.008,.05),[.42,.30,.2],M4([-.02,.004,-.018],[-.3,0,.4])],caillou([.046,.016,.034])])}
  GEMMES.gwindel=teinter3([[geoQuartz(.034,.15,{tor:1.15,n:9,ec:.42,pointe:.6}),c.gwindel.c],[geoQuartz(.017,.07,{tor:.6,n:5,ec:.45,pointe:.7}),q(c.gwindel.c,.85),M4([.034,0,.006],[0,.6,-.4])],caillou([.04,.015,.028])]);return GEMMES}

/* où peuvent se cacher les trésors. Tous à portée de bras, assis compris : deux sur des rochers tombés de la voûte, un au bout d'un lustre d'améthystes, les autres sur les parois (angle, inclinaison) */
const CACHES=[{r:[.36,.08,-1.34,.33,.40,.30]},{r:[-.60,.02,-1.02,.29,.36,.27]},{l:[-.22,1.27,-1.30]},{t:4.45,f:1.42},{t:1.72,f:1.36},{t:3.85,f:1.62},{t:2.42,f:1.55}];
const Four={ouvert:false,coups:0,pret:false,o:V(),L:[],pris:[],occupe:false,av:null,go:0,
  pt(x,y,z,o=V()){return o.set(x,y,z).add(this.o)},loc(p,o=V()){return o.copy(p).sub(this.o)},
  /* le bouchon : sa face avant, au ras de la paroi */
  get c(){return this.cb},
  faire(){if(this.pret||!CARTE.H)return;this.pret=true;let z=-9;for(let a=0;a<6.3;a+=.5)z=Math.max(z,reliefRoche(NICHE.x+Math.cos(a)*NICHE.rx*1.15,NICHE.y+Math.sin(a)*NICHE.ry*1.15));this.zr=z;this.cb=V(NICHE.x,NICHE.y,z-.02);this.o.set(NICHE.x-.12,NICHE.y-.93,z-.34);
    /* bouchon de quartz : une masse de prismes serrés */
    const L=[];for(let i=0;i<46;i++){const a=i*2.399,r=Math.sqrt(i/46),x=Math.cos(a)*r*NICHE.rx*1.02,y=Math.sin(a)*r*NICHE.ry*1.02,k=.72+.36*h2(i,4);L.push([geoQuartz(.05+.045*h2(i,1),.2+.16*h2(i,2)*(1-r*.5)),[k*.80,k*.83,k*.88],M4([x,y,-.16-.05*r],[Math.PI/2-y*.9+.5*(h2(i,7)-.5),0,-x*.9+.5*(h2(i,8)-.5)])])}
    this.m=[L.slice(13,25),L.slice(0,13),L.slice(25)].map(l=>{const m=new T3.Mesh(teinter3(l),matCristal(true));m.position.copy(this.cb);sc.add(m);m.visible=false;m.geometry.computeBoundingSphere();return m});
    this.n=new T3.Mesh(new T3.CircleGeometry(NICHE.rx*1.15,22),new T3.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;varying vec2 u;void main(){float r=length(u)/.5;vec3 c=mix(vec3(.050,.026,.085),vec3(.004,.003,.008),smoothstep(0.,1.,r));for(int k=0;k<2;k++){float e=k<1?17.:29.;vec2 q=u*e+float(k)*7.3,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5);f+=(vec2(h,fract(h*57.))-.5)*.5;float t=pow(max(0.,sin(uT*(.5+h*1.4)+h*40.)),16.)*step(.72,h),l=length(f);c+=mix(vec3(1.,.95,1.),vec3(.7,.5,1.),h)*t*(smoothstep(.16,.0,l)+.25*smoothstep(.5,.0,l))*(1.-r*.7);}gl_FragColor=vec4(c,1.);}`}));this.n.position.copy(this.cb);this.n.position.z-=.24;this.n.scale.y=NICHE.ry/NICHE.rx;this.n.visible=false;sc.add(this.n)},
  /* la cavité elle-même. Elle n'est construite qu'au moment d'y entrer, dans le noir : personne ne voit l'effort */
  creuser(){if(this.g)return;const G=this.g=new T3.Group();G.position.copy(this.o);G.visible=false;sc.add(G);const nu=48,nv=32,P=[],C=[],I=[],c=new T3.Color(),R=(d)=>1+.34*(fb(d.x*1.7+4+d.z,d.y*1.9+7-d.z*.6,4)-.5)-.12*Math.max(0,-d.y);
    const d=V(),pos=(t,f,o)=>{d.set(Math.sin(f)*Math.sin(t),Math.cos(f),Math.sin(f)*Math.cos(t));const r=R(d);o.set(d.x*1.28*r,.86+d.y*.92*r,-1.12+d.z*1.2*r);if(o.y<.05)o.y=.05-(.05-o.y)*.12;return o},p1=V(),p2=V();
    /* la paroi en un point : où, et vers où elle regarde */
    const paroi=(t,f,o,n)=>{pos(t,f,o);pos(t+.05,f,p1).sub(o);pos(t,f+.05,p2).sub(o);n.crossVectors(p1,p2);if(n.lengthSq()<1e-12)n.set(0,-Math.sign(o.y-.8)||1,0);n.normalize();if(n.x*(0-o.x)+n.y*(.9-o.y)+n.z*(-1.1-o.z)<0)n.negate()};
    const v=V(),n=V();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos(i/nu*Math.PI*2,j/nv*Math.PI,v);P.push(v.x,v.y,v.z);const s=ss(.35,.02,v.y);c.setRGB(.112,.088,.082).lerp(new T3.Color(.075,.115,.062),s*.85);C.push(c.r,c.g,c.b)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,e=a+nu+1,f=e+1,x=(P[a*3]+P[f*3])/2,y=(P[a*3+1]+P[f*3+1])/2,z=(P[a*3+2]+P[f*3+2])/2;if(z>-.35&&Math.hypot(x/.47,(y-.93)/.52)<1)continue;I.push(a,e,b,b,e,f)}
    /* le goulot : du trou de la cavité jusqu'au grand jour */
    {const b=P.length/3,K=30,Z=[[.015,.585,.635],[-.045,.50,.55],[.0,.435,.485],[.12,.405,.455],[.24,.43,.48],[.42,.50,.56]];
      /* où est la paroi de devant, derrière le point (x, y) */
      const zp=(x,y)=>{let r=1;for(let k=0;k<5;k++){d.set(x/1.28/r,(y-.86)/.92/r,0);d.z=Math.sqrt(Math.max(.05,1-d.x*d.x-d.y*d.y));r=R(d)}return-1.12+d.z*1.2*r};
      Z.forEach(([z,a,h],j)=>{for(let i=0;i<=K;i++){const t=i/K*6.2832,k=1+.10*(n2(Math.cos(t)*2.4+9,Math.sin(t)*2.4+j*.7+9)-.5),x=Math.cos(t)*a*k,y=.93+Math.sin(t)*h*k;P.push(x,y,j>4?z:z+zp(x,y));C.push(.112,.088,.082)}});for(let j=0;j<Z.length-1;j++)for(let i=0;i<K;i++){const a=b+j*(K+1)+i,q=a+1,e=a+K+1,f=e+1;I.push(a,q,e,q,f,e)}}
    /* rochers tombés de la voûte : on y pose la main, un trésor pousse dessus */
    const roc=[];this.sl=CACHES.map(a=>{if(a.t!==undefined){const o=V(),n=V();paroi(a.t,a.f,o,n);n.y+=.25;return{p:o.addScaledVector(n,.004),d:n.normalize()}}if(a.l)return{p:V(...a.l),d:V(.05,-1,.12).normalize()};const[x,y,z,rx,ry,rz]=a.r;roc.push([x,y,z,rx,ry,rz,roc.length]);return{p:V(x,y+ry*.97,z+.01),d:V(-x*.18,1,.18).normalize()}});
    const surRoc=([x,y,z,rx,ry,rz,k],u,v,o,n)=>{n.set(Math.cos(u)*Math.sin(v),Math.cos(v),Math.sin(u)*Math.sin(v));const f=1+.22*(fb(n.x*1.6+k*7+3,n.y*1.6+n.z*1.3+5,3)-.5)*Math.min(1,v*2);return o.set(x+n.x*rx*f,y+n.y*ry*f,z+n.z*rz*f)};
    for(const q of roc){const b=P.length/3,A=20,B=9,o=V(),n=V();for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){surRoc(q,i/A*6.2832,.001+j/B*1.75,o,n);P.push(o.x,o.y,o.z);C.push(.105,.084,.080)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=b+j*(A+1)+i,c=a+1,e=a+A+1,f=e+1;I.push(a,e,c,c,e,f)}}
    const g=maille(P,C,I),m=new T3.Mesh(g,matGrotte());m.frustumCulled=false;G.add(m);
    /* des milliers de pointes, écrites d'un seul trait : base sombre prise dans la roche, pointe claire */
    const A=[],N=[],K=[],e1=V(),e2=V(),B=[],T=[],face=(a,b,c,ka,kb,kc)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;A.push(...a,...b,...c);N.push(x,y,z,x,y,z,x,y,z);K.push(...ka,...kb,...kc)};
    const pointe=(o,d,r,h,k0,k1,pr,ro,ec)=>{e1.set(d.z+.01,.013,-d.x).addScaledVector(d,-(d.x*(d.z+.01)+d.y*.013-d.z*d.x)).normalize();e2.crossVectors(d,e1);const km=[0,1,2].map(q=>lerp(k0[q],k1[q],.55));for(let i=0;i<6;i++){const a=ro+i*1.0472,x=Math.cos(a)*r,y=Math.sin(a)*r*ec,q=[e1.x*x+e2.x*y,e1.y*x+e2.y*y,e1.z*x+e2.z*y];B[i]=[o.x+q[0]-d.x*.02,o.y+q[1]-d.y*.02,o.z+q[2]-d.z*.02];T[i]=[o.x+q[0]*.92+d.x*h*pr,o.y+q[1]*.92+d.y*h*pr,o.z+q[2]*.92+d.z*h*pr]}
      const s=[o.x+d.x*h+e1.x*r*.14,o.y+d.y*h+e1.y*r*.14,o.z+d.z*h+e1.z*r*.14];for(let i=0;i<6;i++){const j=(i+1)%6;if(pr>.01){face(B[i],B[j],T[i],k0,k0,km);face(B[j],T[j],T[i],k0,km,km);face(T[i],T[j],s,km,km,k1)}else face(B[i],B[j],s,k0,k0,k1)}};
    /* chaque coin de la cavité a son minéral : fumé au fond, améthyste sous la voûte, cristal de roche sur les côtés, chlorite au ras du sable */
    const teinte=(o,k)=>{const q=n2(o.x*2.1+7,o.z*2.1+o.y*1.4+3)-.5,am=ss(1.12,1.36,o.y+q*.5),fu=ss(-1.45,-1.85,o.z+q*.5)*(1-am),ch=ss(.42,.12,o.y+q*.3)*(1-fu*.6),m=[0,1,2].map(i=>lerp(lerp(lerp([.66,.74,.84][i],[.30,.19,.115][i],fu),[.40,.15,.72][i],am),[.20,.40,.20][i],ch*.8)),z=.7+.6*k;return[m.map((c,i)=>(am>.5?lerp(c,[.55,.5,.6][i],.45):c)*.10),m.map(c=>c*z*1.12)]};
    const libre=(o,m)=>!this.sl.some(a=>a.p.distanceTo(o)<m),trou=o=>o.z>-.62&&Math.hypot(o.x/.62,(o.y-.93)/.68)<1,o=V(),q=V();
    /* gerbes : une grande au milieu, les autres serrées autour, penchées vers l'extérieur */
    const gerbe=(t,f,s,nb,k)=>{paroi(t,f,v,n);const F0=n.clone();for(let i=0;i<nb;i++){const a=i*2.4+k,r=Math.sqrt(i/nb),st=Math.max(.3,Math.sin(f)),dt=Math.cos(a)*r*s*.44/st,df=Math.sin(a)*r*s*.44;paroi(t+dt,f+df,o,n);if(trou(o)||!libre(o,.13))continue;e1.set(0,1,0);q.copy(o).sub(v);const h=s*(1-.55*r)*(.72+.5*h2(k,i+20));q.multiplyScalar(1.35/s).add(F0);q.x+=.22*(h2(k,i+31)-.5);q.y+=.22*(h2(k,i+32)-.5);q.normalize();const e=o.clone().addScaledVector(q,h*.75);if(!libre(e,.12)||Math.hypot(e.x,e.z+.72)<.40&&e.y>.25)continue;const[k0,k1]=teinte(o,h2(k,i+60));pointe(o,q,h*(.105+.06*h2(k,i+40)),h,k0,k1,.66+.14*h2(k,i+80),h2(k,i)*6,.72+.28*h2(k,i+90))}};
    for(const[t,f,s,nb,k]of[[2.75,1.95,.66,13,1],[3.75,2.0,.56,12,2],[3.2,1.35,.46,11,3],[2.05,2.0,.42,11,4],[4.5,2.0,.40,11,5],[3.05,.72,.42,12,6],[2.1,.8,.34,11,7],[4.15,.85,.36,11,8],[1.7,1.35,.32,10,9],[4.75,1.4,.31,10,10],[.9,1.0,.24,9,11],[5.5,1.1,.24,9,12],[3.5,1.62,.3,9,13],[2.4,1.5,.3,9,14]])gerbe(t,f,s,nb,k);
    /* le tapis : la roche en est couverte par plaques, plus serré et plus haut au milieu de chaque plaque */
    for(let i=0;i<5600;i++){const t=h2(i,301)*6.2832,f=Math.acos(1-2*h2(i,302));paroi(t,f,o,n);if(o.y<.075||trou(o)||!libre(o,.10))continue;const m=fb(o.x*1.5+o.z*.9+11,o.y*1.7-o.z*.7+5,3),k=ss(.44,.60,m),h=(.012+.075*k)*(.55+.8*h2(i,303));if(k<.05)continue;q.copy(n);q.x+=.55*(h2(i,304)-.5);q.y+=.55*(h2(i,305)-.5);q.z+=.55*(h2(i,306)-.5);q.normalize();const[k0,k1]=teinte(o,h2(i,307));pointe(o,q,h*(.30+.14*h2(i,308)),h,k0,k1,h>.055?.5:0,h2(i,309)*6,1)}
    /* les rochers sont couverts de pointes, sauf autour du trésor ; le lustre pend de la voûte jusqu'à hauteur des yeux */
    for(const q of roc)for(let i=0;i<150;i++){surRoc(q,h2(i,511+q[6])*6.2832,.35+1.15*h2(i,521+q[6]),o,n);if(o.y<.09||!libre(o,.085))continue;const h=.03+.075*h2(i,531)*h2(i,533);v.copy(n);v.y+=.4;v.x+=.4*(h2(i,541)-.5);v.z+=.4*(h2(i,543)-.5);v.normalize();const[k0,k1]=teinte(o,h2(i,551));pointe(o,v,h*(.26+.1*h2(i,553)),h,k0,k1,h>.05?.5:0,h2(i,557)*6,1)}
    {const l=this.sl[2].p;for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26),x=l.x+Math.cos(a)*r*.17,z=l.z+Math.sin(a)*r*.17,y0=1.86,y1=l.y+.05+.36*r+.12*h2(i,561);o.set(x*.96+l.x*.04,y0,z);v.set((x-l.x)*.5,-1,(z-l.z)*.5).normalize();const[k0,k1]=teinte(V(x,1.6,z),h2(i,563));pointe(o,v,.030+.026*h2(i,567),y0-y1,k0,k1,.78,h2(i,569)*6,.85)}}
    const gc=new T3.BufferGeometry();gc.setAttribute('position',new T3.Float32BufferAttribute(A,3));gc.setAttribute('normal',new T3.Float32BufferAttribute(N,3));gc.setAttribute('color',new T3.Float32BufferAttribute(K,3));
    const cm=new T3.Mesh(gc,this.mc=matCristal());cm.frustumCulled=false;G.add(cm);this.tri=A.length/9;
    this.mt=matCristal(false,true);this.pcs=CACHES.map(a=>{const m=new T3.Mesh(new T3.BufferGeometry(),this.mt);m.frustumCulled=false;m.visible=false;G.add(m);return m});
    /* poussière dans le faisceau de la lampe */
    {const N=110,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=h2(i,411);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));const m=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{uT:U.uT,...LF,uH:Eclats.pt.material.uniforms.uH},vertexShader:`uniform float uT,uLi,uH;uniform vec3 uLt,uLd;varying float a;void main(){vec3 B=vec3(1.7,1.5,1.7),q=mod(position*B+vec3(sin(uT*.11+position.y*9.)*.12,-uT*.012*(1.+position.x),cos(uT*.09+position.x*9.)*.12),B)-vec3(.85,-.12,1.9);vec4 w=modelMatrix*vec4(q,1.);vec3 L=w.xyz-uLt;float d=length(L);a=uLi*smoothstep(.72,.97,dot(L/d,uLd))*smoothstep(.12,.35,d)*smoothstep(1.7,.6,d)*(.4+.6*fract(position.z*37.));vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;gl_PointSize=a<.02?0.:clamp(uH*.0042/max(-e.z,.1),1.5,14.);}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.82)*a*.26*smoothstep(.5,.05,r),1.);}`}));m.frustumCulled=false;m.renderOrder=20;G.add(m)}
    this.garnir()},
  neuf(){this.ouvert=false;this.coups=0;this.pris=[];this.occupe=false;this.av=null;this.L=[];LF.uLi.value=0;if(this.g)this.g.visible=false;this.garnir()},
  /* trois trésors par montée, jamais au même endroit ; le gwindel est le plus rare */
  garnir(){const al=L=>L[Math.floor(Math.random()*L.length)],T=[al(['fume','clair','chlorite']),al(['amethyste','fluorine'])];T.push(Math.random()<.34?'gwindel':al(['fume','clair','chlorite','fume'].filter(t=>t!==T[0])));const S=[0,...[1,2,3,4,5,6].sort(()=>Math.random()-.5)];T.sort(()=>Math.random()-.5);this.L=T.map((t,i)=>({t,s:S[i],u:0,la:true}));this.monter()},
  /* une montée reprise : ce qui était ouvert le reste, ce qui est dans le sac n'est plus dans le four */
  rouvrir(f){Object.assign(this,{ouvert:!!f.o,coups:f.k||0,pris:[...f.p],L:f.L.map(e=>({t:e.t,s:e.s,u:0,la:!e.f,fini:!!e.f}))});this.monter()},
  monter(){if(!this.pcs)return;gemmes();this.pcs.forEach((m,i)=>{const e=this.L.find(e=>e.s===i&&!e.fini);m.visible=!!e;if(e){const a=this.sl[i];e.m=m;m.geometry=GEMMES[e.t];m.scale.setScalar(1.3);e.p=a.p.clone();e.d=a.d.clone();e.q=Q().setFromUnitVectors(V(0,1,0),e.d);m.position.copy(e.p);m.quaternion.copy(e.q)}})},

  /* ----- Dehors : le piolet, le bouchon, l'entrée ----- */
  pres(a,r=.75){return LIEU==='roche'&&this.pret&&a.hp.distanceTo(this.cb)<r},
  /* la main libre près de la veine tient le piolet */
  arme(a){return!this.ouvert&&this.pres(a,.8)&&['grimpe','corde','sol'].includes(Jeu.etat)&&a.etat==='main'&&!a.oc},
  main(a,dt,app){if(LIEU!=='roche'||!this.pret)return false;if(this.arme(a)){a.mar=true;const r=frapperVers(a,dt,[{p:this.cb,d:V(0,0,-1),r:.42,f:v=>this.coup(v,a)}]);
      /* mais on peut toujours attraper une prise */
      return r||!(app&&((a.vs||0)<.5||!!trouver(a.pp.x,a.pp.y,a.pp.z,.15)))}
    if(this.ouvert&&this.pres(a,.42)&&['grimpe','corde'].includes(Jeu.etat)){Tente.montrer('Une cavité','serre pour entrer',this.cb.clone().add(V(0,.12,.1)));if(app&&!trouver(a.pp.x,a.pp.y,a.pp.z,.1)){this.entrer();return true}}return false},
  coup(v,a){const f=v/(Jeu.mode==='doux'?1.25:2.5);if(f<.42){S.ting(this.cb,true);if(a)hap(a,.3,30);etiquette(this.cb.clone().add(V(0,.1,.16)),'Ça sonne creux','frappe plus fort',AMBRE,1.3);return}this.coups++;S.quartz(this.cb,this.coups);if(a)hap(a,.9,90);Eclats.glace(this.cb,V(0,0,1),12,1.3);Eclats.poudre(this.cb,10,.2,.6,.8,.5);
    if(this.coups===1)etiquette(this.cb.clone().add(V(0,.1,.16)),'Du quartz !','il y a du vide derrière',EAU,1.8);if(this.coups>=3)this.ouvrir()},
  ouvrir(){this.ouvert=true;note('four');S.casse(this.cb,1);S.gemme();Eclats.plaque(this.cb.clone(),V(0,0,1),.3);Eclats.poudre(this.cb,34,.35,1,1.4,.6);for(const a of P)hap(a,1,220);etiquette(this.cb.clone().add(V(0,.16,.18)),'Un four à cristaux !',Jeu.vr?'une main dedans, et serre':'clique dedans pour entrer',EAU,4)},
  async entrer(){if(this.occupe||!this.ouvert)return;this.occupe=true;S.toile(.5);await fondu(1,.35);if(Jeu.etat==='menu'){this.occupe=false;return}this.creuser();const neuf=!this.av;this.av={x:clamp(tete.p.x,NICHE.x-.45,XR),y:clamp(rig.position.y,NICHE.y-2.1,NICHE.y-1.2)};for(const a of P){a.etat='main';a.tenu=false;a.h=null;a.tr=0;a.coin=false;a.vise=null;a.oc=null;a.force=1;a.sec=0}Jeu.el=null;
    /* une sangle passée dans la pierre fait un relais parfait : on y remonte sa corde et tout son matériel, et en ressortant on pend à elle */
    Va.relais('four',V(NICHE.x-.25,NICHE.y-.2,F(NICHE.x-.62,NICHE.y)+.08));
    Jeu.etat='four';const p=this.pt(0,0,-.72);placer(p.x,this.o.y+.94-tete.l.y,p.z,false);this.g.visible=true;this.go=1.2;note('dansfour');await fondu(0,.9);this.occupe=false;if(neuf&&Jeu.vr&&!Object.keys(collection()).length){S.gemme();Tuto.ajouter('cristaux',true)}else if(neuf){S.gemme();etiquette(this.pt(0,1.12,-1.5),'Personne n\u2019est jamais venu ici',Jeu.vr?'regarde partout, même au plafond':'clique plusieurs fois les cristaux qui scintillent',EAU,4.5)}},
  async sortir(){if(this.occupe||Jeu.etat!=='four')return;this.occupe=true;await fondu(1,.35);if(Jeu.etat!=='four'){this.occupe=false;return}Tuto.retirer('cristaux');for(const a of P){if(a.oc?.k==='tresor')this.ranger(a);a.oc=null}this.g.visible=false;falaise.g.visible=true;LF.uLi.value=0;for(const a of P)for(const m of a.mains)m.visible=false;Jeu.etat='corde';Jeu.el=null;resetPieds();placer(this.av.x,this.av.y,F(this.av.x,this.av.y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(tete.p.x+b.k*.14,rig.position.y,tete.p.z-.2);for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3));await fondu(0,.6);this.occupe=false;etiquette(tete.p.clone().add(V(0,-.05,-.5)),'Tu pends à ta sangle',Jeu.vr?'joystick gauche vers le bas pour descendre':'flèche du bas pour descendre',EAU,3.4)},

  /* ----- Dedans : faire tourner un cristal jusqu'à ce qu'il vienne ----- */
  mainDedans(a,dt,app,par){const l=this.loc(a.hp,tv);if(l.z>-.42&&Math.hypot(l.x/.6,(l.y-.93)/.62)<1){{const n=3-this.pris.length;Tente.montrer('Sortir',n?`il reste ${n} crista${n>1?'ux':'l'} à prendre`:'serre pour ressortir',this.pt(0,1.0,-.2))}if(app){this.sortir()}return true}
    let b=null,bd=.19;for(const e of this.L){if(!e.la||e.a)continue;const d=this.pt(e.p.x+e.d.x*.07,e.p.y+e.d.y*.07,e.p.z+e.d.z*.07,t0).distanceTo(a.hp);if(d<bd){bd=d;b=e}}if(b!==a.pc2){a.pc2=b;if(b)hap(a,.25,25)}if(!b)return app;
    Tente.montrer(TRESORS[b.t].nom,'serre, puis tourne ton poignet',this.pt(b.p.x+b.d.x*.1,b.p.y+b.d.y*.1+.02,b.p.z+b.d.z*.1));if(app){b.a=a;a.oc={k:'tresor',par,t:0,e:b,q0:a.hq.clone(),p0:a.hp.clone(),q1:a.hq.clone()};S.prise(a.hp,.6);hap(a,.4,40)}return true},
  tresor(a,o,dt,rel){const e=o.e;
    if(!o.libre){tmpQ.copy(o.q0).invert().multiply(a.hq);const w=2*Math.acos(clamp(Math.abs(tmpQ.w)));o.q0.copy(a.hq);{const d=a.hp.distanceTo(o.p1||(o.p1=a.hp.clone()));o.p1.copy(a.hp);if(w<.6&&d<.2)e.u+=(w+Math.min(.05,d)*3.2)/(facile()?2.6:hard()?6:4.4)}if((o.s=(o.s||0)-w)<0&&w>.004){o.s=.16;S.gratte(a.hp,e.u);hap(a,.18+.5*clamp(e.u),22);Eclats.poudre(a.hp,1,.02,.15,.4,.3)}
      if(e.u>=1){o.libre=true;e.la=false;S.gemme();hap(a,.9,160);const n=TRESORS[e.t],d=collection()[e.t];etiquette(a.hp.clone().add(V(0,.2,0)),n.nom,d?n.mot:`nouveau ! ${n.mot}`,EAU,4.2)}
      else if(a.hp.distanceTo(o.p0)>.11&&!o.dit){o.dit=true;etiquette(a.hp.clone().add(V(0,.17,0)),'Tourne ton poignet','comme pour dévisser une ampoule',AMBRE,2)}
      else if(a.hp.distanceTo(o.p0)>.34){e.a=null;a.oc=null;S.clic();return true}
      if(rel){e.a=null;a.oc=null}return true}
    if(rel){this.ranger(a);return true}return true},
  ranger(a){const e=a.oc?.e;a.oc=null;if(!e||e.la){if(e)e.a=null;return}e.a=null;e.fini=true;if(e.m)e.m.visible=false;this.pris.push(e.t);const c=collection();c[e.t]=(c[e.t]||0)+1;memo.ecrire({cristaux:c});note('cristal');S.gemme();hap(a,.5,80);etiquette(a.hp.clone().add(V(0,.14,0)),'Dans ton sac',this.pris.length<3?`${this.pris.length} trouvé${this.pris.length>1?'s':''}, il en reste ${3-this.pris.length}`:'tu as tout trouvé',EAU,2.4)},
  /* on avance accroupi, au joystick gauche ; et la tête ne traverse pas la roche */
  bouger(sx,sy,dt){const w=tv.set(sx,0,sy).applyAxisAngle(HAUTY,Math.atan2(-tete.f.x,-tete.f.z)).multiplyScalar(.75*dt);rig.position.x+=w.x;rig.position.z+=w.z;note('rampe',w.length())},
  borner(){const x=tete.p.x-this.o.x,z=tete.p.z-this.o.z,e=Math.hypot(x/.68,(z+1.02)/.66);if(e>1){const k=1/e,dx=x*k-x,dz=(z+1.02)*k-(z+1.02);rig.position.x+=dx;rig.position.z+=dz}},
  vie(dt){this.borner();for(const a of P){if(Jeu.vr){a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.mapM);Sac.main(a,dt)}else{pb.set(a.k*.27,-.42,-.5).applyQuaternion(tete.w).add(tete.p);const k=1-Math.exp(-9*dt);a.hp.lerp(pb,k);a.hq.slerp(qb.copy(tete.w).multiply(rq[a.i]),k)}a.p.copy(a.hp);a.q.copy(a.hq);imageMain(a,dt,Jeu.vr&&(a.oc||a.b.serre||a.b.gach)?1:0)}},
  maj(dt){if(this.vt?.visible)this.vg.forEach((q,i)=>q.rotation.y=now*.35+i);const on=LIEU==='roche'&&Jeu.etat!=='menu',d=Jeu.etat==='four';if(on&&!this.pret&&CARTE.H)this.faire(),this.garnir();if(!this.pret)return;const pr=on&&!d;this.m[0].visible=pr&&this.coups<2&&!this.ouvert;this.m[1].visible=pr&&!this.ouvert;this.m[2].visible=pr;this.n.visible=pr&&this.ouvert;if(this.g)this.g.visible=d;if(falaise.g)falaise.g.visible=LIEU==='roche'&&!d;
    LF.uLi.value=damp(LF.uLi.value,d?1.75:0,d?2.2:9,dt);if(!d)return;LF.uLt.value.copy(tete.p).add(tv.set(0,.09,0));LF.uLd.value.copy(tete.f).add(V(0,-.12,0)).normalize();this.pt(0,.93,-.1,LF.uTr.value);LF.uCl.value=(.25+.75*U.uJ.value)*(1-.7*U.uO.value);
    this.mt.uniforms.uEc.value=.34+.30*Math.sin(now*2.6);
    for(const e of this.L){if(!e.m||e.fini)continue;const a=e.a,m=e.m;if(a&&a.oc?.libre){m.position.copy(this.loc(a.hp,tv));m.quaternion.copy(Sac.qObj(a,tmpQ));m.position.add(t1.set(0,.03,-.015).applyQuaternion(m.quaternion))}else{m.position.copy(e.p).addScaledVector(e.d,.02*clamp(e.u));m.quaternion.copy(e.q);if(e.u>0){const j=.1*clamp(e.u)*Math.sin(e.u*16);m.quaternion.multiply(tmpQ.setFromAxisAngle(V(1,0,.4).normalize(),j))}}}
    if((this.ec=(this.ec||0)-dt)<0){this.ec=rnd(.5,1.3);const L=this.L.filter(e=>e.la&&!e.a&&e.p);if(L.length){const e=L[Math.floor(Math.random()*L.length)],p=this.pt(e.p.x+e.d.x*rnd(.05,.15)+rnd(-.02,.02),e.p.y+e.d.y*rnd(.05,.15),e.p.z+e.d.z*rnd(.05,.15)+rnd(-.02,.02));Eclats.pt1(p,V(0,0,0),.45,.011,[3,2.9,3],1,0);Eclats.pt1(p,V(0,0,0),.3,.028,[1.2,1.15,1.4],.5,0)}}
    if((this.go-=dt)<0){this.go=rnd(1.4,5);const p=this.pt(rnd(-.7,.7),.1,rnd(-1.9,-.8));S.goutte(p)}},
  /* ----- Au sommet : la collection posée sur un cairn. Les places vides donnent envie d'y retourner ----- */
  vitrine(on,so){if(!on){if(this.vt)this.vt.visible=false;return}const c=collection(),N=Object.keys(TRESORS),n=N.filter(t=>c[t]).length;if(!n)return;gemmes();
    if(!this.vt){const G=this.vt=new T3.Group(),L=[],do_=new T3.DodecahedronGeometry(1,0);let y=0;for(let i=0;i<8;i++){const r=.23-.018*i,h=.095-.004*i;L.push([do_,[0x6b625c,0x7d7068,0x5c5552][i%3],M4([.03*(h2(i,1)-.5),y+h*.55,.03*(h2(i,2)-.5)],[.12*(h2(i,3)-.5),h2(i,4)*6,.12*(h2(i,5)-.5)],[r,h*.72,r*.86])]);y+=h}
      L.push([new T3.BoxGeometry(.80,.045,.25),0x74685f,M4([0,y+.03,0],[0,.02,0])],[new T3.BoxGeometry(.74,.02,.21),0x887a6f,M4([0,y+.058,0],[0,-.01,0])]);this.vy=y+.068;for(let i=0;i<6;i++)L.push([new T3.CylinderGeometry(.03,.034,.006,14),0x3b3430,M4([-.305+i*.122,this.vy,0])]);
      const m=new T3.Mesh(fusion(L),matDecor());m.frustumCulled=false;G.add(m);const mc=matCristal(true);this.vg=N.map((t,i)=>{const q=new T3.Mesh(GEMMES[t],mc);q.frustumCulled=false;q.position.set(-.305+i*.122,this.vy+.012,0);q.scale.setScalar(.92);G.add(q);return q});
      this.vp=panneau(760,120,.42,.066,G);this.vp.m.position.set(0,this.vy+.27,-.05);sc.add(G)}
    this.vt.visible=true;this.vg.forEach((q,i)=>q.visible=!!c[N[i]]);this.vp.d((g,w,h)=>{fond(g,w,h);tx(g,n<6?`Ta collection : ${n} sur 6`:'Collection complète !',w/2,h/2+2,66,n<6?CLAIR:AMBRE,800,'center',w-40)});this.vt.position.set(so.x-.72,HAUT+.62,-1.75+so.z+.62);this.vt.rotation.y=2.55},
  ligne(){const n=this.pris.length,t=Object.keys(collection()).length;return n?this.pris.map(t=>TRESORS[t].nom).join(', ')+(n<3?`, il en restait ${3-n}`:''):this.av?'aucun ramassé, il en restait 3':t?'aucun cette fois':'aucun, et pourtant\u2026'},
  /* souris */
  clic(e){if(Jeu.etat==='four'){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(v2,cam);let b=null,bd=.16;for(const q of this.L){if(!q.la||q.fini)continue;const d=ray.ray.distanceToPoint(this.pt(q.p.x+q.d.x*.07,q.p.y+q.d.y*.07,q.p.z+q.d.z*.07));if(d<bd){bd=d;b=q}}if(b){b.u+=.36;S.gratte(this.pt(b.p.x,b.p.y,b.p.z),b.u);if(b.u>=1){b.la=false;const n=TRESORS[b.t];etiquette(tete.p.clone().add(tv.copy(tete.f).multiplyScalar(.9)),n.nom,collection()[b.t]?n.mot:`nouveau ! ${n.mot}`,EAU,4);P[1].oc={k:'tresor',e:b,libre:true};this.ranger(P[1])}}return true}
    if(LIEU!=='roche'||!this.pret||!['grimpe','corde'].includes(Jeu.etat)||tete.p.distanceTo(this.cb)>1.5)return false;tv.copy(this.cb).project(cam);if(tv.z>1||Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY)>innerHeight*.11)return false;this.ouvert?this.entrer():this.coup(3.2,null);return true}};
const collection=()=>({...(memo.lire().cristaux||{})});
Object.assign(S,{
  quartz(p,k){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.06,1.1,2600,1);this.to(o,t,.2,.5,150-20*k,60);for(const[f,v]of[[1870,.2],[3140,.16],[4820,.12],[7300,.06]])this.to(o,t+.004,.5,v,f*rnd(.97,1.03))},
  gemme(){if(!this.x)return;const o=this.ou(null),t=this.x.currentTime;[1046,1318,1568,2093,2637].forEach((f,i)=>{this.to(o,t+i*.075,1.3,.085,f,null,'sine',.01);this.to(o,t+i*.075,.8,.03,f*2.76,null,'sine',.004)})},
  gratte(p,k){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.09,.22,2100+1300*k+rnd(500),2.4);if(Math.random()<.3)this.to(o,t,.12,.05,3200+rnd(1500))},
  goutte(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.to(o,t,.07,.16,1500+rnd(500),620);this.to(o,t+.05,.2,.05,900,1500)}});
