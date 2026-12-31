/* ===================== Les cordes fixes =====================
   Sur l'arête du Hörnli, les guides ont scellé de grosses cordes dans les passages les plus raides. On peut les attraper n'importe où et se hisser, main sur main.
   Entre deux scellements, la corde est tendue : elle ne touche la pierre que sur les bosses. Son tracé est inventé, le mur sous elle est vrai. */
const CordesFixes={P:[],g:null,
  vider(){if(this.g){sc.remove(this.g);this.g.traverse(m=>m.geometry?.dispose())}this.g=null;this.P=[]},
  faire(L){this.vider();if(!L.cordes)return;const l0=LIEU,h0=HAUT;mettreLieu('roche');const G=this.g=new T3.Group(),fer=[],pos=[],nor=[],uv=[],I=[],n=9,R=.021;
    for(const A of L.cordes){const P=[];for(let i=1;i<A.length;i++){const[x0,y0]=A[i-1],[x1,y1]=A[i],m=Math.max(2,Math.round((y1-y0)/.1)),H=[],S=[];
        for(let j=0;j<=m;j++){const t=j/m,x=lerp(x0,x1,t),y=lerp(y0,y1,t),z=Math.max(F(x,y),F(x-.05,y),F(x+.05,y))+R+.012;S.push([x,y]);while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((b[1]-a[1])*(y-a[0])<=(z-a[1])*(b[0]-a[0]))H.pop();else break}H.push([y,z])}
        let k=1;for(const[x,y]of S){while(k<H.length-1&&H[k][0]<y)k++;const a=H[k-1],b=H[k];const p=V(x,y,lerp(a[1],b[1],clamp((y-a[0])/(b[0]-a[0]))));if(!P.length||p.distanceTo(P[P.length-1])>.02)P.push(p)}
        /* le scellement : une barre de fer, un anneau, un nœud */
        const p=P[P.length-1],q=normale(p.x,p.y,.12),w=Q().setFromUnitVectors(V(0,1,0),q),bar=new T3.Matrix4().compose(p.clone().addScaledVector(q,-.05),w,V(1,1,1));fer.push([new T3.CylinderGeometry(.013,.016,.24,7),0x4b4f53,bar],[new T3.TorusGeometry(.040,.009,6,14),0x5d6266,new T3.Matrix4().compose(p.clone().add(V(0,-.028,.012)),Q(),V(1,1,1))]);
        for(let j=0;j<3;j++)fer.push([new T3.TorusGeometry(.030,.017,6,10),0x8a775a,M4([p.x+.004*(j-1),p.y-.085-j*.030,p.z],[Math.PI/2+.2*(j-1),0,j])])}
      this.P.push(P);const b0=pos.length/3;let s=0;P.forEach((p,i)=>{if(i)s+=p.distanceTo(P[i-1]);const d=V().subVectors(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)]).normalize(),u=V(1,0,0).cross(d).normalize(),w=V().crossVectors(d,u);
        for(let q=0;q<=n;q++){const a=q/n*6.2832,v=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));pos.push(p.x+v.x*R,p.y+v.y*R,p.z+v.z*R);nor.push(v.x,v.y,v.z);uv.push(s,q/n);if(q<n&&i<P.length-1){const e=b0+i*(n+1)+q;I.push(e,e+1,e+n+1,e+1,e+n+2,e+n+1)}}});
      /* le bout libre, en bas : un gros nœud */
      const p=P[0];for(let j=0;j<4;j++)fer.push([new T3.TorusGeometry(.026,.018,6,10),0x8a775a,M4([p.x,p.y+.02+j*.028,p.z],[Math.PI/2+.25*(j%2?1:-1),0,j])])}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T3.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T3.Float32BufferAttribute(uv,2));g.setIndex(I);
    G.add(new T3.Mesh(g,this.mat??=new T3.ShaderMaterial({side:T3.DoubleSide,uniforms:U,vertexShader:`varying vec3 vN,vW;varying vec2 vU;void main(){vN=normal;vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      /* trois torons, le chanvre usé là où passent les mains, un peu de givre dessus */
      fragmentShader:GM+`varying vec3 vN,vW;varying vec2 vU;void main(){vec3 N=normalize(vN);float ds=length(cameraPosition-vW),k=fract(vU.x*20.+vU.y*3.)*2.-1.,to=sqrt(max(0.,1.-k*k)),pr=smoothstep(7.,1.5,ds),n=texture2D(uN,vU*vec2(1.7,.6)).r,f=texture2D(uN,vec2(vU.x*20.+vU.y*3.,vU.x*3.-vU.y*2.)*.55).r;
       N=normalize(N+vec3(0.,-k*.75,0.)*pr);to=mix(.72,to,pr);
       vec3 c=mix(vec3(.36,.27,.17),vec3(.67,.56,.39),smoothstep(.34,.62,n));c*=(.34+.66*smoothstep(.0,.62,to))*(.86+.28*f);c=mix(c,vec3(.80,.87,.95),smoothstep(.62,.80,vN.y*.5+.5+(n-.5)*.9)*.55);float l=dot(N,uS),b=smoothstep(.0,.08,l)*.55+smoothstep(.38,.50,l)*.45,o=smoothstep(-.7,.7,vW.y-uL);
       vec3 a=mix(mix(vec3(.20,.21,.30),vec3(.34,.34,.40),uJ),mix(vec3(.36,.46,.70),vec3(.58,.74,.96),uJ),N.y*.5+.5);c*=a*1.2+soleil()*b*o*.9;gl_FragColor=vec4(fin(c),1.);
       #include <colorspace_fragment>
       }`})));const f=new T3.Mesh(fusion(fer),matDecor());G.add(f);for(const m of G.children)m.geometry.computeBoundingSphere();sc.add(G);mettreLieu(l0);HAUT=h0},
  /* le point de corde le plus proche de la main, à moins de r */
  toucher(x,y,z,r){let b=null,bd=r;for(const P of this.P){let i=1;while(i<P.length&&P[i].y<y-r)i++;for(;i<P.length&&P[i-1].y<y+r;i++){const a=P[i-1],c=P[i],dx=c.x-a.x,dy=c.y-a.y,dz=c.z-a.z,l=dx*dx+dy*dy+dz*dz,k=clamp(((x-a.x)*dx+(y-a.y)*dy+(z===undefined?0:(z-a.z)*dz))/l),e=Math.hypot(a.x+dx*k-x,a.y+dy*k-y,z===undefined?0:(a.z+dz*k-z)*.8);if(e<bd){bd=e;b=V(a.x+dx*k,a.y+dy*k,a.z+dz*k);b.t=V(dx,dy,dz).normalize()}}}
    return b&&{x:b.x,y:b.y,ty:'corde',p:b,t:b.t,n:V(0,0,1),roll:0,d:V(0,-1,0),libre:true,guides:true}},
  /* la manette frémit quand la main passe sur la corde */
  sentir(){if(!this.P.length||!Jeu.vr)return;for(const a of P){const on=a.etat==='main'&&!!this.toucher(a.pp.x,a.pp.y,a.pp.z,.085);if(on&&!a.cf)hap(a,.18,18);a.cf=on}}};
/* la corde passe devant la pierre : si la main est dessus, c'est elle qu'on attrape */
{const t0=trouver;trouver=function(x,y,z,r){const b=t0(x,y,z,r);if(!CordesFixes.P.length)return b;const d=b?Math.hypot(b.x-x,b.y-y,z===undefined?0:(b.p.z-z)*.8):r;return CordesFixes.toucher(x,y,z,Math.min(r,Math.max(d,.07)))||b}}
/* à la souris ou au doigt : un clic sur la corde, c'est la corde, même si une prise est juste derrière */
CordesFixes.viser=function(sx,sy){let b=null,bd=Math.max(16,innerHeight*.026);for(const P of this.P)for(const q of P){if(Math.abs(q.y-tete.p.y)>1.3||Math.abs(q.x-tete.p.x)>1.3)continue;tv.copy(q).project(cam);if(tv.z>1)continue;const x=(tv.x+1)/2*innerWidth,y=(1-tv.y)/2*innerHeight;if(P.v&&Math.abs(P.vy-q.y)<.25){const dx=x-P.v[0],dy=y-P.v[1],l=dx*dx+dy*dy||1,k=clamp(((sx-P.v[0])*dx+(sy-P.v[1])*dy)/l),d=Math.hypot(P.v[0]+dx*k-sx,P.v[1]+dy*k-sy);if(d<bd){bd=d;b=P.vq.clone().lerp(q,k);b.t=q.clone().sub(P.vq).normalize()}}P.v=[x,y];P.vy=q.y;P.vq=q}
  for(const P of this.P)P.v=null;return b&&{x:b.x,y:b.y,ty:'corde',p:b,t:b.t,n:V(0,0,1),roll:0,d:V(0,-1,0),libre:true,guides:true}};
{const v0=viserPrise;viserPrise=function(c,sx,sy){const h=CordesFixes.P.length?CordesFixes.viser(sx,sy):null;if(!h)return v0(c,sx,sy);const L=prises.splice(0,prises.length,h);try{v0(c,sx,sy)}finally{prises.splice(0,1,...L)}}}
/* ----- La main sur la corde ----- le poing se referme autour du chanvre, pouce en haut, le poignet un peu plus bas, et il suit la pente de la corde */
{const C=V(0,.030,-.035),geo=(()=>{const s=new T3.SphereGeometry(1,9,7),PEAU=0xd9a07c,MAG=0xe9e4dd,TAPE=0xf1efe9,L=[[s,PEAU,M4([0,-.002,.004],[0,0,0],[.041,.046,.018])],[s,PEAU,M4([-.026,-.010,-.008],[0,0,.5],[.017,.028,.016])]],
   os=(a,b,r,k)=>{const d=V(...b).sub(V(...a)),l=d.length(),m=V(...a).add(V(...b)).multiplyScalar(.5);L.push([new T3.CapsuleGeometry(r,l,2,7),k,new T3.Matrix4().compose(m,Q().setFromUnitVectors(V(0,1,0),d.divideScalar(l)),V(1,1,1))])};
   for(let j=0;j<4;j++){const x=-.0285+j*.019,r=j===3?.0298:.0315,t=g=>[x,C.y+r*Math.cos(g/DEG),C.z-r*Math.sin(g/DEG)],a=t(-18),b=t(52),c=t(128);os([x,.041-Math.abs(j-1.2)*.0045,.002],a,.0092,PEAU);os(a,b,.0088,j%2?TAPE:PEAU);os(b,c,.0083,MAG)}
   os([0,-.028,.004],[0,-.070,.010],.0265,PEAU);os([-.034,-.004,-.008],[-.041,-.006,-.036],.0102,PEAU);os([-.041,-.006,-.036],[-.030,.011,-.067],.0092,MAG);return fusion(L)})();
 for(const a of P){const m=new T3.Mesh(geo,mainMat);m.scale.x=a.k;m.frustumCulled=false;m.visible=false;sc.add(m);a.mains.push(m)}
 const i0=imageMain,p0=poseMain,HAUTV=V(0,1,0),o=V();
 imageMain=function(a,dt,f){i0(a,dt,a.etat==='plante'&&a.h?.guides?2:f)};
 poseMain=function(h,k,p,q){if(!h.guides)return p0(h,k,p,q);const t=h.t||HAUTV,y=V(-.259*k,0,-.966),z=V(-.966*k,0,.259);y.addScaledVector(t,-y.dot(t)).normalize().multiplyScalar(.788).addScaledVector(t,.616);z.addScaledVector(t,-z.dot(t));repere(y,z,q);p.copy(h.p).sub(o.copy(C).applyQuaternion(q))}}
