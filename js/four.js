/* ===================== Les fours à cristaux =====================
   Quatre poches se cachent dans la falaise, une par couleur (voir voies.js). Dehors, rien ne dépasse : une veine du minéral court dans la pierre,
   s'écarte, puis se referme. C'est au milieu, là où elle s'ouvre, qu'il faut frapper. Trois coups de piolet, le bouchon saute, et on se glisse dedans.
   Dedans, tous les cristaux sont de la même couleur. Ils ne s'arrachent pas : on les fait tourner doucement jusqu'à ce qu'ils viennent.
   Repère de la cavité : l'origine est au milieu du sol, sous l'ouverture ; z négatif = vers le fond. */
/* c0 : le minéral dans l'ombre, c : sa pointe claire. k0, k1 : les mêmes pour les cristaux de la cavité, quand ils doivent être plus transparents. sol : l'argile au fond */
const TRESORS={
  blanc:{nom:'Cristal de roche',court:'blanc',c0:[.13,.15,.19],c:[.80,.88,.97],k0:[.05,.06,.09],k1:[.41,.46,.54],sol:[.10,.10,.115],mot:'pas une bulle dedans'},
  violet:{nom:'Améthyste',court:'violet',c0:[.075,.020,.15],c:[.56,.27,.92],sol:[.085,.060,.115],mot:'rarissime dans les Alpes'},
  vert:{nom:'Quartz à chlorite',court:'vert',c0:[.020,.075,.032],c:[.28,.74,.40],sol:[.062,.115,.058],mot:'un jardin vert dans la pierre'},
  dore:{nom:'Citrine',court:'doré',c0:[.13,.052,.008],c:[1.0,.66,.16],sol:[.135,.095,.045],mot:'du soleil resté dans la pierre'}};
/* trois façons de pousser : une grande pointe, tout un bouquet, deux jumeaux en V */
const POUSSES=['une pointe parfaite','tout un bouquet','des jumeaux, une vraie rareté'];
/* la couleur de la poche où l'on se trouve : tous les cristaux de la cavité la partagent */
const TEI={uC0:{value:new T3.Color()},uC1:{value:new T3.Color()},uSo:{value:new T3.Color()}},
  /* vue de dehors, la cavité ne se montre qu'à travers le trou : uPo = son milieu et le plan de l'ouverture. La lampe a sa propre force */
  LUCARNE={uPo:{value:V()},uLi:{value:0}},parLeTrou=`{vec3 d=vW-cameraPosition;float t=(uPo.z-cameraPosition.z)/d.z;vec2 q=(cameraPosition.xy+d.xy*t-uPo.xy)/vec2(.50,.56);if(t<0.||t>1.||dot(q,q)>1.)discard;}`,
  enCouleur=(u,t)=>{const c=TRESORS[t];u.uC0.value.setRGB(...(u.uSo&&c.k0||c.c0));u.uC1.value.setRGB(...(u.uSo&&c.k1||c.c));u.uSo?.value.setRGB(...c.sol)};
const matCristal=(dehors,tresor,poche,porte)=>new T3.ShaderMaterial({vertexColors:true,defines:{...(dehors?{DEHORS:1}:{}),...(tresor?{TRESOR:1}:{}),...(poche?{POCHE:1}:{}),...(porte?{LUCARNE:1}:{})},uniforms:{...U,...LF,...TEI,uEc:{value:0},...(porte?LUCARNE:{})},
  vertexShader:`varying vec3 vW,vN,vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uLt,uLd,uTr,uC0,uC1;uniform float uLi,uCl,uEc;varying vec3 vW,vN,vC;
  #ifdef LUCARNE
  uniform vec3 uPo;
  #endif
  #ifdef POCHE
  /* cristaux de la cavité : du pied sombre (0) à la pointe claire (1), plus ou moins vifs, quelques-uns plus pâles. Toujours la même couleur */
  #define KC kc
  #else
  #define KC vC
  #endif
  void main(){
    #ifdef LUCARNE
    ${parLeTrou}
    #endif
    vec3 kc=mix(uC0*.42,mix(uC1,mix(uC1,vec3(1.),.38)*.92,vC.b),vC.r)*vC.g;vec3 N=normalize(vN),W=normalize(cameraPosition-vW),L=uLt-vW;float d=dot(L,L);L/=sqrt(d+1e-5);
    float at=uLi*smoothstep(.50,.93,dot(-L,uLd))/(1.+d*.42),nv=max(dot(N,W),0.),fr=pow(1.-nv,3.);
    /* on voit dans la masse : voiles et givres suivent le rayon réfracté, ils glissent quand on bouge la tête */
    vec3 r=refract(-W,N,.66);float v=texture2D(uN,(vW.xy+r.xy*.13+vW.z*.7)*2.9).r,g=texture2D(uN,(vW.zy+r.zy*.2+vW.x*.4)*4.7).g;
    vec3 H=normalize(L+W);float nl=max(dot(N,L),0.);vec3 c=KC*nl*nl*at*1.1;c+=KC*mix(KC,vec3(1.),.12)*(.05+1.15*smoothstep(.42,.70,v+(nl-.5)*.25))*at*1.25;c+=mix(KC,vec3(1.),.6)*g*.30*at;
    c+=mix(KC,vec3(1.,.97,.92),.72)*(pow(max(dot(N,H),0.),26.)*1.5+pow(max(dot(N,H),0.),220.)*7.)*at;c+=mix(KC,vec3(1.),.35)*fr*at*.55;
    #ifdef DEHORS
    vec3 R=reflect(-W,N),so=soleil()*smoothstep(-.7,.7,vW.y-uL);c+=KC*(mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ)*.75+so*max(dot(N,uS),0.)*.6)+cielB(R)*(.12+.75*fr)+so*pow(max(dot(R,uS),0.),40.)*2.4+KC*so*.5*smoothstep(.45,.7,v);
    #else
    {vec3 T=uTr-vW;float e=dot(T,T);T/=sqrt(e);c+=mix(KC,vec3(.6,.75,1.),.4)*uCl*(max(dot(N,T),0.)*.8+pow(max(dot(reflect(-W,N),T),0.),24.)*2.)/(1.+e*1.1);}
    #endif
    #ifdef TRESOR
    c+=mix(KC,vec3(1.),.22)*uEc*(.30+1.3*fr+.6*v);                       /* ceux qu'on peut détacher luisent de l'intérieur */
    #endif
    gl_FragColor=vec4(fin(c),1.);
    #include <colorspace_fragment>
    }`});
const matGrotte=porte=>new T3.ShaderMaterial({side:T3.BackSide,vertexColors:true,defines:porte?{LUCARNE:1}:{},uniforms:{...U,...LF,uSo:TEI.uSo,...(porte?LUCARNE:{})},
  vertexShader:`uniform vec3 uSo;varying vec3 vW,vN,vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=-normalize(mat3(modelMatrix)*normal);vC=mix(color,uSo,smoothstep(.35,.02,position.y)*step(position.z,-.05)*.85);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uLt,uLd,uTr;uniform float uLi,uCl;varying vec3 vW,vN,vC;
  #ifdef LUCARNE
  uniform vec3 uPo;
  #endif
  void main(){
    #ifdef LUCARNE
    ${parLeTrou}
    #endif
    vec3 N=normalize(vN),L=uLt-vW,W=normalize(cameraPosition-vW);float d=dot(L,L);L/=sqrt(d);
    vec3 q=abs(N);q*=q;q*=q;q/=q.x+q.y+q.z;vec3 P=vW*.62;
    vec4 t=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;P=vW*2.1+.3;vec4 t2=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;
    float a=t.r,b=t2.r,k=a*.6+b*.4;vec3 c=vC*mix(vec3(.50,.52,.64),vec3(1.),smoothstep(.45,.475,k));c=mix(c,vC*1.4+.005,smoothstep(.57,.59,k));
    /* filets de quartz blanc */
    float ve=smoothstep(.020,.004,abs(a-.52+(b-.5)*.16))*smoothstep(.50,.66,t2.b);c=mix(c,vec3(.30,.29,.32),ve*.55);
    float at=uLi*(.035+.965*smoothstep(.60,.97,dot(-L,uLd)))/(1.+d*.5),l=max(dot(N,L),0.);vec3 e=c*(.22+.78*(smoothstep(.02,.1,l+(b-.5)*.2)*.5+smoothstep(.42,.5,l+(b-.5)*.2)*.5))*at*1.3*vec3(1.,.93,.82);
    float mo=smoothstep(.55,.62,a);e+=mo*pow(max(dot(N,normalize(L+W)),0.),34.)*at*.35;                                  /* parois mouillées */
    {vec3 T=uTr-vW;float q=dot(T,T);T/=sqrt(q);e+=c*vec3(.55,.72,1.)*uCl*(.15+.85*max(dot(N,T),0.))*2.2/(1.+q*1.5);}
    e*=1.-.75*smoothstep(.34,.56,t.g);e+=ve*pow(max(dot(N,normalize(L+W)),0.),60.)*at*1.5*step(.5,fract(sin(dot(floor(vW.xy*90.),vec2(12.99,78.23)))*43758.5))*smoothstep(.62,.12,length(fract(vW.xy*90.)-.5)*1.4);gl_FragColor=vec4(fin(e),1.);
    #include <colorspace_fragment>
    }`});

/* la veine, dehors : les cristaux y ont poussé des deux bords vers le milieu, comme les dents d'un peigne. Un filet d'encre au bord : on ne la prend pas pour de la neige. uFe : fêlures, de 0 à 1 */
const matVeine=t=>{const u={...U,uC0:{value:new T3.Color()},uC1:{value:new T3.Color()},uFe:{value:0}};enCouleur(u,t);return new T3.ShaderMaterial({uniforms:u,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,
  vertexShader:GL+`attribute vec3 aS;varying vec3 vW,vN,vS;varying vec4 vF;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normal;vS=aS;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;w.xyz-=d*(.002+.030*clamp((l-2.2)*.35,0.,1.));vW=w.xyz;vF=vec4(brumeB(d),1.-exp(-l*.0011-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uC0,uC1;uniform float uFe;varying vec3 vW,vN,vS;varying vec4 vF;void main(){vec3 N=normalize(vN),V=cameraPosition-vW;float ds=length(V);V/=ds;
    float n=texture2D(uN,vS.xy*2.7+.1).r,m=texture2D(uN,vS.xy*9.3+.4).r,w=vS.z,cote=sign(vS.y),d=w-abs(vS.y)-(n-.42)*min(.030,w*.8)-(m-.5)*min(.007,w*.5);if(d<0.)discard;
    float p=clamp(d/w,0.,1.),gros=smoothstep(.022,.055,w),x=vS.x*31.+cote*2.7+(n-.5)*2.2,i=floor(x),h=fract(sin(i*12.9898+cote*4.13)*43758.5453),f=fract(x)-.5,lo=(.38+.60*h)*(1.-abs(f)*1.45),dent=smoothstep(lo+.03,lo-.03,p),pl=f<0.?1.:-1.;
    vec3 k=mix(uC0*1.25,uC1,(.42+.50*clamp(p/max(lo,.08),0.,1.))*mix(1.,pl>0.?1.12:.66,.9*gros));k=mix(uC0*(.75+.5*m),k,mix(1.,dent,gros));/* mince, la veine est laiteuse, à peine teintée ; la couleur se concentre là où elle s'écarte */
    k=mix(mix(vec3(dot(k,vec3(.36,.40,.24)))*1.05,k,.42),k,smoothstep(.012,.075,w));k*=.80+.42*m;k*=mix(.10,1.,smoothstep(.0008,.0050,d));
    vec3 M=normalize(N+gros*dent*vec3(pl*.42,(h-.5)*.6,0.));float l=dot(M,uS),q=texture2D(uN,vW.xz*.21+vW.y*.17).r,b=smoothstep(.0,.06,l+(q-.5)*.2)*.55+smoothstep(.40,.50,l+(q-.5)*.2)*.45,o=smoothstep(-.7,.7,vW.y-uL+(q-.5)*1.4);
    vec3 amb=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.),uJ),M.y*.5+.5),so=soleil()*o;vec3 c=k*(amb*1.25+so*b*.95);
    vec3 R=reflect(-V,M);float fr=pow(1.-max(dot(M,V),0.),3.);c+=(cielB(R)*(.05+.35*fr)+so*pow(max(dot(R,uS),0.),36.)*1.3)*gros*dent;
    /* éclats : chaque grain renvoie la lumière sous un seul angle, il s'allume et s'éteint quand on bouge la tête */
    {vec3 g=floor(vW*62.),z=abs(fract(vW*62.)-.5);float et=max(0.,1.-2.05*(z.x+z.y+5.*min(z.x,z.y))),e=fract(sin(dot(g,vec3(12.99,78.23,37.72)))*43758.5);vec3 a=normalize(vec3(e,fract(e*57.),fract(e*131.))-.5);c+=mix(uC1,vec3(1.),.45)*step(.60,e)*et*et*pow(max(dot(a,V),0.),14.)*8.*(.35+.65*uJ);}
    /* fêlures en étoile autour du point frappé */
    if(uFe>.01){float r=length(vS.xy),a=atan(vS.y,vS.x),z=0.;for(int j=0;j<9;j++){float J=float(j),hh=fract(sin(J*91.7)*437.5),A=J*.698+hh*.5+.22*sin(r*34.+J*3.)+.12*sin(r*90.+J),D=a-A;D=atan(sin(D),cos(D));z=max(z,step(abs(D),1.2)*smoothstep(.0042,.0012,abs(sin(D))*r)*step(r,uFe*(.14+.20*hh)));}
      z=max(z,smoothstep(.0045,.0015,abs(r-.055-.012*sin(a*5.)))*step(.45,uFe)*step(.2,fract(a*1.7)));c=mix(c,uC0*.12,z*.92);c=mix(c,mix(uC1,vec3(.85,.88,.92),.6)*(amb+so*b),smoothstep(.055*uFe,.0,r-(m-.5)*.03)*.85);}
    c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
    #include <colorspace_fragment>
    }`})};

/* ----- Formes ----- */
/* un cristal de quartz : prisme à six faces, pointe à six pans, facettes nettes. tor : torsion (gwindel) */
function geoQuartz(r,h,o={}){const{pointe=1.15,ec=.85,tor=0,n=1}=o,P=[],c=6,ring=(y,s,t)=>[...Array(c)].map((_,i)=>{const a=i/c*Math.PI*2+t;return[Math.cos(a)*r*s,y,Math.sin(a)*r*s*ec]}),hp=h-r*pointe,R=[];for(let k=0;k<=n;k++)R.push(ring(hp*k/n,1-.1*k/n,tor*k/n));
  for(let k=0;k<n;k++)for(let i=0;i<c;i++){const j=(i+1)%c,a=R[k][i],b=R[k][j],d=R[k+1][i],e=R[k+1][j];P.push(a,d,b,b,d,e)}const s=[r*.12,h,r*.06];for(let i=0;i<c;i++)P.push(R[n][i],s,R[n][(i+1)%c]);
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P.flat(),3));g.computeVertexNormals();return g}
const teinter3=(L)=>{const g=fusion(L.map(([g,c,m])=>[g,0xffffff,m])),C=g.attributes.color;let o=0;for(const[q,c]of L){const n=(q.index?q.index.count:q.attributes.position.count);for(let i=0;i<n;i++)C.setXYZ(o++,...c)}return g};
const GEMMES={};
/* les cristaux à emporter : trois formes par couleur */
function gemmes(){if(GEMMES.blanc0)return GEMMES;const q=(c,f)=>c.map(v=>v*f),gr=[.23,.20,.18],caillou=(s,p=[0,0,0])=>[new T3.DodecahedronGeometry(1,0),gr,M4(p,[.4,.7,.2],s)];
  for(const t in TRESORS){const c=TRESORS[t].c;
    GEMMES[t+0]=teinter3([[geoQuartz(.024,.158,{pointe:1.35}),c],[geoQuartz(.014,.078),q(c,.82),M4([.027,0,.005],[0,.4,-.36])],[geoQuartz(.010,.052),q(c,1.08),M4([-.024,0,.010],[.2,0,.5])],[geoQuartz(.008,.036),q(c,.9),M4([.004,0,.024],[.6,0,.05])],caillou([.032,.015,.026])]);
    {const L=[caillou([.048,.018,.040])];for(let i=0;i<13;i++){const a=i*2.4,r=.007+.032*Math.sqrt(i/13);L.push([geoQuartz(.0100+.006*h2(i,2),(.046+.040*h2(i,5))*(1.15-r*8),{pointe:1.5}),q(c,.72+.5*h2(i,8)),M4([Math.cos(a)*r,.008,Math.sin(a)*r*.8],[Math.sin(a)*r*13,0,-Math.cos(a)*r*13])])}GEMMES[t+1]=teinter3(L)}
    GEMMES[t+2]=teinter3([[geoQuartz(.021,.128,{ec:.46,pointe:1.1}),c,M4([.003,0,0],[0,0,-.737])],[geoQuartz(.021,.124,{ec:.46,pointe:1.1}),q(c,.88),M4([-.003,0,.001],[0,0,.737])],[geoQuartz(.009,.045),q(c,1.06),M4([.002,0,.014],[.35,0,.05])],caillou([.036,.015,.026])])}
  return GEMMES}

/* où peuvent se cacher les trésors. Tous à portée de bras, assis compris : deux sur des rochers tombés de la voûte, un au bout d'un lustre d'améthystes, les autres sur les parois (angle, inclinaison) */
const CACHES=[{r:[.36,.08,-1.34,.33,.40,.30]},{r:[-.60,.02,-1.02,.29,.36,.27]},{l:[-.22,1.27,-1.30]},{t:4.45,f:1.42},{t:1.72,f:1.36},{t:3.85,f:1.62},{t:2.42,f:1.55}];
const Four={T:FOURS,a:FOURS[0]||{},pret:false,occupe:false,go:0,
  /* la cavité est la même forme pour toutes les poches, retournée une fois sur deux */
  pt(x,y,z,o=V()){return o.set(x*this.a.mx,y,z).add(this.o)},loc(p,o=V()){o.copy(p).sub(this.o);o.x*=this.a.mx;return o},
  /* ----- Avant de bâtir la paroi ----- pour chaque poche : la carte de son trou (E, 1 au bord), les hauteurs pleines et creusées, et le bouchon, un morceau de paroi intact posé par-dessus */
  region(f,A){const c=CARTE,w=c.nx+1,{i0,j0,n,m}=f.R;let k=0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++,k++)c.H[(j0+j)*w+i0+i]=A[k]},
  preparer(){const c=CARTE,w=c.nx+1;for(const f of[...this.T,GROTTE]){const i0=Math.floor((f.x-.62-c.x0)/CEL/2)*2,j0=Math.floor((f.y-.68-c.y0)/CEL/2)*2,n=22,m=24,N=(n+1)*(m+1);f.R={i0,j0,n,m};f.H0=new Float32Array(N);f.H1=new Float32Array(N);f.E=new Float32Array(N);let k=0,zr=-9,zm=9;
      for(let a=0;a<6.28;a+=.35){zr=Math.max(zr,reliefRoche(f.x+Math.cos(a)*f.rx*1.15,f.y+Math.sin(a)*f.ry*1.15));zm=Math.min(zm,reliefRoche(f.x+Math.cos(a)*f.rx*.95,f.y+Math.sin(a)*f.ry*.95))}
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++,k++){const x=c.x0+(i0+i)*CEL,y=c.y0+(j0+j)*CEL,e=Math.hypot((x-f.x)/f.rx,(y-f.y)/f.ry)+.12*(n2(x*7,y*7)-.5);f.E[k]=e;f.H0[k]=c.H[(j0+j)*w+i0+i];f.H1[k]=f.H0[k]-.75*ss(1.1,.86,e)}
      /* zr : la pierre la plus avancée autour du trou ; zf : le fond de l'entonnoir, où commence la cavité */
      f.zr=zr;f.zc=reliefRoche(f.x,f.y);f.zf=zm-.24;f.cb=V(f.x,f.y,f.zc);f.o=V(f.x-.12*f.mx,f.y-.93,f.zf-.02);
      if(f!==GROTTE)f.gB=falaise.coudre([falaise.morceau(i0,j0,n,m,1,true)]);if(f!==GROTTE)f.gV=this.veiner(f)}},
  /* un point sur le bord du trou, à l'angle a : e = 1.1 au ras de la paroi, .86 au fond de l'entonnoir */
  bordure(f,a,e,o){const R=f.R,x=Math.cos(a)*f.rx*e,y=Math.sin(a)*f.ry*e,u=(f.x+x-CARTE.x0)/CEL-R.i0,v=(f.y+y-CARTE.y0)/CEL-R.j0,i=u|0,j=v|0,w=R.n+1,b=u-i,d=v-j,k=j*w+i,z=(f.H0[k]*(1-b)+f.H0[k+1]*b)*(1-d)+(f.H0[k+w]*(1-b)+f.H0[k+w+1]*b)*d;return o.set(x,y,lerp(z,f.zf,ss(1.1,.86,e))-f.zr)},
  /* un ruban posé sur la pierre : étroit, il s'ouvre en amande au milieu, puis se referme. Deux jeux de triangles : hors du bouchon, et dessus */
  veiner(f){const C=new T3.CatmullRomCurve3(f.pts.map(([x,y])=>V(x,y,0)),false,'centripetal'),l=C.getLength(),n=Math.round(l/.026),Q=C.getSpacedPoints(n),K=10,P=[],N=[],S=[],I=[[],[]],v=V(),g=FOURS.indexOf(f)*13;let sc=0,bd=9;Q.forEach((q,i)=>{const d=Math.hypot(q.x-f.x,q.y-f.y);if(d<bd){bd=d;sc=i/n*l}});
    Q.forEach((q,i)=>{const s=i/n*l,a=Q[Math.max(0,i-1)],b=Q[Math.min(n,i+1)],d=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d,u=s-sc,w=.003+(.008+.013*n2(s*6+g,f.y))*ss(0,.3,s)*ss(0,.3,l-s)+(.140+.04*n2(s*7,g+5))*Math.exp(-((u/.215)**2))+.022*Math.exp(-((u/.5)**2));
      for(let k=0;k<=K;k++){const t=k/K*2-1,x=q.x+nx*w*t,y=q.y+ny*w*t,z=Math.max(reliefRoche(x,y),(reliefRoche(x-.03,y)+reliefRoche(x+.03,y)+reliefRoche(x,y-.03)+reliefRoche(x,y+.03))/4);P.push(x,y,z+.005+.011*(1-t*t)*Math.min(1,w/.1));normale(x,y,.045,v);N.push(v.x,v.y,v.z);S.push(u,t*w,w)}});
    for(let i=0;i<n;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+1,c=a+K+1,d=c+1,x=(P[a*3]+P[d*3])/2,y=(P[a*3+1]+P[d*3+1])/2;I[Math.hypot((x-f.x)/f.rx,(y-f.y)/f.ry)<1.0?1:0].push(a,c,b,b,c,d)}
    const G=I.map(q=>{const e=new T3.BufferGeometry();e.setAttribute('position',f.vP??=new T3.Float32BufferAttribute(P,3));e.setAttribute('normal',f.vN??=new T3.Float32BufferAttribute(N,3));e.setAttribute('aS',f.vS??=new T3.Float32BufferAttribute(S,3));e.setIndex(q);return e});return G},
  faire(){if(this.pret||!CARTE.H||!this.T.length||!this.T[0].gB)return;this.pret=true;const mB=this.mat=matRoche();mB.defines.HAUTE=1;Object.assign(mB,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    this.mats={g:[matGrotte(),matGrotte(true)],c:[matCristal(false,false,true),matCristal(false,false,true,true)],t:[matCristal(false,true),matCristal(false,true,false,true),matCristal(false,true)]};this.mats.t[2].uniforms.uEc.value=.07;
    for(const f of this.T){const c=TRESORS[f.id].c,mv=f.mV=matVeine(f.id),mesh=(g,m)=>{const e=new T3.Mesh(g,m);e.visible=false;g.computeBoundingSphere();sc.add(e);return e};f.mB=mesh(f.gB,mB);f.v0=mesh(f.gV[0],mv);f.v1=mesh(f.gV[1],mv);/* du plus proche au plus lointain : la veine, le bouchon, puis la paroi. Rien n'est peint deux fois */f.mB.renderOrder=-10;f.v0.renderOrder=f.v1.renderOrder=-11;
      /* une fois ouvert : des cristaux brisés par paquets sur le bord du trou, et le noir derrière tant que la cavité n'est pas taillée */
      const L=[],q=FOURS.indexOf(f)*31,pose=(a,e,o)=>this.bordure(f,a,e,o),o=V(),n=V(),t=V();
      /* chaque paquet : un grand cristal, et des petits serrés autour, plantés dans la pierre de l'entonnoir */
      for(let p=0;p<9;p++){const a0=p*.698+q*.7+.42*(h2(p,3+q)-.5),e0=.875+.075*h2(p,6+q),s=.6+.75*h2(p,41+q);for(let i=0;i<9;i++){const g=i?.30+.45*h2(i+p*9,2):1,a=a0+(i?.20*s*(h2(i+p*9,4+q)-.5):0),e=clamp(e0+(i?.12*(h2(i+p*9,7)-.5):0),.865,1.0),h=.085*s*g;pose(a,e,o);n.set(-Math.cos(a),-Math.sin(a),.55).normalize();n.x+=.75*(h2(i+p*9,8)-.5);n.y+=.75*(h2(i+p*9,9)-.5);n.z+=.5*(h2(i+p*9,10)-.3);n.normalize();const k=.55+.6*h2(i+p*9,12);L.push([geoQuartz(h*(.15+.07*h2(i,1)),h*1.2,{pointe:1.5}),c.map(v=>v*k),new T3.Matrix4().compose(o.addScaledVector(n,-.012),Q().setFromUnitVectors(HAUTY,n),V(1,1,1))])}}
      f.mR=mesh(teinter3(L),matCristal(true));f.mR.position.set(f.x,f.y,f.zr);
      f.mN=new T3.Mesh(new T3.CircleGeometry(f.rx*1.15,22),new T3.ShaderMaterial({uniforms:{uT:U.uT,uC:{value:new T3.Color().setRGB(...c)}},vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;uniform vec3 uC;varying vec2 u;void main(){float r=length(u)/.5;vec3 c=mix(uC*.075,vec3(.004,.004,.007),smoothstep(0.,1.,r));for(int k=0;k<2;k++){float e=k<1?17.:29.;vec2 q=u*e+float(k)*7.3,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5);f+=(vec2(h,fract(h*57.))-.5)*.5;float t=pow(max(0.,sin(uT*(.5+h*1.4)+h*40.)),16.)*step(.72,h),l=length(f);c+=mix(uC,vec3(1.),h*.7)*t*(smoothstep(.16,.0,l)+.25*smoothstep(.5,.0,l))*(1.-r*.7);}gl_FragColor=vec4(c,1.);}`}));f.mN.position.set(f.x,f.y,f.zf-.01);f.mN.scale.set(.95,.95*f.ry/f.rx,1);f.mN.visible=false;sc.add(f.mN)}},
  /* toutes les matières passent une fois à la carte graphique pendant le fondu : le jour où le bouchon saute, l'image ne saute pas */
  chauffer(){if(this.ch!==undefined)return;this.faire();if(!this.pret)return;this.ch=3;const g=new T3.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new T3.BufferAttribute(new Float32Array(9),3));this.es=Object.values(this.mats).flat().map(m=>{const e=new T3.Mesh(g,m);e.frustumCulled=false;sc.add(e);return e})},
  rechauffer(){const M=this.T.flatMap(f=>[f.v0,f.v1,f.mB,f.mR,f.mN]),on=--this.ch>0;for(const m of M){m.frustumCulled=!on;if(on)m.visible=true}if(!on){for(const e of this.es)sc.remove(e);this.es=null}},
  /* la poche fermée la plus proche, celle que l'ami choucas montre du bec */
  cible(){let b=null,d=99;for(const f of this.T){if(f.ouvert||!f.cb)continue;const e=f.cb.distanceTo(tete.p)+Math.max(0,rig.position.y-f.y)*2;if(e<d){d=e;b=f}}return d<14?b:null},
  /* la tête ne rentre pas dans un trou ouvert */
  bord(x,y){for(const f of[...this.T,GROTTE])if((f.ouvert||f===GROTTE&&f.R)&&Math.hypot((x-f.x)/f.rx,(y-f.y)/f.ry)<1.45)return f.zr-.08;return-99},
  /* ----- La cavité ----- une seule pour les quatre poches. Elle se taille toute seule pendant qu'on grimpe, deux millisecondes par image : personne ne voit l'effort. Si on entre avant la fin, on finit dans le noir */
  creuser(){if(this.g)return;this.ta_??=this.tailler();while(!this.ta_.next().done);},
  *tailler(){const G=new T3.Group();G.visible=false;const nu=48,nv=32,P=[],C=[],I=[],c=new T3.Color(),R=(d)=>1+.34*(fb(d.x*1.7+4+d.z,d.y*1.9+7-d.z*.6,4)-.5)-.12*Math.max(0,-d.y);
    const d=V(),pos=(t,f,o)=>{d.set(Math.sin(f)*Math.sin(t),Math.cos(f),Math.sin(f)*Math.cos(t));const r=R(d);o.set(d.x*1.28*r,.86+d.y*.92*r,-1.12+d.z*1.2*r);if(o.y<.05)o.y=.05-(.05-o.y)*.12;return o},p1=V(),p2=V();
    /* la paroi en un point : où, et vers où elle regarde */
    const paroi=(t,f,o,n)=>{pos(t,f,o);pos(t+.05,f,p1).sub(o);pos(t,f+.05,p2).sub(o);n.crossVectors(p1,p2);if(n.lengthSq()<1e-12)n.set(0,-Math.sign(o.y-.8)||1,0);n.normalize();if(n.x*(0-o.x)+n.y*(.9-o.y)+n.z*(-1.1-o.z)<0)n.negate()};
    const v=V(),n=V();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos(i/nu*Math.PI*2,j/nv*Math.PI,v);P.push(v.x,v.y,v.z);C.push(.112,.088,.082)}
    yield;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,e=a+nu+1,f=e+1,x=(P[a*3]+P[f*3])/2,y=(P[a*3+1]+P[f*3+1])/2,z=(P[a*3+2]+P[f*3+2])/2;if(z>-.35&&Math.hypot(x/.47,(y-.93)/.52)<1)continue;I.push(a,e,b,b,e,f)}
    /* le goulot : du trou de la cavité jusqu'au grand jour. Ses derniers anneaux (Ig) ne servent que de dedans : dehors, c'est l'entonnoir de la paroi qu'on voit */
    const Ig=[];{const b=P.length/3,K=30,Z=[[.015,.585,.635],[-.045,.50,.55],[.0,.435,.485],[.12,.405,.455],[.24,.43,.48],[.42,.50,.56]];
      /* où est la paroi de devant, derrière le point (x, y) */
      const zp=(x,y)=>{let r=1;for(let k=0;k<5;k++){d.set(x/1.28/r,(y-.86)/.92/r,0);d.z=Math.sqrt(Math.max(.05,1-d.x*d.x-d.y*d.y));r=R(d)}return-1.12+d.z*1.2*r};
      Z.forEach(([z,a,h],j)=>{for(let i=0;i<=K;i++){const t=i/K*6.2832,k=1+.10*(n2(Math.cos(t)*2.4+9,Math.sin(t)*2.4+j*.7+9)-.5),x=Math.cos(t)*a*k,y=.93+Math.sin(t)*h*k;P.push(x,y,j>4?z:z+zp(x,y));C.push(.112,.088,.082)}});for(let j=0;j<Z.length-1;j++)for(let i=0;i<K;i++){const a=b+j*(K+1)+i,q=a+1,e=a+K+1,f=e+1;(j>1?Ig:I).push(a,q,e,q,f,e)}}yield;
    /* rochers tombés de la voûte : on y pose la main, un trésor pousse dessus */
    const roc=[];this.sl=CACHES.map(a=>{if(a.t!==undefined){const o=V(),n=V();paroi(a.t,a.f,o,n);n.y+=.25;return{p:o.addScaledVector(n,.004),d:n.normalize()}}if(a.l)return{p:V(...a.l),d:V(.05,-1,.12).normalize()};const[x,y,z,rx,ry,rz]=a.r;roc.push([x,y,z,rx,ry,rz,roc.length]);return{p:V(x,y+ry*.97,z+.01),d:V(-x*.18,1,.18).normalize()}});
    const surRoc=([x,y,z,rx,ry,rz,k],u,v,o,n)=>{n.set(Math.cos(u)*Math.sin(v),Math.cos(v),Math.sin(u)*Math.sin(v));const f=1+.22*(fb(n.x*1.6+k*7+3,n.y*1.6+n.z*1.3+5,3)-.5)*Math.min(1,v*2);return o.set(x+n.x*rx*f,y+n.y*ry*f,z+n.z*rz*f)};
    for(const q of roc){const b=P.length/3,A=20,B=9,o=V(),n=V();for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){surRoc(q,i/A*6.2832,.001+j/B*1.75,o,n);P.push(o.x,o.y,o.z);C.push(.105,.084,.080)}for(let j=0;j<B;j++)for(let i=0;i<A;i++){const a=b+j*(A+1)+i,c=a+1,e=a+A+1,f=e+1;I.push(a,e,c,c,e,f)}}
    yield;this.nI=I.length;const g=maille(P,C,[...I,...Ig]),m=this.pa=new T3.Mesh(g,this.mats.g[0]);m.frustumCulled=false;G.add(m);yield;
    /* des milliers de pointes, écrites d'un seul trait : base sombre prise dans la roche, pointe claire */
    const A=[],N=[],K=[],e1=V(),e2=V(),B=[],T=[],face=(a,b,c,ka,kb,kc)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;A.push(...a,...b,...c);N.push(x,y,z,x,y,z,x,y,z);K.push(...ka,...kb,...kc)};
    const pointe=(o,d,r,h,k0,k1,pr,ro,ec)=>{e1.set(d.z+.01,.013,-d.x).addScaledVector(d,-(d.x*(d.z+.01)+d.y*.013-d.z*d.x)).normalize();e2.crossVectors(d,e1);const km=[0,1,2].map(q=>lerp(k0[q],k1[q],.55));for(let i=0;i<6;i++){const a=ro+i*1.0472,x=Math.cos(a)*r,y=Math.sin(a)*r*ec,q=[e1.x*x+e2.x*y,e1.y*x+e2.y*y,e1.z*x+e2.z*y];B[i]=[o.x+q[0]-d.x*.02,o.y+q[1]-d.y*.02,o.z+q[2]-d.z*.02];T[i]=[o.x+q[0]*.92+d.x*h*pr,o.y+q[1]*.92+d.y*h*pr,o.z+q[2]*.92+d.z*h*pr]}
      const s=[o.x+d.x*h+e1.x*r*.14,o.y+d.y*h+e1.y*r*.14,o.z+d.z*h+e1.z*r*.14];for(let i=0;i<6;i++){const j=(i+1)%6;if(pr>.01){face(B[i],B[j],T[i],k0,k0,km);face(B[j],T[j],T[i],k0,km,km);face(T[i],T[j],s,km,km,k1)}else face(B[i],B[j],s,k0,k0,k1)}};
    /* du pied sombre à la pointe claire, plus ou moins vif d'un coin à l'autre ; quelques-uns sont plus pâles */
    const teinte=(o,k)=>{const q=n2(o.x*2.1+7,o.z*2.1+o.y*1.4+3),z=.62+.62*k,p=ss(.80,.96,h2(o.x*917|0,o.z*731+o.y*311|0))*.8+.25*ss(.62,.8,q);return[[0,z,p],[1,z*(.86+.3*q),p]]};
    const libre=(o,m)=>!this.sl.some(a=>a.p.distanceTo(o)<m),trou=o=>o.z>-.62&&Math.hypot(o.x/.62,(o.y-.93)/.68)<1,o=V(),q=V();
    /* gerbes : une grande au milieu, les autres serrées autour, penchées vers l'extérieur */
    const gerbe=(t,f,s,nb,k)=>{paroi(t,f,v,n);const F0=n.clone();for(let i=0;i<nb;i++){const a=i*2.4+k,r=Math.sqrt(i/nb),st=Math.max(.3,Math.sin(f)),dt=Math.cos(a)*r*s*.44/st,df=Math.sin(a)*r*s*.44;paroi(t+dt,f+df,o,n);if(trou(o)||!libre(o,.13))continue;e1.set(0,1,0);q.copy(o).sub(v);const h=s*(1-.55*r)*(.72+.5*h2(k,i+20));q.multiplyScalar(1.35/s).add(F0);q.x+=.22*(h2(k,i+31)-.5);q.y+=.22*(h2(k,i+32)-.5);q.normalize();const e=o.clone().addScaledVector(q,h*.75);if(!libre(e,.12)||Math.hypot(e.x,e.z+.72)<.40&&e.y>.25)continue;const[k0,k1]=teinte(o,h2(k,i+60));pointe(o,q,h*(.105+.06*h2(k,i+40)),h,k0,k1,.66+.14*h2(k,i+80),h2(k,i)*6,.72+.28*h2(k,i+90))}};
    for(const[t,f,s,nb,k]of[[2.75,1.95,.66,13,1],[3.75,2.0,.56,12,2],[3.2,1.35,.46,11,3],[2.05,2.0,.42,11,4],[4.5,2.0,.40,11,5],[3.05,.72,.42,12,6],[2.1,.8,.34,11,7],[4.15,.85,.36,11,8],[1.7,1.35,.32,10,9],[4.75,1.4,.31,10,10],[.9,1.0,.24,9,11],[5.5,1.1,.24,9,12],[3.5,1.62,.3,9,13],[2.4,1.5,.3,9,14]]){gerbe(t,f,s,nb,k);yield}
    /* le tapis : la roche en est couverte par plaques, plus serré et plus haut au milieu de chaque plaque */
    for(let i=0;i<5600;i++){if(i%24===0)yield;const t=h2(i,301)*6.2832,f=Math.acos(1-2*h2(i,302));paroi(t,f,o,n);if(o.y<.075||trou(o)||!libre(o,.10))continue;const m=fb(o.x*1.5+o.z*.9+11,o.y*1.7-o.z*.7+5,3),k=ss(.44,.60,m),h=(.014+.088*k)*(.55+.8*h2(i,303));if(k<.05)continue;q.copy(n);q.x+=.55*(h2(i,304)-.5);q.y+=.55*(h2(i,305)-.5);q.z+=.55*(h2(i,306)-.5);q.normalize();const[k0,k1]=teinte(o,h2(i,307));pointe(o,q,h*(.19+.12*h2(i,308)),h,k0,k1,h>.055?.58:0,h2(i,309)*6,1)}
    /* les rochers sont couverts de pointes, sauf autour du trésor ; le lustre pend de la voûte jusqu'à hauteur des yeux */
    for(const q of roc)for(let i=0;i<150;i++){if(i%30===0)yield;surRoc(q,h2(i,511+q[6])*6.2832,.35+1.15*h2(i,521+q[6]),o,n);if(o.y<.09||!libre(o,.085))continue;const h=.03+.075*h2(i,531)*h2(i,533);v.copy(n);v.y+=.4;v.x+=.4*(h2(i,541)-.5);v.z+=.4*(h2(i,543)-.5);v.normalize();const[k0,k1]=teinte(o,h2(i,551));pointe(o,v,h*(.19+.09*h2(i,553)),h,k0,k1,h>.05?.5:0,h2(i,557)*6,1)}
    {const l=this.sl[2].p;for(let i=0;i<26;i++){const a=i*2.4,r=Math.sqrt(i/26),x=l.x+Math.cos(a)*r*.17,z=l.z+Math.sin(a)*r*.17,y0=1.86,y1=l.y+.05+.36*r+.12*h2(i,561);o.set(x*.96+l.x*.04,y0,z);v.set((x-l.x)*.5,-1,(z-l.z)*.5).normalize();const[k0,k1]=teinte(V(x,1.6,z),h2(i,563));pointe(o,v,.030+.026*h2(i,567),y0-y1,k0,k1,.78,h2(i,569)*6,.85)}}
    /* en quatre morceaux : chacun part à la carte graphique dans une image différente, aucune secousse */
    this.cm=[];this.tri=A.length/9;const mo=Math.ceil(this.tri/4)*9;for(let k=0;k<4;k++){yield;const gc=new T3.BufferGeometry();[['position',A],['normal',N],['color',K]].forEach(([n,T])=>gc.setAttribute(n,new T3.BufferAttribute(new Float32Array(T.slice(k*mo,(k+1)*mo)),3)));const m=new T3.Mesh(gc,this.mats.c[0]);m.frustumCulled=false;G.add(m);this.cm.push(m)}yield;
    this.mt=this.mats.t[0];this.pcs=CACHES.map(a=>{const m=new T3.Mesh(new T3.BufferGeometry(),this.mt);m.frustumCulled=false;m.visible=false;G.add(m);return m});
    /* le cristal qu'on tient n'est plus dans la cavité : il suit la main, et ne luit presque plus, on voit ses faces */
    this.tm=P.map(()=>{const m=new T3.Mesh(new T3.BufferGeometry(),this.mats.t[2]);m.frustumCulled=false;m.visible=false;sc.add(m);return m});
    /* poussière dans le faisceau de la lampe */
    {const N=110,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=h2(i,411);const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));const m=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{uT:U.uT,...LF,uH:Eclats.pt.material.uniforms.uH},vertexShader:`uniform float uT,uLi,uH;uniform vec3 uLt,uLd;varying float a;void main(){vec3 B=vec3(1.7,1.5,1.7),q=mod(position*B+vec3(sin(uT*.11+position.y*9.)*.12,-uT*.012*(1.+position.x),cos(uT*.09+position.x*9.)*.12),B)-vec3(.85,-.12,1.9);vec4 w=modelMatrix*vec4(q,1.);vec3 L=w.xyz-uLt;float d=length(L);a=uLi*smoothstep(.72,.97,dot(L/d,uLd))*smoothstep(.12,.35,d)*smoothstep(1.7,.6,d)*(.4+.6*fract(position.z*37.));vec4 e=viewMatrix*w;gl_Position=projectionMatrix*e;gl_PointSize=a<.02?0.:clamp(uH*.0042/max(-e.z,.1),1.5,14.);}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.82)*a*.26*smoothstep(.5,.05,r),1.);}`}));m.frustumCulled=false;m.renderOrder=20;G.add(m);this.pou=m}
    this.g=G;this.env=6;sc.add(G)},
  /* la cavité prend la place et la couleur d'une poche. dedans : vue de l'intérieur ; sinon, par le trou */
  poser(f,dedans){if(!this.g)return;const k=dedans?0:1,M=this.mats;if(this.posee!==f){this.posee=f;enCouleur(TEI,f.id);this.g.position.copy(f.o);this.g.scale.x=f.mx;LUCARNE.uPo.value.set(f.x,f.y,f.zf+.10);this.monter(f)}
    if(this.cote_!==k){this.cote_=k;this.pa.material=M.g[k];this.pa.geometry.setDrawRange(0,k?this.nI:Infinity);for(const m of this.cm)m.material=M.c[k];for(const m of this.pcs)m.material=M.t[k];this.pou.visible=!k}},
  neuf(){for(const f of this.T){f.ouvert=false;f.coups=0;f.fe=0;f.pris=[];f.av=null;f.dit=0;if(f.H0&&CARTE.H)this.region(f,f.H0);this.garnir(f)}this.occupe=false;LF.uLi.value=0;if(this.g)this.g.visible=false;this.monter()},
  /* trois cristaux à emporter dans chaque poche, un de chaque forme, jamais aux mêmes endroits */
  garnir(f){const S=[0,...[1,2,3,4,5,6].sort(()=>Math.random()-.5)],F=[0,1,2].sort(()=>Math.random()-.5);f.L=F.map((g,i)=>({t:f.id,g,s:S[i],u:0,la:true}))},
  noter(){return{T:Object.fromEntries(this.T.filter(f=>f.ouvert||f.coups).map(f=>[f.id,{o:!!f.ouvert,k:f.coups,L:(f.L||[]).map(e=>({g:e.g,s:e.s,f:e.fini?1:0}))}]))}},
  /* une montée reprise : ce qui était ouvert le reste, ce qui est dans le sac n'est plus dans la poche */
  rouvrir(q){if(!q?.T)return;for(const f of this.T){const d=q.T[f.id];if(!d)continue;f.ouvert=!!d.o;f.coups=d.k||0;f.L=d.L.map(e=>({t:f.id,g:e.g,s:e.s,u:0,la:!e.f,fini:!!e.f}));f.pris=f.L.filter(e=>e.fini).map(()=>f.id);if(f.ouvert&&f.H1)this.region(f,f.H1)}this.monter()},
  monter(f=this.posee){if(!this.pcs||!f)return;gemmes();this.pcs.forEach((m,i)=>{const e=(f.L||[]).find(e=>e.s===i&&!e.fini);m.visible=!!e;if(e){const a=this.sl[i];e.m=m;m.geometry=GEMMES[e.t+e.g];m.scale.setScalar(1.3);e.p=a.p.clone();e.d=a.d.clone();e.q=Q().setFromUnitVectors(V(0,1,0),e.d);m.position.copy(e.p);m.quaternion.copy(e.q)}})},

  /* ----- Dehors : le piolet, le bouchon, l'entrée ----- */
  pres(a,r=.75){return LIEU==='roche'&&this.pret&&!!this.a.cb&&a.hp.distanceTo(this.cb)<r},
  /* la main libre près de la veine tient le piolet */
  arme(a){return this.pret&&!this.ouvert&&this.pres(a,.58)&&['grimpe','corde','sol'].includes(Jeu.etat)&&a.etat==='main'&&!a.oc&&!a.coin},
  main(a,dt,app){if(LIEU!=='roche'||!this.pret)return false;if(this.arme(a)){a.mar=true;const r=frapperVers(a,dt,[{p:this.cb,d:V(0,0,-1),r:.46,f:v=>this.coup(v,a)}]);
      /* mais on peut toujours attraper une prise */
      return r||!(app&&((a.vs||0)<.5||!!trouver(a.pp.x,a.pp.y,a.pp.z,.15)))}
    if(this.ouvert&&this.pres(a,.42)&&['grimpe','corde','sol'].includes(Jeu.etat)){Tente.montrer('Une cavité','serre pour entrer',this.cb.clone().add(V(0,.12,.1)));if(app&&!trouver(a.pp.x,a.pp.y,a.pp.z,.1)){this.entrer();return true}}return false},
  /* il faut viser le milieu, là où la veine s'écarte */
  coup(v,a){const f=v/(Jeu.mode==='doux'?1.25:2.5),c=this.cb,q=a?.mh?.[1],loin=q?Math.min(...a.mh.map(p=>Math.hypot(p.x-c.x,p.y-c.y))):0;
    if(loin>.25){S.ting(q,true);hap(a,.35,30);Eclats.pierre(q,V(0,0,1),4,.7);if(!(this.ta>now)){this.ta=now+2.4;etiquette(c.clone().add(V(0,.20,.16)),'Ça sonne plein','vise le milieu, là où la veine s\u2019écarte',AMBRE,2)}return}
    if(f<.42){S.ting(c,true);if(a)hap(a,.3,30);etiquette(c.clone().add(V(0,.16,.16)),'Ça sonne creux','frappe plus fort',AMBRE,1.3);return}this.coups++;S.quartz(c,this.coups);if(a)hap(a,.9,90);Eclats.pierre(c,V(0,0,1),7);Eclats.glace(c,V(0,0,1),5,.9);Eclats.poudre(c,10,.14,.6,.8,.5);this.poudrer(16);
    if(this.coups===1)etiquette(c.clone().add(V(0,.16,.16)),'Ça sonne creux !','il y a du vide derrière',EAU,1.8);if(this.coups>=3)this.ouvrir()},
  /* une gerbe d'éclats de la couleur du minéral */
  poudrer(n){const t=TRESORS[this.a.id].c;for(let i=0;i<n;i++){const k=rnd(.7,1.5);Eclats.pt1(this.cb.clone().add(V(rnd(-.16,.16),rnd(-.16,.16),.03)),V(rnd(-.8,.8),rnd(-.5,1.3),rnd(.4,1.6)),rnd(.5,1.2),rnd(.006,.016),[t[0]*k+.15,t[1]*k+.15,t[2]*k+.15],1,4)}},
  ouvrir(){this.ouvert=true;const f=this.a;this.region(f,f.H1);note('four');S.casse(this.cb,1);S.gemme();Eclats.pierre(this.cb.clone(),V(0,0,1),26,1.6);Eclats.plaque(this.cb.clone(),V(0,0,1),.3);Eclats.poudre(this.cb,34,.35,1,1.4,.6);this.poudrer(60);for(const a of P)hap(a,1,220);const n=this.T.filter(f=>f.ouvert).length;etiquette(this.cb.clone().add(V(0,.16,.18)),`Un four à cristaux ! ${n} sur ${this.T.length}`,Jeu.vr?'une main dedans, et serre':'clique dedans pour entrer',EAU,4)},
  async entrer(){if(this.occupe||!this.ouvert)return;this.occupe=true;S.toile(.5);await fondu(1,.35);if(Jeu.etat==='menu'){this.occupe=false;return}this.creuser();this.poser(this.a,true);this.monter();const neuf=!this.av,f=this.a,bas=Jeu.etat==='sol'&&auSol()?rig.position.y:null;this.av={x:clamp(tete.p.x,f.x-.45,Math.min(f.x+.45,XR)),y:bas??clamp(rig.position.y,f.y-2.1,f.y-1.2),bas:bas!==null};for(const a of P){a.etat='main';a.tenu=false;a.h=null;a.tr=0;a.coin=false;a.vise=null;a.oc=null;a.force=1;a.sec=0}Jeu.el=null;
    /* une sangle passée dans la pierre fait un relais parfait : on y remonte sa corde et tout son matériel, et en ressortant on pend à elle */
    if(!this.av.bas)Va.relais('four',V(f.x-.25,f.y-.2,F(f.x-.62,f.y)+.08));
    Jeu.etat='four';const p=this.pt(0,0,-.72);placer(p.x,this.o.y+.94-tete.l.y,p.z,false);this.g.visible=true;this.go=1.2;note('dansfour');await fondu(0,.9);this.occupe=false;if(neuf&&Jeu.vr&&!Object.keys(collection()).length){S.gemme();Tuto.ajouter('cristaux',true)}else if(neuf){S.gemme();etiquette(this.pt(0,1.12,-1.5),TRESORS[f.id].nom,Jeu.vr?'regarde partout, même au plafond':'clique plusieurs fois les cristaux qui scintillent',EAU,4.5)}},
  async sortir(){if(Vlog.ici)return Vlog.sortir();if(this.occupe||Jeu.etat!=='four')return;this.occupe=true;await fondu(1,.35);if(Jeu.etat!=='four'){this.occupe=false;return}Tuto.retirer('cristaux');for(const a of P){if(a.oc?.k==='tresor')this.ranger(a);a.oc=null}falaise.g.visible=true;LF.uLi.value=0;const bas=this.av.bas;Jeu.etat=bas?'sol':'corde';Jeu.el=null;resetPieds();placer(this.av.x,this.av.y,F(this.av.x,this.av.y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(tete.p.x+b.k*.14,rig.position.y,tete.p.z-.2);for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3));await fondu(0,.6);this.occupe=false;if(!bas)etiquette(tete.p.clone().add(V(0,-.05,-.5)),'Tu pends à ta sangle',Jeu.vr?'joystick gauche vers le bas pour descendre':'flèche du bas pour descendre',EAU,3.4)},

  /* ----- Dedans : faire tourner un cristal jusqu'à ce qu'il vienne ----- */
  mainDedans(a,dt,app,par){if(Vlog.ici)return Vlog.mainDedans(a,dt,app,par);const l=this.loc(a.hp,tv);if(l.z>-.42&&Math.hypot(l.x/.6,(l.y-.93)/.62)<1){{const n=3-this.pris.length;Tente.montrer('Sortir',n?`il reste ${n} crista${n>1?'ux':'l'} à prendre`:'serre pour ressortir',this.pt(0,1.0,-.2))}if(app){this.sortir()}return true}
    let b=null,bd=.19;for(const e of this.L){if(!e.la||e.a)continue;const d=this.pt(e.p.x+e.d.x*.07,e.p.y+e.d.y*.07,e.p.z+e.d.z*.07,t0).distanceTo(a.hp);if(d<bd){bd=d;b=e}}if(b!==a.pc2){a.pc2=b;if(b)hap(a,.25,25)}if(!b)return app;
    Tente.montrer(POUSSES[b.g][0].toUpperCase()+POUSSES[b.g].slice(1),'serre, puis tourne ton poignet',this.pt(b.p.x+b.d.x*.1,b.p.y+b.d.y*.1+.02,b.p.z+b.d.z*.1));if(app){b.a=a;a.oc={k:'tresor',par,t:0,e:b,q0:a.hq.clone(),p0:a.hp.clone(),q1:a.hq.clone()};S.prise(a.hp,.6);hap(a,.4,40)}return true},
  tresor(a,o,dt,rel){const e=o.e;
    if(!o.libre){tmpQ.copy(o.q0).invert().multiply(a.hq);const w=2*Math.acos(clamp(Math.abs(tmpQ.w)));o.q0.copy(a.hq);{const d=a.hp.distanceTo(o.p1||(o.p1=a.hp.clone()));o.p1.copy(a.hp);if(w<.6&&d<.2)e.u+=(w+Math.min(.05,d)*3.2)/(facile()?2.6:hard()?6:4.4)}if((o.s=(o.s||0)-w)<0&&w>.004){o.s=.16;S.gratte(a.hp,e.u);hap(a,.18+.5*clamp(e.u),22);Eclats.poudre(a.hp,1,.02,.15,.4,.3)}
      if(e.u>=1){o.libre=true;e.la=false;S.gemme();hap(a,.9,160);const n=TRESORS[e.t],d=collection()[e.t];etiquette(a.hp.clone().add(V(0,.2,0)),n.nom,d?POUSSES[e.g]:`nouveau ! ${n.mot}`,EAU,4.2)}
      else if(a.hp.distanceTo(o.p0)>.11&&!o.dit){o.dit=true;etiquette(a.hp.clone().add(V(0,.17,0)),'Tourne ton poignet','comme pour dévisser une ampoule',AMBRE,2)}
      else if(a.hp.distanceTo(o.p0)>.34){e.a=null;a.oc=null;S.clic();return true}
      if(rel){e.a=null;a.oc=null}return true}
    if(rel){this.ranger(a);return true}return true},
  ranger(a){const e=a.oc?.e;a.oc=null;if(!e||e.la){if(e)e.a=null;return}e.a=null;e.fini=true;if(e.m)e.m.visible=false;if(this.tm)for(const m of this.tm)m.visible=false;this.pris.push(e.t);const c=collection();c[e.t]=(c[e.t]||0)+1;memo.ecrire({cristaux:c});note('cristal');S.gemme();hap(a,.5,80);etiquette(a.hp.clone().add(V(0,.14,0)),'Dans ton sac',this.pris.length<3?`${this.pris.length} trouvé${this.pris.length>1?'s':''}, il en reste ${3-this.pris.length}`:'tu as tout trouvé',EAU,2.4)},
  /* on avance accroupi, au joystick gauche ; et la tête ne traverse pas la roche */
  bouger(sx,sy,dt){const w=tv.set(sx,0,sy).applyAxisAngle(HAUTY,Math.atan2(-tete.f.x,-tete.f.z)).multiplyScalar(.75*dt);rig.position.x+=w.x;rig.position.z+=w.z;note('rampe',w.length())},
  borner(){const x=tete.p.x-this.o.x,z=tete.p.z-this.o.z,e=Math.hypot(x/.68,(z+1.02)/.66);if(e>1){const k=1/e,dx=x*k-x,dz=(z+1.02)*k-(z+1.02);rig.position.x+=dx;rig.position.z+=dz}},
  vie(dt){(Vlog.ici?Vlog:this).borner();for(const a of P){if(Jeu.vr){a.hp.copy(a.hl).applyQuaternion(rig.quaternion).add(rig.position);a.hq.copy(rig.quaternion).multiply(a.grip.quaternion).multiply(a.mapM);Sac.main(a,dt)}else{pb.set(a.k*.27,-.42,-.5).applyQuaternion(tete.w).add(tete.p);const k=1-Math.exp(-9*dt);a.hp.lerp(pb,k);a.hq.slerp(qb.copy(tete.w).multiply(rq[a.i]),k)}a.p.copy(a.hp);a.q.copy(a.hq);imageMain(a,dt)}},
  maj(dt){if(this.vt?.visible)this.vg.forEach((q,i)=>q.rotation.y=now*.35+i);const on=LIEU==='roche'&&Jeu.etat!=='menu',d=Jeu.etat==='four'&&!Vlog.ici;if(on&&!this.pret&&CARTE.H){this.faire();if(this.pret&&!this.T[0].L)this.neuf()}if(!this.pret)return;const pr=LIEU==='roche'&&Jeu.etat!=='four';
    /* la poche dont on s'occupe est la plus proche ; dedans, on n'en change pas */
    if(!d&&!this.occupe){let b=this.a,m=1e9;for(const f of this.T){const e=f.cb.distanceToSquared(tete.p);if(e<m){m=e;b=f}}this.a=b}
    /* la cavité se taille en silence ; une fois la poche ouverte, on la voit par le trou, éclairée par la lampe du casque */
    if(on&&!this.g&&!this.occupe){this.ta_??=this.tailler();const t=performance.now(),m=this.ouvert?5:2;while(!this.g&&performance.now()-t<m)this.ta_.next()}
    const vu=pr&&this.ouvert&&!!this.g&&this.cb.distanceTo(tete.p)<8;if(this.g&&(vu||d))this.poser(this.a,d);
    for(const f of this.T){const o=!!f.ouvert;f.v0.visible=pr;f.mB.visible=f.v1.visible=pr&&!o;f.mR.visible=pr&&o;f.mN.visible=pr&&o&&!(vu&&f===this.a);f.fe=damp(f.fe||0,[0,.42,.78,1][Math.min(3,f.coups||0)],14,dt);f.mV.uniforms.uFe.value=f.fe}
    if(this.ch>0)this.rechauffer();
    /* une fois taillée, elle part à la carte graphique un morceau par image, cachée derrière la paroi */
    if(this.g){const e=this.env>0&&pr&&!vu;if(this.env>=0){if(e){this.env--;this.poser(this.a,false)}[this.pa,...this.cm].forEach((m,i)=>m.visible=!e||i===this.env);if(!e&&!this.env)this.env=-1}this.g.visible=d||vu||e}if(falaise.g)falaise.g.visible=pr;
    /* celui qui s'arrête devant la veine finit par se poser la question */
    if(on&&!d&&!hard()&&!this.ouvert&&!this.coups&&joue()){const f=this.a,q=tv.copy(f.cb).sub(tete.p),l=q.length();f.vu=l<1.25&&q.dot(tete.f)/l>.93?(f.vu||0)+dt:0;if(f.vu>2.2&&!f.dit){f.dit=1;etiquette(f.cb.clone().add(V(0,.24,.12)),'La veine s\u2019écarte ici','et si tu tapais dedans ?',EAU,3.2)}}
    if(!Vlog.ici)LF.uLi.value=damp(LF.uLi.value,d?1.75:0,d?2.2:9,dt);LUCARNE.uLi.value=damp(LUCARNE.uLi.value,vu?3.1:0,3,dt);if(!d&&!vu)return;LF.uLt.value.copy(tete.p).add(tv.set(0,.09,0));LF.uLd.value.copy(tete.f).add(V(0,-.12,0)).normalize();this.pt(0,.93,-.1,LF.uTr.value);LF.uCl.value=(.25+.75*U.uJ.value)*(1-.7*U.uO.value);
    this.mt.uniforms.uEc.value=.34+.30*Math.sin(now*2.6);
    this.mats.t[1].uniforms.uEc.value=this.mt.uniforms.uEc.value;for(const m of this.tm)m.visible=false;if(!d)return;
    for(const e of this.L){if(!e.m||e.fini)continue;const a=e.a,m=e.m;if(a&&a.oc?.libre){m.visible=false;const q=this.tm[a.i];q.visible=true;q.geometry=m.geometry;q.scale.setScalar(1.3);Mains.objet(a,GROS.tresor,q.position,q.quaternion).add(t1.set(0,e.g===1?.004:-.030,0).applyQuaternion(q.quaternion))}else{m.position.copy(e.p).addScaledVector(e.d,.02*clamp(e.u));m.quaternion.copy(e.q);if(e.u>0){const j=.1*clamp(e.u)*Math.sin(e.u*16);m.quaternion.multiply(tmpQ.setFromAxisAngle(V(1,0,.4).normalize(),j))}}}
    if((this.ec=(this.ec||0)-dt)<0){this.ec=rnd(.5,1.3);const L=this.L.filter(e=>e.la&&!e.a&&e.p);if(L.length){const e=L[Math.floor(Math.random()*L.length)],p=this.pt(e.p.x+e.d.x*rnd(.05,.15)+rnd(-.02,.02),e.p.y+e.d.y*rnd(.05,.15),e.p.z+e.d.z*rnd(.05,.15)+rnd(-.02,.02));Eclats.pt1(p,V(0,0,0),.45,.011,[3,2.9,3],1,0);Eclats.pt1(p,V(0,0,0),.3,.028,[1.2,1.15,1.4],.5,0)}}
    if((this.go-=dt)<0){this.go=rnd(1.4,5);const p=this.pt(rnd(-.7,.7),.1,rnd(-1.9,-.8));S.goutte(p)}},
  /* ----- Au sommet : la collection posée sur un cairn. Les places vides donnent envie d'y retourner ----- */
  vitrine(on,so){if(!on){if(this.vt)this.vt.visible=false;return}const c=collection(),N=Object.keys(TRESORS),n=N.filter(t=>c[t]).length;if(!n)return;gemmes();
    if(!this.vt){const G=this.vt=new T3.Group(),L=[],do_=new T3.DodecahedronGeometry(1,0);let y=0;for(let i=0;i<8;i++){const r=.23-.018*i,h=.095-.004*i;L.push([do_,[0x6b625c,0x7d7068,0x5c5552][i%3],M4([.03*(h2(i,1)-.5),y+h*.55,.03*(h2(i,2)-.5)],[.12*(h2(i,3)-.5),h2(i,4)*6,.12*(h2(i,5)-.5)],[r,h*.72,r*.86])]);y+=h}
      L.push([new T3.BoxGeometry(.80,.045,.25),0x74685f,M4([0,y+.03,0],[0,.02,0])],[new T3.BoxGeometry(.74,.02,.21),0x887a6f,M4([0,y+.058,0],[0,-.01,0])]);this.vy=y+.068;for(let i=0;i<4;i++)L.push([new T3.CylinderGeometry(.036,.040,.006,16),0x3b3430,M4([-.273+i*.182,this.vy,0])]);
      const m=new T3.Mesh(fusion(L),matDecor());m.frustumCulled=false;G.add(m);const mc=matCristal(true);this.vg=N.map((t,i)=>{const q=new T3.Mesh(GEMMES[t+i%3],mc);q.frustumCulled=false;q.position.set(-.273+i*.182,this.vy+.012,0);q.scale.setScalar(1.12);G.add(q);return q});
      this.vp=panneau(760,120,.42,.066,G);this.vp.m.position.set(0,this.vy+.27,-.05);sc.add(G)}
    this.vt.visible=true;this.vg.forEach((q,i)=>q.visible=!!c[N[i]]);this.vp.d((g,w,h)=>{fond(g,w,h);tx(g,n<4?`Ta collection : ${n} couleur${n>1?'s':''} sur 4`:'Les quatre couleurs !',w/2,h/2+2,66,n<4?CLAIR:AMBRE,800,'center',w-40)});this.vt.position.set(so.x-.72,HAUT+.62,-1.75+so.z+.62);this.vt.rotation.y=2.55},
  ligne(){const F=this.T.filter(f=>f.ouvert),n=F.reduce((a,f)=>a+f.pris.length,0),k=this.T.length;return F.length?`${n} crista${n>1?'ux':'l'}, ${F.length} four${F.length>1?'s':''} sur ${k} : ${F.map(f=>TRESORS[f.id].court).join(', ')}`:Object.keys(collection()).length?`aucun four cette fois, il y en a ${k}`:'aucun, et pourtant\u2026'},
  /* souris */
  clic(e){if(Vlog.ici)return Vlog.clic(e);if(Vlog.clicDehors(e))return true;if(Jeu.etat==='four'){v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);cam.updateMatrixWorld();ray.setFromCamera(v2,cam);let b=null,bd=.16;for(const q of this.L){if(!q.la||q.fini)continue;const d=ray.ray.distanceToPoint(this.pt(q.p.x+q.d.x*.07,q.p.y+q.d.y*.07,q.p.z+q.d.z*.07));if(d<bd){bd=d;b=q}}if(b){b.u+=.36;S.gratte(this.pt(b.p.x,b.p.y,b.p.z),b.u);if(b.u>=1){b.la=false;const n=TRESORS[b.t];etiquette(tete.p.clone().add(tv.copy(tete.f).multiplyScalar(.9)),n.nom,collection()[b.t]?POUSSES[b.g]:`nouveau ! ${n.mot}`,EAU,4);P[1].oc={k:'tresor',e:b,libre:true};this.ranger(P[1])}}return true}
    if(LIEU!=='roche'||!this.pret||!['grimpe','corde','sol'].includes(Jeu.etat)||tete.p.distanceTo(this.cb)>1.5)return false;tv.copy(this.cb).project(cam);if(tv.z>1||Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY)>innerHeight*.11)return false;this.ouvert?this.entrer():this.coup(3.2,null);return true}};
/* chaque poche garde son propre état ; Four parle toujours de celle dont on s'occupe */
for(const k of['ouvert','coups','o','L','pris','av','zr','cb'])Object.defineProperty(Four,k,{get(){return this.a[k]},set(v){this.a[k]=v}});
/* la collection compte par couleur. Les anciens cristaux, d'avant les quatre poches, rejoignent la leur */
const collection=()=>{const c={},o=memo.lire().cristaux||{},A={clair:'blanc',gwindel:'blanc',amethyste:'violet',fluorine:'violet',chlorite:'vert',fume:'dore'};for(const k in o){const t=TRESORS[k]?k:A[k];if(t)c[t]=(c[t]||0)+o[k]}return c};
Object.assign(S,{
  quartz(p,k){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.06,1.1,2600,1);this.to(o,t,.2,.5,150-20*k,60);for(const[f,v]of[[1870,.2],[3140,.16],[4820,.12],[7300,.06]])this.to(o,t+.004,.5,v,f*rnd(.97,1.03))},
  gemme(){if(!this.x)return;const o=this.ou(null),t=this.x.currentTime;[1046,1318,1568,2093,2637].forEach((f,i)=>{this.to(o,t+i*.075,1.3,.085,f,null,'sine',.01);this.to(o,t+i*.075,.8,.03,f*2.76,null,'sine',.004)})},
  gratte(p,k){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.09,.22,2100+1300*k+rnd(500),2.4);if(Math.random()<.3)this.to(o,t,.12,.05,3200+rnd(1500))},
  goutte(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.to(o,t,.07,.16,1500+rnd(500),620);this.to(o,t+.05,.2,.05,900,1500)}});
