/* ===================== Outils =====================
   Unité du monde : 1 = 1 mètre. Le mur est face au joueur, vers -z. */
const T3=window.THREE, $=s=>document.querySelector(s);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const V=(x=0,y=0,z=0)=>new T3.Vector3(x,y,z), Q=()=>new T3.Quaternion(), DEG=180/Math.PI;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const memo={lire(){try{return JSON.parse(localStorage.getItem('verglas-4000')||'{}')}catch(e){return{}}},ecrire(o){try{localStorage.setItem('verglas-4000',JSON.stringify({...memo.lire(),...o}))}catch(e){}}};
const fr=(x,d=1)=>x.toFixed(d).replace('.',',');

/* Temps de jeu */
let now=0;const attentes=[],anims=[];
const wait=s=>new Promise(r=>attentes.push([now+s,r]));
const tween=(d,f,e=x=>x)=>new Promise(r=>anims.push({t:0,d,f,e,r}));
const doux=t=>t*t*(3-2*t), sortie=t=>1-(1-t)**3;
function horloge(dt){now+=dt;
  for(const w of attentes.filter(w=>w[0]<=now)){attentes.splice(attentes.indexOf(w),1);w[1]()}
  for(const w of [...anims]){w.t+=dt;const k=clamp(w.t/w.d);w.f(w.e(k),k);if(k>=1){anims.splice(anims.indexOf(w),1);w.r()}}}

/* Bruit : toujours le même mur à chaque partie */
const h2=(i,j)=>{let n=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
function n2(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);
  return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)}
function fb(x,y,o=4){let s=0,a=.5,t=0;for(let k=0;k<o;k++){s+=a*n2(x,y);t+=a;a*=.5;x=x*2.03+17.3;y=y*2.03+9.1}return s/t}

/* Texture de bruit répétable : r = nuages, g = fissures, b et a = pentes (relief fin) */
function texBruit(N=512){
  const per=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),m=k=>((k%p)+p)%p;let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
    return lerp(lerp(h2(m(i)+p*7,m(j)),h2(m(i+1)+p*7,m(j)),u),lerp(h2(m(i)+p*7,m(j+1)),h2(m(i+1)+p*7,m(j+1)),u),v)};
  const H=new Float32Array(N*N),d=new Uint8Array(N*N*4),C=5;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i/N,y=j/N;H[j*N+i]=(per(x*4,y*4,4)*.5+per(x*8,y*8,8)*.27+per(x*16,y*16,16)*.135+per(x*36,y*36,36)*.075+per(x*84,y*84,84)*.02)}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const q=(j*N+i)*4,h=H[j*N+i],hx=H[j*N+(i+2)%N],hy=H[((j+2)%N)*N+i];
    const wx=i/N*C+(h-.5)*1.3,wy=j/N*C+(hx-.5)*1.1,ci=Math.floor(wx),cj=Math.floor(wy);let a=9,b=9,ia=0,ib=0;
    for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const I=ci+u,J=cj+v,mi=((I%C)+C)%C,mj=((J%C)+C)%C,dx=I+h2(mi+91,mj+13)-wx,dy=J+h2(mi+37,mj+71)-wy,e=Math.hypot(dx,dy);const id=mi*31+mj*7;if(e<a){b=a;ib=ia;a=e;ia=id}else if(e<b){b=e;ib=id}}
    d[q]=clamp((h-.22)*1.75)*255;const fo=h2(ia+ib,Math.abs(ia-ib)+5);d[q+1]=(fo<.42?0:Math.pow(clamp(1-(b-a)*(10+16*fo)),1.6)*(.35+.65*fo)*clamp(.2+h*1.5))*255;d[q+2]=clamp(.5+(hx-h)*9)*255;d[q+3]=clamp(.5+(hy-h)*9)*255}
  const t=new T3.DataTexture(d,N,N);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t}

/* Plusieurs pièces colorées -> une seule géométrie (un seul appel de dessin) */
const M4=(p=[0,0,0],r=[0,0,0],s=1)=>new T3.Matrix4().compose(V(...p),Q().setFromEuler(new T3.Euler(...r)),typeof s==='number'?V(s,s,s):V(...s));
function fusion(L){
  const P=[],N=[],C=[],c=new T3.Color(),nm=new T3.Matrix3(),v=V();
  for(const[g0,col,m]of L){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,n=g.attributes.normal;c.set(col);if(m)nm.getNormalMatrix(m);
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(m)v.applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i);if(m)v.applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));return g}

/* ----- De quoi coudre des formes ----- une nappe de points roulée en tube, avec ses couleurs, et des normales lisses jusque sur la couture */
const Couture={bloc:()=>({P:[],C:[],I:[],co:[]}),
  /* f(u,v) rend [[x,y,z],[r,v,b]] ; ferme : les deux bords en v se touchent ; dos : l'envers */
  nappe(B,nu,nv,f,ferme,dos){const b=B.P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const[p,c]=f(i/nu,j/nv,i,j);B.P.push(p[0],p[1],p[2]);B.C.push(c[0],c[1],c[2])}
    /* un tube fermé sait où est son dehors : loin du centre de ses anneaux. Le sens des mailles se règle tout seul */
    if(ferme){const W=nv+1,P=B.P;let t=0,m=0;for(let i=0;i<nu;i++){let x=0,y=0,z=0;for(let j=0;j<nv;j++)for(const r of[i,i+1]){const k=(b+r*W+j)*3;x+=P[k];y+=P[k+1];z+=P[k+2]}x/=2*nv;y/=2*nv;z/=2*nv;for(let j=0;j<nv;j++){const A=(b+i*W+j)*3,Q=A+3,C=(b+(i+1)*W+j)*3,ux=P[Q]-P[A],uy=P[Q+1]-P[A+1],uz=P[Q+2]-P[A+2],vx=P[C]-P[A],vy=P[C+1]-P[A+1],vz=P[C+2]-P[A+2],n=(uy*vz-uz*vy)*(P[A]-x)+(uz*vx-ux*vz)*(P[A+1]-y)+(ux*vy-uy*vx)*(P[A+2]-z);t+=n;m+=Math.abs(n)}}if(Math.abs(t)>m*.2&&m>1e-12)dos=t<0}
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*(nv+1)+j,q=a+1,c=a+nv+1,d=c+1;dos?B.I.push(a,c,q,q,c,d):B.I.push(a,q,c,q,d,c)}if(ferme)for(let i=0;i<=nu;i++)B.co.push([b+i*(nv+1),b+i*(nv+1)+nv]);return B},
  /* ellipsoïde ; c : couleur ou fonction de la direction ; q : rotation (Euler) */
  boule(B,p,r,c,q,nu=12,nv=16){const m=q?new T3.Matrix4().makeRotationFromEuler(new T3.Euler(...q)):null,w=V();return this.nappe(B,nu,nv,(u,v)=>{const f=u*Math.PI,a=v*6.28319,d=[Math.sin(f)*Math.cos(a),Math.cos(f),Math.sin(f)*Math.sin(a)];w.set(d[0]*r[0],d[1]*r[1],d[2]*r[2]);if(m)w.applyMatrix4(m);return[[p[0]+w.x,p[1]+w.y,p[2]+w.z],typeof c==='function'?c(d):c]},true)},
  /* tube le long de points, rayon et couleur au choix */
  tube(B,L,r,c,n=8,ecr=1){const p=L.map(q=>V(...q)),k=p.length-1;let x=null;const R=p.map((q,i)=>{const d=p[Math.min(i+1,k)].clone().sub(p[Math.max(0,i-1)]).normalize();x=x?x.addScaledVector(d,-d.dot(x)):V(1,0,0).addScaledVector(d,-d.x);if(x.lengthSq()<.02)x.set(0,0,1).addScaledVector(d,-d.z);x=x.clone().normalize();return[x,V().crossVectors(d,x)]});return this.nappe(B,k,n,(u,v,i)=>{const q=typeof r==='function'?r(u,i):r,a=v*6.28319,[X,Y]=R[i],o=p[i].clone().addScaledVector(X,Math.cos(a)*q).addScaledVector(Y,Math.sin(a)*q*ecr);return[o.toArray(),typeof c==='function'?c(u,v):c]},true)},
  boite(B,p,d,c,q){const g=new T3.BoxGeometry(...d).toNonIndexed(),m=new T3.Matrix4().compose(V(...p),Q().setFromEuler(new T3.Euler(...(q||[0,0,0]))),V(1,1,1));g.applyMatrix4(m);const a=g.attributes.position,b=B.P.length/3;for(let i=0;i<a.count;i++){B.P.push(a.getX(i),a.getY(i),a.getZ(i));B.C.push(...c);B.I.push(b+i)}return B},
  fini(B){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(B.P,3));g.setIndex(B.I);g.computeVertexNormals();const N=g.attributes.normal;for(const[a,b]of B.co){const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}g.setAttribute('color',new T3.Float32BufferAttribute(B.C,3));return g}};
const mel=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],clamp(k)));
