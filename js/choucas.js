/* ===================== Les choucas =====================
   Bec jaune, cri métallique, ils jouent dans le vent sous les falaises. Les voir voler plus bas que ses pieds donne la hauteur mieux que n'importe quel chiffre.
   L'un d'eux dort sur la Vire aux choucas : il s'envole quand on arrive. Un lagopède, tout blanc, se cache dans la neige de la Vire du soleil.
   Ils sont gourmands : sors une barre et tends le bras, l'un d'eux vient la manger dans ta main. Celui-là devient ton ami, et il connaît un secret.
   Tout tient en un seul objet, les ailes battent dans la carte graphique. */
const Choucas={N:16,L:[],pret:false,cri:5,vol:0,ten:0,ami:null,
  faire(){if(this.pret)return;this.pret=true;const P=[],C=[],A=[],no=[.035,.036,.046],no2=[.055,.057,.072],ja=[.95,.62,.10],tri=(a,b,c,k,w=[0,0,0])=>{P.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...k);A.push(w[i])}},
      miroir=(a,b,c,k,w)=>{tri(a,b,c,k,w);const m=p=>[-p[0],p[1],p[2]];tri(m(a),m(c),m(b),k,w&&[-w[0],-w[2],-w[1]])};
    /* corps fuselé, tête, bec, queue en éventail ; l'oiseau regarde vers -z. aB : distance au corps, pour battre des ailes */
    const an=[[-.20,.0,.004],[-.165,.012,.030],[-.10,.004,.046],[.02,0,.052],[.13,.004,.026],[.19,.006,.006]],R=an.map(([z,y,r])=>[...Array(6)].map((_,i)=>{const t=i/6*6.2832;return[Math.cos(t)*r,y+Math.sin(t)*r*.86,z]}));for(let j=0;j<an.length-1;j++)for(let i=0;i<6;i++){const q=(i+1)%6;tri(R[j][i],R[j][q],R[j+1][i],i<3?no2:no);tri(R[j][q],R[j+1][q],R[j+1][i],i<3?no2:no)}
    miroir([0,.012,-.188],[.010,.005,-.186],[0,.0,-.232],ja);miroir([0,.004,.15],[.055,.006,.285],[0,.006,.30],no);
    /* aile : bras puis main, avec des doigts au bout */
    const a=[.03,.018,-.085],b=[.035,.012,.085],c=[.20,.02,-.115],d=[.19,.012,.075],e=[.37,.018,-.075],f=[.30,.012,.055];miroir(a,b,c,no2,[0,0,.2]);miroir(b,d,c,no,[0,.19,.2]);miroir(c,d,e,no2,[.2,.19,.37]);miroir(d,f,e,no,[.19,.30,.37]);for(let i=0;i<4;i++){const u=i/4,w=(i+.8)/4,g=lerp(-.075,.055,u),h=lerp(-.075,.055,w),x=lerp(.37,.30,u),y=lerp(.37,.30,w);miroir([x,.018,g],[y,.016,h],[lerp(.475,.36,u),.022,lerp(-.03,.105,u)],no,[x,y,.47])}
    const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aB',new T3.Float32BufferAttribute(A,1));this.a=new T3.InstancedBufferAttribute(new Float32Array(this.N*3),3);this.a.setUsage(T3.DynamicDrawUsage);g.setAttribute('aV',this.a);
    /* aV : phase du battement, amplitude (0 : il plane, ailes en V ; -1 : ailes repliées, il est posé), et blancheur du plumage */
    const m=this.m=new T3.InstancedMesh(g,new T3.ShaderMaterial({side:T3.DoubleSide,vertexColors:true,uniforms:{...U},vertexShader:GL+`attribute float aB;attribute vec3 aV;varying vec3 vC,vW;varying vec4 vF;void main(){vec3 p=position;float r=abs(aB),s=sign(aB),am=max(aV.y,0.),pl=max(-aV.y,0.),an=.16+am*(.75*sin(aV.x)-.05)+.35*am*sin(aV.x-1.1)*smoothstep(.15,.47,r);if(r>.001){float x=r;p.x=mix(s*x*cos(an),s*.045,pl);p.y=mix(p.y+x*sin(an),.02+.02*smoothstep(0.,.3,r),pl);p.z=mix(p.z+.05*am*cos(aV.x)*r,p.z*.55+r*.42,pl);}
      vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;vC=mix(color,vec3(.74,.79,.86)*(position.z>.19&&r<.001?.25:1.),aV.z);vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*.0016-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:GL+`varying vec3 vC,vW;varying vec4 vF;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float s=max(dot(N,uS),0.),h=N.y*.5+.5;vec3 c=vC*(mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ)*(.5+.6*h)+soleil()*(.25+.9*s))+vec3(.10,.13,.18)*pow(h,3.)*.12;c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`}),this.N);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;sc.add(m);
    for(let i=0;i<this.N;i++)this.L.push({p:V(),v:V(),ph:h2(i,1)*6,am:1,t:h2(i,2)*5,k:i,g:i%5===3||i%5===4?1:0,r:2.6+5*h2(i,3),h:h2(i,4)*4,w:(i%2?1:-1)*(.32+.2*h2(i,5)),a:h2(i,6)*6,pose:false,bat:1})},
  /* les oiseaux posés ont leur propre modèle, plus fin : e, orientation, tête en travers, tête baissée */
  poser(e,y,tx,tb,s=1){if(!this.g2){const g=geoPose();this.pA=new T3.InstancedBufferAttribute(new Float32Array(16),4);this.pD=new T3.InstancedBufferAttribute(new Float32Array(12),3);for(const a of[this.pA,this.pD])a.setUsage(T3.DynamicDrawUsage);g.setAttribute('aA',this.pA);g.setAttribute('aD',this.pD);const m=this.g2=new T3.InstancedMesh(g,matPoil(V(0,.150,-.055)),4);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;sc.add(m)}
    if(this.np>3)return;const n=this.np++;e.tx=lerp(e.tx||0,tx,.16);e.tb=lerp(e.tb||0,tb,.35);this.g2.setMatrixAt(n,this.mp.compose(e.p,this.qp.setFromAxisAngle(HAUTY,y),e.blanc?this.up.set(1.5*s,1.18*s,1.35*s):this.up.setScalar(s*1.08)));this.pA.setXYZW(n,e.tx,e.tb,0,0);this.pD.setXYZ(n,1,0,e.blanc?2:0);this.me[0].makeScale(0,0,0);this.m.setMatrixAt(e.k,this.me[0])},mp:new T3.Matrix4(),qp:Q(),up:V(),np:0,
  /* hauteur de la pierre sous un point (x, z), près d'une vire */
  sur(x,z,y){for(let u=y+.45;u>y-.3;u-=.008)if(F(x,u)>=z)return u;return y},
  /* où l'on dort */
  nid(o=V()){const q=PLAT.choucas,x=q.x0+.42;const z=F(x,q.y+.3)+.55;return o.set(x,this.sur(x,z,q.y)-.004,z)},
  /* le lagopède, au milieu de la Vire du soleil */
  creux(o=V()){const q=PLAT.soleil,x=lerp(q.x0,q.x1,.62);const z=F(x,q.y+.3)+.5;return o.set(x,this.sur(x,z,q.y)-.004,z)},
  neuf(){if(!this.pret)return;this.ami=null;this.inv=null;this.ten=0;for(const e of this.L){e.pose=false;e.parti=0;e.env=0;this.but(e,now);e.p.copy(tv)}const e=this.L[0];e.pose=true;e.dit=false;this.nid(e.p);const l=this.L[this.N-1];l.blanc=true;l.pose=true;l.dit=false;this.creux(l.p)},
  /* chacun tourne autour d'un point un peu plus bas que soi, au-dessus du vide ; sur le glacier, ils suivent le marcheur */
  but(e,t){const a=e.a+e.w*t,gl=Jeu.glacier&&LIEU==='glace',y=gl?tete.p.y+7.5:clamp(this.hy??2,1.5,17)+(LIEU==='glace'?2.4:0),cx=gl?tete.p.x+(e.g?8:-8):e.g?9.4:-7.6,cz=gl?tete.p.z-9:e.g?9.2:6.8;return tv.set(cx+Math.cos(a)*e.r+1.6*Math.sin(t*.21+e.k),y-1.9-e.h*.7+1.1*Math.sin(t*.5+e.k*2.1),cz+Math.sin(a)*e.r*.8)},
  /* une barre dans la main : l'un d'eux s'approche en criant. Le bras tendu, il se pose et la mange */
  mendier(dt){const a=Meteo.te<.15&&['sol','marche'].includes(Jeu.etat)&&!Jeu.intro?P.find(a=>a.oc?.k==='obj'&&a.oc.n==='barre'):null;let v=this.inv;
    if(!v){this.ten=a?this.ten+dt:0;if(this.ten>.9){let b=null;for(const e of this.L)if(!e.pose&&!e.blanc&&!(e.env>0)&&(!b||e.p.distanceTo(tete.p)<b.p.distanceTo(tete.p)))b=e;if(b){this.inv=v={e:b,t:0,pose:0,m:.5};S.choucas(b.p,2)}}return}
    const e=v.e,part=()=>{e.main=0;e.env=1.5;e.v.set(rnd(-1.4,1.4),2.3,2.4);S.ailes(e.p);this.inv=null;this.ten=-6};v.t+=dt;
    if(!a||Meteo.te>.2){part();return}
    const tend=a.hp.distanceTo(tete.p)>.4&&(a.vs||0)<.55&&a.hp.y>tete.p.y-.75;
    if(e.main){const o=a.oc;v.pose+=dt;if((a.vs||0)>1.15||a.hp.distanceTo(tete.p)<.27){part();return}
      if((v.m-=dt)<0){v.m=rnd(.5,.95);v.bec=1;hap(a,.22,28);Eclats.poudre(a.hp,2,.02,.3,.5,.5);v.n=(v.n||0)+1;if(v.n%3===0){o.u++;S.croque()}if(o.u>=3){o.fini=true;a.oc=null;note('nourri');S.choucas(e.p,3);etiquette(a.hp.clone().add(V(0,.2,0)),this.ami?'Il en redemande':'Il t\u2019a adopté',this.ami?'':'suis-le, il a quelque chose à montrer',EAU,3);part();this.ami=e;this.ten=-20;return}}
      v.bec=Math.max(0,(v.bec||0)-dt*4);return}
    /* il vole sur place devant soi, puis se pose si la main l'attend */
    v.but=(v.but||V()).copy(tend?tv.copy(a.hp).add(cote(0,.10,-.03)):tv.copy(tete.p).add(cote(a.k*.35+.12*Math.sin(now*1.7),.02+.08*Math.sin(now*2.3),-1.05)));
    if(tend&&e.p.distanceTo(v.but)<.16){e.main=1;v.pose=0;v.m=.7;hap(a,.45,70);S.ailes(e.p)}else if(v.t>16)part()},
  /* l'ami va se percher à côté du four à cristaux, tant qu'on ne l'a pas trouvé */
  perchoir(o=V()){const f=Four.cible();return f?o.set(f.x-.30,f.y-f.ry*.86,(f.zr??0)+.10):o.copy(tete.p).add(V(0,3,3))},
  maj(dt){const on=!['menu','four','crev'].includes(Jeu.etat)&&!(Jeu.glacier&&Jeu.etat!=='marche'&&Jeu.etat!=='sommet')&&Meteo.te<.6&&!Jeu.tempete;if(!on){if(this.m)this.m.visible=false;if(this.g2)this.g2.visible=false;return}this.np=0;if(!this.pret){this.faire();this.neuf()}this.m.visible=true;this.hy=damp(this.hy??tete.p.y,tete.p.y,.35,dt);const ou=LIEU+(Jeu.glacier?'g':'');if(ou!==this.ou){this.ou=ou;this.hy=tete.p.y;for(const e of this.L)if(!e.pose){this.but(e,now);e.p.copy(tv)}}this.mendier(dt);const ro=LIEU==='roche',guide=this.ami&&ro&&Four.pret&&!!Four.cible()&&Jeu.etat!=='tente';const te=Meteo.te,me=this.me||(this.me=[new T3.Matrix4(),V(1,1,1),Q(),V(),V()]),[M,un,q,d,h]=me;
    for(const e of this.L){let am;
      /* perché dans la main : il pique du bec, puis relève la tête */
      if(e.main){const a=P.find(a=>a.oc?.n==='barre'),b=this.inv?.bec||0;if(a)e.p.copy(a.hp).add(cote(0,.052,-.02));this.poser(e,Jeu.cap+Math.PI-(a?a.k:1)*.75,.8*Math.sin(Math.floor(now*1.3)*2.1)*(b>.1?0:1),b>.1?-1.25:.05*Math.sin(now*3));continue}
      /* l'ami montre l'endroit */
      if(e===this.ami&&!e.pose&&guide&&!(e.env>0)){this.perchoir(h);if(e.p.distanceTo(h)<.3||e.perche){e.perche=true;e.p.copy(h);if(tete.p.distanceTo(h)<1.15){e.perche=false;this.ami=null;e.env=1.4;e.v.set(-1,2.2,2.6);S.ailes(e.p)}if((e.t-=dt)<0){e.t=rnd(3.2,6);S.choucas(e.p,1+(Math.random()<.5))}this.poser(e,Math.PI*.86,.9*Math.sin(Math.floor(now*.5)*2.1),e.t<.25?.45:0);continue}}else if(e.perche){e.perche=false;e.env=1.2;e.v.set(-1,2,2.4)}
      if(!ro&&(e.pose||e.parti)){M.makeScale(0,0,0);this.m.setMatrixAt(e.k,M);continue}
      if(e.pose){const l=e.p.distanceTo(tete.p);e.t-=dt;
        if(e.blanc){if(l<1.75||te>.2){e.pose=false;e.parti=.01;e.v.set(2.6,1.5,4.2);S.lagopede(e.p);S.ailes(e.p);if(l<3)for(const a of P)hap(a,.6,120)}}else{
        if(l<2.6&&!e.dit){e.dit=true;S.choucas(e.p,1)}if(l<1.95||te>.2){e.pose=false;e.v.set(-1.2,2.2,2.6);e.env=1.6;e.am=1;S.ailes(e.p);S.choucas(e.p,2);if(l<3)for(const a of P)hap(a,.25,60)}}
        if(e.pose){this.poser(e,e.blanc?-1.1:.7,l<4.5?clamp(Math.atan2(-(tete.p.x-e.p.x),-(tete.p.z-e.p.z))-(e.blanc?-1.1:.7),-1.4,1.4):.8*Math.sin(Math.floor(now*.45)*2.1),e.blanc?-.42:.06*Math.sin(now*2.3));continue}am=1;q.identity()}
      /* le lagopède file droit devant, à grands coups d'ailes, puis disparaît */
      else if(e.parti){e.parti+=dt;if(e.parti>7){M.makeScale(0,0,0);this.m.setMatrixAt(e.k,M);continue}e.v.x=damp(e.v.x,7,1,dt);e.v.y=damp(e.v.y,-1.6,.8,dt);e.v.z=damp(e.v.z,8,1.2,dt);e.p.addScaledVector(e.v,dt);e.ph+=dt*(e.parti<2.2?46:14);am=e.parti<2.2?1:.15;q.setFromEuler(eu.set(.12,Math.atan2(-e.v.x,-e.v.z),.2*Math.sin(now*3),'YXZ'));eu.order='XYZ'}
      else{const inv=this.inv?.e===e&&this.inv.but,b=inv?tv.copy(inv):guide&&e===this.ami?this.perchoir(tv):this.but(e,now),env=e.env>0;if(env)e.env-=dt;d.copy(b).sub(e.p);const l=d.length();if(inv){d.multiplyScalar(Math.min(5.5,l*3.2+.35)/(l+.001))}else d.multiplyScalar(Math.min(1,(env?2:6.2)/(l+.001))*(env?.6:1));d.y+=te*1.5*Math.sin(now*3+e.k);e.v.addScaledVector(h.copy(d).multiplyScalar(1.15).sub(e.v),Math.min(1,dt*(inv?4.5:env?.7:1.5)));e.p.addScaledVector(e.v,dt);
        /* pas dans la paroi */
        if(e.p.z<2.2&&!env&&!inv&&!(guide&&e===this.ami)&&!(Jeu.glacier&&!ro))e.v.z+=dt*9;e.t-=dt;if(e.t<0){e.bat=e.bat>.5?0:1;e.t=e.bat?rnd(.7,1.8):rnd(1.2,3.6)}e.am=damp(e.am,env||inv||e.v.y>.9?1:e.bat,5,dt);am=e.am;e.ph+=dt*(9+7*e.am);
        /* il s'incline dans le virage */
        const s=Math.hypot(e.v.x,e.v.z)||1,y=Math.atan2(-e.v.x,-e.v.z),r=clamp(((Math.atan2(Math.sin(y-(e.y0??y)),Math.cos(y-(e.y0??y))))/Math.max(dt,.004))*.55,-1,1);e.y0=y;e.ro=damp(e.ro||0,r,3,dt);q.setFromEuler(eu.set(clamp(Math.atan2(e.v.y,s),-.7,.7),y,e.ro,'YXZ'));eu.order='XYZ'}
      M.compose(e.p,q,e.blanc?un.set(1.35,1.4,1.05):un.setScalar(1.12));this.m.setMatrixAt(e.k,M);this.a.setXYZ(e.k,e.ph,am,e.blanc?1:0)}
    if(this.g2){this.g2.count=this.np;this.g2.visible=this.np>0;this.g2.instanceMatrix.needsUpdate=true;this.pA.needsUpdate=true;this.pD.needsUpdate=true}
    this.m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true;
    if((this.cri-=dt)<0){this.cri=rnd(3.5,10);const e=this.L[1+Math.floor(Math.random()*(this.N-2))];if(te<.3)S.choucas(e.p,1+(Math.random()<.4))}}};
Object.assign(S,{
  /* « prriiu » : un trille aigu qui retombe */
  choucas(p,n=1){if(!this.x)return;const x=this.x,o=this.ou(p);for(let k=0;k<n;k++){const t=x.currentTime+k*.27+rnd(.03),a=x.createOscillator(),l=x.createOscillator(),lg=x.createGain(),b=x.createBiquadFilter(),g=x.createGain(),f=rnd(1750,2150);a.type='sawtooth';a.frequency.setValueAtTime(f*1.15,t);a.frequency.exponentialRampToValueAtTime(f*1.45,t+.05);a.frequency.exponentialRampToValueAtTime(f*.72,t+.24);l.frequency.value=62;lg.gain.value=f*.09;l.connect(lg).connect(a.frequency);b.type='bandpass';b.frequency.value=2900;b.Q.value=1.6;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.34,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.26);a.connect(b).connect(g).connect(o);a.start(t);l.start(t);a.stop(t+.3);l.stop(t+.3)}},
  /* le lagopède : un caquètement sec qui ralentit */
  lagopede(p){if(!this.x)return;const x=this.x,o=this.ou(p),t=x.currentTime;for(let i=0;i<13;i++){const u=t+i*.052+i*i*.0022;this.br(o,u,.03,.9*(1-i*.045),900-i*22,3.2);this.to(o,u,.035,.28*(1-i*.05),420-i*8,250,'square')}},
  ailes(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(let i=0;i<8;i++)this.br(o,t+i*.085,.06,.5*(1-i*.09),420+rnd(260),.9,'lowpass')}});
