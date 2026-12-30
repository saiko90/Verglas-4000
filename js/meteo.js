/* ===================== Météo =====================
   Le baromètre de la montre baisse d'abord. Puis une muraille de nuages noirs monte derrière le Cervin, le vent forcit, et la neige bouche la vue.
   te : force de la tempête, nu : avance des nuages, dp : variation de pression en hPa, raf : rafale du moment. Tout va de 0 à 1 sauf dp. */
const pressionA=h=>1013.25*Math.pow(1-2.25577e-5*h,5.25588);
const Meteo={ph:'beau',t:0,te:0,nu:0,dp:0,raf:0,hist:[],th:0,aube:0,bip:0,
  neuf(){Object.assign(this,{ph:'beau',t:0,te:0,nu:0,dp:0,raf:0,aube:0,bip:0,eclat:false,tn:false,plan:null});this.hist=[...Array(26)].map((_,i)=>.5*Math.sin(i*.9)*n2(i,4));U.uMer.value=0},
  /* altitude réelle du Cervin, au pied de l'arête */
  alt(){return(Jeu.glacier||LIEU==='glace'?3243:3253)+Math.max(-3,Jeu.etat==='tente'?Tente.y+.7:rig.position.y)},
  pression(){return pressionA(this.alt())+this.dp},
  temp(){return Math.round(-6-(this.aube?5*Math.exp(-this.aube/90):0)-13*this.te-3*this.nu*(1-this.te))},
  tendance(){const h=this.hist,d=h[h.length-1]-h[h.length-9];return d<-1.1?'chute rapide':d<-.35?'en baisse':d>.35?'remonte':'stable'},
  /* premier signe : la montre bipe */
  baisse(){if(this.ph!=='beau')return;this.ph='baisse';this.t=0;this.alerte()},
  alerte(){this.bip=2.4;S.bip(P[0].hp);hap(P[0],.6,120);wait(.5).then(()=>{S.bip(P[0].hp);hap(P[0],.6,120)})},
  /* le front arrive : une bonne minute avant qu'il soit là */
  lancer(){this.ph='approche';this.t=0;if(this.dp>-4){this.dp=-4.5;this.hist=[...Array(26)].map((_,i)=>-4.5*ss(8,25,i))}this.nu=Math.max(this.nu,.3);this.alerte()},
  finir(){this.ph='fin';this.t=0},
  /* le lendemain matin : ciel lavé, mer de nuages */
  matin(){this.ph='beau';this.te=this.nu=this.raf=0;this.dp=3;this.aube=.01;this.hist=[...Array(26)].map((_,i)=>lerp(-15,3,ss(0,17,i)));U.uMer.value=1;U.uJ.value=.07},
  get active(){return this.ph==='approche'||this.ph==='tempete'},
  /* ----- Grande falaise : le temps qu'il fera est tiré au sort à chaque montée. Le baromètre baisse quatre mètres avant ; quand le front arrive, on s'abrite n'importe où, ou on fonce au sommet ----- */
  tirer(){const m=memo.lire(),y=!m.orages?9.2:Math.random()<.2?null:[5,7.4,9.2,9.2,11.8,14.5][Math.floor(Math.random()*6)];this.plan=y===null?null:{y};this.battue=null},
  suivre(){const p=this.plan;if(!p||LIEU!=='roche'||Jeu.aventure||Jeu.tempete||!['sol','grimpe','corde'].includes(Jeu.etat))return;const y=rig.position.y;if(this.ph==='beau'&&!Vie.dormi&&y>p.y-4)this.baisse();if(y>=p.y-.02){this.plan=null;const n=(memo.lire().orages||0)+1;memo.ecrire({orages:n});Jeu.biv=true;this.lancer();if(Tuto.on)Tuto.lancer(memo.lire().nuits?'orage':'bivouac');else etiquette(tete.p.clone().add(V(.05,.1,-.55)),'La tempête arrive','abrite-toi, ou fonce au sommet',CORAIL,4)}},
  maj(dt){this.suivre();if(this.bip>0)this.bip-=dt;const v=facile()?.75:hard()?1.25:1,calme=['menu','sommet'].includes(Jeu.etat);
    if(!calme&&!Jeu.intro){this.t+=dt;if(this.aube)this.aube+=dt;
      if(this.ph==='baisse'){this.dp=Math.max(-5,this.dp-dt*.13);/* les premiers nuages pointent pendant qu'on monte vers la Grande Vire */if(LIEU==='roche')this.nu=Math.max(this.nu,.29*ss(0,9,rig.position.y))}
      else if(this.ph==='approche'){const t=this.t*v;this.nu=Math.min(1,Math.max(this.nu,.3+.7*ss(0,88,t)));this.dp=Math.max(-15,this.dp-dt*.2);this.te=ss(58,104,t);if(t>104){this.ph='tempete';this.t=0}}
      else if(this.ph==='tempete'){this.te=1;this.nu=1;if(this.t>210)this.finir()}
      else if(this.ph==='fin'){this.te=Math.max(0,this.te-dt/22);this.nu=Math.max(0,this.nu-dt/45);this.dp=Math.min(2,this.dp+dt*.35);if(!this.te&&!this.nu)this.ph='beau'}
      if((this.th-=dt)<0){this.th=2.2;this.hist.push(this.dp+(Math.random()-.5)*.12);if(this.hist.length>26)this.hist.shift()}
      if(this.active&&!this.tn&&this.te>.12){this.tn=true;S.tonnerre()}
      /* un éclat de glace arraché par le vent : première blessure */
      if(this.active&&!this.eclat&&this.te>.55&&!clos()&&joue()){this.eclat=true;const i=P[1].etat==='main'?1:0;S.casse(P[i].hp,.5);Eclats.plaque(P[i].hp.clone(),V(0,0,1),.07);Vie.blesser(.24,i,'Un éclat de glace','il t\u2019a ouvert la main')}}
    const g=n2(now*.42,3.3),b=ss(.45,.85,g);this.raf=this.te*(.32+.68*b);
    U.uO.value=damp(U.uO.value,calme?0:this.te*.96,2,dt);U.uK.value=damp(U.uK.value,calme?0:this.nu,2,dt);U.uG.value=.085*Math.pow(U.uO.value,1.6);if(!this.aube)U.uMer.value=0;
    const q=this.vc||(this.vc=V());q.set(CERV.x,0,CERV.z).applyAxisAngle(HAUTY,Vide.loin.rotation.y).normalize();U.uC.value.copy(q);
    const n=this.n;n.visible=U.uO.value>.03&&Jeu.etat!=='menu';if(n.visible){const u=n.material.uniforms;const w=1.5+7.5*this.raf;this.vent=(this.vent||0)+dt*w;u.uV.value.set(this.vent*.92,-this.vent*.2-now*.7,this.vent*.34+Math.sin(now*.5)*.3);u.uD.value.set(w*.92,-w*.2-.7,w*.34);u.uF.value=U.uO.value;u.uH.value=Eclats.pt.material.uniforms.uH.value;Jeu.etat==='four'?(Four.pt(-1.6,-.2,-2.7,u.uB0.value),Four.pt(1.6,2.1,.1,u.uB1.value)):Tente.boite(u.uB0.value,u.uB1.value)}}};
/* flocons de la tempête : calculés par la carte graphique, étirés dans le sens du vent, un seul appel de dessin */
{const N=2400,p=new Float32Array(N*3),s=new Float32Array(N);for(let i=0;i<N;i++){p.set([Math.random(),Math.random(),Math.random()],i*3);s[i]=Math.random()}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('aS',new T3.BufferAttribute(s,1));
 const m=Meteo.n=new T3.Points(g,new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uV:{value:V()},uD:{value:V()},uF:{value:0},uH:{value:900},uJ:U.uJ,uB0:{value:V(9,9,9)},uB1:{value:V(9,9,9)}},
   vertexShader:`attribute float aS;uniform vec3 uV,uD,uB0,uB1;uniform float uF,uH;varying float vA;varying vec3 vE;void main(){vec3 B=vec3(9.,5.6,9.);vec3 q=mod(position*B+uV*(.6+.8*fract(aS*7.3))-cameraPosition,B)-B*.5;vec3 w=q+cameraPosition;float l=length(q);vA=smoothstep(.4,1.,l)*smoothstep(4.5,2.6,l)*step(aS,uF);
     vec3 a=step(uB0,w)*step(w,uB1);vA*=1.-a.x*a.y*a.z;vec4 p=viewMatrix*vec4(w,1.);vec4 c=projectionMatrix*p,e=projectionMatrix*viewMatrix*vec4(w+uD*.028,1.);vec2 d=(e.xy/max(e.w,.05)-c.xy/max(c.w,.05));d.x*=projectionMatrix[1][1]/projectionMatrix[0][0];
     float r=uH*(.0075+.014*aS*aS)/max(-p.z,.1),t=length(d)*uH*.67,k=clamp(1.+t/max(r,1.),1.,7.);vE=vec3(d/max(length(d),1e-5),k);gl_Position=c;gl_PointSize=vA<.01?0.:clamp(r*k,1.5,64.);}`,
   fragmentShader:`uniform float uJ;varying float vA;varying vec3 vE;void main(){vec2 q=(gl_PointCoord-.5)*vec2(2.,-2.);float u=dot(q,vE.xy),v=dot(q,vec2(-vE.y,vE.x))*vE.z;float a=smoothstep(1.,.2,length(vec2(u,v)))*vA*mix(.9,.6,(vE.z-1.)/6.);if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.40,.48,.60),vec3(.94,.97,1.),uJ*.7+.3),a);
     #include <colorspace_fragment>
     }`}));m.frustumCulled=false;m.renderOrder=21;m.visible=false;sc.add(m)}
Object.assign(S,{
  bip(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;for(const u of[0,.13])this.to(o,t+u,.08,.22,2350,null,'square')},
  tonnerre(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;for(const[u,v,f]of[[0,.5,150],[.35,.7,95],[1.1,.45,120],[1.9,.3,80]])this.br(o,t+u,2.4,v,f,.6,'lowpass')},
  toile(k=1){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;for(let i=0;i<3;i++)this.br(o,t+i*.05+rnd(.04),.09,.32*k,420+rnd(500),.9)},
  zip(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.br(o,t,.06,.16,3200+rnd(1400),5)},
  piton(p,k){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime,f=1150+1500*k;this.br(o,t,.03,1,3800,1.4);for(const[m,v,d]of[[1,.34,.3],[2.3,.18,.22],[3.9,.1,.14]])this.to(o,t,d,v,f*m);this.to(o,t,.06,.5,240,120)},
  croque(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;for(let i=0;i<5;i++)this.br(o,t+i*.045+rnd(.02),.035,.3,1500+rnd(1600),2.2)},
  gorgee(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.to(o,t,.13,.3,190,410);this.to(o,t+.16,.09,.2,330,180)},
  bande(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.br(o,t,.12,.14,1900+rnd(900),1.2)},
  allume(){if(!this.x)return;const o=this.ou(null,0),t=this.x.currentTime;this.br(o,t,.03,.5,4200,2);this.br(o,t+.12,.35,.5,500,.7,'lowpass')},
  /* souffle du réchaud, en continu tant qu'il est allumé */
  rechaud(on){if(!this.x)return;if(on&&!this.re){const x=this.x,s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.nb;s.loop=true;b.type='bandpass';b.frequency.value=900;b.Q.value=.6;g.gain.setValueAtTime(.0001,x.currentTime);g.gain.linearRampToValueAtTime(.055,x.currentTime+.5);s.connect(b).connect(g).connect(this.m);s.start();this.re={s,g}}else if(!on&&this.re){const{s,g}=this.re,t=this.x.currentTime;g.gain.setTargetAtTime(0,t,.1);s.stop(t+.6);this.re=null}}});
