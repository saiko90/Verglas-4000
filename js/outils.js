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
