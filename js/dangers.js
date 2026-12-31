/* ===================== Ce qui peut arriver en grimpant : rafales et pierres =====================
   Rien ne tombe sans prévenir. Une rafale siffle une seconde et demie avant de frapper : on s'accroche à deux mains.
   Une pierre gronde au-dessus : on se colle au rocher, ou on s'écarte. En facile, ils passent sans rien faire. */
const Dangers={vent:0,tv:30,ph:0,t:0,tp:26,pi:null,dit:false,ditP:false,
  /* la rafale déporte le corps, puis le rend */
  pousse(x){const s=x-(this.px||0);this.px=x;if(!s||Jeu.etat!=='grimpe')return;rig.position.x+=s;for(const a of P)a.r0.x+=s},
  neuf(){this.px=0;this.vent=0;this.tv=rnd(32,55);this.ph=0;this.tp=rnd(34,60);this.pi=null;if(this.m)this.m.visible=false},
  maj(dt){const g=LIEU==='roche'&&['grimpe','corde'].includes(Jeu.etat),y=rig.position.y,k=hard()?.7:1;
    /* rafales, au-dessus de sept mètres ; pendant la tempête, c'est la météo qui s'en charge */
    if(this.ph===0){this.vent=damp(this.vent,0,3,dt);if(g&&y>7&&Meteo.te<.2&&!Jeu.retab&&(this.tv-=dt)<0){this.ph=1;this.t=0;S.rafale(1.5);if(!this.dit){this.dit=true;etiquette(tete.p.clone().add(V(-.12,.12,-.5)),'Une rafale arrive','accroche-toi à deux mains',AMBRE,2.6)}for(const a of P)hap(a,.18,200)}}
    else{this.t+=dt;if(this.ph===1){this.vent=.25*ss(0,1.5,this.t);if(this.t>1.5){this.ph=2;this.t=0;for(const a of P)hap(a,.6,260)}}else{const f=Math.sin(Math.min(1,this.t/1.9)*Math.PI);this.vent=f*(1.05-.2*Math.sin(now*17));if(g&&f>.3){for(const a of P)if(Math.random()<dt*16)hap(a,.25+.35*f,40);}this.pousse(g?.055*f*Math.sin(this.t*4.4):0);if(this.t>1.9){this.pousse(0);this.ph=0;this.tv=rnd(42,80)*k}}
      /* neige arrachée à la paroi */
      const n=Math.ceil(this.vent*90*dt);for(let i=0;i<n;i++)Eclats.pt1(V(tete.p.x-rnd(.5,2.4),tete.p.y+rnd(-.9,1.1),F(clamp(tete.p.x-1,-XR,XR),tete.p.y)+rnd(.05,.8)),V(rnd(4,8),rnd(-.6,.8),rnd(-.3,.8)),rnd(.3,.6),rnd(.015,.05),[.88,.93,1],.5*this.vent,1)}
    if(LIEU==='roche')Jeu.rafale=Math.max(this.vent*.8,Jeu.rafale-dt*2);
    this.pierre(dt,g,y,k)},
  /* une pierre se détache sept mètres plus haut. Elle rebondit loin du mur : collé au rocher, elle passe dans le dos.
     Sous une vire ou un toit, elle part du bord et tombe derrière soi, sans danger mais pas sans bruit. */
  pierre(dt,g,y,k){const q=this.pi;
    if(!q){if(!g||y<2.2||y>21.6||Jeu.retab||clos()||(this.tp-=dt)>0)return;this.tp=rnd(50,95)*k;const c=facile()?(Math.random()<.5?-1:1)*.62:rnd(-.1,.1),x=clamp(tete.p.x+c,-XR,XR),f0=F(clamp(tete.p.x,-XR,XR),tete.p.y);let h=Math.min(HAUT+.2,tete.p.y+7),ab=0,z=0;
      for(let i=1;i<=28&&!ab;i++){const u=lerp(tete.p.y,h,i/28);if(F(x,u)-f0>.42)ab=u}
      if(ab){let u=ab,m=F(x,u);while(u<ab+1.6&&F(x,u+.08)>=m-.02){u+=.08;m=Math.max(m,F(x,u))}h=u+.06;z=Math.max(m+.14,tete.p.z+.34)}else z=F(x,h)+.16;
      this.pi={p:V(x,h,z),v:V(rnd(-.04,.04),-.3,ab?.12:0),t:0,s:.07+.05*Math.random(),att:.55,h,ab,fait:false};S.eboule(this.pi.p,.8);if(!ab)S.eboule(V(x,h-2,z),.5);for(const a of P)hap(a,.3,160);
      if(!ab||!this.ditP)etiquette(tete.p.clone().add(V(.1,.24,-.5)),'Pierre !',ab||facile()?'elle va te frôler':'colle-toi au rocher',CORAIL,1.7);if(!ab)this.ditP=true;return}
    const m=this.m||(this.m=(()=>{const g=new T3.DodecahedronGeometry(1,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const f=.75+.5*h2(Math.round(p.getX(i)*9)+Math.round(p.getY(i)*31),Math.round(p.getZ(i)*17)+5);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.8,p.getZ(i)*f)}g.computeVertexNormals();const m=new T3.Mesh(fusion([[g,0x6b5d54]]),matDecor());m.frustumCulled=false;sc.add(m);return m})());
    q.t+=dt;m.visible=true;m.scale.setScalar(q.s);if(q.t<q.att){m.position.copy(q.p).add(V(rnd(-.012,.012),rnd(-.012,.012),0));if(Math.random()<dt*20)Eclats.poudre(q.p,1,.08,.3,.6,.35);return}
    const y0=q.p.y;q.v.y-=9.8*dt;q.p.addScaledVector(q.v,dt);
    if(!q.ab){/* rebonds : elle s'écarte peu à peu, et passe à soixante centimètres du mur à hauteur de tête */
      const e=ss(q.h,tete.p.y+.3,q.p.y),b=Math.abs(Math.sin(q.t*9))*.10*(1-e);q.p.z=damp(q.p.z,F(clamp(q.p.x,-XR,XR),q.p.y)+.14+.48*e+b,14,dt);if((q.r=(q.r||0)-dt)<0&&e<.9){q.r=.24;S.caillou(q.p);Eclats.pierre(q.p,V(0,0,1),2,1.5)}}
    m.position.copy(q.p);m.rotation.x+=dt*9;m.rotation.z+=dt*6;if(Math.random()<dt*40)Eclats.poudre(q.p,1,.05,.3,.6,.35);
    if(!q.fait&&y0>=tete.p.y+.05&&q.p.y<tete.p.y+.05){q.fait=true;const d=Math.hypot(q.p.x-tete.p.x,q.p.z-tete.p.z);
      if(g&&!facile()&&d<.22+q.s*.4){note('touche');for(const a of P)hap(a,1,260);S.impact();S.ting(tete.p,true);Vie.blesser(hard()?.22:.12);Eclats.pierre(tete.p.clone().add(V(0,.1,-.25)),V(0,0,1),9);uV.value=.8;vv=.8;q.v.z=2.2;etiquette(tete.p.clone().add(V(0,-.05,-.5)),'Touché !','ton casque a encaissé. Colle-toi au rocher',CORAIL,2.2);const T=tenus();if(T.length===1&&Math.random()<(hard()?.7:.35)){S.glisse(T[0].c);Cause.noter('pierre',T[0]);lacherMain(T[0])}}
      else if(g){S.siffle(q.p);if(!facile()&&!q.ab){note('esquive');etiquette(tete.p.clone().add(V(.08,.02,-.5)),'Esquivée !','',EAU,1)}}}
    if(q.p.y<tete.p.y-16||q.t>4.5){this.pi=null;m.visible=false;if(g)S.eboule(V(q.p.x,q.p.y,q.p.z+2),.4)}}};
Object.assign(S,{
  rafale(d){if(!this.x)return;const x=this.x,o=this.ou(null,0),t=x.currentTime;for(const[f0,f1,q,v]of[[380,900,1.2,.5],[900,2300,7,.16]]){const s=x.createBufferSource(),b=x.createBiquadFilter(),g=x.createGain();s.buffer=this.pb;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d+.5);b.frequency.exponentialRampToValueAtTime(f0,t+d+2.2);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+d+.3);g.gain.exponentialRampToValueAtTime(.001,t+d+2.3);s.connect(b).connect(g).connect(o);s.start(t);s.stop(t+d+2.4)}},
  caillou(p){if(!this.x)return;const o=this.ou(p),t=this.x.currentTime;this.br(o,t,.05,.7,900+rnd(900),1.6);this.to(o,t,.05,.3,260+rnd(160),120)},
  siffle(p){if(!this.x)return;const o=this.ou(p,0),t=this.x.currentTime;this.br(o,t,.22,.5,900,1.2,'bandpass',420)}});
