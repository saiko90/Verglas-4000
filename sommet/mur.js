/* ===================== Les longueurs au-dessus du refuge =====================
   Le même mur que l'essai sous la cabane Solvay, mais la forme, les vires, les voies et les fissures changent à chaque longueur (plans.js, l1.bin à l5.bin).
   Repère : x vers la droite, y vers le haut depuis le pied, z vers le vide. */
const plan2=(A,L)=>{A.length=0;A.push(...L)};
const Long={k:0,D:{},cur:null,
  /* les données d'une longueur : le mur tous les 12,5 cm, la crête, et l'anneau de relief proche */
  async charger(k){if(this.D[k])return this.D[k];const r=await fetch(`l${k}.bin`);if(!r.ok)throw new Error('longueur '+r.status);const b=await r.arrayBuffer(),[nx,ny,n,m]=new Int32Array(b,0,4);let o=16;const pr=(T,l)=>{o=Math.ceil(o/4)*4;const a=new T(b,o,l);o+=a.byteLength;return a};
    const Z=new Int16Array(b,o,nx*ny);o+=Z.byteLength;const top=new Int16Array(b,o,nx);o+=top.byteLength;const P=pr(Int16Array,n*3),N=pr(Int8Array,n*3),C=pr(Uint8Array,n*3),I=pr(Uint16Array,m*3);return this.D[k]={nx,ny,Z,top,P,N,C,I,L:LONGUEURS[k-1]}},
  reel(x,y){const m=this.cur,u=clamp((x+8.5)*8,0,m.nx-1.001),v=clamp((y+12.5)*8,0,m.ny-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*m.nx+i,Z=m.Z;return((Z[k]*(1-a)+Z[k+1]*a)*(1-b)+(Z[k+m.nx]*(1-a)+Z[k+m.nx+1]*a)*b)*.001},
  crete(x){const m=this.cur,u=clamp((x+8.5)*8,0,m.nx-1.001),i=u|0,a=u-i;return(m.top[i]*(1-a)+m.top[i+1]*a)*.001}};
const REEL=(x,y)=>Long.reel(x,y);
/* le plan d'une longueur remplace celui du jeu */
function planter(D){Long.cur=D;Long.k=D.L.k;const L=D.L;plan2(PLATS,L.plats.map(p=>({...p})));for(const k in PLAT)delete PLAT[k];for(const p of PLATS)PLAT[p.id]=p;plan2(FIS,L.fis.map(f=>({...f,pts:f.pts.map(p=>[...p])})));FIS.forEach(tracer);
  plan2(VOIES,L.voies.map(v=>({...v})));for(const k in VOIE)delete VOIE[k];for(const v of VOIES)VOIE[v.id]=v;bordSom=L.som;plan2(VEINE,[[60,-60],[60.1,-60]]);Object.assign(NICHE,{x:60,y:-60});CULS.length=0;RESSAUTS.length=0;for(const k in TRAJET)delete TRAJET[k];
  for(const k in L.traj){const t=L.traj[k];TRAJET[k]={v:t.v,p:t.p,a:t.som?h=>h.som:h=>h.y>t.y&&h.x>t.x0&&h.x<t.x1}}}
/* ----- La forme ----- */
const cime=x=>{const[c,l]=Long.cur.L.tr,u=Math.abs(x-c);return u<l-.4?HR:lerp(HR,Math.min(Long.crete(x)-.1,26.2),ss(l-.4,l+1.1,u))};
const FE=30/DEG,cF=Math.cos(FE),sF=Math.sin(FE);
const lames=(x,y)=>{const u=x*cF+y*sF,v=-x*sF+y*cF,a=u+.35*(n2(x*.8+70,y*.6)-.5),b=v+.22*(n2(x*.7+30,y*.8)-.5);return facettes(a,b,1.45,.52,0,.16)+facettes(a+4,b*1.03,.52,.22,50,.078)+.012*(fb(x*6,y*6,2)-.5)};
forme=function(x,y){
  const T=cime(x),h=y-T;if(h>0)return forme(x,T)-.12*h-1.05*Math.min(h,.35)**2-Math.max(0,h-.35)*1.3;
  let dy=0,o=0;
  for(const p of PLATS){if(y<p.y-3.4||y>p.y+4.4)continue;const X=dansX(x,p.x0,p.x1,.55);if(X<=0)continue;
    const nat=REEL(x,p.y-p.w)-REEL(x,p.y+p.w),b=Math.max(0,p.d-nat)*.5*X;
    if(y>p.y){dy+=p.w*X*Math.exp(-(y-p.y)/.7);o-=b*(1-ss(p.y+1.3,p.y+4.3,y))}else{dy-=p.w*X*Math.exp(-(p.y-y)/.7);o+=b*ss(p.y-3.3,p.y-.1,y)}}
  let z=REEL(x,y+dy)+o+(lames(x+Long.k*17,y+Long.k*5)-.02)*ss(7.7,6.9,Math.abs(x));
  const f=fissure(x,y,.34);if(f.d<.34){const q=f.f.lg(f.t),d=f.d/q[1];z-=q[2]*Math.exp(-d*d)}
  return z};
/* fabriquer une longueur demande une bonne seconde de calcul : on respire entre deux tranches, l'image ne se fige pas */
const Souffle={t:0,max(){return!window.PRET?28:Asc.voile||uA.value>.95?(Jeu.vr?11:24):Jeu.vr?5.5:12},
  async pause(){if(performance.now()-this.t<this.max())return;await(window.PRET?wait(.0001):new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)}));this.t=performance.now()}};
async function carterDoux(){const c=CARTE,w=c.nx+1,h=c.ny+1,H=new Float32Array(w*h);for(let j=0;j<h;j++){for(let i=0;i<w;i++)H[j*w+i]=forme(c.x0+i*CEL,c.y0+j*CEL);await Souffle.pause()}
  const S=new Float64Array((w+1)*(h+1)),W=w+1;for(let j=0;j<h;j++){let s=0;for(let i=0;i<w;i++){s+=H[j*w+i];S[(j+1)*W+i+1]=S[j*W+i+1]+s}}
  const flou=async R=>{const A=new Float32Array(w*h);for(let j=0;j<h;j++){for(let i=0;i<w;i++){const r=Math.min(R,i,j,w-1-i,h-1-j),a=i-r,b=i+r+1,d=j-r,e=j+r+1;A[j*w+i]=(S[e*W+b]-S[d*W+b]-S[e*W+a]+S[d*W+a])/((b-a)*(e-d))-H[j*w+i]}if(!(j&15))await Souffle.pause()}return A};c.AO=await flou(6);c.AO2=await flou(20);c.H=H}
const GR1=new T3.Color(.300,.292,.262),GR2=new T3.Color(.205,.205,.205),GR3=new T3.Color(.345,.268,.180),GR4=new T3.Color(.140,.150,.172);
/* la Tour Rouge porte bien son nom ; plus haut, la roche est plus sombre */
const TONS=[,[1,.75,.7],[1,1.15,.55,1.12,.94,.86],[1,.45,1.1,.94,.97,1.03],[1,.6,.9,.98,.99,1],[1,.8,.6,1.05,1.0,.93]];
const teinte0=(x,y,c)=>{const t=TONS[Long.k]||TONS[1],k=Long.k*13,u=x*cF+y*sF,v=-x*sF+y*cF,q=fb(u*.35+3+k,v*1.3,3),r=fb(u*.22+40+k,v*.7+9,3);c.copy(GR2).lerp(GR1,ss(.40,.58,q));c.lerp(GR3,Math.min(1,ss(.56,.68,r)*t[1]));c.lerp(GR4,Math.min(1,ss(.42,.32,r)*t[2]));if(t.length>3){c.r*=t[3];c.g*=t[4];c.b*=t[5]}return c};
falaise.ton=function(x,y,c){teinte0(x,y,c);const a=creux(x,y),b=creux(x,y,CARTE.AO2);c.multiplyScalar((1-.12*ss(.05,.32,a))*(1-.42*ss(.12,.65,b))*(1+.10*ss(.04,.25,-a)+.10*ss(.1,.5,-b)));return c};
falaise.morceau=function(i0,j0,nx,ny,pas){const c=CARTE,w=c.nx+1,H=c.H,o={P:[],N:[],C:[],E:[],A:[],I:[]},co=new T3.Color(),at=(i,j)=>H[clamp(j,0,c.ny)*w+clamp(i,0,c.nx)],mx=nx/pas,my=ny/pas,R=mx+3,encre=(i,j)=>{const z=at(i,j),q=(at(i+1,j)+at(i-1,j)+at(i,j+1)+at(i,j-1))/4-z;return clamp(q>0?q/.0195:-q/.035)};
  for(let v=-1;v<=my+1;v++)for(let u=-1;u<=mx+1;u++){const b=u<0||v<0||u>mx||v>my,i=i0+clamp(u,0,mx)*pas,j=j0+clamp(v,0,my)*pas,x=c.x0+i*CEL,y=c.y0+j*CEL,z=at(i,j),h=y-cime(x)-.35;let nX=at(i-1,j)-at(i+1,j),nY=at(i,j-1)-at(i,j+1),nZ=2*CEL,l=1/Math.hypot(nX,nY,nZ);
    if(h>0){o.P.push(x,y-h-.02*Math.min(1,h*4)-.10*ss(.2,.6,h)-lerp(1.3*Math.max(0,h-.5),2.4*Math.max(0,h-.22),ss(Long.cur.L.tr[1],Long.cur.L.tr[1]+.8,Math.abs(x-Long.cur.L.tr[0]))),z-(b?.05:0));o.N.push(0,1,0);co.setRGB(.8,.87,.95)}else{o.P.push(x,y,z-(b?.3:0));o.N.push(nX*l,nY*l,nZ*l);this.ton(x,y,co)}
    o.C.push(co.r,co.g,co.b);o.E.push(h>-.2?0:.42*(encre(i,j)*.34+(encre(i+1,j)+encre(i-1,j)+encre(i,j+1)+encre(i,j-1))*.13+(encre(i+1,j+1)+encre(i-1,j+1)+encre(i+1,j-1)+encre(i-1,j-1))*.035));o.A.push(0)}
  for(let v=0;v<my+2;v++)for(let u=0;u<mx+2;u++){const a=v*R+u,b=a+1,d=a+R,e=d+1;(u+v)%2?o.I.push(a,b,d,b,e,d):o.I.push(a,b,e,a,e,d)}return o};
/* la matière de la paroi : celle du jeu, couchée sur les lits du gneiss (voir cervin/mur.js) */
const matParoi=()=>{const mat=matRoche();mat.defines.HAUTE=1;mat.fragmentShader=mat.fragmentShader
    .replace('vec4 t3=texture2D(uN,p*vec2(1.9,1.5)+.2);float li=smoothstep(.80,.815,t3.r)','float li=smoothstep(.66,.69,f2)').replace('float k=a*.62+b*.38;vec3 c=vC;','vec2 fe=vec2(p.x*.866+p.y*.5,p.y*.866-p.x*.5);float f1=texture2D(uN,fe*vec2(.13,1.05)).r,f2=texture2D(uN,fe*vec2(.31,2.9)+.4).r;float k=a*.62+b*.38;vec3 c=vC;').replace('li*.7','li*.45').replace(/float ro=.*ro\*\.42\);/,'').replace('float a=texture2D(uN,p*.21).r,b=texture2D(uN,p*.83+.37).r;','float zz=smoothstep(13.,32.,ds),a=0.,b;if(zz<.99)a=texture2D(uN,p*.21).r*(1.-zz);if(zz>.01)a+=texture2D(uN,vec2(p.x*.047+p.y*.013,p.y*.052-p.x*.011)+.23).r*zz;b=a;if(ds<34.)b=mix(texture2D(uN,p*.83+.37).r,a,smoothstep(7.,34.,ds));').replace('smoothstep(.56,.62,N.y','smoothstep(.67,.73,N.y')
    .replace('vec2 p=vW.xy+vec2(vW.z*.55,vW.z*.35);','vec2 p=vec2(vW.x+vW.z*.12,vW.y*.8-vW.z*.6);').replace('p=mix(p,vec2(vW.x,vW.z*1.15+vW.y),pla);','')
    .replace('float mg=0.,cr=abs(vM);','float fp=1.-smoothstep(3.,14.,ds);c*=mix(1.,mix(.80,1.10,smoothstep(.46,.485,f1*.6+f2*.4)),1.-ne)*(1.+.10*(f2-.5)*fp);enc=max(enc,(smoothstep(.014,.002,abs(f1-.515))*.62+smoothstep(.012,.002,abs(f2-.47))*.34*fp)*(1.-ne));float mg=0.,cr=abs(vM);');mat.fragmentShader=midi(mat.fragmentShader);mat.vertexShader=midi(mat.vertexShader);return mat};
/* construit la paroi d'une longueur. avance(0 à 1) dit où on en est */
falaise.monter=async function(k,avance=()=>{}){const D=await Long.charger(k);Souffle.t=performance.now();const L0=LIEU,H0=HAUT,vieux=this.g,B=[];this.B=[];CARTE.H=null;CARTE.zs=undefined;planter(D);mettreLieu('roche');
  await carterDoux();avance(.45);semer();const G=new T3.Group(),mat=this.mat??=matParoi();G.visible=false;const nx=60,ny=72,C={},cle=(a,b)=>a+'_'+b;
  prises.forEach((p,k)=>{if(p.ty==='fissure')return;p.vx=[];const a=clamp(Math.floor((p.x-CARTE.x0)/CEL/nx),0,3),b=Math.floor((p.y+.5)/CEL/ny);(C[cle(a,b)]??=[]).push([p,k])});
  for(let a=0;a<4;a++)for(let b=-3;b<6;b++){const i0=a*nx,j0=Math.round((-.5-CARTE.y0)/CEL)+b*ny,M=[];for(const pas of[1,2]){const l=[this.morceau(i0,j0,nx,ny,pas),...this.rubans(CARTE.x0+i0*CEL,CARTE.y0+j0*CEL,nx*CEL,ny*CEL,pas)];await Souffle.pause();for(const[p,k]of C[cle(a,b)]||[]){const o=this.sculpter(p,k,pas>1);o.prise=p;l.push(o)}const m=new T3.Mesh(this.coudre(l),mat);/* du plus proche au plus lointain : la paroi d'abord, puis l'anneau, puis la montagne. Ce qui est caché n'est jamais calculé, le casque y gagne la moitié du temps */m.renderOrder=-9;
      {let v=0;for(const o of l){const n=o.P.length/3;if(o.prise)o.prise.vx.push({g:m.geometry,o:v,n,nu:o.nu,nv:o.nv,K:o.K});v+=n}}m.geometry.computeBoundingSphere();G.add(m);M.push(m);await Souffle.pause()}
    const x0=CARTE.x0+i0*CEL,y0=CARTE.y0+j0*CEL;B.push({x0,x1:x0+nx*CEL,y0,y1:y0+ny*CEL,M,fin:false});M[0].visible=false;avance(.45+.55*(a*9+b+4)/36)}
  if(vieux){vieux.parent?.remove(vieux);for(const m of vieux.children)m.geometry.dispose()}this.B=B;this.g=G;sc.add(G);this.chaud=0;this.pret=true;mettreLieu(L0);HAUT=H0;return D};
falaise.faire=function(){};                                                  /* déjà bâtie avant d'entrer (ascension.js) */
/* la terrasse du haut : son bord a été mesuré sur le vrai relief */
sommet=()=>LIEU==='roche'?V(-.6,HR-10,F(-.6,HR-.02)+.42):V();
