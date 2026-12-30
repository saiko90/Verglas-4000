/* ===================== Décor : combe, Cervin au loin, rochers, mélèzes, ciel ===================== */
const Decor={};
/* sol : neige sous la cascade, pente vers la vallée, puis la chaîne d'en face avec le Cervin */
const CERV={x:-330,z:760,h:640};
function cervin(x,z){ /* pyramide à quatre arêtes, un peu penchée au sommet */
  const dx=x-CERV.x,dz=z-CERV.z,r=Math.hypot(dx,dz),t=Math.atan2(dx,dz)+.35;
  const ar=1+.2*Math.cos(4*t)+.07*Math.cos(2*t+1),d=r*ar/262;let h=1-Math.pow(d,.86)*.93;if(d>1)h=.07*Math.exp(-(d-1)*2);
  return Math.max(0,h)}
function terrain(x,z){
  const r=Math.hypot(x,z);
  const pente=-.22*Math.max(0,z-3.2)-.0016*Math.max(0,z-20)**2;
  let y=Math.max(pente,-165)+(fb(x*.03+4,z*.03,4)-.5)*ss(6,60,r)*26+(n2(x*.7,z*.7)-.5)*.16*ss(1.5,5,r);
  const c=ss(330,700,r);if(c>0){const ri=1-Math.abs(2*fb(x*.0042+9,z*.0042+2,5)-1);y+=c*(ri*ri*165+fb(x*.02,z*.02,3)*40)}
  const m=cervin(x,z);if(m>0){const y2=-120+m*CERV.h+(fb(x*.03,z*.03,4)-.5)*70*(1-m*.7);y=lerp(y,Math.max(y,y2),ss(0,.1,m))}
  return y}
Decor.faire=function(sc){
  const c=new T3.Color(),v=V();
  /* terrain polaire : fin près des pieds, large au loin */
  {const na=210,nr=96,P=[],C=[],I=[],A=2.5;
   for(let j=0;j<=nr;j++){const r=.25*Math.pow(4200,Math.pow(j/nr,.93));for(let i=0;i<=na;i++){const a=(i/na*2-1)*A,x=Math.sin(a)*r,z=Math.cos(a)*r+.2;P.push(x,j===0?-.02:terrain(x,z),z)}}
   for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,d=a+na+1,e=d+1;I.push(a,d,b,b,d,e)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;
   for(let k=0;k<P.length/3;k++){const x=P[k*3],y=P[k*3+1],z=P[k*3+2],r=Math.hypot(x,z),ny=n.getY(k),q=fb(x*.02,z*.02,3);
     const cm=cervin(x,z),roc=Math.max(ss(.80,.62,ny+(q-.5)*.22),ss(.12,.3,cm)*ss(.62,.4,ny+(fb(x*.045,z*.045+y*.02,3)-.5)*.75))*ss(120,300,r),foret=ss(-40,-95,y+(q-.5)*70)*ss(60,170,r)*(1-roc);
     c.setRGB(.80,.87,.95);c.lerp(new T3.Color(.17,.155,.17),roc*.94);c.lerp(new T3.Color(.045,.085,.085),foret*.85);C.push(c.r,c.g,c.b)}
   g.setAttribute('color',new T3.Float32BufferAttribute(C,3));
   const pres=g.clone(),cut=54*na*6;pres.setIndex(I.slice(0,cut));g.setIndex(I.slice(cut));
   const a=new T3.Mesh(pres,matDecor()),b=new T3.Mesh(g,matDecor({loin:true,brume:.00062}));a.frustumCulled=b.frustumCulled=false;sc.add(a,b)}
  /* rochers de chaque côté de la cascade */
  {const nx=120,ny=64,P=[],C=[],I=[],R=(x,y)=>{const a=Math.abs(x),s=Math.floor((y+n2(x*.5,3)*1.6)/1.15),k=(y+n2(x*.5,3)*1.6)/1.15-s;
      let z=.1-y*.05+(fb(x*.5+s*3.7,y*.5,4)-.5)*1.7+(h2(s,Math.floor(x*.55+s*.37))-.5)*.55-.28*k;z-=1.25*(1-ss(1.9,3.4,a));z+=ss(4,13,a)*2.6;const top=10.35+fb(x*.4,2,3)*1.9+ss(5,14,a)*3.4;if(y>top)z-=(y-top)*2.4;return z};
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*15,y=-.8+j/ny*15.6;P.push(x,y,R(x,y))}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;I.push(a,b,d,b,e,d)}
   let g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal;
   for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);const q=fb(v.x*1.3,v.y*1.3,3),s=ss(.28,.52,n.getY(k)+(q-.5)*.3);c.setRGB(.115,.098,.098);c.lerp(new T3.Color(.215,.165,.125),ss(.45,.7,q));c.lerp(new T3.Color(.30,.17,.07),ss(.7,.82,n2(v.x*2.2,v.y*2.2+40))*.5);c.lerp(new T3.Color(.82,.88,.95),s);C.push(c.r,c.g,c.b)}
   g.setAttribute('color',new T3.Float32BufferAttribute(C,3));const m=new T3.Mesh(g,matDecor());m.frustumCulled=false;sc.add(m)}
  /* replat du sommet */
  {const n=34,P=[],C=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n*2-1)*9,z=-1.15-j/n*8;P.push(x,HAUT+.62+(fb(x*.6,z*.6,3)-.5)*.3+ss(-3.5,-9,z)*3.6+ss(2.6,8,Math.abs(x))*1.5-ss(-2.1,-1.15,z)*.42,z);C.push(.84,.9,.96)}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;I.push(a,b,d,b,e,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();sc.add(new T3.Mesh(g,matDecor()))}
  /* mélèzes et arolles */
  {const L=[[new T3.CylinderGeometry(.09,.17,1.3,5),0x3a2a22,M4([0,.6,0])]];for(let k=0;k<5;k++){const r=1.25-k*.23,y=1.25+k*.82;L.push([new T3.ConeGeometry(r,1.35,7),0x1c3a35,M4([0,y,0],[.05*k,k,0])]);L.push([new T3.ConeGeometry(r*.82,.62,7),0xdfeaf5,M4([0,y+.42,0],[.05*k,k,0])])}
   const N=130,m=new T3.InstancedMesh(fusion(L),matDecor(),N);m.frustumCulled=false;let k=0,t=0;const q=Q();
   while(k<N&&t++<4000){const a=(h2(t,1)*2-1)*1.75,r=11+110*h2(t,2)**1.3,x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.abs(x)<4+z*.16&&h2(t,5)<.93)continue;const s=.75+h2(t,3)*.95;m.setMatrixAt(k++,new T3.Matrix4().compose(V(x,terrain(x,z)-.15,z),q.setFromAxisAngle(V(0,1,0),h2(t,4)*6),V(s,s*(.9+.4*h2(t,6)),s)))}m.count=k;sc.add(m)}
  /* stalactites : on n'y grimpe pas, mais elles tombent */
  {const g0=new T3.ConeGeometry(1,1,7,3);g0.rotateX(Math.PI);g0.translate(0,-.5,0);const g=fusion([[g0,0x9fd2e2]]),N=46,m=new T3.InstancedMesh(g,matDecor({brille:true}),N);m.frustumCulled=false;const q=Q();
   for(let k=0;k<N;k++){const s=k%2?1:-1,x=s*(2.15+h2(k,1)*2.4),y=3.4+Math.floor(h2(k,2)*3)*2.3+h2(k,3)*.5,l=.35+h2(k,4)*1.1;m.setMatrixAt(k,new T3.Matrix4().compose(V(x,y,-.25-h2(k,5)*.3+(Math.abs(x)>3?.35:0)),q,V(.045+l*.05,l,.045+l*.05)))}sc.add(m);
   const G=Decor.glacon=new T3.Mesh(fusion([[g0,0xa9dbe8,M4([0,0,0],[0,0,0],[.17,2.1,.17])],[g0,0x8cc6d8,M4([.2,.05,.03],[0,0,0],[.11,1.4,.11])],[g0,0xb9e4ee,M4([-.19,.02,.05],[0,0,0],[.09,1.1,.09])]]),matDecor({brille:true}));G.home=V(1.75,9.1,.12);G.position.copy(G.home);sc.add(G)}
  /* ciel */
  {const m=new T3.Mesh(new T3.SphereGeometry(1700,28,18),new T3.ShaderMaterial({uniforms:U,side:T3.BackSide,depthWrite:false,
    vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
    fragmentShader:GL+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=cielB(d);float s=max(dot(d,uS),0.);c+=soleil()*(pow(s,900.)*3.+pow(s,60.)*.35)*mix(.35,1.,uJ);
      float n=texture2D(uN,vec2(atan(d.x,d.z)*.5,d.y*1.7)+.1).r;c=mix(c,mix(vec3(.62,.32,.36),vec3(1.25,.86,.66),uJ),smoothstep(.55,.82,n)*smoothstep(.02,.1,d.y)*smoothstep(.42,.12,d.y)*.55);
      vec3 e=d*95.,i=floor(e),j=fract(e)-.5;float h=fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.5);c+=vec3(.8,.9,1.)*step(.985,h)*smoothstep(.22,.05,length(j))*(1.-uJ)*(1.-uJ)*smoothstep(.12,.5,d.y)*fract(h*913.)*1.2;
      gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`}));m.renderOrder=5;m.frustumCulled=false;sc.add(m)}
};
