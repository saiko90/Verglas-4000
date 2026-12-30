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
function geoPiolet(tint){
  const L=[],tube=(pts,r,c,n=14)=>L.push([new T3.TubeGeometry(new T3.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,7),c]);
  tube([[0,-.06,0],[0,.05,.002],[0,.2,-.018],[0,.34,-.006],[0,.425,-.038]],.0125,0x20262c);
  tube([[0,-.062,0],[0,.05,.002],[0,.075,-.001]],.0168,0x11161a,6);tube([[0,.12,-.008],[0,.17,-.015]],.0162,0x11161a,4);
  tube([[0,.21,-.0185],[0,.3,-.012]],.0133,tint,6);
  L.push([new T3.BoxGeometry(.03,.018,.05),tint,M4([0,-.066,-.012])],[new T3.BoxGeometry(.02,.014,.03),tint,M4([0,.095,-.022],[.35,0,0])]);
  L.push([new T3.BoxGeometry(.03,.044,.066),0x8b969e,M4([0,.434,-.036],[-.1,0,0])],[new T3.BoxGeometry(.026,.03,.045),0x9aa6ae,M4([0,.436,.018])],[new T3.CylinderGeometry(.017,.019,.022,9),0xb4bfc6,M4([0,.436,.045],[Math.PI/2,0,0])]);
  const sh=new T3.Shape(),haut=[[.04,.452],[.085,.459],[.13,.452],[.165,.432],[.192,.398]];sh.moveTo(.03,.418);for(const p of haut)sh.lineTo(...p);
  for(let i=0;i<=9;i++){const k=i/9,f=lerp(.184,.06,k),y=.405+.026*Math.sin(k*2.2)-.006*k;sh.lineTo(f,y+.0045);sh.lineTo(f-.007,y-.0035)}sh.closePath();
  const e=new T3.ExtrudeGeometry(sh,{depth:.0056,bevelEnabled:true,bevelSize:.0008,bevelThickness:.0008,bevelSegments:1});e.translate(0,0,-.0028);e.rotateY(Math.PI/2);L.push([e,0xc3ced5]);
  return fusion(L)}
function geoGant(tint){
  const s=new T3.SphereGeometry(1,10,8),L=[[s,0x23303a,M4([.012,0,.012],[0,0,0],[.034,.047,.042])]];
  for(let j=0;j<4;j++){const y=.034-j*.0225;L.push([s,0x2b3a45,M4([.006,y,-.022],[0,0,0],[.029,.0128,.021])],[s,0x1b262e,M4([-.02,y,-.004],[0,0,0],[.014,.0122,.021])])}
  L.push([s,0x2b3a45,M4([-.016,.044,.004],[0,0,.6],[.013,.026,.016])],[s,tint,M4([.034,.006,.008],[0,0,0],[.012,.03,.03])]);
  L.push([new T3.CylinderGeometry(.044,.041,.05,12),tint,M4([.008,-.004,.066],[Math.PI/2,0,0])]);
  return fusion(L)}
/* avant-bras : part du poignet vers le coude (+Z), il suit le bras */
function geoManche(){const c=(a,b,h,z,k)=>[new T3.CylinderGeometry(a,b,h,12,1,true),k,M4([0,0,z],[Math.PI/2,0,0])];return fusion([c(.05,.043,.09,.045,0x33505f),c(.06,.05,.19,.185,0x2f4a58),[new T3.SphereGeometry(.06,12,8),0x2f4a58,M4([0,0,.28],[0,0,0],[1,1,1.1])],[new T3.TorusGeometry(.0505,.004,6,14),0xe8edf0,M4([0,0,.088])]])}
function geoBotte(cr=true){
  const L=[],b=(w,h,d,c,p,r)=>L.push([new T3.BoxGeometry(w,h,d),c,M4(p,r)]),s=new T3.SphereGeometry(1,10,8);
  b(.094,.022,.29,0x14181b,[0,.011,0]);L.push([s,0xd4581c,M4([0,.055,-.085],[0,0,0],[.049,.046,.066])],[s,0xd4581c,M4([0,.07,.04],[0,0,0],[.05,.066,.1])],[new T3.CylinderGeometry(.056,.05,.15,10),0x22292f,M4([0,.15,.055],[-.12,0,0])],[new T3.CylinderGeometry(.072,.058,.2,10),0x2f4c5b,M4([0,.31,.075],[-.12,0,0])]);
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
    const wrap=(a,l)=>((a%l)+l)%l-l/2,raf=Jeu.rafale+Meteo.raf*.7,dd=Jeu.etat==='tente'?0:1;for(const f of this.neige){f.o.x+=dt*(.35+.3*Math.sin(now*.6+f.s*9)+raf*2.2)*f.s;f.o.y-=dt*(.32+raf*2.4)*(.5+f.s);const x=tete.x+wrap(f.o.x-tete.x,8),y=tete.y+wrap(f.o.y-tete.y,6),z=tete.z+wrap(f.o.z-tete.z,8);const d=Math.hypot(x-tete.x,y-tete.y,z-tete.z);w(x,y,z,[.9,.95,1],ss(.35,.9,d)*ss(4,2.4,d)*.75*dd,.004+.007*f.s)}
    this.pt.geometry.setDrawRange(0,n);this.pp.needsUpdate=this.pa.needsUpdate=true}};

/* ----- Traces des coups dans la glace ----- */
const Traces={faire(sc){const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),r=g.createRadialGradient(32,32,3,32,32,31);r.addColorStop(0,'rgba(214,238,247,.55)');r.addColorStop(.45,'rgba(214,238,247,.28)');r.addColorStop(1,'rgba(214,238,247,0)');g.fillStyle=r;g.fillRect(0,0,64,64);g.lineCap='round';for(let i=0;i<9;i++){g.strokeStyle=`rgba(236,250,255,${rnd(.3,.75)})`;g.lineWidth=rnd(.5,1.3);const a=rnd(6.28),d=rnd(12,30);g.beginPath();g.moveTo(32+Math.cos(a)*4,32+Math.sin(a)*4);g.lineTo(32+Math.cos(a+.15)*d,32+Math.sin(a+.15)*d);g.stroke()}g.fillStyle='rgba(3,24,38,.92)';g.beginPath();g.ellipse(32,32,2.6,8,0,0,6.3);g.fill();
    const t=new T3.CanvasTexture(s);t.colorSpace=T3.SRGBColorSpace;this.m=new T3.InstancedMesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),90);this.m.count=0;this.m.frustumCulled=false;this.m.renderOrder=8;sc.add(this.m);this.k=0},
  une(p,n,s){const i=this.k++%90;this.m.count=Math.min(90,this.k);const q=Q().setFromUnitVectors(V(0,0,1),n);this.m.setMatrixAt(i,new T3.Matrix4().compose(p.clone().addScaledVector(n,.006),q,V(s*.7,s*1.25,1)));this.m.instanceMatrix.needsUpdate=true},
  vide(){this.k=0;this.m.count=0}};
