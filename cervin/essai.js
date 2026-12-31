/* ===================== Essai du vrai mur : ce qui change autour ===================== */
Object.assign(PARCOURS,{roche:['Le vrai Cervin','24 m sous la cabane Solvay, relief mesuré par swisstopo'],bivouac:['Une nuit au Cervin','La tempête te surprend sur la Grande Vire']});
{const c0=changerMur;changerMur=l=>c0(l==='roche'||l==='bivouac'?l:lieu()==='roche'?'bivouac':'roche')}
/* ni four à cristaux ni bouquetins à quatre mille mètres */
Object.assign(Four,{faire(){},chauffer(){},maj(){},neuf(){},vitrine(){},clic:()=>false,main:()=>false,ligne:()=>'',rouvrir(){}});
Object.assign(Bouquetins,{maj(){},neuf(){}});
/* le décor de la cascade n'a rien à faire ici */
for(const m of[Decor.cotes,Decor.replat,Decor.stalac])m.geometry=new T3.BufferGeometry();Decor.sac.visible=false;Decor.camp.clear();
solSommet=.36;titreHaut='CABANE SOLVAY';
/* pas de tempête surprise ici : on vient pour la vue, et la nuit de tempête a son propre choix */
Meteo.tirer=function(){this.plan=this.battue=null};
Fc.pente=true;
/* une paroi couchée repose les bras, mais à quatre mille mètres l'air manque : on s'essouffle une fois et demie plus vite et la force part plus vite aussi */
Jeu.alti=1.5;{const c0=Vie.cout;Vie.cout=function(a){return c0.call(this,a)*(hard()?1.12:1.4)}}
/* ----- Le topo ----- gravé d'après le vrai relief : des hachures serrées dans l'ombre, comme sur les anciennes cartes suisses */
Topo.dessiner=function(){if(this.niv===Jeu.niv&&this.c)return;this.niv=Jeu.niv;const cv=this.c||(this.c=document.createElement('canvas'));cv.width=this.L;cv.height=this.H;const g=cv.getContext('2d'),X=x=>this.x(x),Y=y=>this.y(y),W=this.L,H=this.H,EN='#2b2722',dur=hard();let k=0;const al=(a=1)=>(h2(k++,77)-.5)*2*a;
  g.fillStyle='#eadfc4';g.fillRect(0,0,W,H);for(let i=0;i<70;i++){g.fillStyle=`rgba(${120+60*h2(i,1)},${90+40*h2(i,2)},50,${.018+.03*h2(i,3)})`;g.beginPath();g.ellipse(W*h2(i,4),H*h2(i,5),20+110*h2(i,6),14+80*h2(i,7),i,0,7);g.fill()}
  if(CARTE.H){const im=g.getImageData(0,0,W,H),d=im.data,e=.11;for(let j=60;j<H-70;j++)for(let i=0;i<W;i++){const x=(i-this.L/2-4)/this.e,y=(this.H-96-j)/this.e;if(Math.abs(x)>7.35||y<-1.5||y>cime(x)+.3)continue;
     const nx=F(x-e,y)-F(x+e,y),ny=F(x,y-e)-F(x,y+e),l=(-nx*.75+(ny-.09)*.85+2*e*.55)/Math.hypot(nx,ny,2*e),s=clamp(.78-l*.95+(n2(x*7,y*7)-.5)*.16),b=ss(7.35,6.9,Math.abs(x)),t=((i+j*1.7)%6)/6,u=((i*1.6-j)%7+7)%7/7;
     const a=b*(Math.max(ss(s*1.05-.12,s*1.05-.30,t),s>.62?ss((s-.55)*1.3,(s-.55)*1.3-.2,u):0)*.62+.10*s),q=(j*W+i)*4;d[q]+=(43-d[q])*a;d[q+1]+=(39-d[q+1])*a;d[q+2]+=(34-d[q+2])*a}g.putImageData(im,0,0)}
  for(const[a,b,c,e]of[[0,H/3,W,H/3],[0,H*2/3,W,H*2/3],[W/2,0,W/2,H]]){g.strokeStyle='rgba(90,70,40,.20)';g.lineWidth=2.5;g.beginPath();g.moveTo(a,b);g.lineTo(c,e);g.stroke();g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=2;g.beginPath();g.moveTo(a+(b===e?0:3),b+(b===e?3:0));g.lineTo(c+(b===e?0:3),e+(b===e?3:0));g.stroke()}
  g.lineCap=g.lineJoin='round';
  const trait=(P,w=3,c=EN,t=1.6)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();P.forEach(([x,y],i)=>{if(!i){g.moveTo(X(x),Y(y));return}const[u,v]=P[i-1],n=Math.max(1,Math.round(Math.hypot(x-u,y-v)*2.2));for(let q=1;q<=n;q++)g.lineTo(lerp(X(u),X(x),q/n)+al(t),lerp(Y(v),Y(y),q/n)+al(t))});g.stroke()};
  /* mot posé sur un petit nuage de papier, pour rester lisible sur les hachures */
  const mot=(t,x,y,s,c=EN,o={})=>{g.save();g.translate(x,y);g.rotate(o.r||0);g.font=`${o.w||700} ${s}px ${FN}`;const l=Math.min(o.mw||999,g.measureText(t).width),a=o.al==='right'?-l:o.al==='center'?-l/2:0;g.fillStyle='rgba(234,223,196,.86)';g.beginPath();g.roundRect(a-6,-s*.56,l+12,s*1.1,6);g.fill();tx(g,t,0,0,s,c,o.w||700,o.al||'left',o.mw);g.restore()};
  {const cr=[];for(let x=-7.3;x<=7.3;x+=.5)cr.push([x,cime(x)+.15*(n2(x*2,3)-.5)]);trait(cr,4.5)}
  /* la cabane, à sa place */
  {const x=X(-1.3),y=Y(24.05);g.fillStyle='#6b4a33';g.strokeStyle=EN;g.lineWidth=4;g.beginPath();g.rect(x-62,y-42,124,40);g.fill();g.stroke();g.beginPath();g.moveTo(x-74,y-40);g.lineTo(x,y-76);g.lineTo(x+74,y-40);g.closePath();g.fillStyle='#8f9aa1';g.fill();g.stroke()}
  for(const p of PLATS)trait([[p.x0,p.y],[p.x1,p.y+.02]],5.5);
  for(const f of FIS)trait(f.pts,4.2,'#15120f',2.2);
  mot('SOUS LA CABANE SOLVAY',22,34,38,EN,{w:900});mot('4003 m',W-22,34,34,'#a8371f',{w:800,al:'right'});mot('3979 m',W-22,Y(-1.05),26,'#a8371f',{w:800,al:'right'});
  if(!dur){const D=.33,ch=(id,T)=>{const v=VOIE[id];g.fillStyle=v.c;let s=0;for(let i=1;i<T.length;i++){const[u,w]=T[i-1],[p,q]=T[i],l=Math.hypot(p-u,q-w);for(;s<l;s+=D){const f=s/l;g.beginPath();g.arc(X(lerp(u,p,f))+al(1),Y(lerp(w,q,f))+al(1),5,0,7);g.fill()}s-=l}
      const[a,b]=T[0],n=v.n;g.fillStyle='#f4ecd8';g.strokeStyle=v.c;g.lineWidth=4;g.beginPath();g.arc(X(a),Y(b)+4,17,0,7);g.fill();g.stroke();tx(g,String(n),X(a),Y(b)+5,27,v.c,900,'center')};
    ch('guides',[[-2.05,1.0],[-1.6,3.2],[-2.15,5.2],[-1.55,7.3],[-2.05,9.3],[-1.6,11.5]]);ch('grise',[[.75,1.0],[1.2,3.1],[.55,5],[1,7],[.35,9],[.3,11.5]]);ch('droite',[[3.55,1.0],[4.15,2.9],[4.75,4.4],[5.1,5.9]]);trait([[4.6,7.6],[3.9,8.35],[2.9,9.05],[1.9,9.95],[1.1,11.2]],2.4,VOIE.retour.c,1);
    ch('matin',[[-2.1,12.9],[-2.1,15],[-2.05,16.6],[-1.2,17.5]]);ch('fil',[[-.35,12.9],[-.3,14.4],[-.35,15.9]]);ch('soir',[[.75,12.9],[.75,14.4],[.75,15.9]]);ch('marche',[[-.75,17.6],[-1.0,18.5],[-1.2,19.2]]);ch('angle',[[-2.15,20.8],[-2.25,22],[-2,23.7]]);ch('derniere',[[-.95,20.8],[-.75,22],[-.9,23.7]]);
    const n=(id,x,y,s=24,o={})=>mot(VOIE[id].nom,X(x),Y(y),s,VOIE[id].c,o);n('guides',-6.9,4.4,25,{r:-.03});n('grise',1.7,4.1,25,{r:.02});n('droite',4.0,1.7,24);n('retour',2.6,10.6,24,{r:.06});n('matin',-6.8,14.4,24,{r:-.03});n('soir',1.8,14.0,24,{r:.02});n('fil',1.8,12.9,22);n('marche',1.1,18.5,25);n('angle',-7.1,22.1,22,{mw:180});n('derniere',.1,22.1,23);
    mot('Zermatt, 1600 m',X(3.4),Y(-1.05)-34,22,'#2f6fb0',{r:-.02});mot('l\u2019arête du Hörnli',X(3.3),Y(24.6),22,'#6b4a33',{r:-.10,w:600})}
  else mot('Le reste, à toi de le trouver.',W/2,Y(13.6),32,'#a8371f',{al:'center',r:-.05});
  for(const p of PLATS)if(p.y){const gx=p.id==='choucas'||p.id==='soleil';mot(p.nom,gx?X(p.x0+.2):X(p.x0+.15),Y(p.y)+20,21,EN,{w:800});if(!dur){g.fillStyle='#f4ecd8';g.strokeStyle=EN;g.lineWidth=3;g.beginPath();g.moveTo(X(p.rx),Y(p.ry)-9);g.lineTo(X(p.rx)-8,Y(p.ry)+6);g.lineTo(X(p.rx)+8,Y(p.ry)+6);g.closePath();g.fill();g.stroke()}}
  mot('relief : swisstopo',22,H-20,18,'#6b5d48',{w:600});if(this.t)this.t.needsUpdate=true};
Topo.niv='';
/* ----- Petits mots propres à ce mur ----- */
Meteo.alt=()=>ALT0+Math.max(-3,Jeu.etat==="tente"?Tente.y+.7:rig.position.y);
{const m=(k,f)=>{const o=ETAPES[k];ETAPES[k]=()=>f(o())};
 m('roche',L=>{L[0]={...L[0],t:'Le vrai Cervin',s:'Vingt-quatre mètres sous la cabane Solvay. Chaque creux vient du relevé laser de la montagne.'};
  L.splice(1,0,{t:'Retourne-toi',s:`Le mont Rose est pile dans ton dos, et Zermatt tout en bas, à gauche.${Jeu.vr?'':' Tourne avec les flèches.'}`,b:'stickD',k:()=>tete.f.z>.72?1:clamp(.5+tete.f.z*.5)*.9,tenir:1.6,su:'vue',saut:parti});return L});
 m('bivouac',L=>L.map(x=>x.t==='Regarde le ciel'?{...x,s:'Retourne-toi vers le mont Rose : une muraille de nuages noirs avance vers toi.'}:x.t==='La tempête approche'?{...x,s:'Tourne-toi avec les flèches : des nuages noirs arrivent du mont Rose. La pression chute.'}:x));
 m('fin',L=>{L[1]={...L[1],t:'La cabane est là',s:'L\u2019Angle à gauche, la Dernière dalle à droite. Encore quelques mètres.'};return L});
 m('haut',L=>{const n=L.length;L[n-2]={...L[n-2],s:'Une fissure de chaque côté du Pilier, et son fil au milieu. Les trois passent.'};L[n-1]={...L[n-1],t:'Jusqu\u2019à la cabane !',s:'Douze mètres encore, et deux vires pour souffler. Un coinceur tous les deux mètres.'};return L})}
/* la montée enregistrée de ce mur est à part, elle aussi */
Sauve.cle='verglas-cervin-montee';
/* la tempête arrive d'en face */
Object.assign(CERV,{x:0,z:1000});
/* le relief proche va jusqu'à trois kilomètres */
cam.far=3500;cam.updateProjectionMatrix();
