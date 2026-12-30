/* ===================== Le vide =====================
   Les deux murs partent d'une terrasse de neige au bord d'un à-pic de deux cents mètres :
   large sous la cascade, réduite à une vire étroite sous la falaise. Tout en bas, la forêt, un lac gelé et un hameau donnent l'échelle. */
const FOND=-205,BORD={glace:7.4,roche:2.5},FLANC=15.3,COUPE=-3.15;          /* COUPE : à gauche de cette abscisse, la falaise plonge droit dans le vide */
/* bord de la terrasse, à l'abscisse x : jamais plus court que les rochers des côtés */
const bord=(x,l)=>{const a=Math.abs(x),u=BORD[l]+(l==='roche'?.4:.9)*(n2(x*.42+3,l==='roche'?7:2)*2-1),v=ss(3.6,13,a)*2.9+1.75+.5*n2(x*.8,5),h=clamp(.5+.5*(u-v)/1.4);return lerp(v,u,h)+1.4*h*(1-h)};
const terrain=(x,z)=>(n2(x*.7,z*.7)-.5)*.16*ss(1.5,5,Math.hypot(x,z))+(n2(x*2.1,z*2.1)-.5)*.05*ss(1.2,2.4,Math.hypot(x,z));
/* Le Cervin : quatre arêtes tracées à la main (hauteur, distance à l'axe), faces creusées entre elles, tête penchée */
const CERV={x:-330,z:760,h:650,y:-125,
  A:[[0,470,.12,370,.3,250,.5,162,.7,108,.82,76,.9,54,.96,32,1,5],      /* gauche : longue, avec une épaule */
     [0,480,.15,350,.35,225,.55,135,.72,82,.8,66,.86,44,.94,24,1,5],    /* vers nous */
     [0,520,.12,380,.3,235,.48,150,.62,92,.74,52,.84,27,.93,17,1,4],     /* droite : presque verticale sous la tête */
     [0,460,.3,240,.6,120,.8,62,.92,24,1,2]],
  R(k,u){const L=this.A[k];for(let i=2;i<L.length;i+=2)if(u<=L[i])return lerp(L[i-1],L[i+1],(u-L[i-2])/(L[i]-L[i-2]));return 2},
  faire(){const n=11,m=n*4,K=40,P=[],C=[],I=[],q=Math.atan2(-this.x,-this.z);          /* q : direction du joueur, vue de la montagne */
    for(let j=0;j<=K;j++){const u=Math.pow(j/K,.85),pe=-15*ss(.74,1,u);for(let i=0;i<=m;i++){const k=Math.floor(i/n)%4,f=(i%n)/n,a0=q+Math.PI/2*(1-k)+.38,a1=a0-Math.PI/2,r0=this.R(k,u),r1=this.R((k+1)%4,u),
      x0=Math.sin(a0)*r0,z0=Math.cos(a0)*r0,x1=Math.sin(a1)*r1,z1=Math.cos(a1)*r1,cr=4*f*(1-f),iu=i%m;let x=lerp(x0,x1,f),z=lerp(z0,z1,f);
      const g=(facettes(iu*.55,u*46,3.2,2.6,31,.9)-.4)*30*(1-u*.75)*(.2+cr),am=1-cr*.14+(g+9*cr*Math.sin(iu*2.1+u*9)*(1-u))/Math.max(60,Math.hypot(x,z));const ev=j?am:am*1.4;x*=ev;z*=ev;
      P.push(this.x+x-Math.cos(q)*pe,this.y+this.h*u-cr*6*(1-u)-(j?0:110),this.z+z+Math.sin(q)*pe);
      const cou=n2(iu*.8,u*5),ban=.5+.5*Math.sin(u*52+n2(iu*.3,u*4)*5);C.push(clamp(.68+.2*(cou-.5)-.3*ban*cr*ss(.95,.5,u)-.45*ss(.24,0,u)),0,0)}}
    for(let j=0;j<K;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i,b=a+1,d=a+m+1,e=d+1;I.push(a,d,b,b,d,e)}
    return maille(P,C,I)}};
const LAC={x:46,z:168,r:44},HAMEAU={x:-34,z:178};
const lac=(x,z)=>ss(1.12,.82,Math.hypot((x-LAC.x)*.62,z-LAC.z)/LAC.r+(n2(x*.05,z*.05)-.5)*.35);
function vallee(x,z){
  const r=Math.hypot(x,z);let y=FOND+(fb(x*.013+4,z*.013,4)-.5)*52+ss(85,14,r)*34;
  y=lerp(y,FOND-9+(n2(x*.03,z*.03)-.5)*4,ss(85,25,Math.hypot((x-HAMEAU.x)*.8,z-HAMEAU.z))*.85);
  y=lerp(y,FOND-14,lac(x,z));
  const f=ss(55,300,Math.abs(x)+Math.max(0,-z)*.6)*ss(230,-60,z);if(f>0){const ri=1-Math.abs(2*fb(x*.007+2,z*.007+7,5)-1);y+=f*(ri*ri*300+fb(x*.03,z*.03,3)*60)}
  const c=ss(330,700,r);if(c>0){const ri=1-Math.abs(2*fb(x*.0042+9,z*.0042+2,5)-1);y+=c*(55+ri*ri*175+fb(x*.02,z*.02,3)*42)}
  return y}
const maille=(P,C,I,ex)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));if(ex)g.setAttribute('aE',new T3.Float32BufferAttribute(new Float32Array(P.length/3),1));g.setIndex(I);g.computeVertexNormals();return g};
const Vide={sol:{},
  terrasse(l,mR){const G=new T3.Group(),c=new T3.Color(),ro=l==='roche',nx=ro?84:112,nz=20,P=[],C=[],I=[],xg=ro?COUPE:-FLANC;
    /* neige de la terrasse, qui s'arrondit au bord */
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=ro?lerp(xg,FLANC,Math.pow(i/nx,1.12)):(i/nx*2-1)*FLANC,e=bord(x,l)*(ro?ss(xg-.6,xg+.75,x+.3*n2(x*3,4)):1),v=j/nz,z=lerp(-.8,e,1-Math.pow(1-v,1.5)),d=Math.min(e-z,ro?(x-xg)*1.2+.02:9);P.push(x,terrain(x,z)+.13*Math.exp(-d*1.6)*(.5+n2(x*.9,1))-.2*Math.exp(-d*9),z);C.push(.80,.87,.95)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,d=a+nx+1,e=d+1;I.push(a,d,b,b,d,e)}
    const s=new T3.Mesh(maille(P,C,I),matDecor({neige:true}));s.frustumCulled=false;G.add(s);
    /* la paroi sous nos pieds : une corniche, un creux, puis des ressauts qui s'élargissent jusqu'en bas */
    const L=[],pas=.42;if(ro){for(let x=-FLANC-2;x<xg-.2;x+=pas*1.3)L.push([x,-2.1-.5*n2(x*.6,2),0,1]);for(let z=-1.9;z<bord(xg+.3,l)*.72;z+=pas)L.push([xg+.02+.16*n2(z*1.7,3),z,-1,.15])}else for(let z=-6;z<bord(-FLANC,l);z+=pas*1.6)L.push([-FLANC-.05,z,-1,0]);const n=Math.round((FLANC-xg)/pas);
    for(let i=ro?1:0;i<=n;i++){const x=lerp(xg,FLANC,i/n),k=(bord(x+.3,l)-bord(x-.3,l))/.6,q=Math.hypot(k,1),co=ss(FLANC-1.2,FLANC,Math.abs(x))*Math.sign(x);let a=-k/q+co,b=1/q;const w=Math.hypot(a,b);L.push([x,bord(x,l)*(ro?ss(xg-.6,xg+.75,x+.3*n2(x*3,4)):1),a/w,b/w])}
    for(let z=bord(FLANC,l);z>-6;z-=pas*1.6)L.push([FLANC+.05,z,1,0]);
    const m=L.length,K=46,p=[],k=[],t=[],Y=j=>j===0?-.06:j===1?-.22:j===2?-.55:-.55-(Math.exp((j-2)/(K-2)*3.6)-1)/(Math.exp(3.6)-1)*(-FOND+24);
    for(let j=0;j<=K;j++)L.forEach(([x,z,a,b],i)=>{const y=Y(j),h=-y,s=i*pas;let o=j===0?-.02:j===1?.16:j===2?.1:-.25*ss(.5,3,h)+h*.15+(facettes(s,y,2.6,2.2,91,.9)*1.1-.3)*ss(.4,3,h)+(facettes(s*.22,y*.2,2.6,2.2,17,.9)*7-2)*ss(6,40,h);
      p.push(x+a*o,j===0?terrain(x,z)-.06:y+(h<1?.1*(n2(s*.8,3)-.5):0),z+b*o);if(h<.6&&!(ro&&x<xg-.1))c.setRGB(.8,.87,.95);else falaise.teinte(s*.6,y*.5,c);k.push(c.r,c.g,c.b)});
    for(let j=0;j<K;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1,d=a+m,e=d+1;(i+j)%2?t.push(a,d,b,b,d,e):t.push(a,d,e,a,e,b)}
    const r=new T3.Mesh(maille(p,k,t,true),mR);r.frustumCulled=false;G.add(r);return G},
  faire(sc){const c=new T3.Color(),v=V(),mR=this.mat=matRoche();mR.defines.SOCLE=1;
    for(const l of['glace','roche'])sc.add(this.sol[l]=this.terrasse(l,mR));
    sc.add(this.loin=new T3.Group());sc=this.loin;
    /* fond de vallée, flancs et chaîne d'en face, en un seul maillage polaire */
    {const na=196,nr=80,P=[],C=[],I=[],A=Math.PI;for(let j=0;j<=nr;j++){const r=12*Math.pow(215,Math.pow(j/nr,.96));for(let i=0;i<=na;i++){const a=(i/na*2-1)*A,x=Math.sin(a)*r,z=Math.cos(a)*r+.2;P.push(x,vallee(x,z),z)}}
     const Ar=[];for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,d=a+na+1,e=d+1;(Math.abs(i/na*2-1)<.56?I:Ar).push(a,d,b,b,d,e)}this.devant=I.length;for(const i of Ar)I.push(i);
     const g=this.gv=maille(P,new Float32Array(P.length),I),n=g.attributes.normal,k=g.attributes.color;
     for(let i=0;i<P.length/3;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],ny=n.getY(i),q=fb(x*.02,z*.02,3),la=lac(x,z);
       const roc=ss(.80,.62,ny+(q-.5)*.22),foret=this.foret(x,y,z)*(1-roc);
       k.setXYZ(i,roc,foret,la)}
     const m=new T3.Mesh(g,matDecor({loin:true,vallee:true,brume:.00062})),ce=new T3.Mesh(CERV.faire(),m.material);m.frustumCulled=ce.frustumCulled=false;sc.add(m,ce)}
    /* forêt du fond : mille arbres très simples, de quinze à vingt-cinq mètres */
    {const co=(r,h,y,k)=>{const g=new T3.ConeGeometry(r,h,5,1,true);return[g,k,M4([0,y,0])]},N=1150,m=new T3.InstancedMesh(fusion([co(.17,.84,.46,0x173430),co(.1,.36,.84,0xb9cbdc)]),matDecor({loin:true,brume:.0008}),N);m.frustumCulled=false;const q=Q();let k=0,t=0;
     while(k<N&&t++<20000){const a=(h2(t,1)*2-1)*2.2,r=26+330*Math.pow(h2(t,2),.8),x=Math.sin(a)*r,z=Math.cos(a)*r,y=vallee(x,z);if(this.foret(x,y,z)<h2(t,5)*.9+.08||lac(x,z)>.02)continue;const s=13+h2(t,3)*12;m.setMatrixAt(k++,new T3.Matrix4().compose(v.set(x,y-1,z),q.setFromAxisAngle(V(0,1,0),h2(t,4)*6),V(s,s*(.9+.35*h2(t,6)),s)))}m.count=k;this.bas=[m];sc.add(m)}
    /* hameau : des toits enneigés, et des fenêtres allumées tant qu'il fait sombre */
    {const L=[],W=[],bx=new T3.BoxGeometry(1,1,1),to=new T3.BufferGeometry();{const a=[-.5,0,.5],b=[.5,0,.5],c=[0,1,.5],d=[-.5,0,-.5],e=[.5,0,-.5],f=[0,1,-.5];to.setAttribute('position',new T3.Float32BufferAttribute([a,b,c,e,d,f,b,e,f,b,f,c,d,a,c,d,c,f].flat(),3));to.computeVertexNormals()}for(let i=0;i<24;i++){const a=i*2.4,r=9+7.4*Math.sqrt(i),x=HAMEAU.x+Math.sin(a)*r*1.15,z=HAMEAU.z+Math.cos(a)*r*.85,y=vallee(x,z),w=6+h2(i,3)*3,d=8+h2(i,4)*4,o=h2(i,5)*.9-.45,h=4.6;
       L.push([bx,0x4a3226,M4([x,y+h/2-1,z],[0,o,0],[w,h+2,d])],[to,0xdbe6f2,M4([x,y+h-.2,z],[0,o,0],[w*1.35,w*.55,d*1.2])]);
       for(let j=0;j<3;j++)W.push(x-Math.sin(o)*d*.52+(j-1)*w*.27,y+1.6+(j%2)*1.4,z-Math.cos(o)*d*.52-.3)}
     const e=[[bx,0x6b5348,M4([HAMEAU.x+6,vallee(HAMEAU.x+6,HAMEAU.z)+7,HAMEAU.z],[0,.2,0],[4,18,4])],[new T3.ConeGeometry(3.4,11,4),0x9fb0bd,M4([HAMEAU.x+6,vallee(HAMEAU.x+6,HAMEAU.z)+21,HAMEAU.z],[0,.98,0])]];
     const m=new T3.Mesh(fusion([...L,...e]),matDecor({loin:true,brume:.0008}));m.frustumCulled=false;this.bas.push(m);sc.add(m);
     const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(W,3));const pt=new T3.Points(g,new T3.ShaderMaterial({uniforms:{...U,uH:Eclats.pt?.material.uniforms.uH||{value:900}},transparent:true,depthWrite:false,blending:T3.AdditiveBlending,
       vertexShader:`uniform float uH;void main(){vec4 p=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(uH*1.7/-p.z,2.,14.);}`,
       fragmentShader:`uniform float uJ;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(vec3(1.,.62,.24)*a*a*1.7*(1.-smoothstep(.25,.8,uJ)),1.);}`}));pt.frustumCulled=false;pt.renderOrder=6;this.bas.push(pt);sc.add(pt)}
    /* nappes de brume, loin sous les pieds : elles défilent quand on monte */
    {const g=new T3.RingGeometry(9,780,48,5);g.rotateX(-Math.PI/2);const m=this.brume=new T3.Mesh(g,new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
       vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
       fragmentShader:GL+`varying vec3 vW;void main(){float r=length(vW.xz);float n=texture2D(uN,vW.xz*.0021+uT*.0006).r*.62+texture2D(uN,vW.xz*.0074-uT*.0011).r*.38;float a=smoothstep(.47,.72,n)*smoothstep(55.,190.,r)*smoothstep(.17,.42,(cameraPosition.y-vW.y)/length(cameraPosition-vW))*.78;
         /* après la tempête : une mer de nuages remplit la vallée, éclairée par le soleil rasant */
         float m=texture2D(uN,vW.xz*.0034+uT*.0004).r*.55+texture2D(uN,vW.xz*.013-uT*.0007).r*.3+texture2D(uN,vW.xz*.041).r*.15;a=mix(a,smoothstep(.16,.3,m+uMer*.2)*smoothstep(9.,34.,r),uMer);
         float g2=texture2D(uN,vW.xz*.021+uT*.0009).r,l=smoothstep(.30,.52,m*.8+g2*.22)*.55+smoothstep(.44,.66,m*.72+g2*.3)*.45;vec3 k=mix(mix(vec3(.26,.33,.55),vec3(.80,.82,.95),uJ)*(.8+.5*n),mix(vec3(.42,.43,.62),vec3(.74,.80,.96),uJ)+soleil()*l*vec3(.30,.25,.23),uMer);
         k=mix(k,brumeB(normalize(vW-cameraPosition)),max(smoothstep(300.,780.,r)*uMer*.75,uO));gl_FragColor=vec4(fin(k),a*(1.-uO));
       #include <colorspace_fragment>
       }`}));m.position.y=-128;m.renderOrder=4;m.frustumCulled=false;this.bas.push(m);sc.add(m)}},
  foret(x,y,z){return ss(.44,.56,fb(x*.016+7,z*.016+1,3)+.12*ss(70,20,Math.hypot(x,z)))*ss(FOND+115,FOND+60,y+(n2(x*.03,z*.03)-.5)*50)*ss(16,30,Math.hypot(x,z))*(1-lac(x,z))*ss(22,40,Math.hypot((x-HAMEAU.x)*.9,z-HAMEAU.z))},
  voir(l){this.sol.glace.visible=l==='glace';this.sol.roche.visible=l==='roche';if(Decor.camp)Decor.camp.visible=l==='glace'}};
