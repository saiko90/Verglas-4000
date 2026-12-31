/* ===================== Paroi =====================
   La glace est une surface z = F(x,y). Le relief décide de la qualité de la glace :
   creux = dense et sûr, bosse = cassant, zones blanches = pleines d'air, zones sombres = fine couche sur le rocher. */
const LARG=3.1;
const crateres=[], trous=[];
const plis=(u,k)=>Math.pow(Math.abs(Math.sin(u)),k);                    /* colonnes rondes, sillons serrés */
function relief(x,y){
  const w=x+.34*(n2(x*.8+3,y*.3)-.5)+.09*(n2(x*2.6,y*.8+7)-.5);
  let z=.02-y*.05+.22*Math.exp(-((y-6.3)**2)/1.1)-.1*Math.exp(-((y-4.4)**2)/.7);
  const gr=.5+.75*n2(w*.8+20,y*.24);z+=.25*gr*plis(w*2.5+.9,.8);                         /* grandes colonnes */
  z+=.075*(.4+n2(w*1.3,y*.5+50))*plis(w*8.2+1.6*n2(y*.45,w*.7),.85);                     /* coulures */
  const u=w*1.7+5,v=y*1.15+3+.5*n2(w*2,y),b=Math.abs(2*n2(u,v)-1),c=ss(.42,.75,n2(x*.55+61,y*.42));z+=.15*c*(1-b*b);  /* choux-fleurs */
  z+=.05*(1-Math.abs(2*n2(w*4.4+5,y*2.6)-1))*(.4+c)+.018*(n2(w*11,y*7)-.5);
  z-=1.5*ss(2.0,3.4,Math.abs(x+.25*(n2(y*.6,4)-.5)))**1.6;
  z+=.45*Math.exp(-Math.max(y,0)*1.7)-.12;
  if(y>HAUT)z-=1.05*(y-HAUT)**2+.12*(y-HAUT);
  return z}
function F(x,y){if(LIEU==='roche')return reliefRoche(x,y);let z=relief(x,y);for(const c of crateres){const d=Math.hypot(x-c.x,y-c.y)/c.r;if(d<1.25)z-=c.p*(1-ss(.62,1.15,d+.18*(n2(x*22,y*22)-.5)))}return z}
function normale(x,y,e=.05,o=V()){return o.set(F(x-e,y)-F(x+e,y),F(x,y-e)-F(x,y+e),2*e).normalize()}
/* pente ressentie par la lame : lissée, on ne punit pas le flanc des petites colonnes */
function normaleCoup(x,y){const n=normale(x,y,.13);n.x*=.4;n.y=Math.min(n.y,.22);return n.normalize()}
function glace(x,y){
  const e=.095,c0=relief(x,y),creux=clamp(((relief(x+e,y)+relief(x-e,y)+relief(x,y+e)+relief(x,y-e))/4-c0)/.03,-1,1);
  let blanc=ss(.6,.74,n2(x*.95+40,y*.6+9)),fin=ss(.63,.76,n2(x*.85+80,y*.55+33))*ss(1.6,2.8,y)*(1-ss(9,9.8,y));if(fin>blanc)blanc=0;else fin=0;
  let casse=ss(-.1,.75,-creux)*(1-blanc)*(1-fin),base=lerp(lerp(.93,1,clamp(creux)),.78,clamp(-creux));base=lerp(base,.47,blanc);base=lerp(base,.3,fin);
  for(const c of crateres)if(Math.hypot(x-c.x,y-c.y)<c.r*.95){casse=.08;base=Math.max(base,.95);blanc=fin=0}
  if(y>HAUT-.12){casse=blanc=fin=0;base=.86;return{creux,blanc,fin,casse,base,nom:'neige dure'}}
  const nom=fin>.5?'fine couche sur le rocher':blanc>.5?'glace blanche':creux>.2?'creux':casse>.5?'bosse':'glace bleue';
  return{creux,blanc,fin,casse,base,nom}}

/* ----- Lumière commune : le jour se lève pendant la montée ----- */
const U={uS:{value:V(.62,.2,.76).normalize()},uJ:{value:0},uL:{value:9.5},uT:{value:0},uN:{value:null},
  /* météo : uO ciel bouché, uK nuages noirs qui montent, uG épaisseur du brouillard, uC direction du Cervin, uMer mer de nuages ; uP : lampe de la tente (position, force) */
  uO:{value:0},uK:{value:0},uG:{value:0},uMer:{value:0},uC:{value:V(-.4,0,.92)},uP:{value:new T3.Vector4(0,-99,0,0)},
  /* ombre d'un rapace sur la falaise : position et force, puis de quoi retrouver l'aile et le corps le long d'un rayon (voir faune.js) */
  uAi:{value:new T3.Vector4(0,0,0,0)},uAa:{value:V(1,0,0)},uAb:{value:V(0,0,1)}};
/* lampe frontale : une lumière qui suit le regard, partagée par la roche, les cristaux et les mains */
const LF={uLt:{value:V()},uLd:{value:V(0,0,-1)},uLi:{value:0},uTr:{value:V()},uCl:{value:0}};
const GL=`uniform vec3 uS,uC;uniform float uJ,uL,uT,uO,uK,uG,uMer;uniform sampler2D uN;
vec3 orage(vec3 d){return mix(vec3(.026,.038,.062),vec3(.40,.46,.54),uJ)*(.74+.38*smoothstep(-.3,.8,d.y));}
vec3 cielB(vec3 d){float h=max(d.y,0.);
  vec3 z=mix(vec3(.022,.055,.15),vec3(.07,.22,.52),uJ),m=mix(vec3(.10,.17,.34),vec3(.36,.58,.82),uJ),b=mix(vec3(.50,.29,.36),vec3(1.0,.62,.36),uJ);
  vec3 c=mix(m,z,smoothstep(.08,.7,h));c=mix(b,c,smoothstep(-.03,.24,h));float s=max(dot(d,uS),0.);return mix(c+mix(vec3(.5,.18,.1),vec3(.95,.52,.2),uJ)*s*s*s*s*s*.4,orage(d),uO);}
vec3 soleil(){return mix(vec3(2.1,.85,.5),vec3(2.4,1.7,1.02),uJ)*(1.-.95*uO);}
vec3 fin(vec3 c){return 1.-exp(-c*1.3);}
vec3 brumeB(vec3 d){vec3 c=cielB(normalize(vec3(d.x,max(d.y,.015),d.z)));return mix(c,mix(vec3(.10,.15,.31),vec3(.30,.44,.68),uJ),smoothstep(-.02,-.42,d.y)*.92*(1.-uO));}`;
/* décor et objets : couleurs aux sommets, deux bandes de lumière au bord irrégulier, comme une gouache */
function matDecor({loin=false,brille=false,vallee=false,neige=false,lampe=false,brume=.0011}={}){
  return new T3.ShaderMaterial({uniforms:{...U,uB:{value:brume}},vertexColors:true,defines:{...(loin?{LOIN:1}:{}),...(brille?{BRILLE:1}:{}),...(vallee?{VALLEE:1}:{}),...(neige?{NEIGE:1}:{}),...(lampe?{LAMPE:1}:{})},
  vertexShader:GL+`uniform float uB;varying vec3 vW,vN,vC;varying vec4 vF;
  void main(){vec3 p=position;vec3 n=normal;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vC=color;
  vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec4 uP;varying vec3 vW,vN,vC;varying vec4 vF;
  void main(){vec3 N=normalize(vN);
  #ifdef LOIN
    float n=texture2D(uN,vW.xz*.006+vW.y*.009).r;float o=smoothstep(-34.,34.,vW.y-mix(330.,-190.,uJ)+(n-.5)*60.);
  #else
    float n=texture2D(uN,vW.xz*.21+vW.y*.17).r;float o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4);
  #endif
  #ifdef NEIGE                                               /* vaguelettes creusées par le vent, étirées en travers */
    {float ds=length(cameraPosition-vW),f=1.-smoothstep(6.,34.,ds);vec2 r=(texture2D(uN,vW.xz*vec2(.16,.42)).ba-.5)*1.1+(texture2D(uN,vW.xz*vec2(.55,1.3)+.4).ba-.5)*.7*f;N=normalize(N+vec3(r.x*.7,0.,r.y));}
  #endif
  float l=dot(N,uS);float b=smoothstep(.0,.1,l+(n-.5)*.3)*.55+smoothstep(.38,.5,l+(n-.5)*.28)*.45;
  vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5);
  #ifdef VALLEE                                              /* couleurs tranchées : rocher, forêt et glace codés dans les sommets */
    float q=texture2D(uN,vW.xz*.017+vW.y*vec2(.013,.021)).r*.6+texture2D(uN,vW.xz*.05+vW.y*vec2(.043,.031)).r*.4;
    vec3 k=vec3(.80,.87,.95);k=mix(k,mix(vec3(.12,.115,.14),vec3(.23,.20,.19),smoothstep(.45,.55,q)),smoothstep(.47,.53,vC.r+(q-.5)*1.1));k=mix(k,vec3(.10,.16,.18),smoothstep(.45,.55,vC.g+(q-.5)*.8)*.8);k=mix(k,vec3(.26,.45,.56)+smoothstep(.5,.6,q)*.12,smoothstep(.45,.55,vC.b+(q-.5)*.3));
    vec3 c=k*(.9+.2*n)*(amb+soleil()*b*o);
  #else
  vec3 c=vC*(.86+.28*n)*(amb+soleil()*b*o);
  #endif
  #ifdef LAMPE
    {vec3 k=uP.xyz-vW;float e=dot(k,k);c+=vC*vec3(1.25,.74,.36)*uP.w*(.35+.65*max(dot(N,k)/sqrt(e+.001),0.))/(1.+e*2.4);}
  #endif
  #ifdef BRILLE
    vec3 v=normalize(cameraPosition-vW),r=reflect(-v,N);c+=cielB(r)*(.10+.5*pow(1.-max(dot(v,N),0.),4.))+soleil()*o*pow(max(dot(r,uS),0.),26.)*.5;
  #endif
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`})}
const matGlace=()=>new T3.ShaderMaterial({uniforms:U,defines:{},
  vertexShader:`attribute vec4 aT;varying vec3 vW,vN;varying vec4 vT;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vT=aT;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`varying vec3 vW,vN;varying vec4 vT;
  void main(){vec3 V=normalize(cameraPosition-vW);
  
  #ifdef LEGER
  vec4 a=vec4(.5);
  #else
  vec4 a=texture2D(uN,vW.xy*vec2(.62,.4));
  #endif
  vec4 b=texture2D(uN,vW.xy*vec2(2.3,1.5)+.31);
  vec4 f1=texture2D(uN,vec2(vW.x*1.05,vW.y*.10)+.17);
  vec3 N=normalize(vN+vec3((a.ba-.5)*.5+(b.ba-.5)*.7+vec2((f1.b-.5)*1.1,0.),0.));
  vec2 pr=V.xy/max(V.z,.35);                                   /* les fissures sont DANS la glace : elles glissent quand on bouge la tête */
  vec4 c1=texture2D(uN,(vW.xy-pr*.05)*vec2(.62,.40)),c2=texture2D(uN,(vW.xy-pr*.17)*vec2(.36,.2)+.5);
  float creux=clamp(vT.x,0.,1.),bosse=clamp(-vT.x,0.,1.),bl=vT.y,fi=vT.z,ne=vT.w;
  float cou=f1.r;                                              /* coulures verticales */
  vec3 c=mix(vec3(.055,.30,.42),vec3(.17,.52,.62),smoothstep(.25,.8,c2.r*.6+cou*.4));
  c=mix(c,vec3(.50,.76,.83),smoothstep(.15,1.,bosse+(cou-.5)*.5)*.8);
  c=mix(c,vec3(.008,.075,.15),smoothstep(.02,.95,creux+(c2.r-.5)*.3)*.88);
  float cr=c1.g+c2.g*.5;c+=cr*vec3(.34,.46,.48)*(1.-bl)*(1.-creux*.6);
  #ifndef LEGER
  float bu=smoothstep(.70,.80,texture2D(uN,(vW.xy-pr*.03)*vec2(5.,2.2)).r)*smoothstep(.45,.7,c2.r);c+=bu*vec3(.20,.26,.27)*(1.-fi);
  #endif
  c=mix(c,vec3(.74,.83,.88)*(.78+.34*b.r),bl*.9);
  c=mix(c,mix(vec3(.055,.045,.045),vec3(.20,.145,.105),smoothstep(.35,.7,a.r*.6+c2.r*.4))+cr*vec3(.10,.14,.15),fi*.88);
  float givre=smoothstep(.10,.34,N.y+(b.r-.5)*.5+bosse*.12);c=mix(c,vec3(.80,.87,.93),givre*.8*(1.-fi*.5));
  c=mix(c,vec3(.86,.91,.96),ne);c*=1.-.42*creux*(1.-ne);
  float n=a.r,o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4),l=dot(N,uS);
  float bd=smoothstep(-.02,.16,l+(n-.5)*.25)*.5+smoothstep(.34,.52,l+(b.r-.5)*.3)*.5;
  vec3 amb=mix(mix(vec3(.15,.18,.28),vec3(.34,.35,.42),uJ),mix(vec3(.30,.44,.70),vec3(.58,.78,1.0),uJ),N.y*.5+.5);
  vec3 r=reflect(-V,N);float f=.035+.75*pow(1.-max(dot(V,N),0.),4.);
  vec3 q=c*(amb*1.05+soleil()*bd*o*.5);
  q+=vec3(.05,.30,.34)*o*(.35+.65*c2.r)*(1.-ne)*(1.-fi)*.42;                     /* la lumière traverse la glace */
  q+=cielB(r)*f*(1.-ne*.8)+soleil()*o*pow(max(dot(r,uS),0.),70.)*1.5*(1.-ne*.85);
  gl_FragColor=vec4(fin(q),1.);
  #include <colorspace_fragment>
  }`});

/* ----- Maillage de la glace, modifiable quand une plaque casse ----- */
const mur={nx:112,ny:200,
  X(i){const u=i/this.nx*2-1;return Math.sign(u)*Math.pow(Math.abs(u),1.12)*3.5},Y(j){return -.35+j/this.ny*(HAUT+2.25)},
  sommet(i,j){const k=j*(this.nx+1)+i,x=this.X(i),y=this.Y(j),g=glace(x,y),n=normale(x,y,.045,this.n);this.p.setXYZ(k,x,y,F(x,y));this.no.setXYZ(k,n.x,n.y,n.z);
    const ne=Math.max(ss(HAUT-.15,HAUT+.5,y+.35*(n2(x*2,y*2)-.5)),ss(.55,.8,n.y)*.9,1-ss(.05,.35,y+.2*(n2(x*3,1)-.5)));this.t.setXYZW(k,g.creux,g.blanc,g.fin,ne)},
  faire(sc){const N=(this.nx+1)*(this.ny+1),g=this.g=new T3.BufferGeometry();this.n=V();this.p=new T3.Float32BufferAttribute(N*3,3);this.no=new T3.Float32BufferAttribute(N*3,3);this.t=new T3.Float32BufferAttribute(N*4,4);
    const I=[];for(let j=0;j<this.ny;j++)for(let i=0;i<this.nx;i++){const a=j*(this.nx+1)+i,b=a+1,c=a+this.nx+1,d=c+1;(i+j)%2?I.push(a,b,c,b,d,c):I.push(a,b,d,a,d,c)}
    for(let j=0;j<=this.ny;j++)for(let i=0;i<=this.nx;i++)this.sommet(i,j);
    g.setIndex(I);g.setAttribute('position',this.p);g.setAttribute('normal',this.no);g.setAttribute('aT',this.t);const m=new T3.Mesh(g,this.mat=matGlace());m.frustumCulled=false;sc.add(m);return this.m=m},
  refaire(x,y,r){for(let j=0;j<=this.ny;j++){if(Math.abs(this.Y(j)-y)>r)continue;for(let i=0;i<=this.nx;i++)if(Math.abs(this.X(i)-x)<r)this.sommet(i,j)}this.p.needsUpdate=this.no.needsUpdate=this.t.needsUpdate=true}};
function cratere(x,y,r,p){crateres.push({x,y,r,p});if(crateres.length>60)crateres.shift();mur.refaire(x,y,r*1.6)}
function reparer(){const L=crateres.splice(0);for(const c of L)mur.refaire(c.x,c.y,c.r*1.6);trous.length=0}
