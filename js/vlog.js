/* ===================== La grotte de Barnabé =====================
   Au bout de L'Écaille, la voie s'arrête : c'est un cul-de-sac. Mais on y entend parler, et une lumière sort d'un trou dans la pierre.
   Dedans, Barnabé, douze abonnés, filme son ascension de l'Everest avec une tablette au bout d'une perche. Personne ne lui a dit qu'il est au Cervin.
   Sur sa tablette on voit vraiment ce qu'elle filme : lui, et le grimpeur qui arrive dans son dos. On lui répond avec la main et avec la tête.
   Barnabé est un personnage inventé. Repère de la grotte : l'origine est au sol, sous l'entrée ; z négatif = vers le fond. */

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

/* ----- La lumière de la grotte ----- vRa, vRi : l'anneau lumineux de Barnabé ; vFl : le flash */
const VL={vRa:{value:V()},vRi:{value:0},vFl:{value:0},vTw:{value:0}};
const matVlog=(o={})=>new T3.ShaderMaterial({vertexColors:true,side:o.dos?T3.BackSide:o.deux?T3.DoubleSide:T3.FrontSide,defines:{...(o.roc?{ROC:1}:{}),...(o.brille?{BRILLE:1}:{}),...(o.lueur?{LUEUR:1}:{})},uniforms:{...U,...LF,...VL},
  vertexShader:`varying vec3 vW,vN,vC,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vP=position;vN=normalize(mat3(modelMatrix)*normal);vC=color;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`uniform vec3 uLt,uLd,uTr,vRa;uniform float uLi,uCl,vRi,vFl,vTw;varying vec3 vW,vN,vC,vP;void main(){
    #ifdef LUEUR
    /* ampoules, écrans, diodes : elles éclairent, rien ne les éclaire. Au-dessus de 1, elles scintillent */
    float s=step(1.5,vC.r+vC.g+vC.b)*0.;gl_FragColor=vec4(fin(vC*(1.+.35*sin(vTw*2.3+vP.x*19.+vP.z*31.))*1.7+s),1.);
    #else
    vec3 N=normalize(vN),W=normalize(cameraPosition-vW);if(dot(N,W)<0.)N=-N;vec3 c=vC;float n,nv=max(dot(N,W),0.);
    #ifdef ROC
    vec3 q=abs(N);q*=q;q*=q;q/=q.x+q.y+q.z;vec3 P=vW*.62;vec4 t=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;P=vW*2.1+.3;vec4 t2=texture2D(uN,P.zy)*q.x+texture2D(uN,P.xz)*q.y+texture2D(uN,P.xy)*q.z;n=t2.r;
    float k=t.r*.6+t2.r*.4;float ne=smoothstep(.30,.50,vC.b);c*=mix(mix(vec3(.74,.75,.84),vec3(.88,.91,.96),ne),vec3(1.),smoothstep(.45,.475,k));c=mix(c,vC*1.14+.003,smoothstep(.57,.59,k));c*=1.-.70*smoothstep(.34,.56,t.g)*(1.-ne);
    #else
    n=texture2D(uN,vP.xy*2.1+vP.z*1.3).r;c*=.90+.20*smoothstep(.40,.60,n);
    #endif
    vec3 L=vRa-vW;float d=dot(L,L);L/=sqrt(d+1e-4);float l=dot(N,L)+(n-.5)*.22,b=smoothstep(-.12,.08,l)*.42+smoothstep(.28,.42,l)*.58;
    vec3 e=c*vec3(1.,.93,.84)*(vRi*b*1.9/(1.+d*d*.30+d*.35)+vFl*7.*(.3+.7*b)/(1.+d*.42));
    /* le jour, par l'entrée */
    L=uTr-vW;d=dot(L,L);L/=sqrt(d+1e-4);e+=c*vec3(.55,.72,1.)*uCl*(.12+.88*max(dot(N,L),0.))*2.3/(1.+d*.8);
    /* la lampe du grimpeur */
    L=uLt-vW;d=dot(L,L);L/=sqrt(d+1e-4);e+=c*vec3(1.,.93,.82)*uLi*(.08+.92*smoothstep(.55,.96,dot(-L,uLd)))*(.15+.85*max(dot(N,L),0.))/(1.+d*.5);
    /* la guirlande, au plafond : une chaleur qui tombe d'en haut */
    e+=c*mix(vec3(.055,.065,.115),vec3(.30,.185,.085),N.y*.5+.5)*(.80+.04*sin(vTw*1.7));
    #ifdef BRILLE
    {vec3 R=reflect(-W,N);L=normalize(vRa-vW);e+=vec3(1.,.95,.88)*(vRi+vFl*3.)*(pow(max(dot(R,L),0.),60.)*1.6+pow(max(dot(R,L),0.),9.)*.14)+mix(vec3(.05,.06,.10),vec3(.35,.24,.13),R.y*.5+.5)*(.12+.8*pow(1.-nv,4.));}
    #endif
    #ifndef ROC
    /* le trait d'encre du contour */
    e*=mix(.38,1.,smoothstep(.05,.24,nv+(n-.5)*.08));
    #endif
    gl_FragColor=vec4(fin(e),1.);
    #endif
    #include <colorspace_fragment>
    }`});

/* ----- Barnabé, pièce par pièce ----- chacune dans son repère, le visage tourné vers -z */
const BN={jaune:[.72,.42,.035],ombre:[.40,.20,.02],violet:[.16,.055,.26],nuit:[.045,.040,.085],rouge:[.52,.035,.030],creme:[.70,.62,.48],turq:[.05,.36,.36],peau:[.62,.345,.225],rose:[.66,.24,.17],poil:[.095,.040,.016],noir:[.020,.020,.026],gris:[.22,.23,.26],orange:[.75,.23,.03]};
const mel=(a,b,k)=>a.map((v,i)=>lerp(v,b[i],clamp(k)));
function geoBarnabe(){const C=Couture,D=6.28319,G={};
  /* doudoune : des boudins cousus. rx, rz : demi-largeurs selon la hauteur */
  const boudin=(y,p,k=.055)=>{const f=y/p-Math.floor(y/p);return[1-k+k*1.5*Math.pow(Math.sin(f*Math.PI),.55),Math.pow(Math.sin(f*Math.PI),.4)]};
  {const B=C.bloc(),H=.545;C.nappe(B,66,34,(u,v)=>{const y=u*H-.045*(1-u),a=v*D,[k,o]=boudin(y+.057,.0785),rx=lerp(.200,.208,ss(0,.6,u))*(1-.62*ss(.76,1,u)**1.4),rz=lerp(.168,.162,ss(0,.5,u))*(1-.55*ss(.78,1,u)**1.4),s=Math.sin(a),c=Math.cos(a),av=Math.exp(-((s/.10)**2))*(c<0?1:0);let q=mel(BN.ombre,BN.jaune,.25+.75*o);q=mel(q,mel([.07,.02,.12],BN.violet,o),ss(.735,.745,u));q=mel(q,BN.noir,av*.9);return[[s*rx*k*(1-.03*av),y,c*rz*k],q]},true);
    /* col montant */C.nappe(B,8,26,(u,v)=>{const a=v*D,y=H-.012+u*.075,r=lerp(.088,.082,u)*(1+.10*Math.sin(u*Math.PI));return[[Math.sin(a)*r*1.05,y,Math.cos(a)*r],mel(BN.violet,[.09,.03,.15],Math.abs(u-.5)*1.2)]},true);
    /* écharpe */C.nappe(B,8,30,(u,v)=>{const a=v*D,b=u*D;return[[Math.sin(a)*(.074+.027*Math.cos(b)),H+.058+.026*Math.sin(b)+.007*Math.sin(a*3),.004+Math.cos(a)*(.078+.028*Math.cos(b))],mel(BN.turq,[.02,.18,.19],.5+.5*Math.sin(a*22+b*2))]},true);
    /* bretelles du sac et sangle de poitrine */for(const s of[-1,1])C.tube(B,[...Array(9)].map((_,i)=>{const k=i/8;return[s*lerp(.098,.128,Math.sin(k*Math.PI)),lerp(.52,.20,k),-lerp(.080,.158,Math.sin(Math.min(1,k*1.5)*Math.PI*.5))]}),.017,BN.nuit,8,.42);C.tube(B,[[-.115,.345,-.166],[0,.350,-.180],[.115,.345,-.166]],.009,BN.nuit,6,.6);
    G.torse=C.fini(B)}
  {/* jambes, bassin et grosses bottes : ils ne bougent presque pas */
    const B=C.bloc();C.nappe(B,10,26,(u,v)=>{const a=v*D,y=.78+u*.13,k=1+.03*Math.sin(u*9);return[[Math.sin(a)*.182*k,y,Math.cos(a)*.150*k],mel([.05,.018,.085],BN.violet,.5+.5*Math.sin(u*9))]},true);
    for(const s of[-1,1]){C.nappe(B,40,20,(u,v)=>{const y=lerp(.86,.17,u),a=v*D,[k,o]=boudin(y,.098,.05),r=lerp(.105,.082,ss(0,.7,u)),x=s*lerp(.086,.112,u);return[[x+Math.sin(a)*r*k,y,Math.cos(a)*r*k*1.05-.012*Math.sin(u*Math.PI)],mel([.045,.016,.08],BN.violet,o)]},true);
      C.nappe(B,10,20,(u,v)=>{const a=v*D,y=lerp(.235,.10,u);return[[s*.112+Math.sin(a)*(.082+.012*u),y,Math.cos(a)*(.086+.016*u)],u<.25?BN.noir:BN.orange]},true);
      C.boule(B,[s*.114,.075,-.050],[.066,.062,.150],d=>d[1]<-.35?BN.noir:d[2]<-.6?BN.noir:BN.orange);C.boite(B,[s*.114,.020,-.045],[.125,.040,.290],BN.noir);C.tube(B,[[s*.06,.105,-.08],[s*.17,.105,-.08]],.008,BN.creme,6);C.tube(B,[[s*.065,.130,-.055],[s*.165,.130,-.055]],.008,BN.creme,6)}
    G.jambes=C.fini(B)}
  {/* tête : crâne, joues, nez rougi, moustache en guidon ; bonnet rayé à pompon et masque de ski relevé */
    const B=C.bloc(),o=[0,.128,-.004];C.nappe(B,26,30,(u,v)=>{const f=u*Math.PI,a=v*D,y=Math.cos(f),s=Math.sin(f),x=s*Math.sin(a),z=s*Math.cos(a),bas=ss(.1,-.9,y),av=ss(.2,1,-z),k=1-.22*bas*(1-.3*av);let q=BN.peau;const jo=Math.hypot(Math.abs(x)-.60,y+.20,(z+.72)*.6);q=mel(q,BN.rose,ss(.42,.05,jo)*.75);q=mel(q,[.40,.20,.13],ss(-.55,-.95,y)*.5);/* barbe de trois jours */q=mel(q,[.36,.22,.16],ss(-.18,-.45,y)*ss(-.1,.35,-z)*.40);return[[o[0]+x*.088*k,o[1]+y*.116,o[2]+z*.098*k-(y<-.2?.006*av*bas:0)],q]},true);
    C.tube(B,[[0,-.03,.014],[0,.055,.006]],.056,BN.peau,16);
    C.boule(B,[0,.117,-.108],[.0170,.0165,.0225],d=>mel(BN.peau,[.66,.13,.09],.35+.5*ss(-.2,-.9,d[2])));for(const s of[-1,1])C.boule(B,[s*.0135,.1115,-.0965],[.0085,.0080,.0105],mel(BN.peau,BN.rose,.5));
    G.tete=C.fini(B)}
  {const B=C.bloc();/* bonnet */C.nappe(B,30,34,(u,v)=>{const a=v*D,f=u*1.72,y=Math.cos(f),s=Math.sin(f),k=1+.012*Math.sin(a*30),b=u>.80?1.055:1,ra=Math.floor(u*8.2),c=u>.80?BN.rouge:[BN.creme,BN.rouge,BN.turq,BN.creme,BN.rouge,BN.turq,BN.creme,BN.rouge][ra%8],ma=.80+.20*Math.sin(a*30);return[[Math.sin(a)*s*.0965*k*b,.158+y*.108+(u<.1?.004:0)-Math.cos(a)*.030*s*ss(.2,.9,u),.006+Math.cos(a)*s*.1045*k*b],c.map(q=>q*ma)]},true);
    /* cache-oreilles et tresses */for(const s of[-1,1]){C.boule(B,[s*.0865,.112,.010],[.0125,.046,.036],BN.rouge.map(q=>q*.9),[0,0,s*.10]);C.tube(B,[[s*.0885,.074,.008],[s*.099,.022,-.002],[s*.100,-.035,-.030],[s*.102,-.070,-.040]],(u)=>.0065+.004*ss(.85,1,u),(u)=>u>.8?BN.creme:mel(BN.rouge,BN.creme,.5+.5*Math.sin(u*60)),7)}
    /* pompon */const pp=[0,.288,.010];C.nappe(B,16,22,(u,v)=>{const f=u*Math.PI,a=v*D,r=.043*(1+.22*(h2(Math.round(u*16)*31+Math.round(v*22)%22,5)-.5));return[[pp[0]+Math.sin(f)*Math.sin(a)*r,pp[1]+Math.cos(f)*r,pp[2]+Math.sin(f)*Math.cos(a)*r],BN.creme.map(q=>q*(.72+.5*h2(Math.round(u*16)*17+Math.round(v*22)%22,9)))]},true);
    /* sangle du masque */C.nappe(B,3,40,(u,v)=>{const a=v*D;const c=Math.cos(a);return[[Math.sin(a)*(.1015-.0065*u),.182+u*.026-c*.026,.006+c*(.1095-.0070*u)],u<.34||u>.67?BN.noir:BN.orange]},true);G.bonnet=C.fini(B)}
  {/* masque de ski : cadre et grande lentille */const B=C.bloc(),L=C.bloc(),F=(B,e,z0,c)=>C.nappe(B,10,30,(u,v)=>{const a=v*D,r=u,x=Math.cos(a),y=Math.sin(a),n=Math.pow(Math.abs(x)**3.2+Math.abs(y)**3.2,-1/3.2),X=x*n*(.070+e)*r,Y=y*n*(.033+e)*r-(Math.abs(X)<.018&&y<0?.010*(1-Math.abs(X)/.018)*r:0);return[[X,Y,-Math.sqrt(Math.max(0,1-(X/.115)**2))*.112+.112+z0+(1-r*r)*-.006],typeof c==='function'?c(X,Y):c]},true,true);
    F(B,.009,-.004,BN.noir);C.tube(B,[...Array(31)].map((_,i)=>{const a=i/30*D,x=Math.cos(a),y=Math.sin(a),n=Math.pow(Math.abs(x)**3.2+Math.abs(y)**3.2,-1/3.2),X=x*n*.074,Y=y*n*.037;return[X,Y,-Math.sqrt(Math.max(0,1-(X/.115)**2))*.112+.112-.004]}),.0055,BN.creme,6);F(L,0,-.0105,(x,y)=>mel([.62,.12,.02],[.10,.16,.62],ss(-.03,.03,y+x*.25)));G.masque=C.fini(B);G.lentille=C.fini(L)}
  {const B=C.bloc();/* moustache : deux belles crosses */for(const s of[-1,1])C.tube(B,[...Array(15)].map((_,i)=>{const k=i/14;return[s*(.002+.066*k),.0925-.020*Math.sin(k*2.5)+.038*ss(.60,1,k)**1.5,-.1115+.034*k*k+.004*Math.sin(k*3)]}),u=>.0155*Math.pow(Math.sin(Math.min(1,.16+u*.86)*Math.PI),.8)+.0010,(u,v)=>mel(BN.poil,[.20,.095,.04],.5+.5*Math.sin(v*D*4+u*5)),12,.86);G.moustache=C.fini(B)}
  {const B=C.bloc();C.tube(B,[...Array(9)].map((_,i)=>{const k=i/8*2-1;return[k*.021,.0065*(1-k*k)-.002*Math.abs(k),-.004*(1-k*k)]}),u=>.0062*Math.pow(Math.sin(Math.min(1,.12+u*.80)*Math.PI),.6)+.001,BN.poil,8);G.sourcil=C.fini(B)}
  {const B=C.bloc();C.boule(B,[0,0,0],[.0150,.0150,.0150],[.80,.79,.76]);G.oeil=C.fini(B);const I=C.bloc();C.boule(I,[0,0,-.0085],[.0080,.0080,.0072],d=>d[2]<-.80?[.008,.007,.008]:[.12,.20,.10]);G.iris=C.fini(I);
    const P=C.bloc();C.nappe(P,9,18,(u,v)=>{const f=u*Math.PI*.5,a=v*D,r=.0162;return[[Math.sin(f)*Math.sin(a)*r,Math.cos(f)*r,Math.sin(f)*Math.cos(a)*r],mel(BN.peau,BN.rose,.25)]},true);G.paupiere=C.fini(P)}
  {const B=C.bloc();C.boule(B,[0,0,0],[.0205,.0125,.010],d=>d[1]>.35?[.78,.76,.70]:d[1]<-.45?[.42,.075,.075]:[.045,.008,.010]);G.bouche=C.fini(B)}
  /* bras : manches le long de +Y ; moufle : doigts vers +Y, pouce vers +X */
  {const m=(L,r0,r1)=>{const B=C.bloc();C.nappe(B,Math.round(L*110),20,(u,v)=>{const y=u*L,a=v*D,[k,o]=boudin(y+.02,.066,.075),bo=Math.min(ss(0,.07,u),ss(1.0,.93,u))*.35+.65,r=lerp(r0,r1,u)*k*bo;return[[Math.sin(a)*r,y,Math.cos(a)*r],mel(BN.ombre,BN.jaune,.25+.75*o)]},true);return B};G.bras=C.fini(m(.285,.078,.066));const B=m(.255,.068,.055);C.nappe(B,5,18,(u,v)=>{const a=v*D;return[[Math.sin(a)*(.050+.006*Math.sin(u*9)),.243+u*.036,Math.cos(a)*(.048+.006*Math.sin(u*9))],BN.violet]},true);G.avant=C.fini(B)}
  {const B=C.bloc();C.boule(B,[0,.062,0],[.046,.070,.031],d=>mel(BN.rouge,[.30,.018,.016],ss(.1,.9,Math.abs(d[2]))*.25));C.boule(B,[.043,.040,-.006],[.018,.040,.020],BN.rouge,[0,0,-.62]);C.nappe(B,4,18,(u,v)=>{const a=v*D;return[[Math.sin(a)*(.046+.004*Math.sin(u*8)),-.012+u*.030,Math.cos(a)*(.038+.004*Math.sin(u*8))],BN.creme]},true);G.moufle=C.fini(B)}
  return G}

/* ----- Le grimpeur, tel que la tablette le voit ----- on ne le regarde jamais directement : casque, lunettes, tour de cou, et le haut de sa veste */
function geoGrimpeur(){const C=Couture,D=6.28319,V1=[.028,.068,.098],V2=[.016,.044,.066],OR=[.75,.13,.013],B=C.bloc(),T=C.bloc(),K=C.bloc();
  C.nappe(T,40,32,(u,v)=>{const y=lerp(-.62,-.085,u),a=v*D,r=ss(.70,1,u),k=1+.012*Math.sin(u*40),rx=lerp(.158,.205,ss(0,.75,u))*(1-.66*r**1.5),rz=lerp(.112,.128,ss(0,.7,u))*(1-.50*r**1.5),s=Math.sin(a),c=Math.cos(a);let q=mel(V2,V1,.5+.5*Math.sin(u*40));if(u>.56&&u<.61)q=OR;if(Math.abs(s)<.05&&c<0)q=[.012,.014,.018];return[[s*rx*k,y,c*rz*k+.045],q]},true);
  for(const s of[-1,1]){C.tube(T,[...Array(9)].map((_,i)=>{const k=i/8;return[s*lerp(.090,.120,Math.sin(k*Math.PI)),lerp(-.105,-.46,k),.045-lerp(.062,.128,Math.sin(Math.min(1,k*1.6)*Math.PI*.5))]}),.016,[.10,.10,.11],8,.4);C.boule(T,[s*.165,-.235,.050],[.080,.085,.078],V1)}
  /* hanches, jambes et bottes : il est debout devant la tablette */
  {const P1=[.022,.040,.055],P2=[.012,.022,.032];C.nappe(T,8,26,(u,v)=>{const a=v*D,y=lerp(-.60,-.78,u);return[[Math.sin(a)*lerp(.164,.158,u),y,.045+Math.cos(a)*lerp(.120,.125,u)],u<.25?[.55,.10,.012]:P1]},true);for(const s of[-1,1]){C.nappe(T,24,16,(u,v)=>{const a=v*D,y=lerp(-.72,-1.46,u),q=lerp(.088,.062,ss(0,.8,u))*(1+.03*Math.sin(u*30));return[[s*lerp(.078,.105,u)+Math.sin(a)*q,y,.045+Math.cos(a)*q*1.05-.012*Math.sin(u*Math.PI)],mel(P2,P1,.5+.5*Math.sin(u*30))]},true);C.nappe(T,6,16,(u,v)=>{const a=v*D;return[[s*.105+Math.sin(a)*.066,lerp(-1.40,-1.53,u),.040+Math.cos(a)*.072],[.62,.13,.02]]},true);C.boule(T,[s*.107,-1.545,-.005],[.054,.050,.125],[.05,.05,.055])}
    for(const s of[-1,1])C.tube(T,[...Array(17)].map((_,i)=>{const a=i/16*D;return[s*.085+Math.cos(a)*.094,-.815+Math.sin(a)*.012,.045+Math.sin(a)*.100]}),.012,[.75,.13,.013],6)}
  C.boule(T,[0,-.30,.215],[.150,.225,.085],d=>d[1]>.75?OR:[.55,.12,.02]);
  /* tour de cou, bas du visage */C.nappe(K,12,24,(u,v)=>{const a=v*D,y=lerp(-.155,.012,u)-Math.cos(a)*.020*ss(.5,1,u),r=lerp(.074,.082,Math.sin(u*Math.PI))*(1+.03*Math.sin(u*22+Math.sin(a*2)));return[[Math.sin(a)*r,y,.018+Math.cos(a)*r*(1.14-.05*u)],mel([.035,.29,.30],[.02,.16,.17],.5+.5*Math.sin(u*22+Math.sin(a*2)))]},true);
  C.boule(K,[0,.040,.010],[.081,.095,.096],[.55,.31,.21]);
  /* casque */C.nappe(B,22,32,(u,v)=>{const a=v*D,f=u*1.62,y=Math.cos(f),s=Math.sin(f),c=Math.cos(a),bo=u>.93?1.03:1,ev=Math.abs(Math.sin(a)*2.2)<.9&&Math.abs(Math.sin(a*1+.0)*6-Math.round(Math.sin(a)*6))<.16&&u>.25&&u<.62;return[[Math.sin(a)*s*.108*bo,.060+y*.108-c*.015*s*ss(.2,.9,u),.012+c*s*.126*bo-(c<0&&u>.8?.006:0)],ev?[.02,.02,.024]:u>.93?[.05,.05,.055]:Math.abs(Math.sin(a))<.20?OR:[.74,.74,.72]]},true);
  /* lunettes de glacier */for(const s of[-1,1]){C.boule(B,[s*.034,.052,-.086],[.027,.023,.010],[.010,.012,.020]);C.tube(B,[...Array(17)].map((_,i)=>{const a=i/16*D;return[s*.034+Math.cos(a)*.027,.052+Math.sin(a)*.023,-.086]}),.0036,[.10,.10,.11],6);C.tube(B,[[s*.060,.053,-.080],[s*.086,.052,-.010]],.0045,[.10,.10,.11],6)}C.tube(B,[[-.009,.055,-.092],[.009,.055,-.092]],.004,[.10,.10,.11],6);
  /* jugulaire */for(const s of[-1,1])C.tube(B,[[s*.100,.035,.004],[s*.080,-.040,-.030],[0,-.066,-.068]],.0042,[.04,.04,.045],6);
  return{torse:C.fini(T),tete:C.fini(B),cou:C.fini(K)}}

/* ----- La grotte et son bazar ----- */
function geoGrotteV(){const C=Couture,D=6.28319,nu=56,nv=36,B=C.bloc(),R=d=>1+.30*(fb(d.x*1.6+14+d.z,d.y*1.8+27-d.z*.6,4)-.5),d=V(),RO=[.112,.088,.082],
    pos=(t,f)=>{d.set(Math.sin(f)*Math.sin(t),Math.cos(f),Math.sin(f)*Math.cos(t));const q=R(d);let x=.15+d.x*2.05*q,y=.72+d.y*1.68*q,z=-2.40+d.z*2.0*q;const so=.035+.030*(fb(x*1.3+5,z*1.3+9,3)-.5);if(y<so)y=so-(so-y)*.02;return[x,y,z]};
  C.nappe(B,nv,nu,(u,v)=>{const p=pos(v*D,u*Math.PI),b=ss(.14,.05,p[1]),n=ss(.40,.58,fb(p[0]*1.1+3,p[2]*1.1+8,3)+.25*ss(-1.6,-.5,p[2]));return[p,mel(mel(RO,[.15,.125,.115],b),[.60,.66,.74],b*n)]});
  /* on enlève la paroi devant l'entrée, puis on y raccorde le couloir */
  {const I=[];for(let k=0;k<B.I.length;k+=3){const q=[0,1,2].map(i=>B.I[k+i]*3),x=q.reduce((a,i)=>a+B.P[i],0)/3,y=q.reduce((a,i)=>a+B.P[i+1],0)/3,z=q.reduce((a,i)=>a+B.P[i+2],0)/3;if(z>-.95&&Math.hypot(x/.53,(y-1.02)/.60)<1)continue;I.push(...q.map(i=>i/3))}B.I=I}
  const zp=(x,y)=>{let q=1;for(let k=0;k<6;k++){d.set((x-.15)/2.05/q,(y-.72)/1.68/q,0);d.z=Math.sqrt(Math.max(.05,1-d.x*d.x-d.y*d.y));q=R(d)}return-2.40+d.z*2.0*q},K=34,
    couloir=(Z,O)=>{const b=O.P.length/3;Z.forEach(([z,a,h,abs])=>{for(let i=0;i<=K;i++){const t=i/K*D,k=1+.09*(n2(Math.cos(t)*2.4+19,Math.sin(t)*2.4+(abs?4:0)+19)-.5),x=Math.cos(t)*a*k,y=1.02+Math.sin(t)*h*k,sn=ss(-.55,-.85,Math.sin(t));O.P.push(x,y,abs?z:z+zp(x,y));O.C.push(...mel(RO,[.60,.66,.74],sn*.85))}});for(let j=0;j<Z.length-1;j++)for(let i=0;i<K;i++){const a=b+j*(K+1)+i,q=a+1,e=a+K+1,f=e+1;O.I.push(a,q,e,q,f,e)}};
  couloir([[.015,.64,.71],[-.05,.55,.62],[.0,.47,.55],[-.14,.435,.515,1],[.02,.43,.51,1]],B);const S=C.bloc();couloir([[.02,.43,.51,1],[.16,.44,.52,1],[.44,.50,.58,1]],S);
  return[C.fini(B),C.fini(S)]}
function geoBazar(){const C=Couture,D=6.28319,B=C.bloc(),L=C.bloc(),X=C.bloc(),K=BN;
  /* la tente : un dôme orange, la porte ouverte, le duvet qui dépasse */
  {const o=[-1.12,.03,-3.00],q=.65;C.nappe(B,18,56,(u,v)=>{const f=u*Math.PI*.5,a=v*D,x=Math.sin(f)*Math.sin(a)*.88,y=Math.cos(f)*.92,z=Math.sin(f)*Math.cos(a)*.78,c=Math.cos(q),s=Math.sin(q),co=Math.min(Math.abs(Math.sin(a*2)),1);return[[o[0]+x*c+z*s,o[1]+y,o[2]-x*s+z*c],co<.07?K.gris:y<.09?K.gris:K.orange.map(k=>k*(.85+.25*h2(Math.floor(v*8),3)))]},true);
    const sur=(X,Y,e)=>{const y=Math.max(.012,Y),z=.78*Math.sqrt(Math.max(.02,1-(X/.88)**2-(y/.92)**2))*e,c=Math.cos(q),s=Math.sin(q);return[o[0]+X*c+z*s,o[1]+y,o[2]-X*s+z*c]};C.nappe(B,5,36,(u,v)=>{const a=v*D;return[sur(.27*u*Math.cos(a),.22+.44*u*Math.sin(a),1.012),mel([.010,.007,.016],[.05,.03,.06],u*u)]},true);{const L=[];for(let i=0;i<=30;i++){const a=-.52+i/30*(Math.PI+1.04);L.push(sur(.275*Math.cos(a),.22+.445*Math.sin(a),1.014))}C.tube(B,L,.0085,K.creme,6)}
    C.boule(B,[o[0]+.42,.10,o[2]+.58],[.17,.085,.34],d=>mel(K.violet,[.05,.02,.09],.5+.5*Math.sin(d[2]*22)),[0,.65,0])}
  /* l'anneau lumineux sur son trépied */
  {const o=[1.02,1.60,-3.12],n=V(-.62,-.03,.80).normalize(),x=V(0,1,0).cross(n).normalize(),y=V().crossVectors(n,x);const P=[...Array(37)].map((_,i)=>{const a=i/36*D;return V(...o).addScaledVector(x,Math.cos(a)*.155).addScaledVector(y,Math.sin(a)*.155).toArray()});C.tube(L,P,.0165,[1.25,1.16,1.02],10);C.tube(B,P.map(p=>[p[0]-n.x*.012,p[1]-n.y*.012,p[2]-n.z*.012]),.0205,K.noir,10);
    C.tube(B,[[1.02,1.44,-3.12],[1.02,.62,-3.12]],.012,K.gris,8);for(const a of[.4,2.5,4.6])C.tube(B,[[1.02,.72,-3.12],[1.02+Math.sin(a)*.34,.04,-3.12+Math.cos(a)*.34]],.0095,K.gris,7)}
  /* le piquet de la pancarte, dans son tas de neige */
  C.tube(B,[[1.36,.0,-2.12],[1.35,.66,-2.12],[1.37,1.22,-2.11]],.019,[.16,.095,.045],7);C.boule(B,[1.36,.03,-2.12],[.22,.10,.20],[.62,.68,.76]);
  /* caisse, réchaud, casserole, pyramide de canettes, boîte de barres */
  C.boite(B,[1.38,.20,-2.76],[.46,.34,.40],[.20,.115,.05],[0,.35,0]);for(const y of[.09,.20,.31])C.boite(B,[1.38,y,-2.76],[.475,.018,.415],[.11,.06,.026],[0,.35,0]);
  const pot=(B,x,y,z,h,r,c,c2=c)=>C.tube(B,[[x,y,z],[x,y+.002,z],[x,y+h*.10,z],[x,y+h*.90,z],[x,y+h-.002,z],[x,y+h,z]],(u,i)=>[.001,r*.82,r,r,r*.82,.001][i],u=>u<.3||u>.75?c2:c,14);
  pot(B,1.30,.37,-2.70,.055,.060,K.gris);pot(B,1.30,.445,-2.70,.105,.080,[.40,.41,.44],[.30,.31,.34]);C.tube(B,[[1.37,.52,-2.70],[1.50,.535,-2.66]],.008,K.noir,6);C.tube(L,[[1.30,.426,-2.70],[1.30,.440,-2.70]],.042,[.10,.35,1.1],10);
  [[0,0],[1,0],[2,0],[.5,1],[1.5,1],[1,2]].forEach(([i,j])=>pot(B,1.45-i*.004,.372+j*.096,-2.86+i*.070,.092,.0315,[[.04,.40,.12],[.62,.05,.36],[.06,.27,.62]][(i*2+j)%3|0],[.50,.51,.54]));
  /* le gros sac, avec son matelas roulé */
  C.boule(B,[1.34,.36,-1.42],[.20,.34,.17],d=>d[1]>.72?K.noir:[.035,.14,.40]);C.boule(B,[1.26,.30,-1.56],[.13,.15,.07],[.03,.11,.32]);C.tube(B,[[1.10,.75,-1.44],[1.58,.75,-1.38]],.072,[.72,.62,.05],14);
  /* un drone posé par terre : il attend une batterie */
  {const o=[-.98,.085,-1.72];C.boule(B,o,[.085,.034,.060],K.orange);C.boule(B,[o[0],o[1]+.018,o[2]-.01],[.060,.024,.045],K.noir);C.boule(B,[o[0]+.01,o[1]-.012,o[2]+.066],[.018,.016,.018],K.noir);for(const[x,z]of[[1,1],[-1,1],[1,-1],[-1,-1]]){const m=[o[0]+x*.115,o[1]+.018,o[2]+z*.100];C.tube(B,[[o[0]+x*.05,o[1]+.004,o[2]+z*.035],m],.0085,[.42,.43,.46],7);C.tube(B,[[m[0],m[1]-.02,m[2]],[m[0],m[1]+.012,m[2]]],.013,K.noir,8);C.boite(B,[m[0],m[1]+.016,m[2]],[.150,.0025,.013],K.noir,[0,x*z*.7+.3,0]);C.tube(B,[[m[0],m[1]-.02,m[2]],[m[0],.040,m[2]]],.005,K.gris,6);C.boule(L,[m[0],m[1]-.020,m[2]],[.006,.005,.006],z>0?[.1,1.6,.25]:[1.7,.08,.05])}}
  /* fanions : une file au-dessus de la tente, l'autre à droite. Rien devant la tablette */
  for(const[a,b,N,g]of[[V(-1.78,1.98,-1.55),V(-.62,2.12,-4.0),8,0],[V(.62,2.14,-4.0),V(1.92,1.93,-2.15),7,3]]){const p=k=>a.clone().lerp(b,k).add(V(0,-.16*Math.sin(k*Math.PI),0)),dir=b.clone().sub(a).normalize();C.tube(B,[...Array(17)].map((_,i)=>p(i/16).toArray()),.003,K.creme,4);for(let i=0;i<N;i++){const k=(i+.6)/(N+.2),o=p(k),c=[[.05,.12,.52],[.72,.72,.70],[.56,.05,.05],[.05,.36,.12],[.74,.56,.05]][(i+g)%5],w=.085,h=.135;C.nappe(X,5,4,(u,v)=>{const x=(v-.5)*w*2,y=-u*h,z=.022*Math.sin(u*3+i)+.012*Math.sin(v*5+i*2);return[[o.x+dir.x*x-dir.z*z,o.y+y-.002+.004*Math.sin(v*6),o.z+dir.z*x+dir.x*z],c.map(q=>q*(.9+.2*h2(i,Math.round(u*5))))]})}}
  /* guirlande d'ampoules le long de la voûte */
  const HA=[];{const A=[[-1.72,1.70,-1.55],[-1.25,2.08,-2.75],[-.1,2.18,-3.60],[1.25,2.02,-3.35],[1.88,1.72,-2.10]];for(let s=0;s<4;s++){const a=V(...A[s]),b=V(...A[s+1]),p=k=>a.clone().lerp(b,k).add(V(0,-.17*Math.sin(k*Math.PI),0));C.tube(B,[...Array(13)].map((_,i)=>p(i/12).toArray()),.0035,K.noir,4);for(let i=0;i<5;i++){const o=p((i+.5)/5);HA.push(o.x,o.y-.022,o.z);C.boule(L,[o.x,o.y-.022,o.z],[.013,.018,.013],[[1.5,.85,.30],[1.5,.70,.22],[1.5,.95,.42]][(i+s)%3],null,6,8)}}}
  return[C.fini(B),C.fini(L),C.fini(X),HA]}

/* le halo doux de chaque ampoule */
const matHalo=()=>new T3.ShaderMaterial({transparent:true,depthWrite:false,blending:T3.AdditiveBlending,uniforms:{vTw:VL.vTw,uH:Eclats.pt.material.uniforms.uH},vertexShader:`uniform float vTw,uH;varying float a;void main(){vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;a=.85+.15*sin(vTw*2.3+position.x*19.+position.z*31.);gl_PointSize=clamp(uH*.115/max(-e.z,.15),2.,120.);}`,fragmentShader:`varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.62,.26)*a*(.20*pow(max(0.,1.-r),2.)+.35*smoothstep(.22,.0,r)),1.);}`});
/* un bras : épaule, coude, main. b : longueurs ; o : vers où pointe le coude */
function plierBras(S,T,o,m1,m2,m3,q3){const A=.285,B=.255,d=T.clone().sub(S),l0=d.length()||1e-3,l=Math.min(l0,A+B-.006);d.divideScalar(l0);const x=clamp((A*A-B*B+l*l)/(2*l),-A,A),h=Math.sqrt(Math.max(0,A*A-x*x)),v=o.clone().addScaledVector(d,-o.dot(d)).normalize(),E=S.clone().addScaledVector(d,x).addScaledVector(v,h),M=S.clone().addScaledVector(d,l),f=M.clone().sub(E).normalize();
  m1.position.copy(S);m1.quaternion.setFromUnitVectors(HAUTY,E.clone().sub(S).normalize());m2.position.copy(E);m2.quaternion.setFromUnitVectors(HAUTY,f);m3.position.copy(M);m3.quaternion.copy(q3||m2.quaternion);return M}

/* ----- Ce que Barnabé raconte ----- */
const PAROLES={
  direct:['Chers abonnés ! Tous les douze ! Bonsoir !','Ici Barnabé, en direct de l\u2019EVEREST.','Altitude : énorme. Oxygène : correct.','Toujours pas un seul touriste. Je ne comprends pas.','On me demande si j\u2019ai peur. Oui. Beaucoup. Merci.'],
  seul:'Derrière moi, personne. Absolument personne.',derriere:'Il y a quelqu\u2019un derrière moi.',yeti:'UN YÉTI !!',humain:'Ah non. Un humain. C\u2019est encore mieux, ça fait des vues.',
  coucou:'Chers abonnés, on a de la visite ! Fais coucou !',treize:'TREIZE ! On est TREIZE abonnés !',timide:'Timide. Je respecte.',
  loin:'Dis-moi. C\u2019est bien par là, le sommet de l\u2019Everest ?',oui1:'Je le savais ! L\u2019Everest, je le SENS.',mamieOui:'Mamie, enfin. Tu n\u2019y connais rien.',
  non1:'Comment ça, non ?',mamieNon:'Mamie dit que c\u2019est\u2026 le CERVIN ?!',titre:'Bon. On change le titre.',vues:'\u00ab J\u2019ai gravi le Cervin sans le savoir. \u00bb Ça va faire des vues.',muet:'Tu ne dis rien. C\u2019est grave, alors.',
  barre:'Tiens, une barre à la noisette. Tu l\u2019as méritée.',barreOk:'Avec plaisir. J\u2019en ai quarante-deux.',photo:'Et maintenant, la photo souvenir ! Souris !',parfaite:'Parfaite. J\u2019ai les yeux fermés, comme d\u2019habitude.',salut:'Allez, grimpe bien. Et si tu croises mon autre drone, dis-lui de rentrer.',
  apres:['La redescente ? C\u2019est prévu au prochain épisode.','Treize abonnés. La gloire, ça change un homme.','Le réchaud est en panne. Ou alors c\u2019est moi.','J\u2019ai crié \u00ab écho \u00bb hier. Toujours pas de réponse.'],
  apresOui:'Tu savais qu\u2019on voit Zermatt depuis l\u2019Everest ?',apresNon:'Le Cervin. C\u2019est plus petit, mais c\u2019est plus pointu.',re:'Ah, te revoilà ! Chers abonnés, il est REVENU !'};
const CHAT=['Léa : c\u2019est pas l\u2019Everest ça','Tonton : mets tes gants','Léa : on dirait le Cervin','Mamie Jo : tu as mangé ?','Tonton : belle grotte','Léa : c\u2019est la montagne du chocolat mdr','Mamie Jo : couvre-toi mon lapin'];

const Vlog={ici:false,occupe:false,pret:false,etape:0,ab:12,av:null,L:[],te:0,ou:GROTTE,
  pt(x,y,z,o=V()){return o.set(x,y,z).add(this.ou.o)},loc(p,o=V()){return o.copy(p).sub(this.ou.o)},
  /* tout se fabrique par petites tranches pendant qu'on grimpe, comme la cavité aux cristaux */
  *batir(){const M={r:matVlog({roc:1,deux:1}),m:matVlog(),b:matVlog({brille:1}),l:matVlog({lueur:1}),d:matVlog({deux:1})},G=new T3.Group(),ad=(g,m,par=G)=>{const e=new T3.Mesh(g,m);e.frustumCulled=false;par.add(e);return e};this.M=M;G.visible=false;yield;
    const[gr,co]=geoGrotteV();ad(gr,M.r);this.co=ad(co,M.r);yield;const[bz,lu,fa,ha]=geoBazar();ad(bz,M.m);this.lu=ad(lu,M.l);ad(fa,M.d);{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(ha,3));const m=new T3.Points(g,matHalo());m.frustumCulled=false;m.renderOrder=15;G.add(m)}yield;
    /* la pancarte, écrite au feutre */
    this.pc=panneau(640,360,.66,.371,G);this.pc.m.position.set(1.365,.93,-2.085);this.pc.m.rotation.set(-.04,-.30,.035);this.pc.m.material.transparent=false;this.pc.m.material.color.setScalar(.62);this.pancarte();yield;
    /* Barnabé */
    const g=geoBarnabe(),B=this.B={};B.jambes=ad(g.jambes,M.m);B.torse=ad(g.torse,M.m);yield;B.dos=panneau(512,256,.250,.125,B.torse);B.dos.m.position.set(0,.335,.1665);B.dos.m.material.color.setScalar(.72);this.dosDuPull();
    const T=B.tete=new T3.Group();T.rotation.order='YXZ';G.add(T);ad(g.tete,M.m,T);ad(g.bonnet,M.m,T);for(const n of['masque','lentille']){const e=ad(g[n],n==='lentille'?M.b:M.m,T);e.position.set(0,.222,-.096);e.rotation.x=.50}B.mou=ad(g.moustache,M.m,T);B.bo=ad(g.bouche,M.b,T);yield;
    B.so=[];B.iris=[];B.pau=[];for(const s of[-1,1]){const o=ad(g.oeil,M.b,T);o.position.set(s*.0335,.145,-.0815);const i=ad(g.iris,M.b,T);i.position.copy(o.position);i.rotation.order='YXZ';B.iris.push(i);const p=ad(g.paupiere,M.m,T);p.position.copy(o.position);B.pau.push(p);const q=ad(g.sourcil,M.m,T);B.so.push(q)}
    B.br=[0,1].map(()=>[ad(g.bras,M.m),ad(g.avant,M.m),ad(g.moufle,M.m)]);yield;
    /* la perche et la tablette */
    {const C=Couture,p=C.bloc();C.tube(p,[...Array(9)].map((_,i)=>[0,i/8,0]),(u,i)=>i<3?.0135:i<6?.0105:.0080,(u)=>u<.30?BN.noir:u<.34||u>.62&&u<.66?BN.orange:[.40,.41,.44],9);B.per=ad(C.fini(p),M.b);const t=C.bloc();C.boite(t,[0,0,-.0085],[.322,.214,.0130],BN.noir);C.boite(t,[0,-.112,-.010],[.075,.030,.026],BN.gris);C.boite(t,[0,.112,-.010],[.060,.014,.024],BN.gris);C.boule(t,[0,.0985,-.0005],[.0036,.0036,.002],[.03,.05,.14]);
      const E=B.tab=new T3.Group();E.scale.setScalar(1.42);G.add(E);ad(C.fini(t),M.b,E);
      this.rt=new T3.WebGLRenderTarget(480,320,{type:R.extensions.has('EXT_color_buffer_half_float')||R.extensions.has('EXT_color_buffer_float')?T3.HalfFloatType:T3.UnsignedByteType,generateMipmaps:false});this.ca=new T3.PerspectiveCamera(52,1.5,.05,900);
      const c=this.uc=document.createElement('canvas');c.width=480;c.height=320;this.ug=c.getContext('2d');this.ut=new T3.CanvasTexture(c);this.ut.colorSpace=T3.SRGBColorSpace;this.ut.generateMipmaps=false;this.ut.minFilter=T3.LinearFilter;
      const vs=`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fs=`uniform sampler2D tR,tU;uniform float vW_,vE;varying vec2 u;void main(){vec3 c=texture2D(tR,vec2(1.-u.x,u.y)).rgb;c=mix(c*1.45,vec3(1.),vW_);vec4 o=texture2D(tU,u);c=mix(c,o.rgb,o.a);gl_FragColor=vec4(c*vE,1.);
        #include <colorspace_fragment>
        }`;this.mE=new T3.ShaderMaterial({uniforms:{tR:{value:this.rt.texture},tU:{value:this.ut},vW_:{value:0},vE:{value:1}},vertexShader:vs,fragmentShader:fs});const e=new T3.Mesh(new T3.PlaneGeometry(.300,.200),this.mE);e.position.z=.0005;e.frustumCulled=false;E.add(e);this.ecr=e}yield;
    /* la barre qu'il offre, la bulle, et le grimpeur vu par la tablette */
    this.ba=new T3.Mesh(Sac.ma?.barre?.geometry||new T3.BoxGeometry(.035,.12,.02),Sac.ma?.barre?.material||M.m);this.ba.visible=false;this.ba.frustumCulled=false;G.add(this.ba);
    this.bu=panneau(900,330,.60,.22);this.bu.m.visible=false;this.bu.m.renderOrder=30;
    const q=geoGrimpeur();this.gT=new T3.Group();this.gV=new T3.Group();ad(q.torse,M.m,this.gV);ad(q.tete,M.b,this.gT);ad(q.cou,M.m,this.gT);this.gT.visible=this.gV.visible=false;sc.add(this.gT);sc.add(this.gV);yield;
    G.position.copy(this.ou.o);this.g=G;sc.add(G);this.poserB(true)},
  faire(){if(this.pret||!GROTTE.R)return;this.pret=true;Four.region(GROTTE,GROTTE.H1);const f=GROTTE;
    /* de loin, une lueur chaude au fond du trou ; et des glaçons au bord */
    this.lo=new T3.Mesh(new T3.CircleGeometry(f.rx*1.1,24),new T3.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float uT;varying vec2 u;void main(){float r=length(u-vec2(.10,.08))/.5,k=.85+.10*sin(uT*7.)*sin(uT*3.1)+.05*sin(uT*17.);gl_FragColor=vec4(mix(vec3(.95,.52,.20),vec3(.035,.022,.030),smoothstep(.0,1.05,r))*k,1.);}`}));this.lo.position.set(f.x,f.y,f.zf-.03);this.lo.scale.y=f.ry/f.rx;sc.add(this.lo);
    const L=[];for(let i=0;i<13;i++){const k=i/12*2-1,a=Math.PI/2+k*1.05,h=(.07+.17*h2(i,3)*h2(i,8))*(1-.45*Math.abs(k)),o=Four.bordure(f,a,1.0+.06*h2(i,7),V());L.push([new T3.ConeGeometry(.013+.012*h2(i,5),h,6),0xa9d6ea,M4([o.x,o.y-h*.40,o.z-.012],[Math.PI+.10*(h2(i,9)-.5),0,.08*(h2(i,4)-.5)])])}
    this.gl=new T3.Mesh(fusion(L),matDecor({brille:true}));this.gl.position.set(f.x,f.y,f.zr);this.gl.frustumCulled=false;sc.add(this.gl)},
  neuf(){this.ici=false;this.occupe=false;this.sc=null;this.enS=false;this.txt='';this.parle=0;this.dt_=0;this.etape=memo.lire().barnabe?2:0;this.ab=this.etape?13:12;this.rep_=null;this.don=0;this.av=null;if(this.bu)this.bu.m.visible=false;if(this.g){this.g.visible=false;this.rendreEcran();this.poserB(true)}if(this.gT)this.gT.visible=this.gV.visible=false},

  /* ----- Dehors ----- une voix, une lueur, et on entre comme dans un four */
  main(a,dt,app){if(!this.pret||LIEU!=='roche'||!['grimpe','corde','sol'].includes(Jeu.etat)||a.hp.distanceTo(this.ou.cb)>.52)return false;Tente.montrer('Il y a quelqu\u2019un ?','serre pour entrer',this.ou.cb.clone().add(V(0,.10,.12)));if(app&&!trouver(a.pp.x,a.pp.y,a.pp.z,.10)){this.entrer();return true}return false},
  async entrer(){if(this.occupe||!this.pret)return;this.occupe=true;S.toile(.5);await fondu(1,.35);if(Jeu.etat==='menu'){this.occupe=false;return}if(!this.g){this.ba_??=this.batir();while(!this.ba_.next().done);}const f=this.ou;this.av={x:clamp(tete.p.x,f.x-.45,Math.min(f.x+.45,XR)),y:clamp(rig.position.y,f.y-2.1,f.y-1.2)};
    for(const a of P){a.etat='main';a.tenu=false;a.h=null;a.tr=0;a.coin=false;a.vise=null;a.oc=null;a.force=1;a.sec=0}Jeu.el=null;Va.relais('four',V(f.x-.28,f.y-.25,F(f.x-.66,f.y)+.08));
    Jeu.etat='four';this.ici=true;this.te=0;const p=this.pt(-.14,0,-1.10);placer(p.x,this.ou.o.y+1.58-tete.l.y,p.z,false);note('barnabe');await fondu(0,.9);this.occupe=false},
  async sortir(){if(this.occupe||!this.ici)return;this.occupe=true;await fondu(1,.35);if(Jeu.etat!=='four'){this.occupe=false;this.ici=false;return}for(const a of P){if(a.oc?.k==='obj')Sac.rendre(a);a.oc=null}this.ici=false;this.gT.visible=this.gV.visible=false;this.bu.m.visible=false;LF.uLi.value=0;Jeu.etat='corde';Jeu.el=null;resetPieds();placer(this.av.x,this.av.y,F(this.av.x-.5,this.av.y+1.6)+(Jeu.vr?.62:.86),false);for(const b of bottes)b.p.set(tete.p.x+b.k*.14,rig.position.y,tete.p.z-.2);for(const a of P)a.hp.copy(tete.p).add(V(a.k*.3,-.5,-.3));await fondu(0,.6);this.occupe=false;etiquette(tete.p.clone().add(V(0,-.05,-.5)),'Tu pends à ta sangle',Jeu.vr?'joystick gauche vers le bas pour descendre':'flèche du bas pour descendre',EAU,3.4)},
  /* on ne traverse ni les murs, ni Barnabé, ni son bazar */
  borner(){const o=this.ou.o,x=tete.p.x-o.x,z=tete.p.z-o.z;let X=x,Z=z;const e=Math.hypot((X+.05)/1.30,(Z+2.05)/1.22);if(e>1){X=(X+.05)/e-.05;Z=(Z+2.05)/e-2.05}if(this.b){const dx=X-this.b.x,dz=Z-this.b.z,l=Math.hypot(dx,dz)||1e-3;if(l<.52){X=this.b.x+dx/l*.52;Z=this.b.z+dz/l*.52}}rig.position.x+=X-x;rig.position.z+=Z-z},
  mainDedans(a,dt,app,par){const l=this.loc(a.hp,tv);if(l.z>-.62&&Math.hypot(l.x/.62,(l.y-1.02)/.66)<1){Tente.montrer('Sortir','serre pour ressortir',this.pt(0,1.10,-.30));if(app){this.sortir()}return true}
    /* il tend une barre */
    if(this.don===1&&this.ba.visible){const d=this.ba.getWorldPosition(t0).distanceTo(a.hp);if(d<.17){if(!a.pdon)hap(a,.3,25);a.pdon=true;Tente.montrer('Une barre','serre pour la prendre',t0.clone().add(V(0,.08,0)));if(app){this.don=2;this.ba.visible=false;a.oc={k:'obj',n:'barre',par,t:0,u:0};S.prise(a.hp,.7);hap(a,.5,40);return true}return true}a.pdon=false}return app},

  /* ----- Les gestes du grimpeur ----- */
  /* oui, non : la tête va et vient trois fois en moins de deux secondes */
  tetes(dt){const e=this.et_??={p:0,y:0,P:[],Y:[],sp:0,sy:0},p=Math.asin(clamp(tete.f.y,-1,1)),y=Math.atan2(-tete.f.x,-tete.f.z);if(!e.i){e.i=1;e.p=p;e.y=y}e.p+=(p-e.p)*(1-Math.exp(-dt*1.6));e.y+=Math.atan2(Math.sin(y-e.y),Math.cos(y-e.y))*(1-Math.exp(-dt*1.6));const dp=p-e.p,dy=Math.atan2(Math.sin(y-e.y),Math.cos(y-e.y));
    if(Math.abs(dp)>.050&&Math.sign(dp)!==e.sp){e.sp=Math.sign(dp);e.P.push(now)}if(Math.abs(dy)>.085&&Math.sign(dy)!==e.sy){e.sy=Math.sign(dy);e.Y.push(now)}for(const k of['P','Y'])while(e[k].length&&now-e[k][0]>1.9)e[k].shift()},
  hoche(){const e=this.et_;if(!e)return null;if(e.Y.length>=3&&e.Y.length>=e.P.length)return'non';if(e.P.length>=3)return'oui';return null},
  /* coucou : une main levée qui se balance */
  coucous(dt){for(const a of P){const x=a.hp.x-tete.p.x,c=Math.cos(Jeu.cap),s=Math.sin(Jeu.cap),l=x*c-(a.hp.z-tete.p.z)*s,v=(l-(a.cx??l))/Math.max(dt,.004);a.cx=l;a.cv=damp(a.cv||0,v,20,dt);a.cs??=[];if(a.hp.y>tete.p.y-.34&&Math.abs(a.cv)>.30&&Math.sign(a.cv)!==a.cd){a.cd=Math.sign(a.cv);a.cs.push(now)}while(a.cs.length&&now-a.cs[0]>1.7)a.cs.shift()}},
  coucou(){return P.some(a=>a.cs?.length>=3)},

  /* ----- Le scénario ----- il avance d'une image à la fois ; on peut sortir et revenir quand on veut */
  *pause(s,f){for(let t=0;t<s;t+=this.dt_){if(f&&f())return;yield}},
  *dit(t,o={}){this.txt=t;this.fort=o.fort||0;this.dur=Math.max(.7,t.length*.052);this.parle=this.dur;this.bulle();S.babil(this.bouche_(V()),t,o);yield*this.pause(this.dur+(o.fin??1.0),o.f)},
  *scene(){const D=PAROLES,moi=()=>this.ici&&this.te>1.6;
    if(this.etape>=2){/* on se connaît déjà */this.vers='tab';let i=Math.floor(Math.random()*4);if(!this.ici){while(!moi()){yield*this.dit([...D.apres,this.rep_==='oui'?D.apresOui:D.apresNon][i++%5],{f:moi});yield*this.pause(4.5,moi)}}this.vers='toi';this.hu=.6;this.geste='coucou';yield*this.dit(D.re);this.hu=0;this.geste='';while(1){this.vers=i%2?'tab':'toi';yield*this.pause(6);yield*this.dit([...D.apres,this.rep_==='oui'?D.apresOui:D.apresNon][i++%5])}}
    /* 1. seul au monde, en direct */
    this.vers='tab';let i=0;while(!moi()){this.geste=['ciel','','ciel','hanche',''][i%5];yield*this.dit(D.direct[i++%5],{f:moi});yield*this.pause(1.7,moi)}
    this.geste='montre';yield*this.dit(D.seul);this.geste='';
    /* 2. il te voit sur l'écran. À partir d'ici, si tu ressors, il t'attend là où vous en étiez */
    this.enS=true;this.fige=1;S.silence_?.();yield*this.pause(1.5);this.hu=1;yield*this.dit(D.derriere,{bas:1});this.fige=0;this.vers='toi';this.peur=1;this.hu=1;S.sursaut(this.bouche_(V()));yield*this.dit(D.yeti,{fort:1});this.peur=0;yield*this.pause(.5);this.hu=0;this.geste='tete';yield*this.dit(D.humain);
    /* 3. coucou */
    this.vers='tab';this.geste='coucou';yield*this.dit(D.coucou);this.geste='';this.aide=Jeu.vr?'lève la main et agite-la':'clique pour faire coucou';for(const a of P)a.cs=[];this.clicO=null;{let t=0,b=0;while(t<16&&!(b=this.coucou()||this.clicO)){t+=this.dt_;yield}this.aide='';if(b){this.ab=13;this.coeurs=2.6;S.notif();for(const a of P)hap(a,.3,50);note('coucou');this.hu=1;this.geste='hourra';yield*this.dit(D.treize,{fort:1});this.geste='';this.hu=0}else yield*this.dit(D.timide)}
    /* 4. la grande question */
    this.vers='toi';this.geste='ciel';yield*this.dit(D.loin,{fin:.3});this.geste='';this.aide=Jeu.vr?'hoche la tête : oui      secoue la tête : non':'clique à gauche : oui      à droite : non';this.et_=null;this.clicO=null;let r=null;{let t=0;while(t<20&&!(r=this.hoche()||(this.clicO==='g'?'oui':this.clicO==='d'?'non':null))){this.tetes(this.dt_);t+=this.dt_;yield}this.aide=''}this.rep_=r;note('repond');
    if(r==='oui'){this.hu=1;this.geste='hourra';yield*this.dit(D.oui1);this.geste='';this.vers='tab';yield*this.chat('Mamie Jo : mais c\u2019est le Cervin mon lapin');this.hu=-.6;yield*this.dit(D.mamieOui);this.hu=0}
    else{if(!r)yield*this.dit(D.muet);else{this.hu=-.7;yield*this.dit(D.non1)}this.vers='tab';yield*this.pause(.4);yield*this.chat('Mamie Jo : c\u2019est le Cervin mon lapin');this.hu=1;this.geste='tete';yield*this.dit(D.mamieNon,{fort:1});this.geste='';this.fige=1;yield*this.pause(1.6);this.fige=0;this.hu=0;yield*this.dit(D.titre);this.titre='J\u2019AI GRAVI LE CERVIN (sans le savoir)';this.cervin=true;this.pancarte();S.notif();this.vers='toi';this.geste='hourra';yield*this.dit(D.vues);this.geste=''}
    /* 5. un cadeau */
    this.vers='toi';this.geste='tend';this.don=1;yield*this.dit(D.barre);{let t=0;while(t<16&&this.don===1){t+=this.dt_;yield}}if(this.don===1){Sac.st.barre++;this.ba.visible=false}this.don=0;this.geste='';note('barre');yield*this.dit(D.barreOk);
    /* 6. la photo */
    this.vers='tab';yield*this.dit(D.photo,{fin:.3});this.geste='pouce';for(const n of['3','2','1']){this.gros=n;S.bip_?.();S.clic();yield*this.pause(.85)}this.gros='';this.ferme=1;yield*this.pause(.12);this.flash=1;S.photo();this.tirer();yield*this.pause(2.6);this.ferme=0;this.geste='';yield*this.dit(D.parfaite);this.rendreEcran();this.vers='toi';this.geste='coucou';yield*this.dit(D.salut);this.geste='';
    this.enS=false;this.etape=2;memo.ecrire({barnabe:{r:this.rep_||'muet',q:Date.now()}});let k=0;while(1){this.vers=k%3?'tab':'toi';yield*this.pause(7);yield*this.dit([...D.apres,this.rep_==='oui'?D.apresOui:D.apresNon][k++%5])}},
  *chat(t){this.msg.push(t);this.neufs=1.2;S.notif();this.ui=0;yield*this.pause(1.7)},msg:CHAT.slice(0,2),

  /* ----- Son corps ----- */
  b:{x:.30,z:-2.30,c:0},pas:2,vers:'tab',geste:'',hu:0,peur:0,fige:0,titre:'12 JOURS SUR L\u2019EVEREST',
  bouche_(o){const b=this.b;return this.pt(b.x-Math.sin(b.c)*.12,1.55,b.z-Math.cos(b.c)*.12,o)},
  poserB(net){this.b.x=.30;this.b.z=-2.30;this.b.c=0;this.k={y:0,p:0,r:0,ta:V(-.17,1.63,-2.98),tc:V(.03,1.33,-1.6),d:V(.22,-.40,-.05),hu:0,ou:0,le:0,s:0};if(net)this.corps(.016,true)},
  corps(dt,net){const B=this.B,k=this.k,b=this.b,O=this.ou.o,D=(a,c,v)=>net?c:damp(a,c,v,dt),t=now+3,yeux_=this.ici?this.loc(tete.p,V()):V(-.42,1.55,-1.0),fi=this.fige?0:1,toi=this.vers==='toi';
    /* où regarde-t-il ? la tablette, ou toi. Il pivote d'un bloc, la tête d'abord */
    const but=toi?yeux_:k.ta.clone().add(V(0,.02,0)),cb=toi?Math.atan2(-(yeux_.x-b.x),-(yeux_.z-b.z)):.12*Math.sin(t*.37)*fi+.06;let e=Math.atan2(Math.sin(cb-b.c),Math.cos(cb-b.c));b.c+=net?e:e*(1-Math.exp(-dt*(this.peur?9:4.2)));
    k.le=D(k.le,this.peur?1:0,this.peur?12:3);const re=k.le*.20,bx=b.x+Math.sin(b.c)*re,bz=b.z+Math.cos(b.c)*re,sa=this.peur?Math.abs(Math.sin(t*16))*.045*k.le:0,ta=this.parle>0?1:0,res=Math.sin(t*1.7)*.004,ba=(.016*Math.sin(t*1.1)+.020*ta*Math.sin(t*3.3))*fi;
    B.jambes.position.set(bx,sa,bz);B.jambes.rotation.y=b.c-.12;B.torse.position.set(bx,.87+res+sa,bz);B.torse.rotation.set(-.10*k.le+.02+.018*ta*Math.sin(t*2.6)*fi,b.c,ba,'YXZ');B.torse.updateMatrix();
    const tr=(x,y,z,o=V())=>o.set(x,y,z).applyMatrix4(B.torse.matrix),cou=tr(0,.585,-.004);B.tete.position.copy(cou);
    {const v=but.clone().sub(cou).sub(V(0,.14,0)),y=Math.atan2(-v.x,-v.z)-b.c,p=Math.atan2(v.y,Math.hypot(v.x,v.z)),ty=clamp(Math.atan2(Math.sin(y),Math.cos(y)),-1.15,1.15),hoch=ta*fi*(.045*Math.sin(t*7.1)+.03*Math.sin(t*4.3));k.y=D(k.y,ty+.05*Math.sin(t*.9)*fi,this.peur?14:8);k.p=D(k.p,clamp(p,-.5,.5)+hoch-.06*k.le,9);k.r=D(k.r,(.05*Math.sin(t*.63)+.05*ta*Math.sin(t*2.2))*fi+(this.geste==='tete'?.14:0),6);B.tete.rotation.set(k.p,b.c+k.y,k.r);B.tete.updateMatrix();
      /* les yeux devancent la tête */const w=but.clone().sub(B.tete.position).applyQuaternion(Q().setFromEuler(B.tete.rotation).invert()).sub(V(0,.145,-.08)),iy=clamp(Math.atan2(-w.x,-w.z),-.55,.55),ip=clamp(Math.atan2(w.y,Math.hypot(w.x,w.z)),-.35,.35);for(const i of B.iris)i.rotation.set(ip,iy,0)}
    /* visage : sourcils, paupières, bouche et moustache */
    k.hu=D(k.hu,this.hu,10);if((this.cl=(this.cl||2)-dt)<0)this.cl=rnd(1.8,4.6);const cl=this.ferme?1:this.cl<.13?1:0;k.s=D(k.s,cl,40);
    B.so.forEach((q,i)=>{const s=i?1:-1;q.position.set(s*.0345,.1705+.0125*Math.max(0,k.hu)-.005*Math.max(0,-k.hu)+.0025*ta*Math.sin(t*5.2),-.0925);q.rotation.set(0,-s*.34,-s*(.12+.10*k.hu)+(k.hu<0?s*k.hu*-.45:0))});B.pau.forEach(p=>p.rotation.x=lerp(lerp(.62,1.02,clamp(k.hu)),-.95,k.s));
    const syl=ta?Math.max(0,Math.sin(t*23)*.6+Math.sin(t*14.3)*.5+.15):this.peur?.9:0;k.ou=D(k.ou,syl*(this.fort?1.3:.85),30);B.bo.position.set(0,.0725-.0045*k.ou,-.0895);B.bo.scale.set(1-.12*k.ou,.22+1.0*k.ou,1);B.mou.position.set(0,.0030*k.ou,-.0004);B.mou.rotation.z=.03*Math.sin(t*9)*ta;
    /* la perche : à bout de bras quand il filme, le long du corps quand il te parle */
    const S0=tr(-.198,.465,0),S1=tr(.198,.465,0),im=.014*Math.sin(t*1.3),jm=.011*Math.sin(t*1.9+1);let ta_,tc_;
    if(toi){ta_=tr(-.62,.62+jm,-.42);tc_=tr(.35,.60,-1.6)}else{ta_=V(-.17+im,1.63+jm,-2.98);tc_=V(.03,1.33,-1.6)}if(this.fige){ta_.copy(k.ta);tc_.copy(k.tc)}if(net){k.ta.copy(ta_);k.tc.copy(tc_)}else{const q=1-Math.exp(-dt*(this.peur?8:4.5));k.ta.lerp(ta_,q);k.tc.lerp(tc_,q)}
    const E=B.tab;E.position.copy(k.ta);E.up.set(0,1,0);E.lookAt(tv.copy(k.tc).add(O));E.updateMatrix();const pi=V(0,-.124,-.010).applyMatrix4(E.matrix),dp=S0.clone().add(V(0,-.10,0)).sub(pi),lp=dp.length();dp.divideScalar(lp);const M0=pi.clone().addScaledVector(dp,clamp(lp-.36,.30,.74));
    const co=V(-.9,-1,.15).applyQuaternion(B.torse.quaternion),mp=plierBras(S0,M0,co,...B.br[0],Q().setFromUnitVectors(HAUTY,dp.clone().negate()));tendre(B.per,mp.clone().addScaledVector(dp,.055),pi);
    /* l'autre bras fait les gestes */
    const g=this.geste,q=k.d,w=t*(g==='coucou'?9:3),[gx,gy,gz]=g==='coucou'?[.34+.10*Math.sin(w),.80,-.12]:g==='ciel'?[.30,.93+.02*Math.sin(w),-.14]:g==='hourra'?[.36,.92+.05*Math.sin(w*3.2),-.02]:g==='tete'?[.13,.755,.075+.012*Math.sin(t*11)]:g==='hanche'?[.235,.075,-.05]:g==='montre'?[.36,.52,.34]:g==='tend'?[.16,.335,-.50]:g==='pouce'?[.20,.52,-.36]:this.peur?[.24,.70,-.24]:[.262+.01*Math.sin(t*1.3),.0,-.04+.05*ta*Math.sin(t*2.9)];
    if(net)q.set(gx,gy,gz);else q.lerp(tv.set(gx,gy,gz),1-Math.exp(-dt*8));const M1=tr(q.x,q.y,q.z),c1=V(.9,g==='hanche'?-.2:-1,.35).applyQuaternion(B.torse.quaternion);plierBras(S1,M1,c1,...B.br[1]);
    this.ba.visible=this.don===1;if(this.don===1){const m=B.br[1][2];this.ba.position.copy(m.position).add(V(0,.075,0).applyQuaternion(m.quaternion));this.ba.rotation.set(0,b.c+.4,Math.PI/2);this.ba.scale.setScalar(1.25)}},

  /* ----- La bulle ----- */
  bulle(){this.bu.d((g,w,h)=>{g.font=`700 66px ${FN}`;const M=this.txt.split(' '),L=[''];for(const m of M){const l=L[L.length-1],n=l?l+' '+m:m;if(g.measureText(n).width>w-110&&l)L.push(m);else L[L.length-1]=n}const n=L.length,lh=74,H=Math.min(h-46,n*lh+44),y=h-46-H;g.fillStyle='#fbf8f0';g.strokeStyle='#141a22';g.lineWidth=7;g.lineJoin='round';const x0=8,x1=Math.min(w-8,Math.max(300,...L.map(l=>g.measureText(l).width))+88);g.beginPath();g.roundRect(x0,y,x1-x0,H,34);g.fill();g.stroke();g.beginPath();g.moveTo(74,y+H-4);g.lineTo(58,h-6);g.lineTo(132,y+H-4);g.closePath();g.fill();g.beginPath();g.moveTo(74,y+H);g.lineTo(58,h-6);g.lineTo(132,y+H);g.stroke();L.forEach((l,i)=>tx(g,l,x0+44,y+24+lh*(i+.5),66,'#141a22',700,'left',x1-x0-80))})},
  montrerBulle(){const m=this.bu.m,on=!!this.txt&&(this.parle>-1.1)&&(this.ici||tete.p.distanceTo(this.ou.cb)<3.2);m.visible=on;if(!on)return;const p=this.ici?this.B.tete.getWorldPosition(t0).add(V(0,.20,0)):t0.copy(this.ou.cb).add(V(.10,.30,.10)),r=t1.copy(p).sub(tete.p).setY(0).normalize(),d=p.distanceTo(tete.p),e=clamp(d/1.35,.75,1.5);m.scale.setScalar(e*(this.fort?1.15:1));m.position.copy(p).add(tv.set(-r.z,0,r.x).multiplyScalar(.24*e)).addScaledVector(r,-.16).add(V(0,.115*e,0));m.lookAt(tete.p)},

  /* ----- La tablette ----- ce qu'elle filme, puis ce qu'elle écrit par-dessus */
  filmer(){const c=this.ca,E=this.B.tab;E.updateWorldMatrix(true,false);c.position.set(0,.0985,.004).applyMatrix4(E.matrixWorld);c.quaternion.setFromRotationMatrix(m_.extractRotation(E.matrixWorld)).multiply(tmpQ.setFromAxisAngle(HAUTY,Math.PI));c.updateMatrixWorld(true);
    /* le grimpeur, tête et veste, n'existe que pour elle */
    this.gT.quaternion.copy(tete.w);this.gT.position.copy(tete.p).add(tv.set(0,-.052,.086).applyQuaternion(tete.w));this.gV.position.copy(tete.d);this.gV.rotation.y=Jeu.cap;const ca=[this.bu.m,Tente.lab?.m,Tuto.p?.m,...etiq.map(e=>e.m),this.ecr].filter(m=>m?.visible);for(const m of ca)m.visible=false;this.gT.visible=this.gV.visible=true;
    const rt=R.getRenderTarget(),xr=R.xr.enabled;try{R.xr.enabled=false;R.setRenderTarget(this.rt);R.clear();R.render(sc,c)}finally{R.setRenderTarget(rt);R.xr.enabled=xr;for(const m of ca)m.visible=true;this.gT.visible=this.gV.visible=false}},
  ecrire(){const g=this.ug,w=480,h=320;g.clearRect(0,0,w,h);const o=(x,y,l,H,c='rgba(8,10,16,.55)',r=8)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,l,H,r);g.fill()};
    if(this.gros){tx(g,this.gros,w/2,h/2+8,230,'#ffffff',900,'center')}
    else if(this.photo_){g.strokeStyle='#fdfaf2';g.lineWidth=18;g.strokeRect(9,9,w-18,h-18);o(w/2-130,h-52,260,38,'rgba(253,250,242,.95)');tx(g,this.cervin?'Cervin, avec un ami':'Everest, avec un ami',w/2,h-32,27,'#2a2f38',700,'center')}
    else{o(10,10,104,30,'#d8202c',6);tx(g,'EN DIRECT',62,26,22,'#fff',800,'center');o(120,10,92,30);tx(g,`${this.vu_||3} en ligne`,166,26,20,'#fff',600,'center');o(w-132,10,122,30);tx(g,`${this.ab} abonnés`,w-71,26,21,this.ab>12?'#ffd34d':'#fff',800,'center');
      g.font=`800 25px ${FN}`;const t=this.titre,l=Math.min(w-20,g.measureText(t).width+24);o(10,46,l,32,this.cervin?'rgba(190,30,40,.82)':'rgba(8,10,16,.55)');tx(g,t,22,63,25,'#fff',800,'left',w-44);
      this.msg.slice(-3).forEach((m,i,A)=>{const y=h-20-(A.length-1-i)*30,[a,b]=m.split(' : ');g.font=`800 20px ${FN}`;const la=g.measureText(a).width;g.font=`600 20px ${FN}`;const lb=g.measureText(b).width;o(10,y-14,la+lb+34,27,i===A.length-1&&this.neufs>0?'rgba(255,211,77,.92)':'rgba(8,10,16,.55)');const n=i===A.length-1&&this.neufs>0;tx(g,a,20,y,20,n?'#7a2b00':'#7fe3e6',800);tx(g,b,28+la,y,20,n?'#1b1b1b':'#fff',600)});
      /* les cœurs montent */for(const c of this.co_||[]){const a=clamp(c.t*1.5)*clamp((1.8-c.t)*2),s=c.s;g.save();g.globalAlpha=a;g.translate(c.x+Math.sin(c.t*4+c.x)*9,h-20-c.t*130);g.scale(s,s);g.fillStyle=c.c;g.beginPath();g.moveTo(0,6);g.bezierCurveTo(-14,-6,-7,-17,0,-8);g.bezierCurveTo(7,-17,14,-6,0,6);g.fill();g.restore()}}
    this.ut.needsUpdate=true},
  /* la photo : la même image, en grand, relue sur la carte graphique puis tirée sur papier. Elle attend sur l'écran d'accueil */
  tirer(){this.photo_=true;this.co_=[];this.ecrire();const w=1080,h=720,ty=this.rt.texture.type,a=this.rg=new T3.WebGLRenderTarget(w,h,{type:ty,generateMipmaps:false}),p=this.rt;this.rt=a;try{this.filmer()}finally{this.rt=p}this.mE.uniforms.tR.value=a.texture;
    try{const q=this.qp??=(()=>{const s=new T3.Scene(),m=new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({uniforms:{tR:{value:null}},depthTest:false,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform sampler2D tR;varying vec2 u;void main(){vec3 c=texture2D(tR,vec2(1.-u.x,1.-u.y)).rgb*1.45;c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(vec3(.0031308),c));gl_FragColor=vec4(clamp(c,0.,1.),1.);}`}));m.frustumCulled=false;s.add(m);return{s,m,c:new T3.Camera()}})(),b=new T3.WebGLRenderTarget(w,h),rt=R.getRenderTarget(),xr=R.xr.enabled,o=new Uint8Array(w*h*4);q.m.material.uniforms.tR.value=a.texture;try{R.xr.enabled=false;R.setRenderTarget(b);R.render(q.s,q.c);R.readRenderTargetPixels(b,0,0,w,h,o)}finally{R.setRenderTarget(rt);R.xr.enabled=xr;b.dispose()}
      const im=new ImageData(new Uint8ClampedArray(o.buffer),w,h);setTimeout(()=>{const c=document.createElement('canvas'),m=44;c.width=w+m*2;c.height=h+m+128;const g=c.getContext('2d');g.fillStyle='#fdfaf2';g.fillRect(0,0,c.width,c.height);g.putImageData(im,m,m);tx(g,this.cervin?'Cervin, avec un ami':'Everest, avec un ami',m,h+m+66,64,'#2a2f38',800);tx(g,'VERGLAS 4000',c.width-m,h+m+68,38,'#8b8f96',800,'right');
        c.toBlob(b=>{if(!b)return;const f=new FileReader();f.onload=()=>{try{localStorage.setItem('verglas-4000-photo',f.result);Vlog.souvenir()}catch(e){}};f.readAsDataURL(b)},'image/jpeg',.86)},350)}catch(e){console.warn('photo',e)}},
  rendreEcran(){this.photo_=false;this.mE.uniforms.tR.value=this.rt.texture;this.rg?.dispose();this.rg=null},
  /* à l'écran d'accueil, la photo attend */
  souvenir(){const b=$('#photo');if(!b)return;let d=null;try{d=localStorage.getItem('verglas-4000-photo')}catch(e){}b.hidden=!d;if(d){b.querySelector('img').src=d;b.href=d}},
  /* pancarte et dos de la doudoune, écrits à la main */
  pancarte(){this.pc.d((g,w,h)=>{g.fillStyle='#b98f5c';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){g.fillStyle=`rgba(90,60,30,${.05+.06*h2(i,1)})`;g.fillRect(0,h*h2(i,2),w,1+4*h2(i,3))}g.strokeStyle='#8a6438';g.lineWidth=10;g.strokeRect(0,0,w,h);g.save();g.rotate(-.02);tx(g,'EVEREST',w/2,130,150,'#1d1a17',900,'center');tx(g,'8 849 m',w/2,250,92,'#a01f1f',800,'center');if(this.cervin){g.strokeStyle='#c2182b';g.lineWidth=16;g.lineCap='round';g.beginPath();g.moveTo(70,150);g.lineTo(w-60,95);g.moveTo(150,265);g.lineTo(w-150,235);g.stroke();g.rotate(.05);tx(g,'CERVIN',w/2+20,205,128,'#c2182b',900,'center')}g.restore()})},
  dosDuPull(){this.B.dos.d((g,w,h)=>{tx(g,'BARNABÉ',w/2,84,104,'#fff3c4',900,'center');tx(g,'GRIMPE',w/2,176,104,'#fff3c4',900,'center')})},

  /* ----- À chaque image ----- */
  maj(dt){const on=LIEU==='roche'&&Jeu.etat!=='menu';if(on&&!this.pret&&CARTE.H&&GROTTE.R){this.faire();this.neuf()}if(!this.pret)return;const deh=on&&Jeu.etat!=='four';this.gl.visible=deh;const l=tete.p.distanceTo(this.ou.cb);
    /* tranches de fabrication, une fois la cavité aux cristaux terminée */
    if(on&&!this.g&&!this.occupe&&Four.g&&!(Four.env>0)){this.ba_??=this.batir();const t=performance.now();while(!this.g&&performance.now()-t<(l<9?4:2))this.ba_.next()}
    const vu=!!this.g&&(this.ici&&Jeu.etat==='four'||deh&&l<7.5);this.lo.visible=deh&&!vu;if(!this.g)return;this.g.visible=vu;this.co.visible=this.ici;
    /* la voix porte un peu plus loin que la lumière */
    const ac=this.ici||deh&&l<9&&Meteo.te<.5;if(!ac){if(this.sc&&!this.enS){this.sc=null;this.rendreEcran();this.gros='';this.ferme=0;this.don=0;this.txt='';this.bu.m.visible=false;this.geste='';this.fige=0;this.peur=0;this.hu=0;this.aide=''}return}
    this.dt_=dt;this.te+=this.ici?dt:0;this.parle-=dt;VL.vTw.value=now;if(!this.sc||this.ici||!this.enS)(this.sc??=this.scene()).next();else this.vers='tab';if(this.parle<-1.1)this.txt='';
    if(this.ici)this.coucous(dt);if(!vu)return;this.corps(dt);this.montrerBulle();
    this.pt(1.02,1.60,-3.12,VL.vRa.value);VL.vRi.value=1.65;this.flash=Math.max(0,(this.flash||0)-dt*2.6);VL.vFl.value=this.flash**2;this.mE.uniforms.vW_.value=clamp(this.flash*1.5-.4);this.pt(0,1.1,.1,LF.uTr.value);LF.uCl.value=(.25+.75*U.uJ.value)*(1-.7*U.uO.value);LF.uLt.value.copy(tete.p).add(tv.set(0,.09,0));LF.uLd.value.copy(tete.f);LF.uLi.value=damp(LF.uLi.value,this.ici?.62:0,3,dt);
    /* ce qu'on attend de toi, écrit en petit sous la bulle */
    if(this.aide&&this.ici)Tente.montrer(this.aide,'',this.pt(this.b.x-.55,1.22,this.b.z+.55));
    /* l'écran : une image sur deux, le texte quatre fois par seconde, plus vite quand il pleut des cœurs */
    if(this.neufs>0)this.neufs-=dt;if(this.coeurs>0){this.coeurs-=dt;if(Math.random()<dt*14)(this.co_??=[]).push({x:rnd(330,460),t:0,s:rnd(1.1,2.1),c:['#ff4d6d','#ff8fa3','#ffd34d'][Math.floor(rnd(3))]})}if(this.co_?.length){for(const c of this.co_)c.t+=dt;this.co_=this.co_.filter(c=>c.t<1.8)}
    if((this.ch_=(this.ch_||6)-dt)<0){this.ch_=rnd(5,10);if(!this.photo_&&!(this.neufs>0)){this.im=(this.im||1)+1;this.msg.push(CHAT[this.im%CHAT.length]);this.vu_=2+Math.floor(rnd(4))+(this.ab>12?3:0)}if(this.msg.length>8)this.msg.splice(0,4)}
    if((this.ui=(this.ui||0)-dt)<0){this.ui=this.co_?.length?.06:this.gros?.1:.28;this.ecrire()}this.nf=(this.nf||0)+1;/* si le casque peine, la tablette filme moins souvent */if(Jeu.vr&&this.ici&&this.te>3&&now-(this.tl||0)>1.05){this.tl=now;if(Jeu.ips<.88*(R.xr.getSession()?.frameRate||90))this.pas=Math.min(6,this.pas+1)}/* vue de dehors, par le trou, l'écran vit aussi, mais au ralenti */if(!this.photo_&&(this.ici?this.nf%this.pas===0:l<3.2&&this.nf%14===0))this.filmer()},
  /* souris */
  clic(e){this.clicO=e.clientX<innerWidth/2?'g':'d';if(this.don===1){tv.copy(this.ba.getWorldPosition(t0)).project(cam);if(tv.z<1&&Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY)<innerHeight*.2){this.don=2;Sac.st.barre++;S.prise(tete.p,.7)}}return true},
  clicDehors(e){if(!this.pret||LIEU!=='roche'||!['grimpe','corde','sol'].includes(Jeu.etat)||tete.p.distanceTo(this.ou.cb)>1.5)return false;tv.copy(this.ou.cb).project(cam);if(tv.z>1||Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY)>innerHeight*.12)return false;this.entrer();return true}};

Object.assign(S,{
  /* sa voix : pas de vrais mots, des voyelles prises dans le texte, chacune avec la forme d'une bouche. bas : il chuchote ; fort : il crie */
  babil(p,t,o={}){if(!this.x)return;const x=this.x,g1=this.ou(p,0),g0=x.createBiquadFilter(),t0=x.currentTime+.03,V_={a:[760,1250],e:[430,1750],i:[290,2250],o:[440,860],u:[300,1700],y:[290,2150]},L=[...t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')],S_=[];/* dehors, le rocher étouffe ses aigus, mais sa voix doit passer au-dessus du vent */g0.type='lowpass';g0.frequency.value=Vlog.ici?6500:2300;g0.connect(g1);g1.gain.value=Vlog.ici?4.6:7.5;let k=0;for(let i=0;i<L.length;i++){const c=L[i];if(V_[c]&&!V_[L[i-1]])S_.push([i,c]);k++}const du=Math.max(.7,t.length*.052),n=S_.length,q=t.trim().endsWith('?'),ba=o.bas?118:o.fort?232:158;
    S_.forEach(([i,c],j)=>{const u=t0+i/Math.max(1,L.length)*du,d=Math.min(.15,du/Math.max(3,n)*.92),f=ba*(1+.10*Math.sin(j*1.9)+.07*Math.sin(j*.7)-(q?0:.12*j/n)+(q&&j>n-4?.10*(j-n+4):0)),s=x.createOscillator(),g=x.createGain(),[f1,f2]=V_[c];s.type='sawtooth';s.frequency.setValueAtTime(f*.96,u);s.frequency.linearRampToValueAtTime(f*1.05,u+d*.4);s.frequency.linearRampToValueAtTime(f*.93,u+d);g.gain.setValueAtTime(.0001,u);g.gain.linearRampToValueAtTime(o.bas?.10:o.fort?.26:.22,u+.018);g.gain.linearRampToValueAtTime(o.bas?.07:o.fort?.18:.15,u+d*.65);g.gain.linearRampToValueAtTime(.0001,u+d);
      for(const[fr,a,Q_]of[[f1,1,5],[f2,.55,8],[2700,.18,6]]){const b=x.createBiquadFilter(),h=x.createGain();b.type='bandpass';b.frequency.value=fr*(o.fort?1.06:1);b.Q.value=Q_;h.gain.value=a*2.2;s.connect(b).connect(h).connect(g)}g.connect(g0);s.start(u);s.stop(u+d+.02);if('ptkbdg'.includes(L[i-1]||' '))this.br(g0,u-.012,.018,.10,2600,1.5);if('szfchj'.includes(L[i-1]||' ')&&L[i-1]!==' ')this.br(g0,u-.045,.055,.05,5600,1.2,'highpass')})},
  sursaut(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;o.gain.value=2.6;this.to(o,t,.16,.30,330,620,'triangle',.02);this.br(o,t,.10,.35,900,1)},
  notif(){if(!this.x)return;const o=this.ou(Vlog.B?Vlog.B.tab.getWorldPosition(V()):null,0),t=this.x.currentTime;o.gain.value=2.4;this.to(o,t,.12,.12,1320,null,'sine',.01);this.to(o,t+.09,.20,.12,1760,null,'sine',.01)},
  photo(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.br(o,t,.03,.6,3200,1);this.br(o,t+.07,.05,.5,1800,1);this.to(o,t+.02,.5,.05,5200,7800,'sine',.05)}});
