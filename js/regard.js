/* ===================== Les pieds au regard =====================
   Sans manettes, plus de joysticks, et les deux mains tiennent les prises. Alors le pied va là où on regarde.
   On baisse la tête, on regarde un pied : il s'allume et se lève. On regarde l'appui voulu : il y va, et il se pose si on ne le quitte pas des yeux.
   Relever la tête trop tôt annule tout, le pied revient d'où il était. C'est la règle des grimpeurs : on regarde son pied jusqu'à ce qu'il soit posé.
   Le casque ne suit pas les yeux, seulement la tête. Un point de visée montre donc où l'on regarde, et la tête n'a que la moitié du chemin à faire : les yeux font le reste. */
const Regard={PRENDRE:.36,POSER:.50,b:null,p:null,an:null,zone:null,t:0,te:0,ci:null,dits:0,
  actif(){return Jeu.vr&&Jeu.nues},
  /* de la tête à la paroi. De 36 à 64 degrés vers le bas, on balaie des genoux jusqu'au bout des jambes */
  viser(){const h=Math.asin(clamp(-tete.f.y,-1,1))*DEG,l=Math.atan2(tete.f.x,-tete.f.z)*DEG;return{x:tete.p.x+clamp(l/28,-1.3,1.3)*.46,y:tete.p.y-lerp(1.04,1.95,clamp((h-36)/28))}},
  /* le point visé glisse vers ce qu'il y a de bon tout près : une prise, une marche, une glace saine */
  aimant(p){const c=this.ci;if(c&&Math.hypot(p.x-c.px,p.y-c.py)<.022)return c;let m=null;const h=LIEU==='roche'?sousPied(p.x,p.y):null;
    if(h)m={x:lerp(p.x,h.x,.8),y:h.y+.045};else for(let i=0;i<13;i++){const r=i?i<7?.05:.10:0,a=i*1.0472+(i<7?0:.52),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r,s=appui(x,y)-1.6*r;if(!m||s>m.s+.02)m={x,y,s}}
    m.px=p.x;m.py=p.y;return this.ci=m},
  loin(b,x,y){return Math.hypot(x-b.p.x,(y-b.p.y)*.8)},
  prendre(b,seul){b.av={p:b.p.clone(),q:b.q,man:b.man,gl:b.gl,pend:b.pend,seul};prendrePied(b);b.yx=true;this.b=b;this.t=0;this.an={...this.p};this.ci=null;S.clic();if(!seul&&this.dits<3){this.dits++;etiquette(b.p.clone().add(V(b.k*.18,.24,.08)),b.k<0?'Pied gauche':'Pied droit','regarde où le poser',EAU,1.6)}},
  poser(){const b=this.b;b.yx=false;this.b=null;poserPied(b);this.zone={...this.p};this.t=0;this.an={...this.p}},
  /* on a relevé la tête, ou changé de pied : il retourne à sa place */
  rendre(dit){const b=this.b,a=b.av;this.b=null;b.yx=false;b.act=false;this.t=0;if(a.pend){b.pend=true;b.man=false;b.q=0;b.t=1;return}
    b.a.copy(b.p);b.b.copy(a.p);b.t=0;b.dit=false;b.q=a.q;b.man=a.man;b.gl=a.gl;if(dit&&a.p.distanceTo(b.p)>.09&&(this.trop=(this.trop||0)+1)<4)etiquette(tete.p.clone().add(V(b.k*.1,-.16,-.5)),'Regarde ton pied','jusqu\u2019à ce qu\u2019il soit posé',AMBRE,1.8)},
  faire(){const m=this.m=new T3.Mesh(new T3.PlaneGeometry(.3,.3),new T3.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uK:{value:0},uA:{value:0},uV:{value:0},uC:{value:new T3.Color()}},
    vertexShader:`varying vec2 u;void main(){u=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    /* uV : 0, le point de visée ; 1, le cercle qui se remplit autour du pied */
    fragmentShader:`uniform float uK,uA,uV;uniform vec3 uC;varying vec2 u;void main(){float r=length(u),a=fract(atan(u.x,u.y)/6.28319+1.),w=fwidth(r)*1.2;
      /* le point, dans son petit rond */
      float pt=smoothstep(.0115+w,.0115-w,r),an=smoothstep(.0045+w,.0045-w,abs(r-.036)),om=max(smoothstep(.0175+w,.0175-w*2.,r),smoothstep(.0105+w,.0105-w*2.,abs(r-.036)));
      /* le cercle : un filet pâle, et la part déjà faite, deux fois plus large */
      float pl=step(a,uK),e=mix(.0040,.0100,pl),ar=smoothstep(e+w,e-w,abs(r-.115))*mix(.55,1.,pl),oa=smoothstep(e+.0065+w,e+.0065-w*2.,abs(r-.115));
      float c=mix(max(pt,an),ar,uV),o=mix(om*.65,oa*.60,uV),al=max(c,o);gl_FragColor=vec4(mix(uC,min(uC*1.35+.12,vec3(1.)),pl*uV)*c/max(al,.001),al*uA);
      #include <colorspace_fragment>
      }`}));m.renderOrder=32;m.frustumCulled=false;m.visible=false;sc.add(m)},
  maj(dt){
    if(this.actif()&&hard()&&!Jeu.regarde&&!Tuto.actif&&Jeu.etat==='grimpe'&&(this.rap||0)<2&&bottes.every(b=>b.pend)&&(this.pe=(this.pe||0)+dt)>3.5){this.pe=-20;this.rap=(this.rap||0)+1;etiquette(tete.p.clone().add(V(0,-.24,-.5)),'Tes pieds pendent','baisse la tête et regarde-les',AMBRE,2.4)}
    if(!this.actif()||!Jeu.regarde){if(this.b){const b=this.b;['chute','crev','sommet','menu'].includes(Jeu.etat)?(b.yx=b.act=false,this.b=null):this.k>.6&&!this.pris?this.poser():this.rendre(true)}
      this.p=this.zone=this.ci=null;this.te=0;if(this.m){const u=this.m.material.uniforms.uA;u.value=damp(u.value,0,14,dt);this.m.visible=u.value>.02}return}
    if(!this.m)this.faire();this.pe=0;const v=this.viser();if(!this.p){this.p=v;this.an={...v};this.t=0}else{const p=this.p,d=Math.hypot(v.x-p.x,v.y-p.y),k=1-Math.exp(-dt*(5+90*d));p.x+=(v.x-p.x)*k;p.y+=(v.y-p.y)*k}
    const p=this.p,[g,d]=bottes,vi=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.8);this.te+=dt;if(vi(p,this.an)>.045){this.an={...p};this.t=0}else this.t+=dt;if(this.zone&&vi(p,this.zone)>.11)this.zone=null;
    let k=0,pied=null,b=this.b;
    if(b&&!b.yx){this.b=b=null;this.t=0}
    if(!b){/* un pied qui pend se lève tout seul, du côté où l'on regarde ; un pied posé, il faut le regarder un instant */
      const L=bottes.filter(o=>o.pend&&!o.act);if(L.length&&this.te>.18&&!this.zone){const o=L.length>1?(p.x<tete.p.x?g:d):L[0],q=o===g?d:g;if(q.pend||this.loin(q,p.x,p.y)>.13){this.prendre(o,true);b=o}}
      if(!b&&!this.zone){const o=this.loin(g,p.x,p.y)<this.loin(d,p.x,p.y)?g:d;if(!o.pend&&!o.act&&o.t>=1&&this.loin(o,p.x,p.y)<.13){pied=o;k=this.t/this.PRENDRE;if(k>=1){this.prendre(o);b=o;k=0}}}}
    else{const o=b===g?d:g;
      /* il pendait, et l'on regarde maintenant l'autre pied, ou l'autre côté : on change */
      if(b.av.seul&&o.pend&&(p.x-tete.p.x)*b.k<-.05){this.rendre();this.prendre(o,true);b=o}
      const c=this.aimant(p),q=1-Math.exp(-dt*14);b.tp.x+=(c.x-b.tp.x)*q;b.tp.y+=(c.y-b.tp.y)*q;limiter(b);
      this.pris=!o.pend&&!o.act&&this.loin(o,b.tp.x,b.tp.y)<.115;const bouge=b.av.pend||vi({x:b.tp.x,y:b.tp.y},b.av.p)>.07;
      if(this.pris){/* la place est prise par l'autre pied : à force de le regarder, c'est lui qu'on prend */k=this.t/.8;pied=o;if(k>=1){this.rendre();this.zone=null;this.prendre(o);pied=null;b=o;k=0}}
      else{/* sur un mauvais appui, le cercle se remplit bien plus lentement */k=this.t/(!bouge?1.2:appui(b.tp.x,b.tp.y)<.38?1.5:this.POSER);if(k>=1){this.poser();b=null;k=0}}this.k=k}
    /* ce qu'on voit */
    const m=this.m,u=m.material.uniforms,su=pied||b,x=su?(su===b?b.tp.x:su.p.x):p.x,y=su?(su===b?b.tp.y:su.p.y)+.03:p.y,z=F(x,y);tv.set(x,y,z+(su?.075:.03));if(m.visible&&(u.uV.value>.5)===!!su)m.position.lerp(tv,1-Math.exp(-dt*26));else m.position.copy(tv);
    m.visible=true;m.lookAt(tete.p);u.uV.value=su?1:0;u.uK.value=clamp(k);u.uA.value=damp(u.uA.value,1,10,dt);u.uC.value.set(b?(this.pris&&!pied?0x9aa6ae:b.cat||teinteQ(appui(b.tp.x,b.tp.y))):CLAIR)}};
