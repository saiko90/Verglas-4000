/* ===================== Falaise de pierre =====================
   On grimpe à mains nues. Le plan des voies est dans voies.js. Chaque prise a une forme, donc une qualité, et la position du corps compte autant que la prise.
   Seuls les coinceurs posés arrêtent une chute. */
let LIEU='glace';
const mettreLieu=l=>{LIEU=l;HAUT=l==='roche'?HR:10};
function facettes(x,y,sx,sy,g,pl){ /* blocs taillés : le plus haut de plusieurs plans inclinés */
  const i=Math.floor(x/sx),j=Math.floor(y/sy);let b=-9;
  for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const I=i+u,J=j+v,dx=x-(I+.2+.6*h2(I+300+g,J))*sx,dy=y-(J+.2+.6*h2(I,J+300+g))*sy,ax=Math.abs(dx)/sx,ay=Math.abs(dy)/sy;
    const z=h2(I+77,J+31+g)*pl+((h2(I+11,J+7+g)-.5)*dx/sx+(h2(I+5,J+23+g)-.42)*dy/sy)*pl*1.9-pl*2.6*Math.max(0,Math.max(ax,ay)-.4);if(z>b)b=z}
  return b}
/* ressauts où la neige s'accroche, pour le décor : trop étroits pour s'y tenir */
const RESSAUTS=[[3.05,.34,-2.4,-.6],[2.35,.26,2.2,3.4],[4.7,.3,1.3,2.9],[6.55,.3,2.2,3.7],[8.1,.3,-5.9,-4.4],[11.9,.26,-4.6,-2.4],[13.6,.34,-7.3,-6.4],[12.7,.3,4.6,6.6],[15.4,.34,1.9,3.6],[16.3,.3,4.4,6.9],[14.4,.28,-4.7,-2.9],[19.7,.3,2.2,4.3],[20.9,.28,-6.6,-4.4],[22.4,.3,3.1,5.4],[18.6,.3,5.2,7.2]];
const dansX=(x,a,b,m=.3)=>ss(a-m,a+m*.3,x)*ss(b+m,b-m*.3,x);
/* ----- La forme de la falaise ----- z = forme(x, y). Tout y est : vires, toits, cheminée, dalle, écaille, niche */
function forme(x,y){
  const ax=Math.abs(x),w=x+.22*(n2(x*.9+70,y*.5)-.5),v=y+.3*(n2(x*.6+30,y*.7)-.5);
  /* la dalle est lisse, et le mur sous la traversée aussi : rien pour les mains */
  const dalle=ss(-4.1,-3.3,x)*ss(.82,.0,x)*ss(17.9,18.9,y),lisse=Math.max(dalle*.72,.6*ss(-5.6,-5,x)*ss(-1.9,-2.5,x)*ss(7.6,8.6,y)*ss(11.1,10.7,y)),r=1-lisse;
  let z=-.1-y*.03+(fb(x*.15+5,y*.12,2)-.5)*.62+(facettes(w,v,1.25,1.0,0,.3)+facettes(w+4+v*.25,v,.5,.4,50,.1))*r+.02*(fb(x*6,y*6,2)-.5);
  z+=.4*Math.exp(-Math.max(y,0)*2.2)*ss(-3.35,-2.75,x);
  /* vires : elles débordent au-dessous, et reculent au-dessus */
  for(let i=1;i<PLATS.length;i++){const p=PLATS[i];if(y<p.y-3||y>p.y+5)continue;const X=dansX(x,p.x0,p.x1,.42);if(X>0)z+=p.d*X*(y<=p.y?.5*ss(p.y-2.4,p.y-.12,y):-.5*(1-ss(p.y+2,p.y+4.6,y)))}
  for(const[h,l,a,b]of RESSAUTS){if(y<h-.6||y>h+.2)continue;const k=dansX(x,a,b);if(k>0)z+=l*k*ss(h-.42,h-.03,y)*ss(h+.075,h+.01,y)}
  /* le grand toit de droite : infranchissable */
  {const X=dansX(x,2.75,6.95,.5);if(X>0&&y>7&&y<11.5)z+=(1.0+.12*(n2(x*2.1,3)-.5))*X*(ss(8.12,8.42,y+.12*(n2(x*1.7,8)-.5))-ss(9.1,11.3,y))}
  /* le toit que l'on passe */
  {const X=dansX(x,-1.35,1.75,.4);if(X>0&&y>12)z+=.62*X*(ss(12.62,13.08,y+.1*(n2(x*2,5)-.5))-ss(14.2,17,y))}
  /* cheminée */
  if(x<-4.6&&y>10&&y<18.5){const d=(x+5.74-.16*Math.sin(y*.7))/.5;z-=.62*Math.exp(-d*d*d*d)*ss(10.6,11.7,y)*ss(18.1,16.9,y);z+=.3*Math.exp(-(((x+4.95)/.3)**2))*ss(10.9,12,y)*ss(17.2,15.9,y)}
  /* la dalle se couche : sa bordure droite fait le dièdre */
  z-=dalle*.2*Math.max(0,Math.min(y,HR)-18);
  /* l'écaille : une lame de pierre détachée du mur */
  if(x>1.4&&x<4.6&&y>10&&y<15){const g=x-(1.86+(y-10.5)*.306),d=(2.95+(y-10.5)*.3)-x,h=(14.72-.25*(x-3))-y;z+=.2*ss(-.02,.05,g)*ss(-.02,.05,d)*ss(-.03,.04,h)*ss(10.3,10.75,y)}
  /* fissures : un sillon */
  {const f=fissure(x,y,.34);if(f.d<.34){const q=f.f.lg(f.t),d=f.d/q[1];z-=q[2]*Math.exp(-d*d)}}
  /* veine de quartz en léger relief, et la niche qu'elle rejoint */
  if(x>4&&y>4.8&&y<8.2){const d=surVeine(x,y);z+=.022*ss(.11,.05,d);const e=Math.hypot((x-NICHE.x)/NICHE.rx,(y-NICHE.y)/NICHE.ry)+.12*(n2(x*7,y*7)-.5);z-=.75*ss(1.1,.86,e)}
  /* les ailes s'avancent et ferment le cirque */
  z+=ss(7.2,14.5,ax)*2.7;
  const hc=HR+(1.5*n2(x*.55+4,2)+.5*n2(x*1.9,6)-.35)*(1-ss(-3.6,-2.8,x)*ss(2.6,1.9,x));if(y>hc)z-=1.05*(y-hc)**2+.12*(y-hc);return z}

/* ----- Carte des hauteurs ----- on calcule la forme une seule fois, sur une grille de 6 cm ; ensuite tout le monde lit la grille.
   La paroi est donc exactement celle que les mains touchent, et la lecture ne coûte presque rien. */
const CEL=.0625,CARTE={x0:-7.5,y0:-12.5,nx:240,ny:624,H:null,AO:null};
function reliefRoche(x,y){const c=CARTE,H=c.H;if(!H)return forme(x,y);const u=(x-c.x0)/CEL,v=(y-c.y0)/CEL;if(!(u>=0&&v>=0&&u<c.nx&&v<c.ny))return forme(x,y);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*(c.nx+1)+i,w=c.nx+1;return(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+w]*(1-a)+H[k+w+1]*a)*b}
function carter(){const c=CARTE,w=c.nx+1,h=c.ny+1,H=new Float32Array(w*h),j0=Math.round((-.5-c.y0)/CEL),i1=Math.round((-2.3-c.x0)/CEL);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(j<j0&&i>i1)continue;H[j*w+i]=forme(c.x0+i*CEL,c.y0+j*CEL)}
  for(let j=0;j<j0;j++)for(let i=i1+1;i<w;i++)H[j*w+i]=H[j0*w+i];
  /* creux et bosses à grande échelle : les creux sont plus sombres */
  const S=new Float64Array((w+1)*(h+1)),W=w+1;for(let j=0;j<h;j++){let s=0;for(let i=0;i<w;i++){s+=H[j*w+i];S[(j+1)*W+i+1]=S[j*W+i+1]+s}}
  const flou=R=>{const A=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=Math.max(0,i-R),b=Math.min(w,i+R+1),d=Math.max(0,j-R),e=Math.min(h,j+R+1);A[j*w+i]=(S[e*W+b]-S[d*W+b]-S[e*W+a]+S[d*W+a])/((b-a)*(e-d))-H[j*w+i]}return A};c.AO=flou(6);c.AO2=flou(20);c.H=H}
const creux=(x,y,A=CARTE.AO)=>{const c=CARTE;if(!A)return 0;const i=Math.round((x-c.x0)/CEL),j=Math.round((y-c.y0)/CEL);return i<0||j<0||i>c.nx||j>c.ny?0:A[j*(c.nx+1)+i]};
/* de combien le mur penche sous un grimpeur : positif en dévers, négatif sur une dalle */
const devers=(x,y)=>(F(x,y+.55)-F(x,y-.75))/1.3;

/* le replat du sommet a été modelé pour la cascade : sur la falaise, on le monte et on le recule jusqu'au bord du mur */
let sommet=()=>LIEU==='roche'?V(-.4,HR-10,CARTE.zs??=forme(-.4,HR)+.42):V();
/* ----- Prises ----- */
const FORMES={
  bac:{nom:'Bac',q:1,mini:.78},reglette:{nom:'Réglette',q:.74,mini:.4},plat:{nom:'Plat',q:.6,mini:.2},
  fissure:{nom:'Fissure',q:.9,mini:.65},inversee:{nom:'Inversée',q:.85,mini:.3},corde:{nom:'Corde',q:.82,mini:.82},coin:{nom:'Coinceur',q:.84,mini:.84}};
const prises=[];
/* d'où à où s'étendent les prises du rebord, tout en haut du mur */
let bordSom=[-2.3,1.7];
function semer(){prises.length=0;const mets=(x,y,ty,v,o={})=>{if(prises.some(p=>Math.hypot(p.x-x,p.y-y)<.2))return;prises.push({x,y,ty,voie:v.id,imp:!!v.imp,discret:!!o.d,fragile:!!o.f})};
  for(const v of VOIES){for(const[x,y,ty,o]of v.P||[])mets(x,y,ty,v,{d:o==='d'});
    if(v.pts){const L=[];let l=0;v.pts.forEach((p,i)=>{if(!i)return;const q=v.pts[i-1],d=Math.hypot(p[0]-q[0],p[1]-q[1]);L.push([l,d,q,p]);l+=d});const n=Math.round(l/v.pas);
      for(let k=0;k<=n;k++){const t=k/n*l,[s,d,q,p]=L.find(a=>t<=a[0]+a[1]+1e-6),u=(t-s)/d,tx=(p[0]-q[0])/d,ty=(p[1]-q[1])/d,o=(k%2?1:-1)*v.amp*(.75+.5*h2(k*7,v.n*13+3));mets(lerp(q[0],p[0],u)-ty*o,lerp(q[1],p[1],u)+tx*o+.05*(h2(k,v.n+9)-.5),v.types[k%v.types.length],v,{f:v.f?.includes(k)})}}}
  for(const f of FIS){const L=[];for(let t=.12;t<f.l;t+=.36)L.push(t);for(const[a,b]of f.z||[])for(const t of[a-.06,b+.06])if(t>.05&&t<f.l-.05&&!L.some(u=>Math.abs(u-t)<.1))L.push(t);for(const t of L){const p=f.en(t);prises.push({x:p.x,y:p.y,tx:p.tx,ty:'fissure',fy:p.ty,z:f.z0(t)})}}
  for(let x=bordSom[0];x<=bordSom[1];x+=.42)prises.push({x:x+(h2(x*50|0,3)-.5)*.16,y:HR+.12+.14*h2(x*50|0,8),ty:'bac',som:true,voie:'sommet'});
  for(const p of prises){p.n=normale(p.x,p.y,.09);p.n.y*=.4;p.n.normalize();p.p=V(p.x,p.y,F(p.x,p.y));p.roll=(h2(p.x*90|0,p.y*90|0)-.5)*.5;
    p.d=p.ty==='inversee'?V(0,1,0):V(-Math.sin(p.roll)*1.2,-1,0).normalize();p.usee=0;p.cassee=false;p.fend0=p.fragile;p.bord=PLATS.some(q=>q.y>p.y&&q.y-p.y<.42&&p.x>q.x0-.2&&p.x<q.x1+.2)}}
/* qualité d'une prise pour ce corps-là : on tire dans le bon sens, ou pas. « fc » : alignement de la main dans une fissure (0 à 1) */
function qualite(h,bx,by,fc=1){if(h.ty==='corde')return FORMES.corde.q;if(h.ty==='coin')return FORMES.coin.q*lerp(.6,1,h.coin.q);const f=FORMES[h.ty],dx=bx-h.x,dy=by-h.y,l=Math.hypot(dx,dy)||1,k=h.ty==='inversee'?ss(-.75,.15,dy):ss(-.1,.9,(dx*h.d.x+dy*h.d.y)/l);return clamp(f.q*lerp(f.mini,1,k)*(h.ty==='fissure'?lerp(.45,1,fc)*(facile()?1:FENTE[h.z||'m'].q):1))}

/* ----- Matière : aplats de couleur, traits d'encre dans les fissures et sur les arêtes, neige à bord net ----- */
function matRoche(){return new T3.ShaderMaterial({defines:{},uniforms:{...U,uB:{value:.0011}},vertexColors:true,
  vertexShader:GL+`attribute float aE,aM;uniform float uB;varying vec3 vW,vN,vC;varying vec4 vF;varying float vE,vM;void main(){vE=aE;vM=aM;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec4 uAi;uniform vec3 uAa,uAb;varying vec3 vW,vN,vC;varying vec4 vF;varying float vE,vM;
  void main(){vec3 N=normalize(vN),Vd=cameraPosition-vW;float ds=length(Vd);Vd/=ds;
  vec2 p=vW.xy+vec2(vW.z*.55,vW.z*.35);
  #ifdef SOCLE
  p=vec2(vW.x+vW.z*.6,vW.y*.8+vW.z*.5)*.36;
  #endif
  #ifdef HAUTE
  float pla=smoothstep(.62,.80,N.y);p=mix(p,vec2(vW.x,vW.z*1.15+vW.y),pla);            /* dessus des vires : le dessin n'est plus étiré */
  #endif
  float a=texture2D(uN,p*.21).r,b=texture2D(uN,p*.83+.37).r;vec4 t1=texture2D(uN,p*vec2(.27,.2)+b*.018);
  #ifdef LEGER
  vec4 t2=vec4(0.);
  #else
  vec4 t2=texture2D(uN,p*vec2(.9,.66)+.4+a*.03);
  #endif

  float k=a*.62+b*.38;vec3 c=vC;
  #ifdef HAUTE
  c=mix(c,max(c*1.9,vec3(.115,.10,.095)),pla);
  #endif
  c*=mix(vec3(.66,.68,.78),vec3(1.),smoothstep(.455,.475,k));c=mix(c,vC*vec3(1.42,1.26,1.05)+.012,smoothstep(.57,.585,k));
  #ifndef LEGER
  vec4 t3=texture2D(uN,p*vec2(1.9,1.5)+.2);float li=smoothstep(.80,.815,t3.r)*smoothstep(.56,.66,a);c=mix(c,vec3(.33,.31,.17),li*.7);
  float ro=smoothstep(.60,.66,texture2D(uN,vec2(p.x*.55+(b-.5)*.10+(t2.r-.5)*.035,p.y*.09+a*.05)).r);c=mix(c,vec3(.30,.155,.075),ro*.42);                /* coulures de rouille */
  #endif
  float ar=smoothstep(.36,.62,vE*(.45+1.1*b)),tr=max(smoothstep(.30,.52,t1.g),smoothstep(.42,.72,t2.g)*.75);
  float enc=max(tr,ar*.85)*mix(1.,.55,smoothstep(6.,40.,ds));
  #ifdef HAUTE
  /* le vent dénude les bords : la neige reste au fond des vires, par plaques */
  float ne=smoothstep(.56,.62,N.y+(b-.5)*.40-smoothstep(12.,60.,ds)*.10-smoothstep(.10,.55,vE)*.55-smoothstep(.485,.40,a*.6+b*.4)*.66*pla);
  #else
  float ne=smoothstep(.40,.46,N.y+(b-.5)*.42-smoothstep(12.,60.,ds)*.12);
  #endif
  float g=1.-max(dot(N,Vd),0.);enc=max(enc,smoothstep(.80,.93,g)*.7*(1.-ne))*(1.-ne*.85);
  float mg=0.,cr=abs(vM);if(cr>.015){float st=texture2D(uN,vW.xy*vec2(4.6,1.1)+vW.z).r*.6+b*.4;mg=smoothstep(.40,.72,cr+(st-.5)*.75);ne*=1.-min(1.,cr*2.5);}
  ne*=1.-.85*step(.004,abs(vM));
  float qz=smoothstep(.40,.50,vC.r)*(1.-smoothstep(.64,.72,vC.r));if(qz>.01){c=mix(c,mix(vec3(.46,.47,.50),vec3(.90,.92,.95),smoothstep(.35,.62,b*.6+a*.4)),qz);enc*=1.-qz*.8;ne*=1.-qz;}
  c=mix(c,mix(vec3(.60,.71,.88),vec3(.83,.89,.96),smoothstep(.43,.49,k+(t2.r-.5)*.12)),ne);c=mix(c,vec3(.72,.73,.74),mg*.72);
  float o=smoothstep(-.7,.7,vW.y-uL+(a-.5)*1.4),l=dot(N,uS);float bd=smoothstep(.0,.05,l+(b-.5)*.22)*.55+smoothstep(.42,.48,l+(b-.5)*.22)*.45;
  vec3 amb=mix(mix(vec3(.24,.25,.35),vec3(.38,.38,.44),uJ),mix(vec3(.42,.53,.78),vec3(.62,.78,1.0),uJ),N.y*.5+.5);
  #ifdef HAUTE
  if(uAi.w>.01){vec3 r=vW-uAi.xyz;if(dot(r,uS)<0.){float u=abs(dot(r,uAa)),v=dot(r,uAb);float q=uAi.w*max(smoothstep(.07,-.05,abs(v+.06)-.235*(1.-u*u*.62))*smoothstep(1.10,.96,u),smoothstep(.07,-.03,u-.10)*smoothstep(.62,.52,abs(v-.08)));bd*=1.-q;amb*=1.-.38*q;}}   /* un rapace passe devant le soleil */
  #endif
  c=mix(c*(amb*1.3+soleil()*bd*o*.92),vec3(.012,.014,.026)+c*.10,enc*.92);
  if(qz>.01){vec3 i=floor(vW*46.);float h=fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.5);vec3 q=normalize(vec3(h,fract(h*57.),fract(h*131.))-.5);c+=qz*vec3(1.25,1.2,1.35)*step(.86,h)*pow(max(dot(q,Vd),0.),18.)*2.6*(.35+.65*uJ);}
  if(vE>2.){float gi=smoothstep(.05,.2,vC.b);c=mix(vC,mix(vec3(.30,.44,.60),vC*1.12+.05,smoothstep(.42,.56,b*.55+t1.r*.45))*mix(.42,1.05,uJ)+vec3(.55)*smoothstep(.70,.74,t1.r)*uJ,gi);}                /* fissure : noire au fond, ou pleine de glace */
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`})}

function dur(g){const h=g.index?g.toNonIndexed():g;h.computeVertexNormals();return h}
/* La paroi est découpée en morceaux de 3,75 m sur 4,5 m, chacun en deux finesses : complète de près, quatre fois plus légère de loin.
   Le casque ne dessine que les morceaux qui sont dans la vue. */
const falaise={pret:false,B:[],
  faire(sc){if(this.pret)return;this.pret=true;const L=LIEU,H0=HAUT;mettreLieu('roche');carter();semer();
    const G=this.g=new T3.Group(),mat=this.mat=matRoche();mat.defines.HAUTE=1;sc.add(G);const nx=60,ny=72;
    /* où ranger chaque prise */
    const D={},cle=(a,b)=>a+'_'+b;prises.forEach((p,k)=>{if(p.ty==='fissure')return;p.vx=[];const a=clamp(Math.floor((p.x-CARTE.x0)/CEL/nx),0,3),b=Math.floor((p.y+.5)/CEL/ny);(D[cle(a,b)]??=[]).push([p,k])});
    for(let a=0;a<4;a++)for(let b=-3;b<6;b++){if(b<0&&a>1)continue;const i0=a*nx,j0=Math.round((-.5-CARTE.y0)/CEL)+b*ny,M=[1,2].map(pas=>{const l=[this.morceau(i0,j0,nx,ny,pas),...this.rubans(CARTE.x0+i0*CEL,CARTE.y0+j0*CEL,nx*CEL,ny*CEL,pas)];for(const[p,k]of D[cle(a,b)]||[]){const o=this.sculpter(p,k,pas>1);o.prise=p;l.push(o)}const m=new T3.Mesh(this.coudre(l),mat);m.renderOrder=-9;/* la paroi d'abord : ce qu'elle cache n'est jamais dessiné */
        /* où commence chaque prise dans le morceau : on pourra la cacher, la fendre ou la casser sans rien reconstruire */
        {let v=0;for(const o of l){const n=o.P.length/3;if(o.prise)o.prise.vx.push({g:m.geometry,o:v,n,nu:o.nu,nv:o.nv,K:o.K});v+=n}}m.geometry.computeBoundingSphere();G.add(m);return m});
      const x0=CARTE.x0+i0*CEL,y0=CARTE.y0+j0*CEL;this.B.push({x0,x1:x0+nx*CEL,y0,y1:y0+ny*CEL,M,fin:false});M[0].visible=false}
    /* les ailes, de chaque côté : on n'y va pas */
    for(const s of[-1,1]){const n=30,m=92,o={P:[],N:[],C:[],E:[],A:[],I:[]},c=new T3.Color(),X=i=>s*(7.3+Math.pow(i/n,1.15)*8),Y=j=>lerp(s<0?-9:-.6,HR+3.2,j/m),n3=V();
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=X(i),y=Y(j),h=HR-1.5*ss(9,14,Math.abs(x))+1.6*(n2(x*.5,3)-.5),z=forme(x,Math.min(y,HR))-(y>h?(y-h)*2.1:0)-(i?0:.12),e=.14,f=(a,b)=>forme(a,Math.min(b,HR))-(b>h?(b-h)*2.1:0);n3.set(f(x-e,y)-f(x+e,y),f(x,y-e)-f(x,y+e),2*e).normalize();o.P.push(x,y,z);o.N.push(n3.x,n3.y,n3.z);this.teinte(x,y,c);if(y>h+.2)c.setRGB(.8,.87,.95);o.C.push(c.r,c.g,c.b);o.E.push(0);o.A.push(0)}
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;s>0?((i+j)%2?o.I.push(a,b,d,b,e,d):o.I.push(a,b,e,a,e,d)):((i+j)%2?o.I.push(a,d,b,b,d,e):o.I.push(a,e,b,a,d,e))}
      const g=new T3.Mesh(this.coudre(s>0?[o,...GRADINS.map(q=>this.gradin(q))]:[o]),mat);g.renderOrder=-9;g.geometry.computeBoundingSphere();G.add(g)}
    mettreLieu(L);HAUT=H0;G.visible=LIEU==='roche'},
  /* un ressaut de l'aile droite, là où se tiennent les bouquetins : une petite grille serrée posée sur la paroi */
  gradin([gx,h,l,b]){const o={P:[],N:[],C:[],E:[],A:[],I:[]},c=new T3.Color(),n=V(),nx=22,Y=[-.70,-.56,-.42,-.30,-.20,-.11,-.05,-.012,.012,.03,.05,.075,.12,.22],Z=(x,y)=>forme(x,y)+l*dansX(x,gx-b,gx+b,.28)*(1+.25*(n2(x*2.3,h)-.5))*ss(h-.62,h-.05,y)*ss(h+.080,h+.008,y);
    Y.forEach((dy,j)=>{for(let i=0;i<=nx;i++){const x=gx+(i/nx*2-1)*(b+.42),y=h+dy,bo=!i||i===nx||!j||j===Y.length-1,e=.03;n.set(Z(x-e,y)-Z(x+e,y),Z(x,y-e)-Z(x,y+e),2*e).normalize();o.P.push(x,y,Z(x,y)+(bo?-.12:.03));o.N.push(n.x,n.y,n.z);this.teinte(x,y,c);o.C.push(c.r,c.g,c.b);o.E.push(Math.abs(dy+.012)<.01?.75:0);o.A.push(0)}});
    for(let j=0;j<Y.length-1;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,q=a+1,d=a+nx+1,e=d+1;(i+j)%2?o.I.push(a,q,d,q,e,d):o.I.push(a,q,e,a,e,d)}return o},
  /* un morceau de paroi lu dans la carte ; pas = 1 ou 2 mailles. Une jupe rentrée masque les raccords entre deux finesses */
  morceau(i0,j0,nx,ny,pas){const c=CARTE,w=c.nx+1,H=c.H,o={P:[],N:[],C:[],E:[],A:[],I:[]},co=new T3.Color(),at=(i,j)=>H[clamp(j,0,c.ny)*w+clamp(i,0,c.nx)],mx=nx/pas,my=ny/pas,R=mx+3,encre=(i,j)=>{const z=at(i,j),q=(at(i+1,j)+at(i-1,j)+at(i,j+1)+at(i,j-1))/4-z;return clamp(q>0?q/.0195:-q/.035)};
    for(let v=-1;v<=my+1;v++)for(let u=-1;u<=mx+1;u++){const b=u<0||v<0||u>mx||v>my,i=i0+clamp(u,0,mx)*pas,j=j0+clamp(v,0,my)*pas,x=c.x0+i*CEL,y=c.y0+j*CEL,z=at(i,j);let nX=at(i-1,j)-at(i+1,j),nY=at(i,j-1)-at(i,j+1),nZ=2*CEL,l=1/Math.hypot(nX,nY,nZ);
      o.P.push(x,y,z-(b?.3:0));o.N.push(nX*l,nY*l,nZ*l);this.ton(x,y,co);const neige=y>HR+.25&&x>-3&&x<2.1||y>HR+1.9||y<.1&&x>-2.95;if(neige)co.setRGB(.8,.87,.95);o.C.push(co.r,co.g,co.b);
      o.E.push(neige||y<.2&&x>-3||y>HR+1.6?0:encre(i,j)*.34+(encre(i+1,j)+encre(i-1,j)+encre(i,j+1)+encre(i,j-1))*.13+(encre(i+1,j+1)+encre(i-1,j+1)+encre(i+1,j-1)+encre(i-1,j-1))*.035);o.A.push(0)}
    for(let v=0;v<my+2;v++)for(let u=0;u<mx+2;u++){const a=v*R+u,b=a+1,d=a+R,e=d+1;(u+v)%2?o.I.push(a,b,d,b,e,d):o.I.push(a,b,e,a,e,d)}return o},
  /* fissures : un ruban qui suit le fond du sillon, noir au milieu, brun au bord, bleu quand la glace le remplit. De loin, le sillon n'existe plus, on pose le ruban par-dessus */
  rubans(x0,y0,l,h,pas){const L=[];FIS.forEach((f,q)=>{let o=null,k=0;const p0=pas>1?.11:.045;for(let t=0;t<=f.l+1e-6;t+=p0){const u=Math.min(t,f.l),p=f.en(u),gl=f.z0(u)==='g',b=.010*(n2(t*9,q)-.5),bo=ss(0,.3,t)*ss(0,.3,f.l-t),w=(f.lg(u)[0]*(.72+.56*n2(t*7,q*5))*lerp(.25,1,bo)+.0015)*(pas>1?1.25:1),x=p.x-p.ty*b,y=p.y+p.tx*b;
      const dedans=x>=x0-.06&&x<x0+l&&y>=y0-.06&&y<y0+h;if(!dedans){o=null;continue}if(!o){o={P:[],N:[],C:[],E:[],A:[],I:[]};L.push(o);k=0}
      const zl=pas>1?Math.max(F(x-p.ty*.13,y+p.tx*.13),F(x+p.ty*.13,y-p.tx*.13),F(x,y))+.03:0;for(const s of[1,0,-1]){const W=w*(gl?.55+1.0*n2(t*(8+s)+40*s,q+7):1),X=x-s*p.ty*W,Y=y+s*p.tx*W,v=.9+.2*n2(t*13+s,q);o.P.push(X,Y,pas>1?zl:F(X,Y)+(s?.007:gl?.014+.030*n2(t*11,q+9):.016));o.N.push(0,0,1);if(gl){const e=.62+.75*n2(t*17+s*5,q+3);o.C.push((s?.36:.60)*e,(s?.50:.74)*e,(s?.66:.88)*e)}else s?o.C.push(.028,.023,.021):o.C.push(.002,.0025,.006);o.E.push(3);o.A.push(.005)}
      const n=k*3;if(k)for(const d of[0,1])o.I.push(n-3+d,n-2+d,n+d,n-2+d,n+1+d,n+d,n-3+d,n+d,n-2+d,n-2+d,n+d,n+1+d);k++}});return L.filter(o=>o.I.length)},

  /* ----- Une montée n'est jamais tout à fait la même : selon le niveau, des prises manquent et d'autres sont fendues -----
     Chaque voie reste faisable : on vérifie qu'on peut toujours passer d'une prise à la suivante sans dépasser une longueur de bras. */
  peindre(h,e){if((h.et||'')===e||!h.vx)return;h.et=e;for(const v of h.vx){const A=v.g.attributes;v.s??={position:A.position.array.slice(v.o*3,(v.o+v.n)*3),color:A.color.array.slice(v.o*3,(v.o+v.n)*3),aE:A.aE.array.slice(v.o,v.o+v.n)};for(const k in v.s){A[k].array.set(v.s[k],v.o*(k==='aE'?1:3));A[k].needsUpdate=true}
      if(e==='absente')for(let i=0;i<v.n;i++){const q=(v.o+i)*3,P=A.position.array;P[q]-=.3*h.n.x;P[q+1]-=.3*h.n.y;P[q+2]-=.3*h.n.z}
      /* fendue : le bloc est plus sombre, un peu sorti du mur, et des fractures le traversent */
      if(e==='fendue'){const fin=v.nu>8,g=h.x*31|0,x0=2+Math.floor(h2(g,5)*(v.nu-5)),y1=c=>clamp(Math.round(v.nv*.30+(n2(c*.8+g,3)-.5)*5),1,v.nv-3),x1=l=>clamp(x0+Math.round((n2(l*.9+g,8)-.5)*4),1,v.nu-2);
        for(let i=0;i<v.n;i++){const q=v.o+i,c=i%v.nu,l=(i/v.nu)|0,b=Math.min(c,v.nu-1-c,l,v.nv-1-l),w=fin?[0,.45,1][Math.min(2,b)]:.55*Math.min(1,b);for(let k=0;k<3;k++)A.color.array[q*3+k]*=lerp(1,[.56,.58,.68][k],w);A.position.array[q*3+2]+=.012*w;A.position.array[q*3+1]-=.008*w;
          if(fin&&b>0&&(l===y1(c)||c>x0-1&&l===y1(c)+(c-x0>>1)||c===x1(l)&&l>=y1(c)))A.aE.array[q]=1.15}}}},
  /* magnésie : celle des autres grimpeurs dépend du niveau, celle de tes mains reste là où tu es passé */
  craie(h){if(!h.vx)return;const q=h.off?0:Math.max(h.mien||0,h.discret||h.fragile?0:h.mag||0);if(h.q===q)return;h.q=q;for(const v of h.vx){const a=v.g.attributes.aM;for(let i=0;i<v.n;i++)a.array[v.o+i]=.0045+(v.K[i]>0?.0015+q*v.K[i]:0);a.needsUpdate=true}},
  craies(){prises.forEach((h,k)=>{const r=h2(k*3,17),b=.34+.5*h2(k,17);h.mag=Jeu.niv==='facile'?1.3*b:Jeu.niv==='hardcore'?0:r<.5?0:(h.imp?.46:.5)+.2*b;this.craie(h)})},
  tirer(){if(!this.g)return;const[pa,nf]={facile:[0,0],normal:[.20,5],hardcore:[.36,9]}[Jeu.niv],R=hard()?.94:.82,melange=L=>{for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
    for(const h of prises){h.off=false;h.fragile=h.fend0;h.usee=0}for(const k in TRAJET){const T=TRAJET[k];if(T.r===undefined){T.r=0;while(T.r<1.3&&!passe(k,T.r))T.r+=.02}}const L=melange(prises.filter(h=>h.ty!=='fissure'&&!h.som&&!h.bord&&TRAJET[h.voie]));
    let n=Math.round(pa*L.length),k=0;for(const h of L){if(n<=0)break;h.off=true;if(passe(h.voie,R))n--;else h.off=false}
    for(const h of L){if(k>=nf)break;if(h.off||h.fragile||!['bac','reglette'].includes(h.ty)||h.y<1.9)continue;h.off=true;const ok=passe(h.voie,R);h.off=false;if(ok){h.fragile=true;k++}}
    for(const h of prises){h.cassee=h.off;h.mien=0;this.peindre(h,h.off?'absente':h.fragile?'fendue':'')}this.craies()},
  chauffer(){if(this.chaud||!this.g)return;this.chaud=2;for(const b of this.B)for(const m of b.M){m.visible=true;m.frustumCulled=false}},
  /* finesse de chaque morceau selon la distance à la tête */
  affiner(p){
    /* tous les morceaux passent une fois à la carte graphique pendant le fondu : aucun ne fera de secousse la première fois qu'on l'approche */
    if(this.chaud===2){this.chaud=1;return}if(this.chaud===1){this.chaud=.5;for(const b of this.B){b.vu=false;for(const m of b.M)m.frustumCulled=true}}
    for(const b of this.B){const d=Math.hypot(Math.max(b.x0-p.x,0,p.x-b.x1),Math.max(b.y0-p.y,0,p.y-b.y1),Math.max(0,p.z-1.5)),f=d<(b.fin?3.1:2.5);if(f!==b.fin||!b.vu){b.vu=true;b.fin=f;b.M[0].visible=f;b.M[1].visible=!f}}},
  /* une prise : une petite grille posée sur la paroi, resserrée sur l'arête où passent les doigts, qui se fond dans la roche au bord */
  sculpter(p,k,leger){const ty=p.ty,U=leger?[-.25,-.13,-.05,.05,.13,.25]:[-.25,-.185,-.14,-.11,-.065,-.02,.03,.075,.112,.145,.19,.25],T={bac:[.036,.082,.13],reglette:[.014,.047,.112],plat:[.02,.08,.13],inversee:[-.05,.074,.105]}[ty],g=p.som?1.25:(.86+.34*h2(k,51))*(p.discret?.72:1),
      W=leger?(ty==='plat'?[-.2,-.1,-.02,.07,.19]:ty==='inversee'?[-.12,-.026,.0,.06,.25]:[-.24,-.09,-.004,.018,.13]):ty==='plat'?[-.2,-.15,-.105,-.065,-.02,.025,.065,.1,.14,.19]:ty==='inversee'?[-.12,-.06,-.026,-.004,.018,.05,.09,.14,.19,.25]:[-.24,-.17,-.115,-.07,-.032,-.004,.016,.034,.07,.13],
      nu=U.length,nv=W.length,co=Math.cos(p.roll*.8),si=Math.sin(p.roll*.8),P=[],N=[],C=[],E=[],A=[],K=[],I=[],n=V(),c=new T3.Color();
    const haut=(u,v)=>{const ax=ss(T[2]+.045,T[2]-.035,Math.abs(u+.02*(h2(k,3)-.5)));if(ty==='plat')return T[1]*ss(1.12,.2,Math.hypot(u/.155,v/.125));
      if(ty==='inversee')return T[1]*ax*(v<0?ss(-.026,-.002,v):1-ss(0,.2,v)**.75);
      return ax*(v>0?T[1]*ss(.018,0,v)-(ty==='bac'?.016:.006)*Math.exp(-(((v-.034)/.018)**2)):T[1]*Math.pow(1-ss(0,ty==='bac'?.23:.15,-v),.8))};
    /* juste sous une vire, la grille s'arrête au bord : elle ne doit pas s'étaler sur le dessus */
    const vi=PLATS.find(q=>q.y&&p.y<q.y&&p.y>q.y-.34&&p.x>q.x0-.2&&p.x<q.x1+.2);
    const pt=(i,j,o)=>{const u=U[i]*g,v=W[j]*(ty==='plat'||ty==='inversee'?1:.7+.5*h2(k,29)*(W[j]<0?1:.6)),m=Math.max(Math.abs(i/(nu-1)*2-1),Math.abs(j/(nv-1)*2-1)),b=m>.99?1:0,du=u+(b?0:.022*(n2(v*22+k,k)-.5)),dv=v+(b?0:.03*(n2(u*15+k*3,4)-.5)+.014*(n2(u*41+k,9)-.5)),y0=ty==='plat'?0:T[0],x=p.x+du*co-(dv+y0)*si;let y=p.y+du*si+(dv+y0)*co;if(vi&&y>vi.y-.008)y=vi.y-.008;const fq=fissure(x,y,.26),fe=fq.f?Math.max(0,fq.f.lg(fq.t)[1]-.078):0,fi=ss(.045+fe,.11+fe,fq.d);return o.set(x,y,F(x,y)+(b?-.018-(leger?.02:0):haut(U[i],W[j])*(.82+.3*n2(u*13+k,v*13))*fi*(p.discret?.8:1)+lerp(-.012,.006,fi)))};
    const G=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)G.push(pt(i,j,V()));const du=V(),dv=V();
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=G[j*nu+i],bo=!i||!j||i===nu-1||j===nv-1;if(bo)normale(q.x,q.y,.035,n);else n.crossVectors(du.subVectors(G[j*nu+i+1],G[j*nu+i-1]),dv.subVectors(G[(j+1)*nu+i],G[(j-1)*nu+i])).normalize();
      P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);this.ton(q.x,q.y,c);C.push(c.r,c.g,c.b);const ax=ss(T[2]+.02,T[2]-.04,Math.abs(U[i])),v=W[j];
      E.push(bo||ty==='plat'?0:ax*(Math.abs(v+.004)<.005?.62:0));
      K.push(bo?0:ty==='plat'?.8*ss(.95,.35,Math.hypot(U[i]/.13,(v-.02)/.09)):ax*Math.exp(-(((v-(ty==='inversee'?-.012:.0))/.036)**2)));A.push(bo?.0045:.006)}
    for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i,b=a+1,d=a+nu,e=d+1;(i+j)%2?I.push(a,b,d,b,e,d):I.push(a,b,e,a,e,d)}
    return{P,N,C,E,A,K,I,nu,nv}},
  coudre(L){const n=(k,q)=>{let s=0;for(const o of L)s+=o[k].length;return new q(s)},r={P:n('P',Float32Array),N:n('N',Float32Array),C:n('C',Float32Array),E:n('E',Float32Array),A:n('A',Float32Array)},I=n('I',Uint32Array),q={P:0,N:0,C:0,E:0,A:0};let v=0,t=0;
    for(const o of L){for(const k of['P','N','C','E','A']){r[k].set(o[k],q[k]);q[k]+=o[k].length}for(const i of o.I)I[t++]=i+v;v+=o.P.length/3}
    const g=new T3.BufferGeometry();for(const[k,m,s]of[['P','position',3],['N','normal',3],['C','color',3],['E','aE',1],['A','aM',1]])g.setAttribute(m,new T3.BufferAttribute(r[k],s));g.setIndex(new T3.BufferAttribute(I,1));return g},
  teinte(x,y,c){const q=fb(x*.55+3,y*.4,3);c.setRGB(.185,.162,.155);c.lerp(TON1,ss(.45,.62,q));c.lerp(TON2,ss(.52,.36,q)*.8);return c},
  /* couleur de la grande falaise : chaque secteur a la sienne, les creux sont sombres, la veine est blanche */
  ton(x,y,c){this.teinte(x,y,c);const f=(k,t)=>{if(k>.001)c.lerp(t,k)};
    f(.62*ss(-4,-3.2,x)*ss(.7,.1,x)*ss(17.6,19,y),TON3);f(.5*ss(-4.7,-5.2,x)*ss(10.8,12.4,y)*ss(18.5,16.8,y),TON2);f(.45*ss(1.7,2.2,x-(y-10.5)*.3+.3)*ss(3.3,2.9,x-(y-10.5)*.3)*ss(10.3,10.8,y)*ss(15.2,14.6,y),TON4);f(.4*ss(3,4,x)*ss(7.2,5,y)*ss(.5,2,y),TON3);
    const a=creux(x,y),b=creux(x,y,CARTE.AO2);c.multiplyScalar((1-.5*ss(.04,.36,a))*(1-.55*ss(.1,.62,b))*(1+.12*ss(.04,.3,-a)+.14*ss(.1,.5,-b)));
    if(x>4.2&&y>4.8&&y<8.2){const d=surVeine(x,y)+.05*(n2(x*9,y*9)-.5);c.lerp(QZ,ss(.075,.045,d))}return c}};
const TON1=new T3.Color(.27,.215,.165),TON2=new T3.Color(.135,.15,.19),TON3=new T3.Color(.335,.262,.175),TON4=new T3.Color(.30,.19,.13),QZ=new T3.Color(.60,.585,.57);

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
  if(h.ty==='bac'){d=V(0,.86,0).addScaledVector(i,.5);pa=V(0,-.5,0).addScaledVector(i,.86)}else if(h.ty==='corde'||h.ty==='coin'){d=V(-k,.15,0);pa=i.clone()}else if(h.ty==='fissure'){d=V(0,.3,0).addScaledVector(i,.95);pa=Math.abs(h.tx||0)>.7?V(0,-1,0):V(-k,0,0)}else if(h.ty==='inversee'){d=i.clone().add(V(0,.1,0));pa=V(0,1,0)}else{d=V(0,1,0).addScaledVector(i,h.ty==='plat'?.35:.12);pa=i.clone()}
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

/* départ et arrivée de chaque voie, pour vérifier qu'elle passe. v : ses prises, p : la vire d'où l'on part, a : où l'on doit arriver */
const TRAJET={rampe:{v:['rampe'],p:'pied',a:h=>h.y>5.6},vire:{v:['vire'],p:'choucas',a:h=>h.y>8.8},fissure:{v:['fissure'],p:'pied',a:h=>h.y>8.9},grandes:{v:['grandes'],p:'pied',a:h=>h.y>6.8},toit:{v:['toit','g2'],p:'grande',a:h=>h.y>16.9},
  traversee:{v:['traversee','cheminee','g2'],p:'grande',a:h=>h.y>16.95&&h.x>-3.9&&h.x<-2.5},ecaille:{v:['ecaille','g2'],p:'grande',a:h=>h.y>13.9},dalle:{v:['dalle','g3','sommet'],p:'soleil',a:h=>h.som&&h.x<-1.2},diedre:{v:['diedre','g3','sommet'],p:'soleil',a:h=>h.som&&h.x>-1.2}};TRAJET.cheminee=TRAJET.traversee;
/* deux prises se suivent si l'on peut tenir l'une et atteindre l'autre. Par défaut, R est la longueur de bras du niveau, jamais moins que ce que la voie demande déjà */
function passe(voie,R){const T=TRAJET[voie],q=PLAT[T.p],L=T.L??=prises.filter(h=>T.v.includes(h.voie)&&!h.discret&&!h.fend0||h.ty==='fissure'&&prises.some(q=>T.v.includes(q.voie)&&!/^g\d|som/.test(q.voie)&&!q.discret&&Math.hypot(q.x-h.x,q.y-h.y)<.75)),vu=new Set(),F=[];R=Math.max(R,(T.r||0)+.005);
  const bon=h=>!h.off&&!h.fragile&&h.z!=='g';for(const h of L)if(bon(h)&&h.y>q.y+.9&&h.y<q.y+2.02&&h.x>q.x0-.5&&h.x<q.x1+.5){vu.add(h);F.push(h)}
  while(F.length){const h=F.pop();if(T.a(h))return true;for(const o of L)if(!vu.has(o)&&bon(o)&&o.y-h.y<.78&&h.y-o.y<.7&&o.p.distanceTo(h.p)<R){vu.add(o);F.push(o)}}return false}
