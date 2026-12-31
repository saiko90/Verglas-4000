/* ===================== Le topo =====================
   Un papier plié dans le sac : la falaise dessinée à la main, d'après voies.js. Il montre les départs, les vires et les fissures.
   Il ne dit pas quelles voies s'arrêtent en route : personne n'a noté ce qu'il y a au-dessus. En hardcore, il est presque vide. */
const Topo={L:640,H:1180,e:39,x(x){return this.L/2+4+x*this.e},y(y){return this.H-96-y*this.e},c:null,niv:'',
  dessiner(){if(this.niv===Jeu.niv&&this.c)return;this.niv=Jeu.niv;const cv=this.c||(this.c=document.createElement('canvas'));cv.width=this.L;cv.height=this.H;const g=cv.getContext('2d'),X=x=>this.x(x),Y=y=>this.y(y),W=this.L,H=this.H,EN='#2b2722',dur=hard();let k=0;const al=(a=1)=>(h2(k++,77)-.5)*2*a;
    /* papier : taches, plis */
    g.fillStyle='#eadfc4';g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.fillStyle=`rgba(${120+60*h2(i,1)},${90+40*h2(i,2)},50,${.018+.03*h2(i,3)})`;g.beginPath();g.ellipse(W*h2(i,4),H*h2(i,5),20+110*h2(i,6),14+80*h2(i,7),i,0,7);g.fill()}
    for(const[a,b,c,d]of[[0,H/3,W,H/3],[0,H*2/3,W,H*2/3],[W/2,0,W/2,H]]){const q=g.createLinearGradient(a-(b===d?0:7),b-(b===d?7:0),c+(b===d?-W:7),d+(b===d?7:0));g.strokeStyle='rgba(90,70,40,.20)';g.lineWidth=2.5;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=2;g.beginPath();g.moveTo(a+(b===d?0:3),b+(b===d?3:0));g.lineTo(c+(b===d?0:3),d+(b===d?3:0));g.stroke()}
    g.lineCap=g.lineJoin='round';
    /* trait à main levée */
    const trait=(P,w=3,c=EN,t=1.6)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();P.forEach(([x,y],i)=>{if(!i){g.moveTo(X(x),Y(y));return}const[u,v]=P[i-1],n=Math.max(1,Math.round(Math.hypot(x-u,y-v)*2.2));for(let q=1;q<=n;q++)g.lineTo(lerp(X(u),X(x),q/n)+al(t),lerp(Y(v),Y(y),q/n)+al(t))});g.stroke()};
    const mot=(t,x,y,s,c=EN,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);tx(g,t,0,0,s,c,o.w||700,o.al||'left',o.mw);g.restore()};
    const hach=(x0,x1,y,h,n)=>{for(let i=0;i<n;i++){const x=lerp(x0,x1,(i+.5)/n);trait([[x,y],[x-.16,y-h*(.7+.5*h2(i,9))]],1.6,'rgba(43,39,34,.62)',.8)}};
    /* contour : la crête, les bords, la terrasse qui s'arrête à gauche */
    {const cr=[];for(let x=-7.4;x<=7.4;x+=.5)cr.push([x,HR+(1.5*n2(x*.55+4,2)+.5*n2(x*1.9,6)-.35)*(1-ss(-3.6,-2.8,x)*ss(2.6,1.9,x))]);trait(cr,4.5)}
    trait([[-7.4,24.6],[-7.25,18],[-7.4,11],[-7.2,4],[-7.35,-1.6]],2.5,'rgba(43,39,34,.5)');trait([[7.4,24.8],[7.25,17],[7.4,9],[7.3,.2]],2.5,'rgba(43,39,34,.5)');
    trait([[COUPE,-1.9],[COUPE,0],[7.35,.02]],5);hach(COUPE+.2,7.2,-.02,.45,26);
    /* vires */
    for(const p of PLATS){if(!p.y)continue;trait([[p.x0,p.y],[p.x1,p.y+.02]],5.5);trait([[p.x0+.1,p.y+.17],[p.x1-.1,p.y+.18]],1.6,'rgba(43,39,34,.6)');hach(p.x0+.1,p.x1-.05,p.y-.06,.32,9)}
    /* toits, cheminée, écaille, dalle */
    trait([[2.55,8.05],[2.9,8.45],[6.8,8.5],[7.05,8.0]],5);hach(2.8,6.9,8.4,.62,17);trait([[-1.3,12.7],[-1.0,13.05],[1.45,13.1],[1.75,12.65]],4.5);hach(-1.1,1.6,13,.42,11);
    trait([[-6.25,11.4],[-6.2,14],[-6.3,17]],2.4);trait([[-5.2,11.6],[-5.1,14],[-5.25,16.6]],2.4);trait([[3.0,10.6],[3.9,14.1],[3.15,14.75]],2.6);
    for(let i=0;i<6;i++)trait([[-3.3+i*.5,19.3+(i%2)*1.6],[-3.15+i*.5,20.4+(i%2)*1.6]],1.4,'rgba(43,39,34,.45)');
    for(const f of FIS)trait(f.pts,4.2,'#15120f',2.2);
    /* là où la glace bouche la fente, le trait passe au bleu */
    if(!facile())for(const f of FIS)for(const[a,b,k]of f.z||[])if(k==='g'){const P=[];for(let t=a;t<b+.01;t+=.23)P.push([f.en(Math.min(t,b)).x,f.en(Math.min(t,b)).y]);trait(P,7,'#3d86c6',1)}
    mot('LA GRANDE FALAISE',26,38,44,EN,{w:900});mot(`${HR} m`,W-26,38,40,'#a8371f',{w:800,al:'right'});
    if(!dur){
      /* voies : pointillés, numéro au départ */
      const TR=[['rampe',[[-1.7,.5],[-2.75,2.2],[-4.1,3.7],[-4.75,5],[-4.75,5.8]]],['vire',[[-3.1,7.2],[-2.3,7.5],[-1.65,8.1],[-1.3,9]]],['fissure',[[.5,.5],[.55,3],[.4,5.5],[.35,9]]],['grandes',[[4.15,.5],[4.45,2.9],[4.2,4.9],[4.5,7.5]]],['toit',[[.05,10.4],[.2,12.2],[0,14],[-.6,15.8],[-.8,17]]],['traversee',[[-2.15,10.95],[-2.7,11.3],[-5.2,11.35],[-5.75,12.3],[-5.75,16.3],[-4.6,17.1],[-3.7,17.4]]],['ecaille',[[1.75,10.4],[2.5,12.2],[3.4,14.4]]],['dalle',[[-2.4,18.5],[-2.85,20.1],[-2.35,21.6],[-1.95,23.9]]],['diedre',[[-.1,18.3],[.0,21],[-.1,23.9]]]];
      for(const[id,T]of TR){const v=VOIE[id];g.fillStyle=v.c;let s=0;for(let i=1;i<T.length;i++){const[u,w]=T[i-1],[p,q]=T[i],l=Math.hypot(p-u,q-w);for(;s<l;s+=.33){const f=s/l;g.beginPath();g.arc(X(lerp(u,p,f))+al(1),Y(lerp(w,q,f))+al(1),4.6,0,7);g.fill()}s-=l}
        if(id==='vire')continue;const[a,b]=T[0],n=v.n;g.fillStyle='#f4ecd8';g.strokeStyle=v.c;g.lineWidth=4;g.beginPath();g.arc(X(a),Y(b)+(b<1?20:4),17,0,7);g.fill();g.stroke();tx(g,String(n),X(a),Y(b)+(b<1?21:5),27,v.c,900,'center')}
      mot('La Rampe',X(-6.95),Y(3.1),27,VOIE.rampe.c,{r:-.05});mot('La Fissure',X(1.15),Y(4.7),27,VOIE.fissure.c,{r:-.04});mot('Les Grandes',X(5.05),Y(3.05),24,VOIE.grandes.c);mot('Prises',X(5.05),Y(2.4),24,VOIE.grandes.c);
      mot('Le Toit',X(-1.6),Y(13.0),26,VOIE.toit.c,{r:-.03,al:'right'});mot('La Traversée',X(-5.85),Y(10.45),26,VOIE.traversee.c);mot('La Cheminée',X(-4.85),Y(14.6),26,VOIE.cheminee.c,{r:-.04});mot('L\u2019Écaille',X(4.15),Y(12.6),25,VOIE.ecaille.c,{r:-.05});mot('La Dalle',X(-6.2),Y(21.0),27,VOIE.dalle.c,{r:-.04});mot('Le Dièdre',X(1.0),Y(21.4),27,VOIE.diedre.c,{r:.03});
      mot('?',X(4.35),Y(9.55),52,'#a8371f',{w:900,r:.1});mot('?',X(3.6),Y(15.7),52,'#a8371f',{w:900,r:-.12});
      mot('ça brille ?',X(5.3),Y(5.75),23,'#5a4b8a',{r:-.12,w:700});mot('il y en aurait quatre',X(4.62),Y(5.2),19,'#5a4b8a',{r:-.05,w:600});trait([[6.1,6.15],[6.2,6.7],[6.2,7.15]],2.4,'#5a4b8a',.7);trait([[6.0,6.85],[6.2,7.2],[6.42,6.88]],2.4,'#5a4b8a',.4);
      mot('les choucas adorent',X(-7.0),Y(8.3),21,'#6b4a33',{r:-.05,w:600});mot('les barres',X(-6.6),Y(7.75),21,'#6b4a33',{r:-.05,w:600});if(!facile())mot('bleu : glace',X(4.9),Y(-.9),23,'#3d86c6',{r:-.02});mot('200 m de vide',X(-7.0),Y(-.9),25,'#2f6fb0',{r:.02})}
    else{mot('Personne n\u2019est redescendu',W/2,Y(13.6),34,'#a8371f',{al:'center',r:-.06});mot('pour finir ce dessin.',W/2,Y(12.7),34,'#a8371f',{al:'center',r:-.06})}
    for(const p of PLATS)if(p.y){p.id==='choucas'?mot(p.nom,X(-6.6),Y(p.y)-20,22,EN,{w:800}):p.id==='grande'?mot(p.nom,X(p.x0-.2),Y(p.y),22,EN,{al:'right',w:800}):mot(p.nom,X(p.x1+.25),Y(p.y),22,EN,{w:800});if(!dur){g.strokeStyle=EN;g.lineWidth=3;g.beginPath();g.moveTo(X(p.rx),Y(p.ry)-9);g.lineTo(X(p.rx)-8,Y(p.ry)+6);g.lineTo(X(p.rx)+8,Y(p.ry)+6);g.closePath();g.stroke()}}
    if(this.t)this.t.needsUpdate=true},
  /* papier tenu en main : tourné vers les yeux, avec une croix rouge là où l'on est */
  faire(){this.dessiner();const t=this.t=new T3.CanvasTexture(this.c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=4;const h=.5,l=h*this.L/this.H,G=this.g=new T3.Group();
    const m=new T3.Mesh(new T3.PlaneGeometry(l,h,6,8),new T3.MeshBasicMaterial({map:t,side:T3.DoubleSide,color:0xf3f0ea}));{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.cos(p.getX(i)/l*6.28)+.006*Math.sin(p.getY(i)*22))}G.add(m);
    const c=this.cx=new T3.Group();for(const r of[.8,-.8]){const b=new T3.Mesh(new T3.PlaneGeometry(.034,.0075),new T3.MeshBasicMaterial({color:0xd8201c}));b.rotation.z=r;c.add(b)}const an=new T3.Mesh(new T3.RingGeometry(.021,.0245,26),new T3.MeshBasicMaterial({color:0xd8201c}));c.add(an);c.position.z=.02;G.add(c);G.visible=false;sc.add(G);this.l=l;this.h=h},
  ici(){return[clamp(tete.p.x,-7,7),clamp(rig.position.y+.9,-1.4,25)]},
  maj(){const a=P.find(a=>a.oc?.k==='obj'&&a.oc.n==='topo'),on=!!a&&Jeu.vr;if(on&&!this.g)this.faire();if(!this.g)return;this.g.visible=on;if(!on)return;this.dessiner();const g=this.g;g.position.copy(a.hp).add(cote(-a.k*.09,.255,0)).add(t1.copy(tete.p).sub(a.hp).setY(0).normalize().multiplyScalar(-.03));g.up.set(0,1,0);g.lookAt(tete.p);const[x,y]=this.ici(),k=this.h/this.H;this.cx.position.x=(this.x(x)-this.L/2)*k;this.cx.position.y=(this.H/2-this.y(y))*k;this.cx.scale.setScalar(1+.1*Math.sin(now*5));this.cx.visible=LIEU==='roche'},
  /* à la souris : la feuille s'affiche à l'écran, avec la même croix */
  ouvert:false,plat(v){this.ouvert=v??!this.ouvert;const d=$('#topo');d.hidden=!this.ouvert;if(!this.ouvert)return;S.zip();this.dessiner();const c=$('#topo canvas');c.width=this.L;c.height=this.H;const g=c.getContext('2d');g.drawImage(this.c,0,0);const[x,y]=this.ici();g.strokeStyle='#d8201c';g.lineWidth=8;for(const k of[-1,1]){g.beginPath();g.moveTo(this.x(x)-16,this.y(y)-16*k);g.lineTo(this.x(x)+16,this.y(y)+16*k);g.stroke()}g.lineWidth=5;g.beginPath();g.arc(this.x(x),this.y(y),28,0,7);g.stroke()}};
