/* ===================== La faune : rapaces et bouquetins =====================
   Un aigle royal et un gypaète barbu tournent dans le vide. De temps en temps l'un d'eux longe la paroi, à trois ou quatre mètres du grimpeur :
   on l'entend, puis son ombre glisse sur le rocher devant soi. L'ombre est calculée dans le shader de la roche, elle épouse donc le relief.
   Des bouquetins vivent au pied du mur, sur des ressauts où personne d'autre ne tient, et au sommet. */

/* ----- Rapaces ----- repère de l'oiseau : -z devant, y en haut. aB : distance au corps le long de l'aile, signée */
function geoRapace(o){const P=[],C=[],A=[],tri=(a,b,c,k,w)=>{P.push(...a,...b,...c);const t=.93+.14*h2(P.length,3);for(let i=0;i<3;i++){C.push(k[0]*t,k[1]*t,k[2]*t);A.push(w?[a,b,c][i][0]:0)}},m=p=>[-p[0],p[1],p[2]],mi=(a,b,c,k,w)=>{tri(a,b,c,k,w);tri(m(a),m(c),m(b),k,w)},mq=(a,b,c,d,k,w)=>{mi(a,b,c,k,w);mi(b,d,c,k,w)};
  /* corps : des anneaux, du bec à la queue */
  const R=o.corps.map(([z,y,r])=>[...Array(8)].map((_,i)=>{const t=i/8*6.2832;return[Math.cos(t)*r,y+Math.sin(t)*r*.92,z]}));for(let j=0;j<R.length-1;j++)for(let i=0;i<8;i++){const q=(i+1)%8,z=o.corps[j][0],k=z<-.27?o.tete:i<4?o.dos:o.ventre;tri(R[j][i],R[j][q],R[j+1][i],k);tri(R[j][q],R[j+1][q],R[j+1][i],k)}
  /* bec crochu */
  mi([0,.030,-.415],[.016,.012,-.405],[0,.012,-.47],o.cire);mi([.016,.012,-.405],[0,-.004,-.40],[0,.012,-.47],o.bec);mi([0,.012,-.47],[.007,.004,-.462],[0,-.022,-.474],o.bec);
  if(o.barbe)mi([0,.0,-.425],[.010,-.006,-.40],[0,-.055,-.435],[.02,.02,.022]);
  /* yeux */
  for(const s of[-1,1])tri([s*.041,.034,-.372],[s*.043,.034,-.352],[s*.043,.020,-.362],[.75,.42,.06]);
  /* queue */
  const Q=o.queue;for(let i=0;i<Q.length-1;i++){const[z0,w0,k0]=Q[i],[z1,w1]=Q[i+1];mq([0,.008,z0],[w0,.004,z0],[0,.008,z1],[w1,.004,z1],k0)}
  /* aile : [x, bord d'attaque, bord de fuite, hauteur] ; trois bandes : couvertures, milieu, rémiges */
  const W=o.aile,B=[0,.34,.62,1],pt=(j,b)=>{const[x,a,f,y]=W[j];return[x,y+.030*Math.sin(b*2.4)-.012*b,lerp(a,f,b)]};for(let j=0;j<W.length-1;j++)for(let b=0;b<3;b++){const k=b===0?o.couv:b===1?(j>=o.clair[0]&&j<=o.clair[1]?o.pale:o.mil):o.rem;mq(pt(j,B[b]),pt(j,B[b+1]),pt(j+1,B[b]),pt(j+1,B[b+1]),k,true)}
  /* rémiges du bout, écartées comme des doigts */
  const J=W.length-1,n=o.doigts.length;o.doigts.forEach(([l,dz],i)=>{const u=i/n,w=(i+.86)/n,a=pt(J,u),b=pt(J,w),c=[(a[0]+b[0])/2+l*.62,a[1]+.018,lerp(a[2],b[2],.35)+dz*.6],d=[c[0]-.004,c[1]-.002,c[2]+.030],e=[(a[0]+b[0])/2+l,a[1]+.045,lerp(a[2],b[2],.5)+dz];mq(a,b,c,d,o.rem,true);mi(c,d,e,o.rem,true)});
  return{P,C,A}}
const RAPACES={
  aigle:{nom:'Aigle royal',esp:1.08,s:1,corps:[[-.415,.018,.012],[-.385,.020,.034],[-.34,.024,.048],[-.27,.020,.056],[-.16,.006,.088],[-.02,0,.104],[.14,.0,.080],[.27,.006,.044],[.33,.008,.020]],
    dos:[.150,.092,.050],ventre:[.115,.070,.040],tete:[.46,.27,.095],cire:[.80,.55,.10],bec:[.10,.09,.10],queue:[[.25,.055,[.62,.56,.48]],[.40,.105,[.10,.066,.042]],[.56,.135,[.10,.066,.042]],[.585,.118,[.05,.04,.03]]],
    aile:[[.055,-.185,.135,.030],[.20,-.225,.165,.034],[.36,-.265,.175,.040],[.52,-.290,.170,.044],[.66,-.275,.160,.044],[.80,-.230,.135,.042]],clair:[2,4],couv:[.300,.190,.085],mil:[.155,.100,.055],pale:[.60,.54,.46],rem:[.068,.047,.034],
    doigts:[[.22,-.035],[.275,-.012],[.295,.018],[.285,.045],[.245,.070],[.19,.085]]},
  gypaete:{nom:'Gypaète barbu',esp:1.12,s:1.27,corps:[[-.415,.016,.012],[-.385,.018,.032],[-.34,.022,.044],[-.27,.018,.056],[-.16,.004,.084],[-.02,0,.094],[.14,.0,.070],[.27,.004,.040],[.33,.006,.020]],
    dos:[.10,.10,.112],ventre:[.66,.35,.125],tete:[.80,.60,.36],cire:[.16,.15,.16],bec:[.10,.09,.10],barbe:true,queue:[[.24,.045,[.085,.085,.095]],[.42,.085,[.075,.075,.085]],[.60,.115,[.065,.065,.075]],[.74,.060,[.05,.05,.06]],[.80,.004,[.05,.05,.06]]],
    aile:[[.055,-.165,.105,.028],[.20,-.200,.130,.030],[.36,-.235,.130,.034],[.52,-.255,.125,.036],[.68,-.240,.110,.036],[.86,-.190,.080,.034]],clair:[9,9],couv:[.115,.118,.135],mil:[.080,.082,.095],pale:[.3,.3,.3],rem:[.050,.050,.060],
    doigts:[[.17,-.01],[.225,.02],[.245,.055],[.225,.09],[.17,.11]]}};
const Rapaces={L:[],pret:false,tp:11,fois:0,
  faire(){if(this.pret)return;this.pret=true;for(const k of['aigle','gypaete']){const o=RAPACES[k],{P,C,A}=geoRapace(o),g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aB',new T3.Float32BufferAttribute(A,1));
      /* uV : phase et force du battement ; les ailes plient, et leur bout se relève sous la charge */
      const u={uV:{value:new T3.Vector2(0,0)}},m=new T3.Mesh(g,new T3.ShaderMaterial({side:T3.DoubleSide,vertexColors:true,uniforms:{...U,...u},vertexShader:GL+`attribute float aB;uniform vec2 uV;varying vec3 vC,vW;varying vec4 vF;void main(){vec3 p=position;float r=abs(aB),s=sign(aB);if(r>.001){float an=.085+uV.y*(.52*sin(uV.x)+.06),e=smoothstep(.30,1.05,r);an+=e*(.10+uV.y*.42*sin(uV.x-1.0));p.x=s*r*cos(an);p.y+=r*sin(an)+.10*e*e;p.z+=.06*uV.y*cos(uV.x)*r;}
        vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*.0016-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader:GL+`varying vec3 vC,vW;varying vec4 vF;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float s=max(dot(N,uS),0.)+.35*max(-dot(N,uS),0.),h=N.y*.5+.5;vec3 c=vC*(mix(vec3(.26,.36,.58),vec3(.52,.70,.94),uJ)*(.5+.6*h)+soleil()*(.22+.95*s));c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
        #include <colorspace_fragment>
        }`}));m.frustumCulled=false;m.visible=false;m.rotation.order='YXZ';sc.add(m);this.L.push({k,o,m,u:u.uV.value,p:V(),v:V(0,0,-10),am:0,ph:0,bat:0,t:3,a:k==='aigle'?0:3,s:k==='aigle'?1:-1,ro:0,passe:null})}},
  neuf(){this.tp=rnd(9,14);this.fois=0;for(const e of this.L){e.passe=null;this.cible(e,0);e.p.copy(tv)}},
  /* le grand cercle, loin dans le vide : l'aigle au-dessus de soi, le gypaète un peu plus bas */
  cible(e,av){const h=tete.p,ai=e.k==='aigle',a=e.a+av*e.s,R=ai?15:20,gl=Jeu.glacier&&LIEU==='glace';return gl?tv.set(h.x+Math.cos(a)*R*1.3,h.y+(ai?17:24)+2*Math.sin(a*.7),h.z-14+Math.sin(a)*R):tv.set((ai?-6:10)+Math.cos(a)*R,h.y+(ai?4.5:-3)+2.4*Math.sin(a*.6+1),h.z+(ai?22:30)+Math.sin(a)*R*.8)},
  /* un passage près du grimpeur. d : distance, h : hauteur par rapport à la tête, s : sens */
  passer(e,d=rnd(3.4,4.4),h=rnd(-.1,.8),s=Math.random()<.5?-1:1){const T=tete.p,z=LIEU==='roche'?Math.max(T.z+d,F(clamp(T.x,-XR,XR),T.y)+d+.5):T.z+d,P=(x,y,zz)=>V(T.x+s*x,T.y+y,z+zz);e.passe={c:new T3.CatmullRomCurve3([e.p.clone(),P(27,h+6,17),P(12,h+1.6,5.2),P(4.2,h+.15,.7),P(0,h,0),P(-4.4,h+.1,.5),P(-12,h+1.3,4.2),P(-27,h+6,16)],false,'centripetal'),u:0,l:0,fait:false,cri:false,h0:T.clone()};e.passe.l=e.passe.c.getLength();e.passe.pr=(()=>{let b=0,bd=99;for(let i=0;i<=80;i++){const d=e.passe.c.getPointAt(i/80).distanceTo(T);if(d<bd){bd=d;b=i/80}}return b})()},
  maj(dt){const on=!['menu','four','crev','tente'].includes(Jeu.etat)&&!(Jeu.glacier&&Jeu.etat!=='marche'&&Jeu.etat!=='sommet')&&Meteo.te<.35&&!Jeu.tempete;U.uAi.value.w=0;if(!on){for(const e of this.L)e.m.visible=false;return}if(!this.pret){this.faire();this.neuf()}
    const ou=LIEU+(Jeu.glacier?'g':'');if(ou!==this.ou){this.ou=ou;this.neuf()}
    /* un passage de temps en temps, le premier très vite ; jamais pendant une chute ou une rafale */
    if((this.tp-=dt)<0&&!this.L.some(e=>e.passe)&&['sol','grimpe','corde','marche'].includes(Jeu.etat)&&!Jeu.intro){this.tp=rnd(38,75);const e=this.L[this.fois++%3===1?1:0];Jeu.glacier&&LIEU==='glace'?this.passer(e,rnd(5,8),rnd(3,5)):this.passer(e)}
    for(const e of this.L){const m=e.m;m.visible=true;let bas=.0;
      if(e.passe){const q=e.passe,v=(e.k==='aigle'?13:11.5)*lerp(1,.62,Math.exp(-(((q.pr-q.u)*q.l/6)**2)));q.u=clamp(q.u+v*dt/q.l);if(q.u>=1||!(q.l>1)){e.passe=null;e.a=Math.atan2(e.p.z-tete.p.z-22,e.p.x);continue}q.c.getPointAt(q.u,tv);/* le grimpeur a bougé depuis : la trajectoire glisse avec lui */tv.add(t0.copy(tete.p).sub(q.h0).multiplyScalar(ss(0,q.pr,q.u)*.8));e.v.copy(tv).sub(e.p).divideScalar(Math.max(dt,.004));if(e.v.length()>30)e.v.setLength(v);e.p.copy(tv);
        const av=(q.pr-q.u)*q.l/v;if(!q.cri&&av<2.1){q.cri=true;e.k==='aigle'?S.aigle(e.p):S.gypaete(e.p)}if(!q.fait&&av<.32){q.fait=true;S.passage(e.p);note('rapace')}bas=Math.abs(av)<1.3?0:.9}
      else{e.a+=dt*(e.k==='aigle'?.62:.42)*e.s;const b=this.cible(e,.45),d=t0.copy(b).sub(e.p),l=d.length();d.multiplyScalar(Math.min(1,(e.k==='aigle'?10.5:9.5)/(l+.001))*Math.min(1,.4+l*.15));e.v.addScaledVector(d.multiplyScalar(1).sub(e.v),Math.min(1,dt*1.1));e.p.addScaledVector(e.v,dt);if(LIEU==='roche'&&e.p.z<4)e.v.z+=dt*14;e.t-=dt;if(e.t<0){e.bat=e.bat?0:1;e.t=e.bat?rnd(.9,1.8):rnd(4,9)}bas=e.bat*.8}
      e.am=damp(e.am,bas,3,dt);e.ph+=dt*(e.k==='aigle'?11:9);e.u.set(e.ph,e.am);
      const s=Math.hypot(e.v.x,e.v.z)||1,y=Math.atan2(-e.v.x,-e.v.z),dy=Math.atan2(Math.sin(y-(e.y0??y)),Math.cos(y-(e.y0??y)));e.y0=y;/* en passant, il penche vers le grimpeur et montre toute son envergure */const pq=e.passe,pr=pq?Math.exp(-(((pq.pr-pq.u)*pq.l/12-.12)**2)/.55):0;e.ro=damp(e.ro,lerp(clamp(dy/Math.max(dt,.004)*.75,-1.05,1.05),(e.v.x<0?1:-1)*.82,pr),pq?4.2:2.6,dt);m.position.copy(e.p);m.rotation.set(clamp(Math.atan2(e.v.y,s),-.6,.6),y,e.ro);m.scale.setScalar(e.o.s);
      /* l'ombre : les axes de l'aile et du corps, projetés le long des rayons du soleil */
      if(LIEU==='roche'){const S0=U.uS.value,x=clamp(e.p.x-S0.x*(e.p.z/S0.z),-9,9),dz=(e.p.z-F(clamp(x,-7,7),clamp(e.p.y,0,HR)))/S0.z,f=ss(34,5,dz)*.92;if(f>U.uAi.value.w){const a=t0.set(1,0,0).applyQuaternion(m.quaternion),b=t1.set(0,0,1).applyQuaternion(m.quaternion);a.addScaledVector(S0,-a.dot(S0));b.addScaledVector(S0,-b.dot(S0));const g=a.dot(a),h=a.dot(b),k=b.dot(b),D=g*k-h*h;if(D>.02){U.uAi.value.set(e.p.x,e.p.y,e.p.z,f*ss(.02,.12,D));const z=1/(D*e.o.s);U.uAa.value.copy(a).multiplyScalar(k*z).addScaledVector(b,-h*z);U.uAb.value.copy(b).multiplyScalar(g*z).addScaledVector(a,-h*z)}}}}}};

/* ----- Bouquetins ----- repère : -z devant, sabots à y = 0, un mètre au garrot. aT : part de la tête (0 à 1), numéro de patte, corne */
function geoBouquetin(){const P=[],N=[],C=[],T=[],ajoute=(L,f)=>{const g=fusion(L),p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.getX(i),c.getY(i),c.getZ(i));T.push(...f(p.getX(i),p.getY(i),p.getZ(i)))}},sp=new T3.SphereGeometry(1,9,6),pt=new T3.SphereGeometry(1,5,4),B=0x69503f,S0=0x45352b,V0=0xac9a83,F0=0x7a6350,N0=0x29201a,
    os=(a,b,r0,r1,k,n=7)=>{const d=V(...b).sub(V(...a)),l=d.length(),g=new T3.CylinderGeometry(r1,r0,l,n,1,true);return[g,k,new T3.Matrix4().compose(V(...a).add(V(...b)).multiplyScalar(.5),Q().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1))]};
  /* corps : poitrail profond, ventre clair, croupe ; une raie sombre sur le dos */
  ajoute([[sp,B,M4([0,.70,-.24],[.12,0,0],[.170,.215,.27])],[sp,B,M4([0,.705,.06],[0,0,0],[.178,.195,.34])],[sp,B,M4([0,.715,.31],[-.15,0,0],[.165,.195,.22])],[sp,V0,M4([0,.585,.04],[0,0,0],[.140,.115,.32])],[sp,S0,M4([0,.845,.04],[0,0,0],[.045,.066,.44])],os([0,.79,.49],[0,.70,.585],.032,.014,S0,6)],()=>[0,0,0]);
  /* cou et tête */
  ajoute([os([0,.76,-.38],[0,1.06,-.56],.135,.085,B,9),[sp,F0,M4([0,1.085,-.62],[.45,0,0],[.072,.085,.13])],os([0,1.075,-.68],[0,1.005,-.815],.058,.040,F0,8),[pt,V0,M4([0,1.0,-.82],[.5,0,0],[.042,.038,.042])],[pt,N0,M4([0,1.012,-.852],[0,0,0],[.022,.014,.012])],
    [new T3.ConeGeometry(.026,.10,5),S0,M4([0,.925,-.775],[Math.PI+.25,0,0])],...[-1,1].flatMap(s=>[[new T3.ConeGeometry(.024,.12,5),F0,M4([s*.095,1.115,-.575],[.2,0,-s*1.25],[1,1,.5])],[pt,0x14100c,M4([s*.066,1.095,-.685],[0,0,0],[.012,.014,.014])]])],(x,y,z)=>[ss(-.36,-.52,z)*ss(.74,1.0,y)*.35+ss(-.45,-.58,z)*.65,0,0]);
  /* cornes : un grand arc vers l'arrière, avec un bourrelet à chaque hiver */
  {const L=[];for(const s of[-1,1]){let p=[s*.034,1.150,-.605];for(let i=0;i<13;i++){const u=i/12,a=1.42-u*2.55,l=.068,q=[p[0]+s*(.006+.013*u),p[1]+Math.sin(a)*l,p[2]+Math.cos(a)*l],r=lerp(.036,.011,u);L.push(os(p,q,r,i<12?lerp(.036,.011,u+.083):.002,0x5d4c39,5));if(i<11)L.push([new T3.TorusGeometry(r*.92,r*.34,3,5),0x46392b,new T3.Matrix4().compose(V(...q),Q().setFromUnitVectors(V(0,0,1),V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()),V(1,1,1))]);p=q}}ajoute(L,()=>[1,0,1])}
  /* pattes : cuisse, canon, sabot */
  [[-1,-.27],[1,-.27],[-1,.33],[1,.33]].forEach(([s,z],k)=>{const av=k<2,h=[s*.095,.60,z],g=[s*.098,.335,z+(av?-.012:.045)],c=[s*.098,.055,z+(av?.004:-.012)];ajoute([[sp,av?B:B,M4([s*.095,.60,z+(av?0:-.01)],[0,0,0],[.068,.155,.095])],os(h,g,.052,.031,S0,7),[pt,S0,M4(g,[0,0,0],[.036,.038,.038])],os(g,c,.027,.021,N0,7),[new T3.CylinderGeometry(.024,.031,.056,6),0x17110d,M4([c[0],.028,c[2]-.006])]],()=>[0,k+1,0])});
  const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aT',new T3.Float32BufferAttribute(T,3));return g}
/* poil et plumes des animaux posés : la tête tourne, les pattes marchent, tout dans la carte graphique. pv : pivot du cou
   aA : tête en travers, tête baissée, phase et force du pas ; aD : longueur des cornes, pattes repliées, pelage clair (2 : tout blanc) */
const matPoil=pv=>new T3.ShaderMaterial({vertexColors:true,uniforms:{...U,uB:{value:.0011},uPv:{value:pv}},vertexShader:GL+`uniform float uB;uniform vec3 uPv;attribute vec3 aT,aD;attribute vec4 aA;varying vec3 vC,vW,vN;varying vec4 vF;
      void rx(inout vec3 p,float a){float s=sin(a),c=cos(a);p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);}void ry(inout vec3 p,float a){float s=sin(a),c=cos(a);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);}
      void main(){vec3 p=position,n=normal;if(aD.z>1.5)p.y=max(p.y,.050)-.050;if(aT.z>.5){vec3 b=vec3(sign(p.x)*.034,1.13,-.60);p=b+(p-b)*aD.x;}
      if(aT.x>0.){vec3 v=uPv,q=p-v,m=n;rx(q,aA.y);rx(m,aA.y);ry(q,aA.x);ry(m,aA.x);p=mix(p,q+v,aT.x);n=mix(n,m,aT.x);}
      if(aT.y>.5){float k=aT.y,av=k<2.5?1.:-1.,o=(k<1.5||k>3.5)?0.:3.1416,a=aA.w*.62*sin(aA.z+o)+aD.y*(av>0.?.9:-.9);vec3 v=vec3(0.,.66,k<2.5?-.27:.33),q=p-v;float bas=smoothstep(.36,.05,p.y);rx(q,a);q.z+=0.;p=q+v;rx(n,a);p.y+=bas*(max(0.,sin(aA.z+o+1.4))*.10*aA.w+aD.y*.22);p.z+=bas*aD.y*(av>0.?.16:-.02);}
      vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;if(aD.z>1.5)n=normalize(n*.5+normalize(position-vec3(0.,.10,.02)));vN=normalize(mat3(instanceMatrix)*n);vC=aD.z>1.5?(color.r>.45||color.r<.01?vec3(.03):vec3(.76,.82,.90)):mix(color,color*1.25+.03,aD.z);vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*uB-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:GL+`varying vec3 vC,vW,vN;varying vec4 vF;void main(){vec3 N=normalize(vN);float n=texture2D(uN,vW.xy*1.7+vW.z*.9).r,o=smoothstep(-.7,.7,vW.y-uL+(n-.5)*1.4),l=dot(N,uS),b=smoothstep(.0,.1,l+(n-.5)*.3)*.55+smoothstep(.38,.5,l+(n-.5)*.28)*.45;vec3 amb=mix(mix(vec3(.16,.17,.25),vec3(.32,.32,.38),uJ),mix(vec3(.28,.38,.60),vec3(.52,.70,.94),uJ),N.y*.5+.5);vec3 c=vC*(.80+.40*smoothstep(.42,.58,n))*(amb+soleil()*b*o);c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`});
/* un oiseau posé, assez détaillé pour manger dans la main : repère -z devant, pattes à y = 0 */
function geoPose(){const P=[],N=[],C=[],T=[],ajoute=(L,w)=>{const g=fusion(L),p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(c.getX(i),c.getY(i),c.getZ(i));T.push(w,0,0)}},s=new T3.SphereGeometry(1,10,7),t=new T3.SphereGeometry(1,5,4),NO=0x2a2b33,AI=0x363a48,PA=0xc8452a,BE=0xf2b928,
    os=(a,b,r0,r1,k,n=6)=>{const d=V(...b).sub(V(...a)),l=d.length();return[new T3.CylinderGeometry(r1,r0,l,n,1),k,new T3.Matrix4().compose(V(...a).add(V(...b)).multiplyScalar(.5),Q().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1))]};
  ajoute([[s,NO,M4([0,.102,.004],[.62,0,0],[.045,.048,.088])],[s,NO,M4([0,.126,-.042],[.9,0,0],[.038,.041,.052])],...[-1,1].flatMap(k=>[[s,AI,M4([k*.038,.102,.020],[.60,k*-.10,k*.14],[.013,.038,.092])],[s,NO,M4([k*.018,.056,.100],[.42,k*-.10,0],[.011,.012,.076])],os([k*.019,.072,.004],[k*.021,.006,-.006],.0052,.0040,PA),...[-.55,0,.55].map(a=>os([k*.021,.006,-.006],[k*.021+Math.sin(a)*.026,.003,-.008-Math.cos(a)*.026],.0038,.0022,PA,5)),os([k*.021,.006,-.006],[k*.021,.003,.014],.0036,.002,PA,5)]),[s,NO,M4([0,.046,.128],[.34,0,0],[.024,.007,.080])]],0);
  ajoute([[s,NO,M4([0,.183,-.082],[0,0,0],[.029,.030,.034])],[s,NO,M4([0,.158,-.066],[.5,0,0],[.030,.036,.034])],os([0,.184,-.108],[0,.180,-.134],.0085,.0055,BE,7),os([0,.180,-.133],[0,.171,-.150],.0056,.0012,BE,7),...[-1,1].flatMap(k=>[[t,0x08080a,M4([k*.0245,.190,-.096],[0,0,0],[.0052,.0058,.0058])],[t,0xffffff,M4([k*.0285,.1925,-.0985],[0,0,0],.0014)]])],1);
  const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aT',new T3.Float32BufferAttribute(T,3));return g}
/* ressauts où ils se tiennent, sur l'aile droite : [abscisse, hauteur, profondeur, demi-largeur]. Ils sont ajoutés à la paroi par roche.js */
const GRADINS=[[8.25,1.25,.62,.75],[9.75,2.55,.60,.8],[11.5,3.75,.62,.85],[10.55,6.3,.66,1.35]];
const zGradin=(x,y)=>forme(x,y)+.30;
const Bouquetins={N:4,L:[],pret:false,
  faire(){if(this.pret||!falaise.g)return;this.pret=true;const g=geoBouquetin(),N=this.N;this.A=new T3.InstancedBufferAttribute(new Float32Array(N*4),4);this.B=new T3.InstancedBufferAttribute(new Float32Array(N*3),3);for(const a of[this.A,this.B])a.setUsage(T3.DynamicDrawUsage);g.setAttribute('aA',this.A);g.setAttribute('aD',this.B);
    /* aA : tête en travers, tête baissée, phase et force du pas ; aD : longueur des cornes, pattes repliées, pelage clair */
    const m=this.m=new T3.InstancedMesh(g,matPoil(V(0,.84,-.40)),N);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;sc.add(m);
    for(let i=0;i<N;i++)this.L.push({i,p:V(),c:0,cb:0,ty:0,tb:0,ph:0,am:0,sa:0,t:rnd(2,5),s:[1,.80,.52,1.04][i],co:[1,.34,.10,1.12][i],cl:[0,.8,1,.1][i],br:false,ou:0,L:[]})},
  /* 0 : le vieux mâle du pied du mur ; 1 et 2 : une femelle et son cabri, sur leur gradin ; 3 : celui du sommet */
  neuf(){if(!this.pret)return;const G=i=>{const[x,y]=GRADINS[i];return V(x,y,zGradin(x,y))},[a,b,c,d]=this.L,so=(()=>{const L=LIEU,H=HAUT;return V(-.4,HR-10,forme(-.4,HR)+.42)})();
    const po=(e,p,cap,L)=>{e.p.copy(p);e.c=e.cb=cap;e.L=L;e.ou=0;e.saut=null;e.br=false;e.t=rnd(1.5,4);e.dit=false};
    po(a,V(5.75,terrain(5.75,1.15),1.15),.9,[V(6.65,terrain(6.65,1.0),1.0),G(0),G(1),G(2)]);{const[x,y]=GRADINS[3];po(b,V(x-.5,y,zGradin(x-.5,y)),1.0,[V(x+.45,y,zGradin(x+.45,y))]);po(c,V(x+.55,y,zGradin(x+.55,y)+.04),1.9,[V(x-.2,y,zGradin(x-.2,y)+.06)])}
    const S1=(x,z)=>V(so.x+x,this.neige(so.x+x,so.z+z,so.y+replatY(x,z)),so.z+z);po(d,S1(-2.75,-1.75),-1.2,[S1(-4.6,-2.9),S1(-6.4,-5.2),S1(-7.6,-7.8)]);
    /* quand il s'en va, il marche sur la neige au lieu de la traverser : la hauteur est relevée le long du chemin */
    d.p0=d.p.clone();d.Y=[[],[],[]];d.su=false;d.vus=0},
  /* un relevé toutes les cinq images, pour ne jamais faire sauter l'affichage ; il ne part qu'une fois le chemin connu */
  releve(e){const j=e.Y.findIndex(y=>y.length<11);if(j<0)return true;const a=j?e.L[j-1]:e.p0,b=e.L[j],k=e.Y[j].length/10;e.Y[j].push(this.neige(lerp(a.x,b.x,k),lerp(a.z,b.z,k),lerp(a.y,b.y,k)));return false},
  /* hauteur exacte de la neige du sommet : on tire un rayon vers le bas, une seule fois */
  neige(x,z,y){const r=this.ray||(this.ray=new T3.Raycaster()),L=[];r.set(V(x,HR+9,z),V(0,-1,0));for(const m of[Decor.replat,...falaise.g.children]){const b=m.geometry.boundingSphere;if(m!==Decor.replat&&(!b||b.center.y+b.radius<HR||Math.abs(b.center.x-x)>b.radius))continue;m.updateMatrixWorld();r.intersectObject(m,false,L)}return L.length?Math.max(...L.map(i=>i.point.y)):y},
  maj(dt){const on=LIEU==='roche'&&!['menu','four'].includes(Jeu.etat)&&Meteo.te<.45&&!Jeu.tempete;if(!on){if(this.m)this.m.visible=false;return}if(!this.pret){this.faire();if(!this.pret)return;this.neuf()}this.m.visible=true;const h=tete.p,me=this.me||(this.me=[new T3.Matrix4(),V(),Q()]),[M,un,q]=me;
    let nb=0;for(const e of this.L){if(e.i===3?rig.position.y<16:rig.position.y>19)continue;
      if(e.i===3&&!e.su&&(this.im=(this.im||0)+1)%5===0)e.su=this.releve(e);
      const dx=h.x-e.p.x,dz=h.z-e.p.z,d=Math.hypot(dx,dz,(h.y-.9-e.p.y)),fuit=e.i===0?3.3:e.i===3?0:2.6;let am=0,cy=e.c,rep=0,tan=0;
      if(e.saut){const s=e.saut;s.t+=dt;const k=clamp((s.t-.28)/s.d),v=e.i===3?0:1;if(s.t<.28){rep=.35*Math.sin(s.t/.28*Math.PI)}else{e.p.lerpVectors(s.a,s.b,k);e.p.y+=s.h*4*k*(1-k);rep=.75*Math.sin(k*Math.PI);tan=(1-2*k)*.55}cy=s.c;if(k>=1){e.saut=null;e.p.copy(s.b);S.sabots(e.p,2);Eclats.poudre(e.p,9,.14,.6,.8,.5);e.t=rnd(.35,.8);e.ou++;e.c=s.c}}
      else if(e.va){const b=e.va,l=t0.copy(b).sub(e.p),n=Math.hypot(l.x,l.z),v=(e.vite?2.6:.75)*e.s;cy=Math.atan2(-l.x,-l.z);if(n<.06){e.va=null;e.vite=false;e.ou++;e.t=rnd(2,5)}else{const k=Math.min(1,v*dt/n);e.p.x+=l.x*k;e.p.z+=l.z*k;if(e.Y){const a=e.ou?e.L[e.ou-1]:e.p0,u=clamp(1-n*(1-k)/Math.max(.01,Math.hypot(b.x-a.x,b.z-a.z)))*10,j=Math.min(9,Math.floor(u)),Y=e.Y[e.ou];e.p.y=lerp(Y[j],Y[j+1],u-j)}else e.p.y+=l.y*k;am=e.vite?1:.62;const av=e.ph;e.ph+=dt*(e.vite?13:6.4)/e.s;if(Math.floor(av/Math.PI)!==Math.floor(e.ph/Math.PI)&&d<11)S.sabots(e.p,1,e.vite?.5:.22)}}
      else{e.t-=dt;
        /* trop près : il siffle, se retourne, et file de gradin en gradin */
        if(fuit&&d<fuit&&e.ou<e.L.length||e.pres>0&&e.t<0&&e.ou<e.L.length){if(!e.dit){e.dit=true;S.sifflet(e.p);e.pres=1}const b=e.L[e.ou];if(Math.abs(b.y-e.p.y)<.35&&Math.hypot(b.x-e.p.x,b.z-e.p.z)<2.2&&e.i<3){e.va=b;e.vite=true}else{const l=e.p.distanceTo(b);e.saut={a:e.p.clone(),b,t:0,d:.42+l*.11,h:.45+Math.max(0,b.y-e.p.y)*.18,c:Math.atan2(-(b.x-e.p.x),-(b.z-e.p.z))};S.sabots(e.p,2,.4)}}
        else if(e.t<0){e.br=!e.br&&d>5&&e.i!==3;e.t=e.br?rnd(3.5,7):rnd(2.5,5);if(e.i===3&&Jeu.etat==='sommet'&&(e.vus=(e.vus||0)+1)>2&&e.ou<e.L.length&&e.su)e.va=e.L[e.ou]}}
      /* il broute, ou il te regarde */
      const re=!e.br&&!e.saut&&!e.vite,yv=re?clamp(Math.atan2(Math.sin(Math.atan2(-dx,-dz)-e.cb),Math.cos(Math.atan2(-dx,-dz)-e.cb)),-1.35,1.35):0,hy=clamp((h.y-(e.p.y+e.s))/Math.max(1.5,Math.hypot(dx,dz)),-.6,.8);
      e.ty=damp(e.ty,yv,3.2,dt);e.tb=damp(e.tb,e.br?-1.62+.12*Math.sin(now*5.3+e.i):re?hy*.55:.05,3.4,dt);e.am=damp(e.am,am,8,dt);e.sa=damp(e.sa,rep,16,dt);e.tan=damp(e.tan||0,tan,9,dt);
      {const w=Math.atan2(Math.sin(cy-e.cb),Math.cos(cy-e.cb));e.cb+=clamp(w,-dt*5.5,dt*5.5)}if(!e.saut&&!e.va)e.c=e.cb;
      q.setFromEuler(eu.set(e.tan,e.cb,0,'YXZ'));eu.order='XYZ';M.compose(un.copy(e.p).setY(e.p.y-.02-e.sa*.05),q,t1.setScalar(e.s*1.02));if(d>2.5&&(un.x-h.x)*tete.f.x+(un.y+.5-h.y)*tete.f.y+(un.z-h.z)*tete.f.z<d*.12)continue;this.m.setMatrixAt(nb,M);this.A.setXYZW(nb,e.ty,e.tb,e.ph,e.am);this.B.setXYZ(nb,e.co,e.sa,e.cl);nb++}this.m.count=nb;this.m.visible=nb>0;
    this.m.instanceMatrix.needsUpdate=true;this.A.needsUpdate=true;this.B.needsUpdate=true}};
/* hauteur de la neige du sommet, dans le repère du replat (voir decor.js) */
const replatY=(x,z)=>10.62+(fb(x*.6,z*.6,3)-.5)*.3+ss(-3.5,-9,z)*3.6+ss(2.6,8,Math.abs(x))*1.5-ss(-2.1,-1.15,z)*.42;
const Faune={neuf(){Rapaces.neuf();Bouquetins.neuf()},
  /* un animal n'arrête jamais une ascension : en cas de pépin, il disparaît et le jeu continue */
  vivre(o,dt){if(o.casse)return;try{o.maj(dt)}catch(e){o.casse=true;console.error(e);U.uAi.value.w=0;for(const m of[o.m,o.g2,...(Array.isArray(o.L)?o.L:[]).map(e=>e.m)])if(m?.isObject3D)m.visible=false}},
  /* au sommet, l'aigle vient saluer, à hauteur des yeux */
  sommet(){const e=Rapaces.L[0];if(e&&Meteo.te<.3)Rapaces.passer(e,4.6,.35,1)}};
Object.assign(S,{
  /* « kiou, kiou » : deux ou trois notes claires qui tombent */
  aigle(p){if(!this.x)return;const x=this.x,o=this.ou(p);for(let k=0;k<3;k++){const t=x.currentTime+k*.36+rnd(.04),f=1980-k*90,a=x.createOscillator(),b=x.createOscillator(),g=x.createGain(),l=x.createBiquadFilter();a.type='triangle';b.type='sawtooth';for(const[w,m]of[[a,1],[b,2.01]]){w.frequency.setValueAtTime(f*m*.82,t);w.frequency.exponentialRampToValueAtTime(f*m*1.12,t+.06);w.frequency.exponentialRampToValueAtTime(f*m*.70,t+.27)}l.type='bandpass';l.frequency.value=2500;l.Q.value=1.1;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.95,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+.30);const gb=x.createGain();gb.gain.value=.16;a.connect(l);b.connect(gb).connect(l);l.connect(g).connect(o);a.start(t);b.start(t);a.stop(t+.33);b.stop(t+.33)}},
  gypaete(p){if(!this.x)return;const x=this.x,o=this.ou(p),t=x.currentTime,a=x.createOscillator(),g=x.createGain();a.type='triangle';a.frequency.setValueAtTime(1500,t);a.frequency.linearRampToValueAtTime(1950,t+.35);a.frequency.exponentialRampToValueAtTime(1250,t+.8);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.6,t+.12);g.gain.exponentialRampToValueAtTime(.001,t+.85);a.connect(g).connect(o);a.start(t);a.stop(t+.9)},
  /* l'air déchiré par deux mètres d'envergure */
  passage(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.75,1.5,520,.8,'bandpass',1250);this.br(o,t+.28,.8,1.2,1200,.9,'bandpass',300);for(let i=0;i<3;i++)this.br(o,t+.1+i*.2,.12,.7,180,.7,'lowpass')},
  sifflet(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.to(o,t,.16,.55,2600,3100,'triangle',.012);this.br(o,t,.14,.35,2900,3)},
  sabots(p,n=1,v=.5){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(let i=0;i<n;i++){const u=t+i*.055;this.to(o,u,.045,v,520+rnd(160),260);this.br(o,u,.05,v*.8,1500+rnd(500),2)}}});
