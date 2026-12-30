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
  /* rochers de chaque côté : mêmes blocs taillés que la falaise */
  {const nx=210,ny=96,P=[],C=[],I=[],R=(x,y)=>{const a=Math.abs(x),w=x+.4*(n2(x*.5+9,y*.4)-.5),v=y+.5*(n2(x*.35,y*.5+4)-.5);
      let z=-.32-y*.03+facettes(w,v,2.1,1.35,90,.8)+facettes(w+3+v*.3,v,.8,.6,140,.2);z-=1.25*(1-ss(1.9,3.4,a));z+=ss(4,13,a)*2.6;const top=10.35+fb(x*.4,2,3)*1.9+ss(5,14,a)*3.4;if(y>top)z-=(y-top)*2.2;return z};Decor.roc=R;
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*15,y=-.8+j/ny*15.6;P.push(x,y,R(x,y));falaise.teinte(x,y,c);C.push(c.r,c.g,c.b)}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;if(Math.abs((i+.5)/nx*2-1)*15<1.3)continue;I.push(a,b,d,b,e,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new T3.Mesh(g,Decor.mat=matRoche());m.frustumCulled=false;sc.add(m)}
  /* replat du sommet */
  {const n=34,P=[],C=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n*2-1)*9,z=-1.15-j/n*8;P.push(x,HAUT+.62+(fb(x*.6,z*.6,3)-.5)*.3+ss(-3.5,-9,z)*3.6+ss(2.6,8,Math.abs(x))*1.5-ss(-2.1,-1.15,z)*.42,z);C.push(.84,.9,.96)}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;I.push(a,b,d,b,e,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();sc.add(new T3.Mesh(g,matDecor()))}
  /* mélèzes et arolles */
  {const L=[[new T3.CylinderGeometry(.09,.17,1.3,5),0x3a2a22,M4([0,.6,0])]];for(let k=0;k<5;k++){const r=1.25-k*.23,y=1.25+k*.82;L.push([new T3.ConeGeometry(r,1.35,7),0x1c3a35,M4([0,y,0],[.05*k,k,0])]);L.push([new T3.ConeGeometry(r*.82,.62,7),0xdfeaf5,M4([0,y+.42,0],[.05*k,k,0])])}
   const N=130,m=new T3.InstancedMesh(fusion(L),matDecor(),N);m.frustumCulled=false;let k=0,t=0;const q=Q();
   while(k<N&&t++<4000){const a=(h2(t,1)*2-1)*1.75,r=11+110*h2(t,2)**1.3,x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.abs(x)<4+z*.16&&h2(t,5)<.93)continue;const s=.75+h2(t,3)*.95;m.setMatrixAt(k++,new T3.Matrix4().compose(V(x,terrain(x,z)-.15,z),q.setFromAxisAngle(V(0,1,0),h2(t,4)*6),V(s,s*(.9+.4*h2(t,6)),s)))}m.count=k;sc.add(m)}
  /* stalactites : on n'y grimpe pas, mais elles tombent. Chacune pend sous un vrai surplomb, racine noyée dans la paroi */
  {const mur0=(x,y)=>Math.max(Decor.roc(x,y),Math.abs(x)<2.85?F(x,y):-9),levre=(x,y0,y1)=>{let b=y0,bs=-9;for(let y=y0;y<=y1;y+=.07){const s=mur0(x,y)-Math.max(mur0(x,y-.22),mur0(x,y-.45));if(s>bs){bs=s;b=y}}return b};
   /* fuseau : une coulée qui naît dans la paroi, gonfle, puis s'effile en pointe */
   const fuseau=(n,gr,h=.42)=>{const p=[];for(let i=0;i<=11;i++){const u=i/11,y=lerp(-1,h,u),r=y<0?Math.pow(Math.max(0,1+y),.8)*(1+.13*Math.sin(y*17+gr*9)):Math.pow(Math.max(0,1-y/h),.6);p.push(new T3.Vector2(Math.max(.012,r),y))}const g=new T3.LatheGeometry(p,n);g.computeVertexNormals();return g};
   const teinter=(g,h=.42)=>{const n=g.attributes.position.count,y=g.attributes.position,k=new Float32Array(n*3),a=new T3.Color(0x5fb0cc),b=new T3.Color(0xb7e4ef);for(let i=0;i<n;i++){c.copy(a).lerp(b,ss(h,-.8,y.getY(i)));k.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T3.BufferAttribute(k,3));return g};
   const g=teinter(fuseau(8,1)),N=46,m=new T3.InstancedMesh(g,matDecor({brille:true}),N);m.frustumCulled=false;const q=Q();
   for(let k=0;k<N;k++){const s=k%2?1:-1,x=s*(2.15+h2(k,1)*2.4),y0=3.1+Math.floor(h2(k,2)*3)*2.3+h2(k,3)*.3,y=levre(x,y0,y0+1.1),l=.3+h2(k,4)*.95,r=.035+l*.045;m.setMatrixAt(k,new T3.Matrix4().compose(V(x,y,mur0(x,y)-r*.25),q,V(r,l,r)))}sc.add(Decor.stalac=m);
   /* le gros glaçon : une draperie de cinq coulées soudées à la cascade, qui finit par lâcher */
   const gx=1.75,gy=levre(gx,8.5,9.3),gz=mur0(gx,gy),D=[];for(const[dx,l,r,dy]of[[0,2.1,.15,0],[.19,1.45,.11,.05],[-.17,1.15,.1,.02],[.33,.8,.075,.1],[-.31,.7,.07,.09]]){const f=teinter(fuseau(9,dx*3+2,.34),.34);f.scale(r,l,r*.95);f.translate(dx,dy,mur0(gx+dx,gy+dy)-gz-r*.15);D.push(f)}
   const n0=D.reduce((s,f)=>s+f.attributes.position.count,0),gf=new T3.BufferGeometry(),I=[];for(const at of['position','normal','color']){const B=new Float32Array(n0*3);let o=0;for(const f of D){B.set(f.attributes[at].array,o);o+=f.attributes[at].array.length}gf.setAttribute(at,new T3.BufferAttribute(B,3))}{let o=0;for(const f of D){for(const i of f.index.array)I.push(i+o);o+=f.attributes.position.count}}gf.setIndex(I);
   const G=Decor.glacon=new T3.Mesh(gf,matDecor({brille:true}));G.home=V(gx,gy,gz);G.position.copy(G.home);sc.add(G)}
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
