/* ===================== Le vrai Cervin : le mur sous la cabane Solvay =====================
   Le relief n'est plus inventé : il vient des mesures laser de swisstopo (donnees.js). Repère du mur : x vers la droite, y vers le haut depuis 3979,4 m, z vers le vide.
   Ce fichier remplace le plan de la grande falaise, sa forme et ses couleurs. Le paysage est dans vue.js. Le reste du jeu ne change pas. */
const octets=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const ALT0=3979.4;
/* profondeur mesurée de la paroi, une valeur tous les 12,5 cm */
const REEL=(()=>{const m=CERVIN.mur,Z=new Int16Array(octets(m.z));return(x,y)=>{const u=clamp((x-m.x0)/m.h,0,m.nx-1.001),v=clamp((y-m.y0)/m.h,0,m.ny-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*m.nx+i;return((Z[k]*(1-a)+Z[k+1]*a)*(1-b)+(Z[k+m.nx]*(1-a)+Z[k+m.nx+1]*a)*b)*m.e}})();

/* ----- Le plan ----- les vires sont là où le terrain en fait vraiment une ; on les a seulement mises à plat */
const plan2=(A,L)=>{A.length=0;A.push(...L)};
plan2(PLATS,[
  {id:'pied',nom:'Le pied du mur',y:0,x0:-3.1,x1:4.9,d:1.75,w:.75,rx:1.75,ry:.8},
  {id:'choucas',nom:'Vire de droite',y:6.25,x0:4.2,x1:6.9,d:1.05,w:.5,rx:4.6,ry:7.25},
  {id:'grande',nom:'Grande Vire',y:11.75,x0:-4.7,x1:.95,d:1.4,w:.55,rx:-4.1,ry:12.75},
  {id:'soleil',nom:'Vire du Pilier',y:16.25,x0:-.9,x1:4.4,d:1.2,w:.5,rx:4.0,ry:17.25},
  {id:'cabane',nom:'Le Balcon',y:19.5,x0:-3.6,x1:-.45,d:1.15,w:.7,rx:-3.2,ry:20.5}]);
for(const k in PLAT)delete PLAT[k];for(const p of PLATS)PLAT[p.id]=p;
plan2(FIS,[
  {pts:[[-1.60,12.5],[-1.66,13.9],[-1.62,15.2],[-1.42,16.3]],z:[[1.1,1.8,'d'],[2.6,3.2,'l']]},        /* au pied gauche du Pilier */
  {pts:[[.84,12.4],[.80,13.5],[.85,14.6],[.92,15.4],[.88,16.05]],z:[[.9,1.7,'l'],[2.3,2.9,'d']]}]);FIS.forEach(tracer);
plan2(VOIES,[
  /* du pied à la Grande Vire : deux chemins directs, et un détour par la vire de droite */
  {id:'guides',n:1,nom:'Le Chemin des guides',c:'#c8741a',pts:[[-2.05,1.35],[-1.6,3.2],[-2.15,5.2],[-1.55,7.3],[-2.05,9.3],[-1.6,10.9]],pas:.41,amp:.2,types:['bac','reglette','bac','bac','reglette','plat','bac'],P:[[-2.35,11.42,'bac'],[-1.75,11.45,'bac'],[-1.15,11.42,'reglette'],[-.55,11.44,'bac']]},
  {id:'grise',n:2,nom:'La Dalle grise',c:'#1c7f86',pts:[[.75,1.35],[1.2,3.1],[.55,5.0],[1.0,7.0],[.35,9.0],[.3,10.95]],pas:.38,amp:.19,types:['reglette','bac','plat','reglette','reglette','plat','bac'],P:[[.0,11.43,'bac'],[.5,11.44,'reglette']]},
  {id:'droite',n:3,nom:'Par la droite',c:'#a8371f',pts:[[3.55,1.35],[4.15,2.9],[4.75,4.4],[5.1,5.5]],pas:.42,amp:.2,types:['bac','bac','reglette','bac','bac','plat'],P:[[4.65,5.93,'bac'],[5.25,5.95,'bac'],[5.85,5.92,'reglette']]},
  {id:'retour',n:3,nom:'La Rampe de neige',c:'#a8371f',pts:[[4.75,7.55],[3.9,8.35],[2.9,9.05],[1.9,9.95],[1.2,10.9]],pas:.39,amp:.14,types:['bac','reglette','bac','plat','reglette','bac'],P:[[4.95,7.35,'reglette'],[5.5,7.45,'bac'],[.95,11.42,'bac']]},
  /* le Pilier : une fissure de chaque côté, et le fil au milieu */
  {id:'g2',n:0,nom:'',P:[[-3.5,13.0,'bac'],[-2.8,12.92,'reglette'],[-2.15,13.05,'bac'],[-1.35,13.0,'bac'],[-.85,12.95,'reglette'],[-.35,13.05,'reglette'],[.3,12.95,'bac'],[.72,13.1,'reglette']]},
{id:'matin',n:4,nom:'La Fissure du matin',c:'#6a3fa0',P:[[-1.85,12.98,'bac'],[-2.42,13.1,'reglette'],[-2.05,13.38,'bac'],[-1.86,13.72,'reglette'],[-2.38,13.85,'plat'],[-1.92,14.2,'reglette'],[-2.36,14.55,'bac'],[-1.9,14.9,'reglette'],[-2.3,15.25,'reglette'],[-1.86,15.6,'bac'],[-2.28,15.95,'plat'],[-1.8,16.3,'reglette'],[-2.2,16.65,'bac'],[-1.62,16.95,'bac'],[-1.98,17.3,'reglette'],[-1.22,17.35,'bac'],[-1.5,17.7,'reglette'],[-.78,17.62,'bac']]},
  {id:'soir',n:5,nom:'La Fissure du soir',c:'#2f6fb0',P:[[.38,13.35,'bac'],[1.1,13.55,'reglette'],[.42,13.95,'reglette'],[1.12,14.2,'bac'],[.36,14.55,'plat'],[1.14,14.85,'reglette'],[.44,15.15,'bac'],[1.16,15.4,'reglette'],[.42,15.7,'reglette'],[.62,15.97,'bac'],[1.15,15.96,'bac']]},
  {id:'fil',n:6,nom:'Le Fil du Pilier',c:'#b88a16',pts:[[-.45,13.25],[-.2,14.2],[-.5,15.1],[-.3,15.65]],pas:.36,amp:.21,types:['reglette','reglette','plat','reglette','bac'],P:[[-.55,15.97,'bac'],[-.05,15.96,'bac']]},
  /* de la vire du Pilier au Balcon, puis à la cabane */
  {id:'g3',n:0,nom:'',P:[[-.35,17.52,'reglette'],[.15,17.45,'bac'],[.7,17.55,'reglette'],[1.3,17.45,'bac'],[2.0,17.52,'bac'],[2.7,17.45,'reglette']]},
  {id:'marche',n:7,nom:'La Marche',c:'#2c8a4a',P:[[-.72,17.95,'bac'],[-1.2,18.2,'reglette'],[-.7,18.5,'plat'],[-1.25,18.78,'bac'],[-.8,19.18,'bac'],[-1.32,19.2,'bac'],[-1.8,19.18,'reglette']]},
  {id:'g4',n:0,nom:'',P:[[-3.1,20.75,'bac'],[-2.6,20.68,'reglette'],[-1.5,20.75,'bac']]},
  {id:'angle',n:8,nom:'L\u2019Angle de la cabane',c:'#8a4a2c',pts:[[-2.05,20.8],[-2.3,21.9],[-1.95,22.9],[-2.0,23.72]],pas:.39,amp:.2,types:['reglette','bac','plat','reglette','bac','reglette']},
  {id:'derniere',n:9,nom:'La Dernière dalle',c:'#1c6f5a',pts:[[-.95,20.8],[-.72,21.9],[-1.02,22.9],[-.85,23.72]],pas:.37,amp:.19,types:['bac','plat','reglette','reglette','plat','bac']}]);
for(const k in VOIE)delete VOIE[k];for(const v of VOIES)VOIE[v.id]=v;
plan2(VEINE,[[60,-60],[60.1,-60]]);Object.assign(NICHE,{x:60,y:-60});CULS.length=0;RESSAUTS.length=0;for(const k in TRAJET)delete TRAJET[k];
{const G=h=>h.y>11.35&&h.x<1.05,S=h=>h.y>15.9,B=h=>h.y>19.1;Object.assign(TRAJET,{guides:{v:['guides'],p:'pied',a:G},grise:{v:['grise'],p:'pied',a:G},droite:{v:['droite'],p:'pied',a:h=>h.y>5.85},retour:{v:['retour'],p:'choucas',a:G},matin:{v:['matin','g2'],p:'grande',a:h=>h.y>17.3&&h.x>-1.3},soir:{v:['soir','g2'],p:'grande',a:S},fil:{v:['fil','g2'],p:'grande',a:S},marche:{v:['marche','g3'],p:'soleil',a:B},angle:{v:['angle','g4','sommet'],p:'cabane',a:h=>h.som},derniere:{v:['derniere','g4','sommet'],p:'cabane',a:h=>h.som}})}

/* ----- La forme ----- */
const cime=x=>HR+2.1*ss(2.2,4.8,x);                                          /* bord de la terrasse ; à droite, le rocher monte encore */
/* gneiss : des lames obliques, qui montent vers la droite comme sur le vrai mur */
const FE=30/DEG,cF=Math.cos(FE),sF=Math.sin(FE);
const lames=(x,y)=>{const u=x*cF+y*sF,v=-x*sF+y*cF,a=u+.35*(n2(x*.8+70,y*.6)-.5),b=v+.22*(n2(x*.7+30,y*.8)-.5);return facettes(a,b,1.45,.52,0,.16)+facettes(a+4,b*1.03,.52,.22,50,.078)+.012*(fb(x*6,y*6,2)-.5)};
forme=function(x,y){
  const T=cime(x),h=y-T;if(h>0)return forme(x,T)-.12*h-1.05*Math.min(h,.35)**2-Math.max(0,h-.35)*1.3;
  let dy=0,o=0;
  for(const p of PLATS){if(y<p.y-3.4||y>p.y+4.4)continue;const X=dansX(x,p.x0,p.x1,.55);if(X<=0)continue;
    const nat=REEL(x,p.y-p.w)-REEL(x,p.y+p.w),b=Math.max(0,p.d-nat)*.5*X;
    if(y>p.y){dy+=p.w*X*Math.exp(-(y-p.y)/.7);o-=b*(1-ss(p.y+1.3,p.y+4.3,y))}else{dy-=p.w*X*Math.exp(-(p.y-y)/.7);o+=b*ss(p.y-3.3,p.y-.1,y)}}
  let z=REEL(x,y+dy)+o+(lames(x,y)-.02)*ss(7.7,6.9,Math.abs(x));
  const f=fissure(x,y,.34);if(f.d<.34){const q=f.f.lg(f.t),d=f.d/q[1];z-=q[2]*Math.exp(-d*d)}
  return z};
carter=function(){const c=CARTE,w=c.nx+1,h=c.ny+1,H=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)H[j*w+i]=forme(c.x0+i*CEL,c.y0+j*CEL);
  const S=new Float64Array((w+1)*(h+1)),W=w+1;for(let j=0;j<h;j++){let s=0;for(let i=0;i<w;i++){s+=H[j*w+i];S[(j+1)*W+i+1]=S[j*W+i+1]+s}}
  /* sur une paroi couchée, le creux se mesure par rapport à la pente moyenne : les fenêtres sont symétriques, la pente s'annule */
  const flou=R=>{const A=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const r=Math.min(R,i,j,w-1-i,h-1-j),a=i-r,b=i+r+1,d=j-r,e=j+r+1;A[j*w+i]=(S[e*W+b]-S[d*W+b]-S[e*W+a]+S[d*W+a])/((b-a)*(e-d))-H[j*w+i]}return A};c.AO=flou(6);c.AO2=flou(20);c.H=H};
/* couleurs relevées sur la photo aérienne : gris clair à peine vert, ocre dans les fractures, sombre dans les creux */
const GR1=new T3.Color(.300,.292,.262),GR2=new T3.Color(.205,.205,.205),GR3=new T3.Color(.345,.268,.180),GR4=new T3.Color(.140,.150,.172);
const teinte0=(x,y,c)=>{const u=x*cF+y*sF,v=-x*sF+y*cF,q=fb(u*.35+3,v*1.3,3),r=fb(u*.22+40,v*.7+9,3);c.copy(GR2).lerp(GR1,ss(.40,.58,q));c.lerp(GR3,ss(.56,.68,r)*.75);return c.lerp(GR4,ss(.42,.32,r)*.7)};
falaise.ton=function(x,y,c){teinte0(x,y,c);const a=creux(x,y),b=creux(x,y,CARTE.AO2);c.multiplyScalar((1-.12*ss(.05,.32,a))*(1-.42*ss(.12,.65,b))*(1+.10*ss(.04,.25,-a)+.10*ss(.1,.5,-b)));return c};
falaise.faire=function(sc){if(this.pret)return;this.pret=true;const L=LIEU,H0=HAUT;mettreLieu('roche');carter();semer();
  const G=this.g=new T3.Group(),mat=this.mat=matRoche();mat.defines.HAUTE=1;mat.fragmentShader=mat.fragmentShader
    /* le lichen pousse le long des lits du gneiss ; ni coulures de rouille ni image de plus à lire : la carte graphique du casque respire */
    .replace('vec4 t3=texture2D(uN,p*vec2(1.9,1.5)+.2);float li=smoothstep(.80,.815,t3.r)','float li=smoothstep(.66,.69,f2)').replace('float k=a*.62+b*.38;vec3 c=vC;','vec2 fe=vec2(p.x*.866+p.y*.5,p.y*.866-p.x*.5);float f1=texture2D(uN,fe*vec2(.13,1.05)).r,f2=texture2D(uN,fe*vec2(.31,2.9)+.4).r;float k=a*.62+b*.38;vec3 c=vC;').replace('li*.7','li*.45').replace(/float ro=.*ro\*\.42\);/,'').replace('b=texture2D(uN,p*.83+.37).r;','b=mix(texture2D(uN,p*.83+.37).r,a,.65*smoothstep(7.,20.,ds));').replace('smoothstep(.56,.62,N.y','smoothstep(.67,.73,N.y')
    /* le mur est couché : le dessin suit la longueur de la pente, il ne s'étire nulle part */
    .replace('vec2 p=vW.xy+vec2(vW.z*.55,vW.z*.35);','vec2 p=vec2(vW.x+vW.z*.12,vW.y*.8-vW.z*.6);').replace('p=mix(p,vec2(vW.x,vW.z*1.15+vW.y),pla);','')
    /* feuillets du gneiss : bandes claires et sombres, et un trait fin entre deux lits */
    .replace('float mg=0.,cr=abs(vM);','float fp=1.-smoothstep(3.,14.,ds);c*=mix(1.,mix(.80,1.10,smoothstep(.46,.485,f1*.6+f2*.4)),1.-qzz)*(1.+.10*(f2-.5)*fp);enc=max(enc,(smoothstep(.014,.002,abs(f1-.515))*.62+smoothstep(.012,.002,abs(f2-.47))*.34*fp)*(1.-ne));float mg=0.,cr=abs(vM);').replace('1.-qzz','1.-ne');sc.add(G);const nx=60,ny=72,D={},cle=(a,b)=>a+'_'+b;
  prises.forEach((p,k)=>{if(p.ty==='fissure')return;p.vx=[];const a=clamp(Math.floor((p.x-CARTE.x0)/CEL/nx),0,3),b=Math.floor((p.y+.5)/CEL/ny);(D[cle(a,b)]??=[]).push([p,k])});
  for(let a=0;a<4;a++)for(let b=-3;b<6;b++){const i0=a*nx,j0=Math.round((-.5-CARTE.y0)/CEL)+b*ny,M=[1,2].map(pas=>{const l=[this.morceau(i0,j0,nx,ny,pas),...this.rubans(CARTE.x0+i0*CEL,CARTE.y0+j0*CEL,nx*CEL,ny*CEL,pas)];for(const[p,k]of D[cle(a,b)]||[]){const o=this.sculpter(p,k,pas>1);o.prise=p;l.push(o)}const m=new T3.Mesh(this.coudre(l),mat);m.renderOrder=-9;
      {let v=0;for(const o of l){const n=o.P.length/3;if(o.prise)o.prise.vx.push({g:m.geometry,o:v,n,nu:o.nu,nv:o.nv,K:o.K});v+=n}}m.geometry.computeBoundingSphere();G.add(m);return m});
    const x0=CARTE.x0+i0*CEL,y0=CARTE.y0+j0*CEL;this.B.push({x0,x1:x0+nx*CEL,y0,y1:y0+ny*CEL,M,fin:false});M[0].visible=false}
  mettreLieu(L);HAUT=H0;G.visible=LIEU==='roche'};
falaise.morceau=function(i0,j0,nx,ny,pas){const c=CARTE,w=c.nx+1,H=c.H,o={P:[],N:[],C:[],E:[],A:[],I:[]},co=new T3.Color(),at=(i,j)=>H[clamp(j,0,c.ny)*w+clamp(i,0,c.nx)],mx=nx/pas,my=ny/pas,R=mx+3,encre=(i,j)=>{const z=at(i,j),q=(at(i+1,j)+at(i-1,j)+at(i,j+1)+at(i,j-1))/4-z;return clamp(q>0?q/.0195:-q/.035)};
  for(let v=-1;v<=my+1;v++)for(let u=-1;u<=mx+1;u++){const b=u<0||v<0||u>mx||v>my,i=i0+clamp(u,0,mx)*pas,j=j0+clamp(v,0,my)*pas,x=c.x0+i*CEL,y=c.y0+j*CEL,z=at(i,j),h=y-cime(x)-.35;let nX=at(i-1,j)-at(i+1,j),nY=at(i,j-1)-at(i,j+1),nZ=2*CEL,l=1/Math.hypot(nX,nY,nZ);
    /* au-dessus du bord, la paroi se replie à plat sous la neige de la terrasse */
    if(h>0){o.P.push(x,y-h-.02*Math.min(1,h*4)-.10*ss(.2,.6,h),z-(b?.05:0));o.N.push(0,1,0);co.setRGB(.8,.87,.95)}else{o.P.push(x,y,z-(b?.3:0));o.N.push(nX*l,nY*l,nZ*l);this.ton(x,y,co)}
    o.C.push(co.r,co.g,co.b);o.E.push(h>-.2?0:.42*(encre(i,j)*.34+(encre(i+1,j)+encre(i-1,j)+encre(i,j+1)+encre(i,j-1))*.13+(encre(i+1,j+1)+encre(i-1,j+1)+encre(i+1,j-1)+encre(i-1,j-1))*.035));o.A.push(0)}
  for(let v=0;v<my+2;v++)for(let u=0;u<mx+2;u++){const a=v*R+u,b=a+1,d=a+R,e=d+1;(u+v)%2?o.I.push(a,b,d,b,e,d):o.I.push(a,b,e,a,e,d)}return o};
sommet=()=>LIEU==='roche'?V(-.55,HR-10,-10.2):V();
