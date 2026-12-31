/* ===================== La table d'orientation =====================
   Au sommet, on tourne la tête et les montagnes disent leur nom. Suisse : noms, places et altitudes de swissNAMES3D (©swisstopo). Italie et France : placés d'après leurs coordonnées.
   Chacun a été vérifié dans le relief (outils/cervin/pics.py) : d'ici, on le voit vraiment. */
const PICS=[ /* nom, altitude, est, nord */
  ['Blüemlisalp',3660,2625579,1148661],['Ober Gabelhorn',4063,2617753,1098579],['Zinalrothorn',4221,2619460,1101509],['Weisshorn',4505,2621453,1105565],['Jungfrau',4158,2640192,1154077],['Mönch',4106,2642835,1156513],['Aletschhorn',4194,2642627,1146132],['Finsteraarhorn',4274,2652735,1154237],
  ['Nadelhorn',4327,2632893,1106465],['Dom',4546,2632500,1104798],['Täschhorn',4491,2632376,1103631],['Zermatt',1608,2624042,1096619,1],['Alphubel',4203,2632907,1101352],['Allalinhorn',4027,2635294,1099497],['Rimpfischhorn',4199,2634483,1096939],['Strahlhorn',4190,2635888,1095846],['Gornergrat',3130,2626812,1092476],
  ['Mont Rose, pointe Dufour',4633,2633206,1087350],['Liskamm',4532,2630796,1085731],['Breithorn',4160,2623972,1087761],['Petit Cervin',3883,2622592,1087467],['Testa Grigia',3315,2627095,1075463],['Grand Tournalin',3379,2619361,1080037],
  ['Tersiva',3515,2602848,1051858],['Breuil-Cervinia',2050,2614865,1087219,1],['Grand Paradis',4061,2586633,1040706],['Grivola',3969,2585897,1049330],['Rutor',3486,2565515,1053204],
  ['Mont Vélan',3720,2585407,1082349],['Mont Blanc',4807,2555406,1075825],['Grandes Jorasses',4208,2565040,1079738],['Dent d\u2019Hérens',4173,2612896,1090945],['Grand Combin',4310,2589186,1087341],['Mont Collon',3637,2605333,1091725],['Pigne d\u2019Arolla',3779,2601285,1093314],
  ['Dents du Midi',3257,2560188,1112309],['Grand Muveran',3051,2575895,1120685],['Haut de Cry',2970,2581210,1121010],['Les Diablerets',3216,2580872,1128143],['Dent Blanche',4357,2613415,1098086],['Grand Cornier',3961,2613382,1100079],['Wildstrubel',3244,2606921,1138777]];
const Horizon={m:null,al:0,COL:3,LI:14,LW:680,LH:72,D:420,IN:52/DEG,
  /* les étiquettes : une seule image, un seul dessin. Chaque nom est écrit en biais, comme sur les vieilles tables d'orientation */
  faire(){if(this.m)return;const cv=document.createElement('canvas');cv.width=this.COL*this.LW;cv.height=this.LI*this.LH;const g=cv.getContext('2d');this.lg=PICS.map(([n,h,,,v],i)=>{const x=(i%this.COL)*this.LW+10,y=Math.floor(i/this.COL)*this.LH+this.LH/2;let l=0;g.textBaseline='middle';g.lineJoin='round';for(const[t,c,p,s]of[[n,v?EAU:CLAIR,800,50],[metres(h),AMBRE,700,42]]){g.font=`${p} ${s}px ${FN}`;g.strokeStyle='rgba(16,44,74,.62)';g.lineWidth=9;g.strokeText(t,x+l,y);g.fillStyle=c;g.fillText(t,x+l,y);l+=g.measureText(t).width+14}return Math.min(this.LW-10,l+4)});
    const t=new T3.CanvasTexture(cv);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=8;const n=PICS.length,q=n*8;this.geo=new T3.BufferGeometry();for(const[k,s]of[['position',3],['uv',2],['aD',2]])this.geo.setAttribute(k,new T3.BufferAttribute(new Float32Array(q*s),s));const I=[];for(let i=0;i<n*2;i++)I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);this.geo.setIndex(I);
    this.m=new T3.Mesh(this.geo,new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,uniforms:{tE:{value:t},uG:{value:new T3.Vector2(0,-1)},uAl:{value:0}},
      /* seuls les noms proches du regard s'allument */
      vertexShader:`attribute vec2 aD;uniform vec2 uG;varying vec2 vU;varying float vA;void main(){vU=uv;float a=degrees(acos(clamp(dot(aD,uG),-1.,1.)));vA=smoothstep(31.,15.,a);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D tE;uniform float uAl;varying vec2 vU;varying float vA;void main(){vec4 c=vU.x<0.?vec4(.93,.97,.98,smoothstep(1.,.3,abs(vU.y))*.8):texture2D(tE,vU);c.a*=vA*uAl;if(c.a<.01)discard;gl_FragColor=c;
      #include <colorspace_fragment>
      }`}));this.m.frustumCulled=false;this.m.renderOrder=6;this.m.visible=false;sc.add(this.m)},
  /* où est chaque sommet, vu d'ici : la Terre est ronde, à soixante kilomètres il en manque deux cent cinquante mètres */
  poser(){this.faire();const L=LONGUEURS[Long.k-1],az=L.az/DEG,r=[-Math.cos(az),Math.sin(az)],o=[Math.sin(az),Math.cos(az)],h=tete.p,E=2617000+L.E+h.x*r[0]+(h.z+L.zd)*o[0],N=1091000+L.N+h.x*r[1]+(h.z+L.zd)*o[1],A=Repere.alt+h.y,D=this.D,u=D/DEG,P=this.geo.attributes.position,U=this.geo.attributes.uv,V2=this.geo.attributes.aD,ci=Math.cos(this.IN),si=Math.sin(this.IN),T=[];
    this.L=PICS.map(([n,alt,e,no],i)=>{const de=e-E,dn=no-N,d=Math.hypot(de,dn);return{i,n,x:(de*r[0]+dn*r[1])/d,z:(de*o[0]+dn*o[1])/d,a:Math.atan2(de,dn)*DEG,e:Math.atan2(alt-A-d*d/(2*6371000)*.87,d)*DEG,l:this.lg[i]*1.74/this.LH}});
    /* deux noms trop serrés : l'un des deux monte d'un cran */
    const seul=(p,s)=>T.every(q=>{let da=p.a-q.a;da-=Math.round(da/360)*360;const de=p.e+s-q.e-q.s,t=da*ci+de*si,w=-da*si+de*ci;return Math.abs(w)>1.08||t>q.l+.4||t<-p.l-.4});
    for(const p of[...this.L].sort((a,b)=>b.e-a.e)){let s=.9;while(!seul(p,s)&&s<9)s+=.35;p.s=s;T.push(p)}
    for(const p of this.L){const i=p.i,R0=[-p.z,p.x],pt=(k,da,el)=>{P.setXYZ(k,h.x+p.x*D+R0[0]*da*u,h.y+D*Math.tan(el/DEG),h.z+p.z*D+R0[1]*da*u);V2.setXY(k,p.x,p.z)},b=i*8,w=.045,y0=p.e+.18,y1=p.e+p.s;
      [[-w,y0],[w,y0],[w,y1],[-w,y1]].forEach(([x,y],j)=>{pt(b+j,x,y);U.setXY(b+j,-1,x>0?1:-1)});
      const H=.87,x0=.12,cx=(i%this.COL)*this.LW,cy=Math.floor(i/this.COL)*this.LH,W=this.COL*this.LW,HH=this.LI*this.LH,lg=this.lg[i];
      [[0,-H],[p.l,-H],[p.l,H],[0,H]].forEach(([a,v],j)=>{pt(b+4+j,x0+a*ci-v*si,y1+.35+a*si+v*ci);U.setXY(b+4+j,(cx+(a?lg:0)+4)/W,1-(cy+(v<0?this.LH:0))/HH)})}
    for(const k of['position','uv','aD'])this.geo.attributes[k].needsUpdate=true},
  /* appelé à chaque image */
  maj(dt){const on=Jeu.etat==='sommet'&&!Asc.inter&&Asc.la;if(on&&!this.on)this.poser();this.on=on;this.al=damp(this.al,on?1:0,on?1.6:9,dt);if(!this.m)return;this.m.visible=this.al>.02;if(!this.m.visible)return;const f=tete.f,l=Math.hypot(f.x,f.z)||1;this.m.material.uniforms.uG.value.set(f.x/l,f.z/l);this.m.material.uniforms.uAl.value=this.al}};
