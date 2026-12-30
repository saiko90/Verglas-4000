/* ===================== Les choucas =====================
   Bec jaune, cri métallique, ils jouent dans le vent sous les falaises. Les voir voler plus bas que ses pieds donne la hauteur mieux que n'importe quel chiffre.
   L'un d'eux dort sur la Vire aux choucas : il s'envole quand on arrive. Tout tient en un seul objet, les ailes battent dans la carte graphique. */
const Choucas={N:7,L:[],pret:false,cri:5,vol:0,
  faire(){if(this.pret)return;this.pret=true;const P=[],C=[],A=[],no=[.035,.036,.046],no2=[.055,.057,.072],ja=[.95,.62,.10],tri=(a,b,c,k,w=[0,0,0])=>{P.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(...k);A.push(w[i])}},
      miroir=(a,b,c,k,w)=>{tri(a,b,c,k,w);const m=p=>[-p[0],p[1],p[2]];tri(m(a),m(c),m(b),k,w&&[-w[0],-w[2],-w[1]])};
    /* corps fuselé, tête, bec, queue en éventail ; l'oiseau regarde vers -z. aB : distance au corps, pour battre des ailes */
    const an=[[-.20,.0,.004],[-.165,.012,.030],[-.10,.004,.046],[.02,0,.052],[.13,.004,.026],[.19,.006,.006]],R=an.map(([z,y,r])=>[...Array(6)].map((_,i)=>{const t=i/6*6.2832;return[Math.cos(t)*r,y+Math.sin(t)*r*.86,z]}));for(let j=0;j<an.length-1;j++)for(let i=0;i<6;i++){const q=(i+1)%6;tri(R[j][i],R[j][q],R[j+1][i],i<3?no2:no);tri(R[j][q],R[j+1][q],R[j+1][i],i<3?no2:no)}
    miroir([0,.012,-.188],[.010,.005,-.186],[0,.0,-.232],ja);miroir([0,.004,.15],[.055,.006,.285],[0,.006,.30],no);
    /* aile : bras puis main, avec des doigts au bout */
    const a=[.03,.018,-.085],b=[.035,.012,.085],c=[.20,.02,-.115],d=[.19,.012,.075],e=[.37,.018,-.075],f=[.30,.012,.055];miroir(a,b,c,no2,[0,0,.2]);miroir(b,d,c,no,[0,.19,.2]);miroir(c,d,e,no2,[.2,.19,.37]);miroir(d,f,e,no,[.19,.30,.37]);for(let i=0;i<4;i++){const u=i/4,w=(i+.8)/4,g=lerp(-.075,.055,u),h=lerp(-.075,.055,w),x=lerp(.37,.30,u),y=lerp(.37,.30,w);miroir([x,.018,g],[y,.016,h],[lerp(.475,.36,u),.022,lerp(-.03,.105,u)],no,[x,y,.47])}
    const g=new T3.InstancedBufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(C,3));g.setAttribute('aB',new T3.Float32BufferAttribute(A,1));this.a=new T3.InstancedBufferAttribute(new Float32Array(this.N*2),2);this.a.setUsage(T3.DynamicDrawUsage);g.setAttribute('aV',this.a);
    /* aV : phase du battement, et amplitude (0 : il plane, ailes en V ; -1 : ailes repliées, il est posé) */
    const m=this.m=new T3.InstancedMesh(g,new T3.ShaderMaterial({side:T3.DoubleSide,vertexColors:true,uniforms:{...U},vertexShader:GL+`attribute float aB;attribute vec2 aV;varying vec3 vC,vW;varying vec4 vF;void main(){vec3 p=position;float r=abs(aB),s=sign(aB),am=max(aV.y,0.),pl=max(-aV.y,0.),an=.16+am*(.75*sin(aV.x)-.05)+.35*am*sin(aV.x-1.1)*smoothstep(.15,.47,r);if(r>.001){float x=r;p.x=mix(s*x*cos(an),s*.045,pl);p.y=mix(p.y+x*sin(an),.02+.02*smoothstep(0.,.3,r),pl);p.z=mix(p.z+.05*am*cos(aV.x)*r,p.z*.55+r*.42,pl);}
      vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;vC=color;vec3 d=w.xyz-cameraPosition;float l=length(d);d/=l;vF=vec4(brumeB(d),1.-exp(-l*.0016-max(l-1.3,0.)*uG));gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:GL+`varying vec3 vC,vW;varying vec4 vF;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float s=max(dot(N,uS),0.),h=N.y*.5+.5;vec3 c=vC*(mix(vec3(.24,.34,.56),vec3(.50,.68,.92),uJ)*(.5+.6*h)+soleil()*(.25+.9*s))+vec3(.10,.13,.18)*pow(h,3.)*.12;c=mix(c,vF.rgb,vF.a);gl_FragColor=vec4(fin(c),1.);
      #include <colorspace_fragment>
      }`}),this.N);m.instanceMatrix.setUsage(T3.DynamicDrawUsage);m.frustumCulled=false;m.visible=false;sc.add(m);
    for(let i=0;i<this.N;i++)this.L.push({p:V(),v:V(),ph:h2(i,1)*6,am:1,t:h2(i,2)*5,k:i,r:3+5*h2(i,3),h:h2(i,4)*4,w:(i%2?1:-1)*(.32+.2*h2(i,5)),a:h2(i,6)*6,pose:false,bat:1})},
  /* où l'on dort */
  nid(o=V()){const q=PLAT.choucas,x=q.x0+.42;return o.set(x,q.y+.075,F(x,q.y+.3)+.55)},
  neuf(){if(!this.pret)return;for(const e of this.L){e.pose=false;this.but(e,now);e.p.copy(tv)}const e=this.L[0];e.pose=true;e.vu=false;this.nid(e.p)},
  /* chacun tourne autour d'un point un peu plus bas que soi, au-dessus du vide */
  but(e,t){const a=e.a+e.w*t,y=clamp(this.hy??2,1.5,17);return tv.set(-7.6+Math.cos(a)*e.r+1.6*Math.sin(t*.21+e.k),y-1.9-e.h*.7+1.1*Math.sin(t*.5+e.k*2.1),6.8+Math.sin(a)*e.r*.8)},
  maj(dt){const on=LIEU==='roche'&&!['menu','four'].includes(Jeu.etat)&&Meteo.te<.6;if(!on){if(this.m)this.m.visible=false;return}if(!this.pret){this.faire();this.neuf()}this.m.visible=true;this.hy=damp(this.hy??tete.p.y,tete.p.y,.35,dt);const te=Meteo.te,me=this.me||(this.me=[new T3.Matrix4(),V(1,1,1),Q(),V(),V()]),[M,un,q,d,h]=me;
    for(const e of this.L){let am;
      if(e.pose){const l=e.p.distanceTo(tete.p);e.t-=dt;q.setFromEuler(eu.set(.62+.05*Math.sin(now*2.3),.7+.5*Math.sin(Math.floor(now*.45)*2.1),0,'YXZ'));eu.order='XYZ';am=-1;
        if(l<2.6&&!e.dit){e.dit=true;S.choucas(e.p,1)}if(l<1.95||te>.2){e.pose=false;e.v.set(-1.2,2.2,2.6);e.env=1.6;e.am=1;S.ailes(e.p);S.choucas(e.p,2);if(l<3)for(const a of P)hap(a,.25,60)}}
      else{const b=this.but(e,now),env=e.env>0;if(env)e.env-=dt;d.copy(b).sub(e.p);const l=d.length();d.multiplyScalar(Math.min(1,(env?2:6.2)/(l+.001))*(env?.6:1));d.y+=te*1.5*Math.sin(now*3+e.k);e.v.addScaledVector(h.copy(d).multiplyScalar(1.15).sub(e.v),Math.min(1,dt*(env?.7:1.5)));e.p.addScaledVector(e.v,dt);
        /* pas dans la paroi */
        if(e.p.z<2.2&&!env)e.v.z+=dt*9;e.t-=dt;if(e.t<0){e.bat=e.bat>.5?0:1;e.t=e.bat?rnd(.7,1.8):rnd(1.2,3.6)}e.am=damp(e.am,env||e.v.y>.9?1:e.bat,5,dt);am=e.am;e.ph+=dt*(9+7*e.am);
        /* il s'incline dans le virage */
        const s=Math.hypot(e.v.x,e.v.z)||1,y=Math.atan2(-e.v.x,-e.v.z),r=clamp(((Math.atan2(Math.sin(y-(e.y0??y)),Math.cos(y-(e.y0??y))))/Math.max(dt,.004))*.55,-1,1);e.y0=y;e.ro=damp(e.ro||0,r,3,dt);q.setFromEuler(eu.set(clamp(Math.atan2(e.v.y,s),-.7,.7),y,e.ro,'YXZ'));eu.order='XYZ'}
      M.compose(e.p,q,un.setScalar(1.12));this.m.setMatrixAt(e.k,M);this.a.setXY(e.k,e.ph,am)}
    this.m.instanceMatrix.needsUpdate=true;this.a.needsUpdate=true;
    if((this.cri-=dt)<0){this.cri=rnd(5,14);const e=this.L[1+Math.floor(Math.random()*(this.N-1))];if(te<.3)S.choucas(e.p,1+(Math.random()<.4))}}};
Object.assign(S,{
  /* « prriiu » : un trille aigu qui retombe */
  choucas(p,n=1){if(!this.x)return;const x=this.x,o=this.ou(p);for(let k=0;k<n;k++){const t=x.currentTime+k*.27+rnd(.03),a=x.createOscillator(),l=x.createOscillator(),lg=x.createGain(),b=x.createBiquadFilter(),g=x.createGain(),f=rnd(1750,2150);a.type='sawtooth';a.frequency.setValueAtTime(f*1.15,t);a.frequency.exponentialRampToValueAtTime(f*1.45,t+.05);a.frequency.exponentialRampToValueAtTime(f*.72,t+.24);l.frequency.value=62;lg.gain.value=f*.09;l.connect(lg).connect(a.frequency);b.type='bandpass';b.frequency.value=2900;b.Q.value=1.6;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.34,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.26);a.connect(b).connect(g).connect(o);a.start(t);l.start(t);a.stop(t+.3);l.stop(t+.3)}},
  ailes(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;for(let i=0;i<8;i++)this.br(o,t+i*.085,.06,.5*(1-i*.09),420+rnd(260),.9,'lowpass')}});
