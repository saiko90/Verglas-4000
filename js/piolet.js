/* ===================== Piolets =====================
   Repère du piolet : +Y = le manche vers la tête, -Z = la lame, X = le côté. L'origine est dans la main. */
const POINTE=V(0,.398,-.192), LAME=V(0,-.28,-.96).normalize();
const MODES={
  doux:{nom:'Gestes doux',vmin:.9,vopt:1.9,vmax:4.4,tol:1.3,gain:1.7,auto:true},
  amples:{nom:'Gestes amples',vmin:1.8,vopt:3.2,vmax:6.6,tol:1,gain:1,auto:false}};

/* ----- Le coup : vitesse (m/s), lame de travers (degrés), plongée (degrés), glace touchée -> résultat ----- */
function frappe({x,y,v,lat,att,mode}){
  const M=MODES[mode],g=glace(x,y),T=M.tol;
  const qa=(1-ss(9*T,40*T,lat))*(1-ss(20*T,52*T,Math.abs(att-14)));
  const o={v,lat,att,g,qa,tenue:0,type:'mou',msg:'Trop mou',coince:false};
  if(v<M.vmin)return o;
  if(qa<.3){o.type='glisse';o.msg=(1-ss(9*T,40*T,lat))<(1-ss(20*T,52*T,Math.abs(att-14)))?'Lame de travers':att>14?'Lame trop plongeante':'Lame trop à plat';return o}
  if(g.fin>.5&&v>M.vopt*1.1){o.type='roche';o.msg='Rocher !';return o}
  if((g.casse>.42&&v>M.vopt*1.5)||(g.casse>.12&&v>M.vmax)){o.type='casse';o.msg='Ça casse !';return o}
  const vieux=trous.find(t=>Math.hypot(t.x-x,t.y-y)<.075);
  o.tenue=clamp(lerp(.5,1,ss(M.vmin,M.vopt,v))*lerp(.35,1,ss(.3,.95,qa))*g.base+(vieux?.18:0));o.coince=v>M.vmax;
  if(o.tenue<.2){o.type='glisse';o.msg='Ça ne prend pas';return o}
  o.type='tient';o.msg=o.tenue>.8?'Béton':o.tenue>.6?'Ça tient':o.tenue>.36?'Limite':'Fragile';return o}
/* angles d'une lame par rapport à la glace, au point touché */
function angles(p,s,vel,n){
  const i=n.clone().negate(),u=V(0,1,0).addScaledVector(n,-n.y).normalize(),r=V().crossVectors(u,n);
  const tr=Math.atan2(Math.abs(p.dot(r)),Math.max(.001,p.dot(i)))*DEG,ro=Math.atan2(Math.abs(s.dot(r)),Math.max(.001,s.dot(u)))*DEG,vl=vel.lengthSq()>.01?Math.atan2(Math.abs(vel.dot(r)),Math.max(.05,Math.hypot(vel.dot(i),vel.dot(u))))*DEG:0;
  return{lat:Math.hypot(tr,ro*.45,Math.max(0,vl-15)*.4),att:Math.atan2(-p.dot(u),Math.max(.001,p.dot(i)))*DEG}}

/* ----- Formes ----- */
/* Le piolet : un tube d'aluminium ovale et courbé, deux poignées de gomme, une tête forgée, une lame et un marteau d'acier.
   aM dit de quoi c'est fait : 0 la gomme, .35 l'aluminium peint, 1 l'acier */
function geoPiolet(tint){
  const C=Couture,B=C.bloc(),M=[],D=6.28319,co=new T3.Color(tint),T=[co.r,co.g,co.b],ALU=[.060,.070,.082],ACIER=[.60,.65,.70],GOMME=[.026,.029,.034],CREUX=[.010,.011,.014];
  const part=(m,f)=>{f();while(M.length<B.P.length/3)M.push(m)},poser=(g,c,m)=>{const q=(g.index?g.toNonIndexed():g).clone();if(m)q.applyMatrix4(m);const a=q.attributes.position,b=B.P.length/3;for(let i=0;i<a.count;i++){B.P.push(a.getX(i),a.getY(i),a.getZ(i));B.C.push(...c);B.I.push(b+i)}};
  /* l'axe du manche : sa courbe, tous les quatre centimètres depuis y = -.08, et sa pente */
  const Z=[.0008,0,0,.0015,-.001,-.007,-.0135,-.018,-.0195,-.0175,-.0125,-.008,-.008,-.013,-.020],axe=y=>{const u=clamp((y+.08)/.04,1,Z.length-3.001),i=Math.floor(u),k=u-i,[a,b,c,d]=[Z[i-1],Z[i],Z[i+1],Z[i+2]];return[.5*(2*b+(c-a)*k+(2*a-5*b+4*c-d)*k*k+(3*b-a-3*c+d)*k*k*k),.5*(c-a+2*(2*a-5*b+4*c-d)*k+3*(3*b-a-3*c+d)*k*k)/.04]};
  const coin=(a,e)=>{const c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.abs(c)**(2/e),Math.sign(s)*Math.abs(s)**(2/e)]};
  /* un manchon : des anneaux ovales enfilés sur l'axe. s(y,z) rend les demi-largeurs, c(y,z) la couleur ; z < 0 : devant, sous les doigts */
  const manchon=(Y,nv,s,c,e=2.3)=>C.nappe(B,Y.length-1,nv,(u,v,i)=>{const y=Y[i][0],k=Y[i][1]??1,[z,p]=axe(y),n=Math.hypot(1,p),[cx,cz]=coin(v*D,e),[rx,rz]=s(y,cz),q=cz*rz*k;return[[cx*rx*k,y-p/n*q,z+q/n],c(y,cz,Y[i][2])]},true);
  const pas=(a,b,n)=>[...Array(n+1)].map((_,i)=>[lerp(a,b,i/n)]);
  /* une pièce de la tête : des sections le long de z. [z, demi-largeur, milieu, demi-hauteur] */
  const bloc=(L,c,e=3.4,nv=20)=>C.nappe(B,L.length-1,nv,(u,v,i)=>{const[z,w,y,h]=L[i],[a,b]=coin(v*D,e);return[[a*w,y+b*h,z],c]},true);
  /* le tube, peint au milieu, avec deux filets clairs */
  part(.35,()=>manchon([...pas(-.052,.058,3),...pas(.100,.110,1),...pas(.174,.1865,2),[.187,1,1],[.1885,1,1],[.189,1,2],...pas(.192,.348,13).map(q=>[q[0],1,2]),[.3515,1,2],[.352,1,1],[.3535,1,1],[.354],...pas(.36,.415,5)],18,y=>{const h=ss(.33,.40,y);return[.0098+.0014*h,.0136+.0022*h]},(y,z,k)=>k===1?[.62,.60,.55]:k===2?mel(T,mel(T,[0,0,0],.55),ss(.24,.35,y)):ALU,2.6));
  /* la poignée : gomme rainurée, quatre creux pour les doigts */
  const rai=(y,p)=>ss(.30,.95,Math.abs(Math.sin(y/p*Math.PI))),bouts=(a,b,n)=>[[a,.80],[a+.0004,.93],[a+.0016],...pas(a+.004,b-.004,n),[b-.0016],[b-.0004,.93],[b,.80]];
  part(0,()=>manchon(bouts(-.0545,.0505,42),16,(y,z)=>{const g=.0007*rai(y,.0078);return[.0149+g,.0163+g+(z<0?.0011*Math.cos((y+.004)/.0225*D)*z*z:0)]},y=>mel(CREUX,GOMME,rai(y,.0078))));
  part(0,()=>manchon(bouts(.112,.172,22),16,y=>{const g=.0007*rai(y,.0085);return[.0126+g,.0162+g]},y=>mel(CREUX,GOMME,rai(y,.0085))));
  /* la bague et le cran de l'index */
  part(.35,()=>{manchon([[.0505,.86],[.0510,.96],[.0525],[.0570],[.0590,.95],[.0598,.82]],18,()=>[.0158,.0178],()=>T);C.boule(B,[0,.0600,-.0165],[.0088,.0066,.0205],T,[.26,0,0],10,14)});
  /* le repose-main, en crochet sous le petit doigt */
  part(.35,()=>C.tube(B,[[0,-.0530,.0195],[0,-.0545,.0180],[0,-.0595,.0100],[0,-.0620,-.0040],[0,-.0630,-.0190],[0,-.0620,-.0330],[0,-.0575,-.0450],[0,-.0505,-.0535],[0,-.0435,-.0575],[0,-.0423,-.0580]],(u,i)=>[.0006,.0085,.0135,.0156,.0156,.0150,.0138,.0118,.0070,.0006][i],T,14,.40));
  /* la pique, au bout */
  part(1,()=>{poser(new T3.CylinderGeometry(.0072,.0064,.0060,10),ACIER,M4([0,-.0680,.002]));poser(new T3.ConeGeometry(.0050,.0260,8),ACIER,M4([0,-.0835,.002],[Math.PI,0,0]))});
  /* la tête forgée */
  part(.80,()=>{bloc([[.0360,.0074,.4365,.0090],[.0220,.0088,.4345,.0118],[.0080,.0118,.4298,.0185],[-.0030,.0136,.4262,.0238],[-.0200,.0138,.4262,.0246],[-.0340,.0124,.4298,.0220],[-.0500,.0096,.4345,.0180],[-.0620,.0074,.4372,.0146],[-.0680,.0056,.4385,.0122],[-.0700,.0034,.4390,.0090]],[.105,.115,.130])});
  /* le marteau, sa face à part pour que l'arête reste vive */
  part(1,()=>{bloc([[.0330,.0088,.4365,.0098],[.0365,.0118,.4365,.0124],[.0380,.0128,.4365,.0134],[.0560,.0133,.4365,.0139],[.0580,.0122,.4365,.0128]],ACIER,4.6,20);bloc([[.0580,.0122,.4365,.0128],[.0581,.0001,.4365,.0001]],ACIER,4.6,20)});
  /* la lame : dos bombé, treize dents qui retiennent, deux jours pour l'alléger */
  part(1,()=>{const s=new T3.Shape();s.moveTo(.030,.4190);for(const p of[[.030,.4515],[.050,.4562],[.075,.4590],[.100,.4590],[.122,.4558],[.142,.4492],[.158,.4402],[.171,.4290],[.182,.4146],[.1890,.4030],[.1916,.3986]])s.lineTo(...p);s.lineTo(.1868,.3990);
    for(let i=0;i<13;i++){const f=.1835-i*.0088,k=(.184-f)/.124,h=lerp(.0033,.0019,i/12),y=y0=>.4055+.026*Math.sin(y0*2.2)-.006*y0;s.lineTo(f,y(k)+h);s.lineTo(f-.0070,y(k+.056)-h)}s.lineTo(.0640,.4232);s.lineTo(.0500,.4205);s.closePath();
    for(const[x,y,a,b,r]of[[.0830,.4432,.0078,.0033,.06],[.1070,.4430,.0070,.0030,-.12]]){const h=new T3.Path();h.absellipse(x,y,a,b,0,D,true,r);s.holes.push(h)}
    const e=new T3.ExtrudeGeometry(s,{depth:.0020,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0010,bevelSegments:1,curveSegments:9});e.translate(0,0,-.0010);e.rotateY(Math.PI/2);poser(e,ACIER)});
  /* quatre boulons */
  for(const s of[-1,1])for(const[y,z,x]of[[.4275,-.0135,.0142],[.4335,-.0420,.0117]]){part(.9,()=>poser(new T3.CylinderGeometry(.0044,.0050,.0022,6),[.17,.18,.20],M4([s*x,y,z],[.3,0,-s*Math.PI/2])));part(.35,()=>poser(new T3.CylinderGeometry(.0019,.0019,.0004,6),[.05,.055,.062],M4([s*(x+.0012),y,z],[.3,0,-s*Math.PI/2])))}
  const g=C.fini(B);g.setAttribute('aM',new T3.Float32BufferAttribute(M,1));return g}
/* l'acier renvoie le ciel et la neige, la gomme avale la lumière */
const matOutil=()=>new T3.ShaderMaterial({vertexColors:true,uniforms:{...U,uB:{value:.0011}},
  vertexShader:GL+`uniform float uB;attribute float aM;varying vec3 vW,vN,vC,vP;varying vec4 vF;varying float vM;
  void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vP=position;vM=aM;vN=mat3(modelMatrix)*normal;vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:GL+`varying vec3 vW,vN,vC,vP;varying vec4 vF;varying float vM;
  void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vW);float n=texture2D(uN,vW.xz*.21+vW.y*.17).r,g=texture2D(uN,vP.zy*vec2(3.1,9.)+vP.x*5.).r,nv=max(dot(N,W),0.);
  float l=dot(N,uS),b=smoothstep(-.02,.12,l+(n-.5)*.2)*.52+smoothstep(.36,.50,l+(n-.5)*.2)*.48,o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4);
  vec3 amb=mix(mix(vec3(.13,.15,.24),vec3(.30,.30,.36),uJ),mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ),N.y*.5+.5),so=soleil()*o;
  float m=smoothstep(.5,1.,vM),k=smoothstep(.42,.58,g);vec3 c=vC*(.90+.20*k)*(amb+so*b)*(1.-.62*m);
  vec3 r=reflect(-W,N),e=brumeB(r)*(.72+.28*smoothstep(-.35,.35,r.y));float f=pow(1.-nv,4.);
  c+=e*mix(vec3(1.),vC*1.5,m)*(mix(.0,.10,step(.2,vM))+m*(.62+.22*k)+f*mix(.12,.55,step(.2,vM)));
  float s=max(dot(r,uS),0.);c+=so*(pow(s,mix(10.,46.,m))*mix(.05,1.5,vM)+m*pow(s,8.)*.16);
  c*=mix(.55,1.,smoothstep(.02,.20,nv));c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
  #include <colorspace_fragment>
  }`});
function geoBotte(cr=true){
  const L=[],b=(w,h,d,c,p,r)=>L.push([new T3.BoxGeometry(w,h,d),c,M4(p,r)]),s=new T3.SphereGeometry(1,10,8);
  b(.094,.022,.29,0x14181b,[0,.011,0]);L.push([s,0xd4581c,M4([0,.055,-.085],[0,0,0],[.049,.046,.066])],[s,0xd4581c,M4([0,.07,.04],[0,0,0],[.05,.066,.1])],[new T3.CylinderGeometry(.057,.052,.10,14),0x22292f,M4([0,.120,.050],[-.12,0,0])],[new T3.TorusGeometry(.0565,.0065,6,16),0x14181b,M4([0,.168,.044],[Math.PI/2-.12,0,0])]);
  if(!cr)return fusion(L);b(.1,.012,.2,0x9aa6ae,[0,-.006,-.02]);const c=new T3.ConeGeometry(.007,.042,5);
  for(const x of[-.036,.036]){for(const z of[-.09,-.02,.06,.12])L.push([c,0xb4bfc6,M4([x,-.03,z],[Math.PI,0,0])]);L.push([c,0xc3ced5,M4([x*.6,-.004,-.162],[-Math.PI/2-.2,0,0],[1.1,1.35,1.1])])}
  return fusion(L)}

/* ----- Éclats, étincelles, poudre ----- */
const Eclats={L:[],
  faire(sc){this.m=new T3.InstancedMesh(fusion([[new T3.TetrahedronGeometry(1),0xbfe6f0]]),matDecor({brille:true}),90);this.m.frustumCulled=false;this.m.count=0;sc.add(this.m);this.m2=new T3.InstancedMesh(fusion([[new T3.DodecahedronGeometry(1),0x54483f]]),matDecor(),90);this.m2.frustumCulled=false;this.m2.count=0;sc.add(this.m2);
    const N=this.N=360,g=new T3.BufferGeometry();this.pp=new T3.Float32BufferAttribute(N*3,3);this.pa=new T3.Float32BufferAttribute(N*4,4);g.setAttribute('position',this.pp);g.setAttribute('aC',this.pa);this.P=[];
    this.pt=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:800}},vertexShader:`attribute vec4 aC;uniform float uH;varying vec4 vC;void main(){vC=aC;vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float s=fract(aC.a)*.1+.004;vC.a=floor(aC.a)/20.;gl_PointSize=clamp(uH*s/max(-p.z,.08),1.,90.);}`,
      fragmentShader:`varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC.rgb,vC.a*smoothstep(1.,.25,d));
      #include <colorspace_fragment>
      }`}));this.pt.frustumCulled=false;this.pt.renderOrder=20;sc.add(this.pt);this.neige=[...Array(130)].map(()=>({o:V(rnd(-4,4),rnd(-3,3),rnd(-4,4)),s:rnd(.3,1)}));this.mt=new T3.Matrix4();this.v=V()},
  glace(p,n,k,f=1){for(let i=0;i<k;i++){if(this.L.length>=88)this.L.shift();const s=rnd(.004,.012)*f*(Math.random()<.2?2.1:1);this.L.push({p:p.clone(),v:V(rnd(-1.1,1.1)*f+n.x,rnd(-.4,1.7)*f,n.z*rnd(.5,1.7)*f),s:V(s*rnd(.7,1.8),s*rnd(.7,1.8),s*.6),r:new T3.Euler(rnd(6),rnd(6),0),w:rnd(-9,9),t:rnd(1.4,2.6)})}},
  pierre(p,n,k,f=1){for(let i=0;i<k;i++){if(this.L.length>=88)this.L.shift();const s=rnd(.006,.017)*f;this.L.push({roc:1,p:p.clone(),v:V(rnd(-.7,.7)+n.x,rnd(-.5,.9),n.z*rnd(.4,1.4)),s:V(s*rnd(.7,1.6),s*rnd(.7,1.3),s),r:new T3.Euler(rnd(6),rnd(6),0),w:rnd(-8,8),t:rnd(1.8,2.8)})}},
  plaque(p,n,r){for(let i=0;i<9;i++){const a=i/9*6.28+rnd(.5),q=p.clone().add(V(Math.cos(a)*r*.55,Math.sin(a)*r*.55,.02));if(this.L.length>=88)this.L.shift();this.L.push({p:q,v:V(Math.cos(a)*.35,rnd(-.2,.5),rnd(.4,1.1)),s:V(r*rnd(.2,.4),r*rnd(.2,.4),.012),r:new T3.Euler(0,0,a),w:rnd(-4,4),t:3})}this.glace(p,n,18,1.25)},
  feu(p,n,k=16){for(let i=0;i<k;i++)this.pt1(p,V(rnd(-1.8,1.8),rnd(-1,2.2),n.z*rnd(.4,2.2)),rnd(.18,.4),.0045,[3,1.5,.4],1,5)},
  poudre(p,k,e=.05,v=.5,t=.8,a=.5){for(let i=0;i<k;i++)this.pt1(V(p.x+rnd(-e,e),p.y+rnd(-e,e),p.z+rnd(e)),V(rnd(-v,v),rnd(-v*.5,v),rnd(v)),t*rnd(.6,1.3),rnd(.015,.05),[.85,.92,1],a,.8)},
  pt1(p,v,t,s,c,a,g){if(this.P.length>=this.N-131)this.P.shift();this.P.push({p:p.clone(),v,t,T:t,s,c,a,g})},
  maj(dt,tete){let k=0,kr=0;const m=this.mt,q=Decor.q||(Decor.q=Q());
    for(let i=this.L.length-1;i>=0;i--){const e=this.L[i];e.t-=dt;if(e.t<0){this.L.splice(i,1);continue}e.v.y-=9*dt;e.p.addScaledVector(e.v,dt);e.r.x+=e.w*dt;e.r.y+=e.w*.7*dt;const z=F(e.p.x,e.p.y);if(e.p.z<z&&Math.abs(e.p.x)<3){e.p.z=z;e.v.z=Math.abs(e.v.z)*.35+.15;e.v.x*=.7}if(e.p.y<.02){e.p.y=.02;e.v.set(0,0,0);e.w=0;e.t=Math.min(e.t,.6)}m.compose(e.p,q.setFromEuler(e.r),e.s);e.roc?this.m2.setMatrixAt(kr++,m):this.m.setMatrixAt(k++,m)}
    this.m2.count=kr;this.m2.instanceMatrix.needsUpdate=true;
    this.m.count=k;this.m.instanceMatrix.needsUpdate=true;
    let n=0;const w=(x,y,z,c,al,s)=>{this.pp.setXYZ(n,x,y,z);this.pa.setXYZW(n++,c[0],c[1],c[2],Math.round(clamp(al)*20)+clamp((s-.004)/.1,0,.98))};
    for(let i=this.P.length-1;i>=0;i--){const e=this.P[i];e.t-=dt;if(e.t<0){this.P.splice(i,1);continue}e.v.y-=e.g*dt;e.v.multiplyScalar(1-dt*(e.g>2?.5:2));e.p.addScaledVector(e.v,dt);w(e.p.x,e.p.y,e.p.z,e.c,e.a*Math.min(1,e.t/e.T*1.6),e.s)}
    /* flocons autour de la tête */
    const wrap=(a,l)=>((a%l)+l)%l-l/2,raf=Jeu.rafale+Meteo.raf*.7,dd=clos()?0:1;for(const f of this.neige){f.o.x+=dt*(.35+.3*Math.sin(now*.6+f.s*9)+raf*2.2)*f.s;f.o.y-=dt*(.32+raf*2.4)*(.5+f.s);const x=tete.x+wrap(f.o.x-tete.x,8),y=tete.y+wrap(f.o.y-tete.y,6),z=tete.z+wrap(f.o.z-tete.z,8);const d=Math.hypot(x-tete.x,y-tete.y,z-tete.z);w(x,y,z,[.9,.95,1],ss(.35,.9,d)*ss(4,2.4,d)*.75*dd,.004+.007*f.s)}
    this.pt.geometry.setDrawRange(0,n);this.pp.needsUpdate=this.pa.needsUpdate=true}};

/* ----- Traces des coups dans la glace ----- */
const Traces={faire(sc){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,3,32,32,31);r.addColorStop(0,'rgba(214,238,247,.55)');r.addColorStop(.45,'rgba(214,238,247,.28)');r.addColorStop(1,'rgba(214,238,247,0)');g.fillStyle=r;g.fillRect(0,0,64,64);g.lineCap='round';for(let i=0;i<9;i++){g.strokeStyle=`rgba(236,250,255,${rnd(.3,.75)})`;g.lineWidth=rnd(.5,1.3);const a=rnd(6.28),d=rnd(12,30);g.beginPath();g.moveTo(32+Math.cos(a)*4,32+Math.sin(a)*4);g.lineTo(32+Math.cos(a+.15)*d,32+Math.sin(a+.15)*d);g.stroke()}g.fillStyle='rgba(3,24,38,.92)';g.beginPath();g.ellipse(32,32,2.6,8,0,0,6.3);g.fill();
    const t=new T3.CanvasTexture(s);t.colorSpace=T3.SRGBColorSpace;this.m=new T3.InstancedMesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),90);this.m.count=0;this.m.frustumCulled=false;this.m.renderOrder=8;sc.add(this.m);this.k=0},
  une(p,n,s){const i=this.k++%90;this.m.count=Math.min(90,this.k);const q=Q().setFromUnitVectors(V(0,0,1),n);this.m.setMatrixAt(i,new T3.Matrix4().compose(p.clone().addScaledVector(n,.006),q,V(s*.7,s*1.25,1)));this.m.instanceMatrix.needsUpdate=true},
  vide(){this.k=0;this.m.count=0}};
