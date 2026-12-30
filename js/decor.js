/* ===================== Décor : rochers de côté, sommet, arolles, stalactites, ciel (la vallée est dans vide.js) ===================== */
const Decor={};
Decor.faire=function(sc){
  const c=new T3.Color(),v=V();
  /* rochers de chaque côté : mêmes blocs taillés que la falaise */
  {const nx=210,ny=96,P=[],C=[],I=[],R=(x,y)=>{const a=Math.abs(x),w=x+.4*(n2(x*.5+9,y*.4)-.5),v=y+.5*(n2(x*.35,y*.5+4)-.5);
      let z=-.32-y*.03+facettes(w,v,2.1,1.35,90,.8)+facettes(w+3+v*.3,v,.8,.6,140,.2);z-=1.25*(1-ss(1.9,3.4,a));z+=ss(4,13,a)*2.6;const top=10.35+fb(x*.4,2,3)*1.9+ss(5,14,a)*3.4;if(y>top)z-=(y-top)*2.2;return z};Decor.roc=R;
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*15,y=-.8+j/ny*15.6;P.push(x,y,R(x,y));falaise.teinte(x,y,c);C.push(c.r,c.g,c.b)}
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;if(Math.abs((i+.5)/nx*2-1)*15<1.3)continue;I.push(a,b,d,b,e,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const m=new T3.Mesh(g,Decor.mat=matRoche());m.frustumCulled=false;sc.add(Decor.cotes=m);Vide.faire(sc)}
  /* replat du sommet */
  {const n=34,P=[],C=[],I=[];for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=(i/n*2-1)*9,z=-1.15-j/n*8;P.push(x,HAUT+.62+(fb(x*.6,z*.6,3)-.5)*.3+ss(-3.5,-9,z)*3.6+ss(2.6,8,Math.abs(x))*1.5-ss(-2.1,-1.15,z)*.42,z);C.push(.84,.9,.96)}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;I.push(a,b,d,b,e,d)}
   const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();sc.add(Decor.replat=new T3.Mesh(g,matDecor()))}
  /* mélèzes et arolles */
  {const L=[[new T3.CylinderGeometry(.09,.17,1.3,5),0x3a2a22,M4([0,.6,0])]];for(let k=0;k<5;k++){const r=1.25-k*.23,y=1.25+k*.82;L.push([new T3.ConeGeometry(r,1.35,7),0x1c3a35,M4([0,y,0],[.05*k,k,0])]);L.push([new T3.ConeGeometry(r*.82,.62,7),0xdfeaf5,M4([0,y+.42,0],[.05*k,k,0])])}
   const A=[[-9.6,4.4,.8],[-12.2,5,1],[-7.6,5.7,.55],[10.4,4.7,.9],[12.6,5,.7],[8,6.1,.5]],m=new T3.InstancedMesh(fusion(L),matDecor(),A.length);m.frustumCulled=false;A.forEach(([x,z,s],i)=>m.setMatrixAt(i,new T3.Matrix4().compose(V(x,terrain(x,z)-.12,z),Q().setFromAxisAngle(V(0,1,0),i*1.7),V(s,s*1.1,s))));Decor.camp=new T3.Group();Decor.camp.add(m);sc.add(Decor.camp)}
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
    fragmentShader:GL+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=cielB(d);float s=max(dot(d,uS),0.);c+=soleil()*(pow(s,900.)*3.+pow(s,60.)*.35)*mix(.35,1.,uJ)*(1.-uO);
      float n=texture2D(uN,vec2(atan(d.x,d.z)*.5,d.y*1.7)+.1).r;c=mix(c,mix(vec3(.62,.32,.36),vec3(1.25,.86,.66),uJ),smoothstep(.55,.82,n)*smoothstep(.02,.1,d.y)*smoothstep(.42,.12,d.y)*.55*(1.-uO));
      vec3 e=d*95.,i=floor(e),j=fract(e)-.5;float h=fract(sin(dot(i,vec3(12.99,78.23,37.72)))*43758.5);c+=vec3(.8,.9,1.)*step(.985,h)*smoothstep(.22,.05,length(j))*(1.-uJ)*(1.-uJ)*smoothstep(.12,.5,d.y)*fract(h*913.)*1.2*(1.-max(uO,uK));
      /* le front : une muraille de nuages noirs qui monte derrière le Cervin, puis couvre tout */
      if(uK>.001){float az=dot(normalize(d.xz+.0001),uC.xz),a=atan(d.x,d.z);float g=texture2D(uN,vec2(a*.33-uT*.0016,d.y*.75+uT*.0009)).r,h2=texture2D(uN,vec2(a*.95+uT*.0022,d.y*2.1)).r,h3=texture2D(uN,vec2(a*2.6,d.y*5.2-uT*.003)).r;
        float q=g*.62+h2*.28+h3*.1,cime=mix(-.12,1.5,uK)*(.36+.64*smoothstep(-.9,.95,az))+(q-.5)*(.34+.3*uK);float e=cime-d.y,m=smoothstep(0.,.018,e);
        vec3 k=mix(vec3(.030,.038,.062),vec3(.115,.135,.19),smoothstep(.40,.46,q)*.55+smoothstep(.56,.61,q)*.45);k=mix(k,vec3(.24,.26,.33),smoothstep(.10,.0,e)*smoothstep(.42,.6,h2)*.8);k+=mix(vec3(.30,.10,.06),vec3(.55,.32,.20),uJ)*smoothstep(.055,.0,e)*(.35+.65*s)*(1.-uK*.6);
        k*=.5+.75*uJ;c=mix(c,mix(k,c,uO*.7),m*(1.-uO*.92));}
      gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`}));m.renderOrder=5;m.frustumCulled=false;sc.add(m)}
};
