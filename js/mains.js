/* ===================== Mains et bras =====================
   De vraies mains : vingt-cinq articulations, une peau, des ongles, du strap et de la magnésie, ou des gants.
   Avec les manettes, les doigts suivent les capteurs des boutons ; sans manettes, ils suivent ceux du joueur, vus par le casque.
   Sur une prise, chaque doigt se referme jusqu'à toucher la pierre ; autour d'un manche, la main prend sa grosseur.
   Repère du poignet (celui de WebXR) : -Z vers les doigts, +Y le dos de la main. Tout est calculé pour la main droite, la gauche est son reflet. */
const Mains={PAR:MAINS_D.par,RAY:MAINS_D.ray,poses:{},tunnel:{},
  /* ordre des articulations : 0 poignet ; pouce 1 à 4 ; index 5 à 9 ; majeur 10 à 14 ; annulaire 15 à 19 ; auriculaire 20 à 24 */
  D:[[1,5],[5,10],[10,15],[15,20],[20,25]],BOUT:[4,9,14,19,24]};
{const D=MAINS_D,oct=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
 for(const n in D.poses){const a=oct(D.poses[n],Int16Array),q=new Float32Array(100),t=new Float32Array(75);for(let i=0;i<100;i++)q[i]=a[i]/32767;for(let i=0;i<75;i++)t[i]=a[100+i]/32767*.25;Mains.poses[n]={q,t}}
 const g=Mains.geo=new T3.BufferGeometry(),p=oct(D.P,Int16Array),P3=new Float32Array(p.length);for(let i=0;i<p.length;i++)P3[i]=p[i]/32767*.25;
 g.setAttribute('position',new T3.BufferAttribute(P3,3));g.setAttribute('normal',new T3.BufferAttribute(oct(D.N,Int8Array),4,true));g.setAttribute('uv',new T3.BufferAttribute(oct(D.T,Uint16Array),2,true));
 g.setAttribute('aJ',new T3.BufferAttribute(oct(D.J,Uint8Array),4));g.setAttribute('aW',new T3.BufferAttribute(oct(D.W,Uint8Array),4,true));g.setAttribute('aA',new T3.BufferAttribute(oct(D.A,Uint8Array),4,true));g.setIndex(new T3.BufferAttribute(oct(D.I,Uint16Array),1));
 Mains.qB=Float32Array.from(D.qB);Mains.tB=Float32Array.from(D.tB);
 /* peintures : la peau en couleurs, le gant en trois masques (clarté, part de couleur vive, cuir) */
 const uni=(r,v,b)=>{const t=new T3.DataTexture(new Uint8Array([r,v,b,255]),1,1);t.needsUpdate=true;return t},ici=document.currentScript?.src||location.href;
 Mains.uPe={value:uni(168,92,58)};Mains.uGa={value:uni(110,60,60)};
 const charge=(f,u,c)=>new T3.TextureLoader().load(new URL(f,ici).href,t=>{t.flipY=false;t.anisotropy=4;if(c)t.colorSpace=T3.SRGBColorSpace;t.needsUpdate=true;u.value=t});charge('peau.jpg',Mains.uPe,true);charge('gant.jpg',Mains.uGa,false)}

/* la matière : même lumière de gouache que le décor, avec en plus le sang sous la peau et l'ombre entre les doigts */
const matMain=(k,teinte)=>new T3.ShaderMaterial({side:k>0?T3.FrontSide:T3.BackSide,uniforms:{...U,...LF,uPe:Mains.uPe,uGa:Mains.uGa,uM:{value:new Float32Array(300)},uCo:{value:k},uFm:{value:0},uGt:{value:0},uFr:{value:0},uTe:{value:new T3.Color(teinte)}},
  vertexShader:GL+`attribute vec4 aJ,aW,aA;uniform vec4 uM[75];uniform float uCo,uFm,uGt;varying vec3 vW,vN,vT;varying vec4 vF;
  void main(){vec4 p=vec4(position+normal*uGt*aA.z*.0058,1.);ivec4 j=ivec4(aJ+.5)*3;
  vec4 a=uM[j.x]*aW.x+uM[j.y]*aW.y+uM[j.z]*aW.z+uM[j.w]*aW.w,b=uM[j.x+1]*aW.x+uM[j.y+1]*aW.y+uM[j.z+1]*aW.z+uM[j.w+1]*aW.w,c=uM[j.x+2]*aW.x+uM[j.y+2]*aW.y+uM[j.z+2]*aW.z+uM[j.w+2]*aW.w;
  vec3 s=vec3(dot(a,p),dot(b,p),dot(c,p)),n=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));s.x*=uCo;n.x*=uCo;
  vec4 w=modelMatrix*vec4(s,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;vT=vec3(uv,mix(aA.x,aA.y,uFm));vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*.0011-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform sampler2D uPe,uGa;uniform vec3 uTe,uLt,uLd,uTr;uniform float uGt,uFr,uLi,uCl;uniform vec4 uP;varying vec3 vW,vN,vT;varying vec4 vF;
  void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vW),k;float ao=vT.z*vT.z*(1.4-.4*vT.z),n=texture2D(uN,vW.xz*.21+vW.y*.17).r;
  if(uGt<.5){k=texture2D(uPe,vT.xy).rgb;k=mix(k,(k.r*.3+k.g*.5+k.b*.2)*vec3(.98,.86,1.16),uFr*.55);}
  else{vec3 t=texture2D(uGa,vT.xy).rgb;float q=smoothstep(.34,.66,t.g);k=mix(mix(vec3(.040,.050,.062),vec3(.070,.052,.042),t.b),uTe,q)*(.30+1.42*t.r)*(1.-.42*smoothstep(.10,.42,t.g)*smoothstep(.90,.58,t.g));}
  float l=dot(N,uS),b=smoothstep(-.10,.20,l+(n-.5)*.2)*.5+smoothstep(.34,.52,l+(n-.5)*.2)*.5,o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4);
  vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5),so=soleil()*o;
  vec3 c=k*(amb*ao+so*b*mix(.5,1.,ao));float fr=pow(1.-max(dot(N,W),0.),3.);
  if(uGt<.5)c+=k*vec3(.62,.12,.05)*so*smoothstep(-.42,.02,l)*smoothstep(.34,.02,l)*.42*ao;
  c+=amb*fr*(uGt<.5?.16:.10)*ao;
  {vec3 q=uP.xyz-vW;float e=dot(q,q);c+=k*vec3(1.25,.74,.36)*uP.w*(.35+.65*max(dot(N,q)/sqrt(e+.001),0.))/(1.+e*2.4)*mix(.6,1.,ao);}
  /* dans la cavité : la lampe frontale, et le jour qui entre par le trou */
  if(uLi>.01){vec3 q=uLt-vW;float e=dot(q,q);q/=sqrt(e+1e-5);c+=k*vec3(1.,.93,.82)*uLi*.62*(.05+.95*smoothstep(.55,.96,dot(-q,uLd)))*(.12+.88*smoothstep(-.1,.6,dot(N,q)))/(1.+e*.6)*mix(.45,1.,ao);vec3 T=uTr-vW;e=dot(T,T);c+=k*vec3(.55,.72,1.)*uCl*max(dot(N,T)/sqrt(e+.001),0.)/(1.+e*1.5);}
  c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`});

/* ----- Un peu de calcul, à plat : quaternions rangés par quatre dans un tableau ----- */
const qMul=(a,i,b,j,o,k)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz};
const qTour=(q,i,x,y,z,o,k)=>{const a=q[i],b=q[i+1],c=q[i+2],w=q[i+3],u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);o[k]=x+w*u+b*t-c*v;o[k+1]=y+w*v+c*u-a*t;o[k+2]=z+w*t+a*v-b*u};
const qVers=(a,i,b,j,t,o,k)=>{const s=a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3]<0?-t:t,u=1-t;let x=a[i]*u+b[j]*s,y=a[i+1]*u+b[j+1]*s,z=a[i+2]*u+b[j+2]*s,w=a[i+3]*u+b[j+3]*s;const l=1/Math.sqrt(x*x+y*y+z*z+w*w);o[k]=x*l;o[k+1]=y*l;o[k+2]=z*l;o[k+3]=w*l};
Object.assign(Mains,{
  /* mélange deux poses, de l'articulation a à b exclue */
  meler(A,B,t,a,b,o){for(let j=a;j<b;j++){qVers(A.q,j*4,B.q,j*4,t,o.q,j*4);for(let i=j*3;i<j*3+3;i++)o.t[i]=A.t[i]+(B.t[i]-A.t[i])*t}},
  /* du plus ouvert au plus fermé : c de 0 à 1 */
  CH:[[0,'four'],[.33,'relax'],[.62,'microgesture'],[1,'fist']],CP:[[0,'thumbs-up'],[.4,'relax'],[.72,'key-pinch'],[1,'fist']],
  /* chemin suivi par les doigts selon la prise : d'où, vers où, position de départ, limites */
  VOIES:{bac:['four','bord',.86,.2,1.12],reglette:['arc0','arc1',.62,-.6,1.2],inversee:['four','bord',.62,.1,1.1],plat:null,fissure:null},
  fermerSur(ty,f,c,o){const v=this.VOIES[ty];if(!v||!f)return this.fermer(f,c,o);const[a,b]=this.D[f];this.meler(this.poses[v[0]],this.poses[v[1]],c,a,b,o)},
  fermer(f,c,o){const L=f?this.CH:this.CP,[a,b]=this.D[f];let i=1;while(i<L.length-1&&c>L[i][0])i++;const u=L[i-1],v=L[i];this.meler(this.poses[u[1]],this.poses[v[1]],clamp((c-u[0])/(v[0]-u[0])),a,b,o)},
  /* la main autour d'un manche de rayon r ; au-delà de deux centimètres elle s'ouvre comme sur une boule */
  manche(r,o){const P=this.poses;r<.02?this.meler(P.fist,P.grip,clamp((r-.005)/.015),1,25,o):this.meler(P.grip,P.claw,clamp((r-.02)/.034),1,25,o)},
  /* positions de toutes les articulations, dans le repère du poignet */
  squelette(o,G,a=1,b=25){const P=this.PAR;if(a===1){G.q[0]=G.q[1]=G.q[2]=0;G.q[3]=1;G.p[0]=G.p[1]=G.p[2]=0}for(let j=a;j<b;j++){const p=P[j];qMul(G.q,p*4,o.q,j*4,G.q,j*4);qTour(G.q,p*4,o.t[j*3],o.t[j*3+1],o.t[j*3+2],G.p,j*3);G.p[j*3]+=G.p[p*3];G.p[j*3+1]+=G.p[p*3+1];G.p[j*3+2]+=G.p[p*3+2]}},
  neuve:()=>({q:new Float32Array(100),t:new Float32Array(75)}),os:()=>({q:new Float32Array(100),p:new Float32Array(75)}),
  /* de combien un doigt est plié, en degrés (base, milieu et bout ajoutés) */
  pli(o,f){let s=0;const[a,b]=this.D[f];for(let j=a+1;j<b-1;j++){const w=o.q[j*4+3];s-=2*Math.atan2(w<0?-o.q[j*4]:o.q[j*4],Math.abs(w))*DEG}return s}});
/* trois poses de grimpeur, composées articulation par articulation : doigts à plat sur un rebord, puis arqués sur une réglette */
{const P=Mains.poses,faire=(n,mcp,pip,dip,t='key-pinch')=>{const o=Mains.neuve();Mains.meler(P.four,P.four,0,1,25,o);Mains.meler(P[t],P[t],0,1,5,o);for(let f=1;f<5;f++){const b=f*5;for(const[j,[A,B,u]]of[[b+1,mcp],[b+2,pip],[b+3,dip]])Mains.meler(P[A],P[B],u,j,j+1,o)}P[n]=o};
 faire('bord',['four','fist',.98],['four','relax',.62],['four','relax',.5]);faire('arc0',['four','relax',.35],['relax','fist',.35],['four','relax',.15]);faire('arc1',['relax','fist',.40],['relax','fist',.86],['four','relax',.25])}
/* le creux du poing : où passe le manche, et dans quel sens, pour trois ouvertures de la main */
{const o=Mains.neuve(),G=Mains.os(),c=V(),m=(j,v)=>v.set(G.p[j*3],G.p[j*3+1],G.p[j*3+2]),cercle=(a,b,c)=>{const u=b.clone().sub(a),v=c.clone().sub(a),n=V().crossVectors(u,v),k=2*n.lengthSq();return a.clone().add(V().crossVectors(n,u).multiplyScalar(v.lengthSq()).add(V().crossVectors(v,n).multiplyScalar(u.lengthSq())).divideScalar(k))};
 for(const n of['fist','grip','claw']){Mains.meler(Mains.poses[n],Mains.poses[n],0,1,25,o);Mains.squelette(o,G);const L=[5,10,15,20].map(b=>cercle(m(b+2,V()),m(b+3,V()),m(b+4,V())));const g=L.reduce((a,b)=>a.add(b),V()).divideScalar(4),d=L[0].clone().sub(L[3]).multiplyScalar(3).add(L[1]).sub(L[2]).normalize();Mains.tunnel[n]={p:g,d}}}
Object.assign(Mains,{
  /* repère d'un objet tenu, dans celui du poignet : +Y vers le pouce le long du manche, +Z vers l'avant-bras. k : côté */
  creux(r,k,op,oq){const T=this.tunnel,[A,B,u]=r<.02?[T.fist,T.grip,clamp((r-.005)/.015)]:[T.grip,T.claw,clamp((r-.02)/.034)];op.lerpVectors(A.p,B.p,u);const y=V().lerpVectors(A.d,B.d,u);y.y*=.3;op.x*=k;y.x*=k;y.normalize();const x=V(0,k,0),z=V().crossVectors(x,y).normalize();x.crossVectors(y,z);oq.setFromRotationMatrix(new T3.Matrix4().makeBasis(x,y,z))}});

/* ----- Chaque main ----- */
const QX=Q().setFromAxisAngle(V(1,0,0),Math.PI/2),RMAN=.0165,un1=V(1,1,1);
/* grosseur de ce qu'on tient, en rayon */
const GROS={barre:.015,thermos:.032,bandage:.034,topo:.019,tente:.052,neige:.036,casserole:.058,tresor:.024,hisse:.009,sangle:.009,plier:.02,zip:.008,duvet:.03,tire:.012};
/* de combien l'objet dépasse du côté du pouce */
const HORS={barre:.034,thermos:.022,topo:.030,bandage:.004};
for(const a of P){const m=a.mi=new T3.Mesh(Mains.geo,matMain(a.k,TEINTES[a.i]));m.frustumCulled=false;m.visible=false;sc.add(m);
  a.mn={c:Mains.neuve(),b:Mains.neuve(),G:Mains.os(),f:new Float32Array(5).fill(.3),wp:V(),wq:Q(),p0:V(),q0:Q(),tr:0,cle:'',nue:null,av:V(0,0,1),coude:V(),gant:0};for(const o of[a.mn.c,a.mn.b])Mains.meler(Mains.poses.relax,Mains.poses.relax,0,1,25,o);Mains.squelette(a.mn.c,a.mn.G);
  /* où est le poignet quand la main tient un manche : o0 depuis le manche, w0 depuis la manette (tenue elle aussi comme un manche), oh depuis le repère « main » du jeu (+Y les doigts, -Z la paume) */
  const p=V(),q=Q(),T=new T3.Matrix4(),x=V();Mains.creux(RMAN,a.k,p,q);a.o0p=V();a.o0q=Q();T.compose(p,q,un1).invert().decompose(a.o0p,a.o0q,x);a.w0p=V();a.w0q=Q();a.g0p=p.clone();a.g0q=q.clone().multiply(QX);T.compose(p,a.g0q,un1).invert().decompose(a.w0p,a.w0q,x);a.ohp=p.clone().negate().applyQuaternion(QX)}
Object.assign(Mains,{
  /* une articulation de la main affichée, dans le monde */
  ou(a,j,o){const G=a.mn.G.p;return o.set(G[j*3]*a.k,G[j*3+1],G[j*3+2]).applyQuaternion(a.mn.wq).add(a.mn.wp)},
  /* la main fermée sur une corde qui passe en h.p, dans la direction h.t : pouce en haut, l'avant-bras vient d'en dessous. Rend la main dans le repère du jeu */
  surCorde(h,k,p,q){const y=x_.copy(h.t||HAUTY),x=V(.966,0,-.259*k);x.addScaledVector(y,-x.dot(y)).normalize();const z=V().crossVectors(x,y),o=V(),w=Q();this.creux(h.guides?.021:.007,k,o,w);q.setFromRotationMatrix(m_.makeBasis(x,y,z)).multiply(w.invert());o.applyQuaternion(q).negate().add(h.p);/* o, q : le poignet */
    q.multiply(tmpQ.copy(QX).invert());p.copy(P[k>0?1:0].ohp).applyQuaternion(q).negate().add(o)},
  /* un objet de rayon r dans la main affichée : +Y sort du côté du pouce */
  objet(a,r,op,oq){this.creux(r,a.k,op,oq);op.applyQuaternion(a.mn.wq).add(a.mn.wp);oq.premultiply(a.mn.wq);return op},
  /* entre le pouce et l'index */
  pincee(a,o){const G=a.mn.G.p,m=a.br?[4,9,14]:[4,9];o.set(0,0,0);for(const j of m)o.add(tv.set(G[j*3]*a.k,G[j*3+1],G[j*3+2]));return o.divideScalar(m.length).applyQuaternion(a.mn.wq).add(a.mn.wp)},
  /* un coinceur se tient par son câble, la tête devant les doigts */
  coinceur(a){a.cm.quaternion.copy(a.mn.wq).multiply(tmpQ.copy(QX).invert());this.pincee(a,a.cm.position).add(tv.set(0,.045,0).applyQuaternion(a.cm.quaternion))},
  /* hauteur du dos de la main en un point (x, z), main ouverte */
  dos(x,z){const p=this.geo.attributes.position;let b=9,y=0;for(let i=0;i<p.count;i++){if(p.getY(i)<-.004)continue;const d=Math.hypot(p.getX(i)-x,p.getZ(i)-z);if(d<b){b=d;y=p.getY(i)}}return y},
  /* ce que la main tient, et sa grosseur ; 0 : rien */
  tient(a){const o=a.oc;if(o)return o.k==='obj'?GROS[o.n]||RMAN:o.k==='tresor'&&!o.libre?.02:GROS[o.k]||RMAN;return a.br?.012:a.coin?.007:a.mar?RMAN:0},
  /* ----- Les doigts ----- m : 'manche' (r : son rayon), 'prise' (contre la pierre), ou 'libre' */
  t_:null,
  doigts(a,dt,m,r){const n=a.mn,b=n.b,C=n.f,B=a.b;let k=17;
    if(m==='pince'){const p=this.poses[a.br?'tripod':'pince'];b.q.set(p.q);b.t.set(p.t);C.fill(.4)}
    else if(m==='manche'){this.manche(r,b);C.fill(.5);
      /* la main serre à peine tant qu'on ne serre pas la manette, et l'index se lève si on lève le sien */
      if(Jeu.vr&&!n.nue&&r===RMAN&&!a.oc){if(!B.ti)this.fermer(1,.12,b);else if(!B.gach&&!B.vi)this.meler(b,this.ouv||(this.ouv=this.poses.microgesture),.35,5,10,b)}}
    else if(m==='prise'){const T=this.t_||(this.t_={o:this.neuve(),G:this.os()}),ty=a.h.ty,L=this.VOIES[ty];T.G.q[3]=1;const v=6.5*dt,tc=this.tc_||(this.tc_=[0,0,0,0,0]);for(let f=0;f<5;f++){const lo=f&&L?L[3]:0,hi=f?L?L[4]:.52:.78;let c=C[f];if(this.touche(a,ty,f,c,T)){for(let i=0;i<4&&c>lo&&this.touche(a,ty,f,c,T);i++)c=Math.max(lo,c-v*.5)}else{const d=Math.min(hi,c+v);if(!this.touche(a,ty,f,d,T))c=d;else{let l=c,h=d;for(let i=0;i<3;i++){const e=(l+h)/2;this.touche(a,ty,f,e,T)?h=e:l=e}c=l}}C[f]=c;tc[f]=c<hi-.01}
      /* un doigt qui ne trouve rien reste à côté des autres, à peine plus fermé */let m=0,nb=0;for(let f=1;f<5;f++)if(tc[f]){m+=C[f];nb++}m=nb?m/nb+.20:L?L[2]:.3;for(let f=0;f<5;f++){if(f&&!tc[f])C[f]=Math.min(C[f],m);this.fermerSur(ty,f,C[f],b)}k=26}
    else if(n.nue&&Jeu.vr){const o=n.nue.o;b.q.set(o.q);b.t.set(o.t);k=45;for(let f=1;f<5;f++)C[f]=clamp(this.pli(o,f)/250)}
    else if(Jeu.vr){/* capteurs de la manette */const s=B.vs||0,g=B.vi||0,ouv=!B.ti&&s<.08;C[1]=B.ti?.36+(.34+.30*s)*g:.03;C[2]=ouv?.12:lerp(.27,1,s);C[3]=ouv?.15:lerp(.30,1,s);C[4]=ouv?.15:lerp(.27,1,s);C[0]=B.tp?lerp(.62,1,s*(.4+.6*g)):.14;for(let f=0;f<5;f++)this.fermer(f,C[f],b);
      const p=ss(.35,.95,g)*(1-s);if(p>.01){this.meler(b,this.poses.pince,p,1,10,b)}}
    else{C.set([.42,.24,.30,.34,.36]);for(let f=0;f<5;f++)this.fermer(f,C[f],b)}
    k=1-Math.exp(-k*dt);const c=n.c;for(let j=1;j<25;j++){qVers(c.q,j*4,b.q,j*4,k,c.q,j*4);for(let i=j*3;i<j*3+3;i++)c.t[i]+=(b.t[i]-c.t[i])*k}
    this.squelette(c,n.G)},
  /* le doigt f, fermé à c, touche-t-il la pierre ? */
  /* ----- La pierre sous les doigts ----- les prises sont sculptées par-dessus la paroi : on relève une fois leur vraie forme, sur un carré de 42 cm */
  NR:53,PR:.008,
  releve(h){if(h.re&&h.re.x===h.x&&h.re.y===h.y)return h.re;const N=this.NR,p=this.PR,x0=h.x-p*(N-1)/2,y0=h.y-p*(N-1)/2,H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=F(x0+i*p,y0+j*p);
    const v=h.vx?.find(v=>v.nu>8);if(v){const A=v.g.attributes.position.array,o=v.o,g=i=>{const q=(o+i)*3;return[(A[q]-x0)/p,(A[q+1]-y0)/p,A[q+2]]},tri=(a,b,c)=>{const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(d)<1e-6)return;const i0=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),i1=Math.min(N-1,Math.floor(Math.max(a[0],b[0],c[0]))),j0=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),j1=Math.min(N-1,Math.floor(Math.max(a[1],b[1],c[1])));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=((i-a[0])*(c[1]-a[1])-(c[0]-a[0])*(j-a[1]))/d,w=((b[0]-a[0])*(j-a[1])-(i-a[0])*(b[1]-a[1]))/d;if(u<-1e-4||w<-1e-4||u+w>1.0001)continue;const z=a[2]+(b[2]-a[2])*u+(c[2]-a[2])*w,k=j*N+i;if(z>H[k])H[k]=z}};
      for(let j=0;j<v.nv-1;j++)for(let i=0;i<v.nu-1;i++){const a=g(j*v.nu+i),b=g(j*v.nu+i+1),c=g((j+1)*v.nu+i),d=g((j+1)*v.nu+i+1);tri(a,b,c);tri(b,d,c)}}
    return h.re={x:h.x,y:h.y,x0,y0,H}},
  pierre(R,x,y){const N=this.NR,u=(x-R.x0)/this.PR,v=(y-R.y0)/this.PR;if(!(u>=0&&v>=0&&u<N-1&&v<N-1))return F(x,y);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i,H=R.H;return(H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+N]*(1-a)+H[k+N+1]*a)*b},
  touche(a,ty,f,c,T){this.fermerSur(ty,f,c,T.o);const[s,e]=this.D[f],G=T.G,n=a.mn,Z=this.releve(a.h);this.squelette(T.o,G,s,e);for(let j=e-1;j>=s+(f?this.VOIES[ty]?3:2:1);j--){const R=this.RAY[j]*.8,p=tv.set(G.p[j*3]*a.k,G.p[j*3+1],G.p[j*3+2]).applyQuaternion(n.wq).add(n.wp);if(p.z-R<this.pierre(Z,p.x,p.y))return true}return false},
  /* ----- Où poser la main sur une prise ----- on cherche le vrai rebord dans le relief, on y met la pulpe du majeur, et le reste de la main suit. Rend la main dans le repère du jeu */
  surPrise(h,k,p,q){const M=h.mm||(h.mm={}),c0=M[k];if(c0&&c0.x===h.x&&c0.y===h.y){p.copy(c0.p);q.copy(c0.q);return}
    const Z=this.releve(h),F=(x,y)=>this.pierre(Z,x,y),inv=h.ty==='inversee',L=[],bord=x=>{let b=0,y=h.y,z=0;for(let i=0;i<=24;i++)L[i]=F(x,h.y-.068+i*.006);for(let i=1;i<21;i++){const d=inv?L[i+3]-L[i]:L[i]-L[i+3];if(d>b){b=d;const j=inv?i+3:i;y=h.y-.068+j*.006;z=Math.max(L[j],L[j+(inv?1:-1)]??-9)}}return{y,z,b}},
      E=bord(h.x),A=bord(h.x-.034),B=bord(h.x+.034),net=E.b>.007&&h.ty!=='plat',pen=net&&A.b>.006&&B.b>.006?clamp(Math.atan2(B.y-A.y,.068),-.55,.55):h.roll*.6,T=V(h.x,h.y,0),i=h.n.clone().negate();i.y*=.5;i.normalize();let d,pa;
    if(net){const s=inv?-1:1,f=Math.max(.004,E.z-F(h.x,E.y+s*.016)),z=E.z-clamp(f*.62,.005,h.ty==='bac'?.044:inv?.034:.013);let y=E.y;for(let n=0;n<16&&F(h.x,y)>z;n++)y+=s*.0022;T.set(h.x,y+s*.0075,z)}
    else T.set(h.x,h.y+.012,F(h.x,h.y+.012)).addScaledVector(h.n,.0085);
    if(h.ty==='bac'){d=V(0,.966,0).addScaledVector(i,.26);pa=V(0,-.26,0).addScaledVector(i,.966)}else if(h.ty==='reglette'){d=V(0,.95,0).addScaledVector(i,.30);pa=V(0,-.30,0).addScaledVector(i,.95)}else if(inv){d=i.clone().multiplyScalar(.94).add(V(0,-.30,0));pa=V(0,.94,0).addScaledVector(i,.30)}else{const t=V(0,1,0).addScaledVector(h.n,-h.n.y).normalize();d=t.multiplyScalar(.96).addScaledVector(i,.26);pa=i.clone().addScaledVector(V(0,-1,0),.2)}
    repere(d,pa,q);q.premultiply(tmpQ.setFromAxisAngle(h.n,pen-k*.10));
    /* la main dont le majeur, plié comme il faut, a sa pulpe en T */
    const t=this.t_||(this.t_={o:this.neuve(),G:this.os()}),G=t.G;G.q[3]=1;const v=this.VOIES[h.ty],c=v?v[2]:.26;this.fermerSur(h.ty,2,c,t.o);this.squelette(t.o,G,10,15);const aa=P[k>0?1:0],w=wq_.copy(q).multiply(QX),W=wp_.set(G.p[42]*k,G.p[43],G.p[44]).applyQuaternion(w).negate().add(T);
    /* ni la paume ni le poignet n'entrent dans la pierre */
    let e=0;for(const j of[0,5,6,11,16,21]){const u=j<1?tv.set(0,-.018,0):tv.set(this.tB[j*3]*k,this.tB[j*3+1]-.013,this.tB[j*3+2]);u.applyQuaternion(w).add(W);e=Math.max(e,F(u.x,u.y)+.004-u.z)}W.z+=Math.min(e,.05);
    p.copy(aa.ohp).applyQuaternion(q).negate().add(W);M[k]={x:h.x,y:h.y,p:p.clone(),q:q.clone()}},
  /* la peau suit les os */
  peau(a){const{G}=a.mn,M=a.mi.material.uniforms.uM.value,B=this.qB,T=this.tB,q=G.q,r=this.r_||(this.r_=new Float32Array(8));for(let j=0;j<25;j++){r[4]=-B[j*4];r[5]=-B[j*4+1];r[6]=-B[j*4+2];r[7]=B[j*4+3];qMul(q,j*4,r,4,r,0);const[x,y,z,w]=r,b=j*3,o=j*12,tx=T[b],ty=T[b+1],tz=T[b+2];
      const a0=1-2*(y*y+z*z),a1=2*(x*y-z*w),a2=2*(x*z+y*w),b0=2*(x*y+z*w),b1=1-2*(x*x+z*z),b2=2*(y*z-x*w),c0=2*(x*z-y*w),c1=2*(y*z+x*w),c2=1-2*(x*x+y*y);
      M[o]=a0;M[o+1]=a1;M[o+2]=a2;M[o+3]=G.p[b]-(a0*tx+a1*ty+a2*tz);M[o+4]=b0;M[o+5]=b1;M[o+6]=b2;M[o+7]=G.p[b+1]-(b0*tx+b1*ty+b2*tz);M[o+8]=c0;M[o+9]=c1;M[o+10]=c2;M[o+11]=G.p[b+2]-(c0*tx+c1*ty+c2*tz)}
    let s=0;for(let f=1;f<5;f++)s+=this.pli(a.mn.c,f);a.mi.material.uniforms.uFm.value=clamp((s/4-55)/185)}});

/* ----- Jouer sans manettes ----- le casque voit les doigts : on lit les vingt-cinq articulations, et les gestes remplacent les boutons.
   Fermer le poing : la poignée. Pincer le pouce et l'index : la gâchette. Pincer dans le vide et déplacer la main : le joystick de ce côté.
   Quand le casque perd une main de vue, elle garde la dernière position et ne lâche rien. */
Jeu.nues=false;
Object.assign(Mains,{
  voir(fr_){const av=Jeu.nues;let nu=false,man=false;if(fr_)for(const a of P){const n=a.mn,h=a.src?.hand;if(!h){n.nue=null;if(a.src?.gamepad){man=true;a.gv=null}continue}nu=true;const N=n.nue||(n.nue={o:this.neuve(),G:this.os(),M:new Float32Array(400),wp:V(),wq:Q(),vu:false,/* elle avait disparu, elle revient */perdu:a.gv?99:0,pret:!!a.gv,gp:a.gv||null,serre:!!a.b.serre,pince:!!a.b.gach,pj:null,h:null});if(N.h!==h){N.h=h;N.es=[...h.values()]}
      const ref=R.xr.getReferenceSpace();let ok=false;try{if(fr_.fillPoses)ok=fr_.fillPoses(N.es,ref,N.M);else{ok=true;N.es.forEach((e,j)=>{const p=fr_.getJointPose?.(e,ref);if(p)N.M.set(p.transform.matrix,j*16);else ok=false})}}catch(e){ok=false}if(ok&&!(N.M[0]===N.M[0]&&N.M[396]===N.M[396]))ok=false;
      N.vu=ok;if(!ok){N.perdu+=1;/* la prise de la manette fantôme : là où était la main */if(N.pret){N.gp?a.grip.position.copy(N.gp):a.grip.position.copy(N.wp).add(tv.copy(a.g0p).applyQuaternion(N.wq));if(N.q1)a.grip.quaternion.copy(N.wq).multiply(a.g0q)}N.dec=null;continue}N.q1=true;const rev=N.perdu>6&&N.pret&&N.gp&&a.etat==='plante';N.perdu=0;N.pret=true;
      const m=m_,q=tmpQ,k=a.k,G=N.G,W=N.wq,wp=N.wp,I=Mains.qi||(Mains.qi=Q());m.fromArray(N.M,0);W.setFromRotationMatrix(m);wp.setFromMatrixPosition(m);I.copy(W).invert();G.q.set([0,0,0,1]);G.p.fill(0,0,3);
      for(let j=1;j<25;j++){m.fromArray(N.M,j*16);q.setFromRotationMatrix(m).premultiply(I);tv.setFromMatrixPosition(m).sub(wp).applyQuaternion(I);G.q[j*4]=q.x;G.q[j*4+1]=q.y*k;G.q[j*4+2]=q.z*k;G.q[j*4+3]=q.w;G.p[j*3]=tv.x*k;G.p[j*3+1]=tv.y;G.p[j*3+2]=tv.z}
      /* chaque articulation par rapport à la précédente */const r=this.r2_||(this.r2_=new Float32Array(8)),o=N.o;for(let j=1;j<25;j++){const p=this.PAR[j];r[0]=-G.q[p*4];r[1]=-G.q[p*4+1];r[2]=-G.q[p*4+2];r[3]=G.q[p*4+3];qMul(r,0,G.q,j*4,o.q,j*4);qTour(r,0,G.p[j*3]-G.p[p*3],G.p[j*3+1]-G.p[p*3+1],G.p[j*3+2]-G.p[p*3+2],o.t,j*3)}
      a.grip.position.copy(wp).add(tv.copy(a.g0p).applyQuaternion(W));a.grip.quaternion.copy(W).multiply(a.g0q);
      /* la main retrouvée n'est pas tout à fait où on l'avait laissée : le corps rattrape l'écart en douceur, sans sursaut */if(rev)(N.dec=V()).copy(N.gp).sub(a.grip.position);if(N.dec){if(a.etat!=='plante'||N.dec.lengthSq()<1e-6)N.dec=null;else{a.grip.position.add(N.dec);N.dec.multiplyScalar(.91)}}a.gv=N.gp||(N.gp=V());N.gp.copy(a.grip.position)}
    /* tête baissée, le casque perd souvent les deux mains à la fois : seule une manette fait quitter les mains nues */nu=nu||av&&!man;Jeu.nues=nu;if(nu!==av){dessineConsigne();if(Jeu.intro)poseConsigne()}},
  /* des gestes aux boutons */
  gestes(a,dt){const N=a.mn.nue,p=a.pb,g=N.G.p,o=N.o;if(N.vu){const pl=(this.pli(o,2)+this.pli(o,3)+this.pli(o,4))/3,d=Math.hypot(g[12]-g[27],g[13]-g[28],g[14]-g[29]);N.pl=pl;
      /* il faut voir la main ouverte un instant avant de lâcher ; un peu plus longtemps quand on regarde ses pieds, car le casque voit alors mal les mains levées */if(!N.serre){N.ouv=0;N.serre=pl>(LIEU==='roche'&&a.vu?112:128)}else if(pl>92)N.ouv=0;else if((N.ouv=(N.ouv||0)+dt)>(Jeu.regarde?.30:.045))N.serre=false;N.pince=N.pince?d<.036:d<.017&&pl<118&&!N.serre;
      /* pincer dans le vide, puis déplacer la main : un joystick */
      if(N.pince){if(!N.pj)N.pj={p:a.grip.position.clone(),ok:!Jeu.intro&&a.etat==='main'&&!a.oc&&!a.coin&&!a.br&&!(joue()&&(aLaTaille(a)||LIEU==='roche'&&a.vu))&&!Sac.derriere(a)}}else N.pj=null}
    /* pouce levé, tenu un instant : on passe une étape du tuto */
    {const u=N.vu&&Tuto.actif&&this.pli(o,1)>165&&N.pl>165&&Math.hypot(g[12]-g[21],g[13]-g[22],g[14]-g[23])>.052&&tv.set((g[12]-g[6])*a.k,g[13]-g[7],g[14]-g[8]).normalize().applyQuaternion(N.wq).y>.7;N.po=u?(N.po||0)+dt:0;if(N.po>.55){N.po=-2;Tuto.passer()}}
    let sx=0,sy=0;if(N.pj?.ok){const e=tv.set(0,0,-1).applyQuaternion(tete.q);e.y=0;e.normalize();const x=a.grip.position.x-N.pj.p.x,y=a.grip.position.y-N.pj.p.y,z=a.grip.position.z-N.pj.p.z;sx=clamp((-x*e.z+z*e.x)/.085,-1,1);sy=clamp((-(x*e.x+z*e.z)-y*.9)/.085,-1,1);if(Math.hypot(sx,sy)<.28)sx=sy=0}
    return{gach:N.pince&&!N.pj?.ok,serre:N.serre,haut:false,sx,sy,vi:N.pince?1:0,vs:N.serre?1:0,ti:true,tp:true}},
  /* l'index sur le panneau d'accueil : chaque ligne est un bouton */
  toucher(){if(!Jeu.intro||!Jeu.vr||!consigne.m.visible)return;for(const a of P){const p=consigne.m.worldToLocal(this.ou(a,9,tv)),x=(p.x/1.12+.5)*1000,y=(.5-p.y/.963)*860,e=p.z*consigne.m.scale.x,sur=x>30&&x<970&&e<.014&&e>-.09,l=y>724&&y<830?4:y>152&&y<712&&(y-152)%140<126?Math.floor((y-152)/140):-1;
      if(!sur||e>.03)a.tpan=e<.05&&sur?a.tpan:false;if(sur&&l>=0&&!a.tpan&&now>(this.ta||0)){a.tpan=true;this.ta=now+.45;S.clic();hap(a,.4,40);if(l===0)autreParcours();else if(l===1)changerMode();else if(l===2){if(!Sauve.choisi)niveauSuivant()}else if(l===3)Pos.suivant();else demarrer(a)}}}});

/* ----- L'image de la main ----- cas : 'main' (libre, ou qui tient quelque chose), 'prise' (sur la pierre : a.p et a.q donnent la main), 'piolet' et 'baton' (a.p et a.q donnent le manche) */
const wp_=V(),wq_=Q(),x_=V(),y_=V(),z_=V(),m_=new T3.Matrix4();
function imageMain(a,dt,cas='main'){const n=a.mn,u=a.mi.material.uniforms,gant=LIEU==='glace'&&!clos()?1:0;let m='libre',r=0;
  if(cas==='piolet'||cas==='baton'){wp_.copy(a.o0p).applyQuaternion(a.q).add(a.p);wq_.copy(a.q).multiply(a.o0q);m='manche';r=RMAN}
  else if(cas==='prise'||!Jeu.vr){wp_.copy(a.ohp).applyQuaternion(a.q).add(a.p);wq_.copy(a.q).multiply(QX);if(cas==='prise'){if(a.h?.ty==='corde'||a.h?.ty==='coin'){m='manche';r=a.h.guides?.021:.007}else m='prise'}}
  else{wq_.copy(rig.quaternion).multiply(a.grip.quaternion);wp_.copy(a.w0p).applyQuaternion(wq_).add(a.hp);wq_.multiply(a.w0q)}
  if(m==='libre'&&(r=Mains.tient(a)))m=!a.oc&&(a.br||a.coin)?'pince':'manche';
  /* la main passe d'une place à l'autre en un éclair, sans sauter */
  const cle=cas+(cas==='prise'?a.h?.x+','+a.h?.y:'');if(cle!==n.cle){if(n.cle){n.tr=.13;n.p0.copy(n.wp);n.q0.copy(n.wq)}n.cle=cle;if(m==='prise'){const c=Mains.VOIES[a.h.ty]?.[2]??.2;n.f.fill(c);n.f[0]=.35}}
  if(n.tr>0){n.tr-=dt;const k=doux(clamp(1-n.tr/.13));wp_.lerpVectors(n.p0,x_.copy(wp_),k);wq_.copy(tmpQ.copy(n.q0).slerp(wq_,k))}
  n.wp.copy(wp_);n.wq.copy(wq_);Mains.doigts(a,dt,m,r);Mains.peau(a);a.mi.position.copy(wp_);a.mi.quaternion.copy(wq_);a.mi.visible=Jeu.etat!=='menu';u.uGt.value=n.gant=gant;u.uFr.value=ss(.5,.08,Vie.ch);brasDe(a,dt)}

/* ----- Le bras ----- l'épaule est estimée sous la tête, le coude se place entre elle et le poignet, au plus près de l'axe de la main ; la manche tourne avec le poignet, et la montre avec elle */
const BR={haut:.295,avant:.262};
function brasDe(a,dt=.016){const n=a.mn,W=n.wp,S=cote(a.k*.175,-.245,.075).add(tete.d),z=z_.set(0,0,1).applyQuaternion(n.wq),d=x_.copy(W).sub(S),L=Math.max(.02,d.length()),U1=BR.haut,A1=BR.avant,f=y_;d.divideScalar(L);
  if(L>=U1+A1-.004)f.copy(d).negate();
  else{const t=clamp((U1*U1-A1*A1+L*L)/(2*L),-U1,U1),h=Math.sqrt(Math.max(0,U1*U1-t*t)),C=S.clone().addScaledVector(d,t),v=W.clone().addScaledVector(z,A1).sub(C);v.addScaledVector(d,-v.dot(d));const g=cote(a.k*.5,-1,.12).multiplyScalar(.09);g.addScaledVector(d,-g.dot(d));v.add(g);if(v.lengthSq()<1e-8)v.set(0,-1,0);v.normalize();f.copy(C).addScaledVector(v,h).sub(W).normalize()}
  /* un poignet ne plie pas à plus de soixante-dix degrés */
  {const c=clamp(f.dot(z),-1,1),an=Math.acos(c),mx=1.2;if(an>mx){const s=Math.sin(an)||1e-3;f.multiplyScalar(Math.sin(mx)/s).addScaledVector(z,Math.sin(an-mx)/s).normalize()}}
  n.av.lerp(f,1-Math.exp(-22*dt)).normalize();f.copy(n.av);
  const y=x_.set(0,1,0).applyQuaternion(n.wq);y.addScaledVector(f,-y.dot(f));if(y.lengthSq()<1e-4)y.set(0,1,0);y.normalize();const x=V().crossVectors(y,f);a.bras.position.copy(W);a.bras.quaternion.setFromRotationMatrix(m_.makeBasis(x,y,f));n.coude.copy(W).addScaledVector(f,A1);
  a.mch.visible=n.gant>.5;/* haut du bras : du coude vers l'épaule */
  const h=a.hb,e=V().copy(S).sub(n.coude),l=e.length();h.visible=a.mi.visible&&l>.08;if(h.visible){h.position.copy(n.coude);h.quaternion.setFromUnitVectors(HAUTY,e.divideScalar(l));h.scale.set(1,l/BR.haut,1)}}

/* ----- Manche de veste ----- section ovale au poignet, ronde au coude, avec ses plis et sa patte de serrage */
{const anneaux=(R,n=26)=>{const P=[],C=[],I=[],c=new T3.Color();R.forEach(([z,rx,ry,col,pl=0],j)=>{c.set(col);for(let i=0;i<=n;i++){const t=i/n*6.28319,w=1+pl*(Math.sin(z*118+1.9*Math.sin(t*2+z*20))+.6*Math.sin(z*61-t*3));P.push(Math.cos(t)*rx*w,Math.sin(t)*ry*w,z);C.push(c.r,c.g,c.b)}if(j)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+1,d=a+n+1,e=d+1;I.push(a,b,d,b,e,d)}});return[P,C,I]},
   geo=(R,sup=[])=>{const[P,C,I]=anneaux(R),g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
     const f=g.toNonIndexed(),K=[];for(const i of I)K.push(C[i*3],C[i*3+1],C[i*3+2]);f.setAttribute('color',new T3.Float32BufferAttribute(K,3));if(!sup.length)return f;const s=fusion(sup),A=(n)=>{const a=f.attributes[n].array,b=s.attributes[n].array,o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);return new T3.BufferAttribute(o,3)},o=new T3.BufferGeometry();for(const n of['position','normal','color'])o.setAttribute(n,A(n));return o},
   V1=0x2f4a58,V2=0x263d49,NO=0x1d282f,OR=0xe8641e,R=[[.016,.001,.001,NO],[.013,.0280,.0205,NO],[.004,.0290,.0215,NO],[.001,.0338,.0268,NO],[.004,.0362,.0292,V2],[.016,.0372,.0300,V2],[.029,.0366,.0296,V2],[.0325,.0350,.0284,NO],[.036,.0388,.0318,V1]];
 for(let i=0;i<20;i++){const z=.044+i*.0114,k=i/19;R.push([z,lerp(.0398,.0525,k**.85),lerp(.0330,.0500,k**.85),i===3?OR:V1,.012+.022*ss(.55,1,k)])}R.push([.268,.047,.046,V1],[.284,.034,.034,V1],[.292,.012,.012,V1]);
 const veste=geo(R,[[new T3.BoxGeometry(.030,.0035,.017),0x33505f,M4([.004,-.0298,.0165],[.03,0,0])],[new T3.BoxGeometry(.010,.0042,.015),OR,M4([-.012,-.0300,.0165],[.03,0,0])]]),vm=matDecor({lampe:true});
 /* haut du bras, dans son repère : +Y du coude vers l'épaule */
 const H=[];for(let i=0;i<14;i++){const k=i/13,z=-.03+k*.30;H.push([z,lerp(.0515,.062,k),lerp(.0505,.064,k),i===11?OR:V1,.018+.02*ss(.35,0,k)])}H.push([.292,.060,.062,V1],[.312,.050,.052,V1],[.326,.032,.034,V1],[.331,.008,.008,V1]);const haut=geo([[-.05,.030,.030,V1],...H]);haut.rotateX(-Math.PI/2);
 for(const a of P){const b=a.bras=new T3.Group();sc.add(b);const m=new T3.Mesh(veste,vm);m.frustumCulled=false;b.add(m);const h=a.hb=new T3.Mesh(haut,vm);h.frustumCulled=false;sc.add(h);
  /* manchette du gant */const t=TEINTES[a.i],g=a.mch=new T3.Mesh(geo([[-.016,.0330,.0262,NO],[-.014,.0372,.0300,t],[.004,.0398,.0322,t],[.020,.0420,.0345,t],[.0335,.0432,.0358,t],[.036,.0418,.0344,NO],[.034,.0385,.0315,NO]],[[new T3.BoxGeometry(.034,.004,.015),NO,M4([a.k*.006,.0335,.012],[-.10,0,0])],[new T3.BoxGeometry(.012,.0052,.013),0x9aa6ae,M4([a.k*-.012,.0338,.012],[-.10,0,0])]]),matDecor());g.frustumCulled=false;g.visible=false;b.add(g)}
 P[0].bras.add(montre.m)}
