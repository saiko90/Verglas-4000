/* ===================== La grande falaise : son plan =====================
   Tout ce qui décide du trajet est ici : les vires où l'on tient debout, les fissures, les voies et leurs prises.
   Vingt-quatre mètres, trois départs, deux culs-de-sac. À gauche, il n'y a plus de terrasse : deux cents mètres de vide sous les pieds.
   x : le long du mur, y : la hauteur. Le relief (roche.js), le topo (topo.js) et les prises se déduisent de ces listes. */
let HAUT=10;                                                                 /* hauteur du mur où l'on se trouve : dix mètres sur la glace, HR sur la falaise */
const HR=24,XR=6.5;
const PLATS=[
  {id:'pied',nom:'Le pied du mur',y:0,x0:-2.65,x1:6.7,d:2.1,rx:1.5,ry:.62},
  {id:'choucas',nom:'Vire aux choucas',y:6,x0:-6.3,x1:-2.95,d:.95,rx:-3.5,ry:7.05},
  {id:'grande',nom:'Grande Vire',y:9.25,x0:-1.85,x1:2,d:1.1,rx:-1.5,ry:10.25},
  {id:'soleil',nom:'Vire du soleil',y:17.25,x0:-3.6,x1:.5,d:.9,rx:-3.2,ry:18.25}];
const PLAT={};for(const p of PLATS)PLAT[p.id]=p;

/* z : largeur de la fente par tronçon, en mètres depuis son début. Sans indication, la main entière y tient.
   d : les doigts seulement, l : trop large, la main flotte, g : bouchée par la glace, il faut passer à côté */
const FIS=[
  {pts:[[.55,1.1],[.74,2.6],[.36,4.2],[.64,5.8],[.22,7.3],[.36,8.85]],z:[[1.5,2.5,'d'],[2.5,3.3,'g'],[4.3,5.4,'l'],[6.1,6.9,'g'],[6.9,8,'d']]},      /* 2 : la grande fissure */
  {pts:[[-2.75,2.55],[-3.3,3.0]]},{pts:[[-3.75,3.75],[-4.25,4.3]]},{pts:[[-4.35,5.0],[-4.2,5.75]]},   /* 1 : la rampe */
  {pts:[[-2.15,6.9],[-1.95,7.7],[-1.6,8.6]]},
  {pts:[[4.72,3.6],[4.95,5.0],[4.84,6.2],[4.95,7.35]],z:[[.9,1.9,'l'],[1.9,2.6,'g']]},                      /* 3 : les grandes prises */
  {pts:[[.78,10.7],[.95,12.5]],z:[[.7,1.9,'d']]},{pts:[[-.42,13.85],[-.82,15.3],[-.72,16.75]],z:[[.8,1.5,'g'],[1.5,2.3,'d']]},                        /* 4 : le toit */
  {pts:[[-2.5,11.55],[-3.55,11.62]]},{pts:[[-4.15,11.6],[-5.05,11.72]]},     /* 5 : la traversée */
  {pts:[[-5.95,12.0],[-5.66,13.6],[-5.88,15.2],[-5.6,16.7]],z:[[.8,2.1,'l'],[2.1,2.8,'g'],[3.7,4.8,'d']]},                /* 5 : la cheminée */
  {pts:[[1.78,10.7],[2.42,12.6],[3.06,14.55]],z:[[1.1,2.4,'l'],[2.4,3.3,'d']]},                              /* 6 : l'écaille */
  {pts:[[-2.42,20.2],[-2.25,21.1]],z:[[0,.9,'d']]},                                         /* 7 : la dalle */
  {pts:[[-.12,18.25],[-.06,19.8],[-.15,21.4],[-.06,23.45]],z:[[.9,1.9,'d'],[1.9,2.6,'g'],[3.4,4.4,'l']]}];                     /* 8 : le dièdre */
/* demi-largeur du trait noir, largeur et profondeur du sillon, pour chaque sorte de fente */
const OUVERT={m:[.017,.078,.10],d:[.0055,.055,.065],l:[.046,.125,.15],g:[.032,.085,.035]},FENTE={m:{nom:'Fissure',q:1},d:{nom:'Fissure à doigts',q:.68},l:{nom:'Fissure trop large',q:.54},g:{nom:'Glace',q:.72}};
/* longueur, encadrement, et l'ancienne lecture « x à la hauteur y » pour les fissures qui montent */
const tracer=f=>{f.S=[];f.l=0;f.b=[9,9,-9,-9];f.pts.forEach(([x,y],i)=>{f.b=[Math.min(f.b[0],x),Math.min(f.b[1],y),Math.max(f.b[2],x),Math.max(f.b[3],y)];if(!i)return;const[u,v]=f.pts[i-1],l=Math.hypot(x-u,y-v);f.S.push({x:u,y:v,tx:(x-u)/l,ty:(y-v)/l,l,s:f.l});f.l+=l});
  f.a=f.pts[0][1];f.h=f.pts[f.pts.length-1][1];f.X=y=>{const s=f.S.find(s=>y<=s.y+s.ty*s.l)||f.S[f.S.length-1];return s.x+s.tx*(y-s.y)/(s.ty||1)};
  f.en=t=>{const s=f.S.find(s=>t<=s.s+s.l)||f.S[f.S.length-1],k=t-s.s;return{x:s.x+s.tx*k,y:s.y+s.ty*k,tx:s.tx,ty:s.ty}};
  f.z0=t=>{for(const[a,b,k]of f.z||[])if(t>=a&&t<b)return k;return'm'};f.lg=t=>{const o=[0,0,0];for(const e of[-.07,0,.07]){const q=OUVERT[f.z0(clamp(t+e,0,f.l))];for(let i=0;i<3;i++)o[i]+=q[i]/3}return o}};
FIS.forEach(tracer);
/* point le plus proche sur une fissure : distance, position, et direction de la fente à cet endroit */
function fissure(x,y,r=9){let b=null,bd=r;for(const f of FIS){const B=f.b;if(x<B[0]-bd||x>B[2]+bd||y<B[1]-bd||y>B[3]+bd)continue;for(const s of f.S){const k=clamp((x-s.x)*s.tx+(y-s.y)*s.ty,0,s.l),px=s.x+s.tx*k,py=s.y+s.ty*k,d=Math.hypot(px-x,py-y);if(d<bd){bd=d;b={d,x:px,y:py,tx:s.tx,ty:s.ty,f,t:s.s+k}}}}
  if(b){b.z=b.f.z0(b.t);return b}
  return{d:9,x:99,y:99,tx:0,ty:1,z:'m'}}

/* ----- Les voies -----
   pts : le trajet, pas : écart entre les prises, amp : décalage gauche-droite d'une main à l'autre. imp : cul-de-sac.
   P : prises placées une par une [x, y, forme, options] ; f : casse, d : discrète, sans magnésie, s : sûre, elle ne manque jamais. */
const VOIES=[
  {id:'rampe',n:1,nom:'La Rampe',c:'#c8741a',pts:[[-1.75,1.35],[-2.75,2.25],[-4.05,3.7],[-4.75,4.95],[-4.75,5.75]],pas:.4,amp:.17,types:['bac','reglette','bac','bac','reglette','plat','bac'],
    P:[[-5.3,5.87,'bac'],[-4.1,5.86,'bac'],[-3.5,5.88,'reglette']]},
  {id:'vire',n:1,nom:'La Vire qui s\u2019efface',c:'#c8741a',pts:[[-2.95,7.25],[-2.3,7.5],[-1.65,8.0],[-1.3,8.85]],pas:.38,amp:.13,types:['reglette','bac','reglette','bac','plat','bac'],
    P:[[-2.7,6.15,'reglette','d'],[-2.25,6.3,'reglette','d'],[-1.85,6.6,'reglette','d'],[-1.5,7.0,'reglette','d'],[-1.4,9.12,'bac'],[-.9,9.1,'bac'],[-.75,8.65,'reglette']]},
  {id:'fissure',n:2,nom:'La Fissure',c:'#1c7f86',
    P:[[.12,1.45,'bac'],[1.05,1.95,'reglette'],[.22,2.75,'reglette'],[1.12,3.35,'plat'],[-.08,3.75,'reglette'],[.8,4.55,'reglette'],[.02,5.15,'inversee'],[1.02,5.7,'reglette'],[.2,6.35,'plat'],[.72,6.95,'reglette'],[-.22,7.4,'reglette'],[.72,8.0,'bac'],[-.12,8.35,'reglette'],[.0,9.12,'bac'],[.5,9.1,'bac'],[1.05,9.12,'bac'],[.85,8.7,'reglette']]},
  {id:'grandes',n:3,nom:'Les Grandes Prises',c:'#a8371f',imp:true,pts:[[4.0,1.3],[4.5,2.9],[4.15,4.8],[4.5,7.1]],pas:.42,amp:.24,types:['bac','bac','bac','reglette','bac','bac','plat']},
  {id:'veine',n:0,nom:'',imp:true,P:[[5.24,5.8,'reglette','d'],[5.56,6.12,'reglette','d'],[5.86,5.84,'reglette','d'],[5.98,6.4,'reglette','d'],[6.4,6.12,'reglette','d'],[6.5,6.62,'bac','d'],[5.72,6.72,'bac','d'],[5.7,7.2,'reglette','d'],[6.42,8.0,'bac','d'],[6.02,7.96,'reglette','d']]},
  {id:'g2',n:0,nom:'',P:[[-1.55,10.5,'bac'],[-1.05,10.42,'reglette'],[-.5,10.55,'bac'],[.05,10.45,'bac'],[.55,10.6,'reglette'],[1.2,10.5,'bac'],[1.62,10.62,'reglette']]},
  {id:'toit',n:4,nom:'Le Toit',c:'#6a3fa0',pts:[[-.05,10.95],[.3,11.75],[.05,12.35]],pas:.38,amp:.2,types:['reglette','bac','reglette','plat'],
    P:[[-.22,12.72,'inversee'],[.4,12.78,'inversee'],[-.3,13.32,'bac'],[.22,13.36,'bac'],[-.05,13.8,'reglette'],[.12,14.2,'bac'],[-.35,14.5,'reglette'],[-.12,14.95,'plat'],[-.6,15.25,'bac'],[-.3,15.65,'reglette'],[-.98,15.75,'reglette'],[-.5,16.15,'bac'],[-1.05,16.35,'reglette'],[-.45,16.65,'reglette'],[-1.25,17.12,'bac'],[-.8,17.1,'bac'],[-.3,17.12,'bac']]},
  {id:'traversee',n:5,nom:'La Traversée',c:'#2f6fb0',pts:[[-1.95,10.75],[-2.55,11.2],[-3.4,11.22],[-4.3,11.18],[-5.15,11.3],[-5.55,11.75]],pas:.37,amp:.09,types:['reglette','reglette','plat','reglette','bac','plat'],
    P:[[-2.1,9.75,'reglette','d'],[-2.55,9.68,'reglette','d'],[-3.0,9.74,'plat','d'],[-3.45,9.66,'reglette','d'],[-3.9,9.72,'reglette','d'],[-4.35,9.64,'plat','d'],[-4.8,9.74,'reglette','d'],[-5.25,9.85,'reglette','d'],[-5.6,10.2,'reglette','d']]},
  {id:'cheminee',n:5,nom:'La Cheminée',c:'#2f6fb0',pts:[[-5.75,12.1],[-5.9,13.5],[-5.6,15.0],[-5.75,16.4]],pas:.4,amp:.3,types:['bac','reglette','bac','plat','reglette','bac'],
    P:[[-5.3,16.75,'bac'],[-4.92,16.95,'reglette'],[-4.55,17.2,'bac'],[-4.2,17.45,'reglette'],[-3.85,17.12,'bac'],[-3.75,17.75,'reglette'],[-3.35,17.13,'bac'],[-2.85,17.12,'bac'],[-4.75,15.75,'reglette','d'],[-4.35,15.95,'reglette','d'],[-3.95,16.15,'reglette','d']]},
  {id:'ecaille',n:6,nom:'L\u2019\u00c9caille',c:'#a8371f',imp:true,pts:[[1.95,11.05],[2.5,12.2],[3.0,13.3],[3.4,14.3]],pas:.38,amp:.2,types:['bac','bac','reglette','bac'],f:[7,8],P:[[3.10,14.60,'bac','s'],[3.60,14.64,'bac','s'],[4.06,14.30,'reglette','s']]},
  {id:'g3',n:0,nom:'',P:[[-3.25,18.5,'bac'],[-2.7,18.42,'reglette'],[-2.2,18.55,'bac'],[-1.65,18.45,'reglette'],[-1.1,18.55,'bac'],[-.5,18.45,'reglette'],[.05,18.5,'bac']]},
  {id:'dalle',n:7,nom:'La Dalle',c:'#b88a16',pts:[[-2.55,18.95],[-2.85,20.1],[-2.35,21.6],[-1.95,23.6]],pas:.4,amp:.2,types:['plat','reglette','plat','plat','reglette']},
  {id:'diedre',n:8,nom:'Le Dièdre',c:'#2c8a4a',
    P:[[-.52,18.95,'reglette'],[.34,19.2,'bac'],[-.44,19.6,'plat'],[.4,19.95,'reglette'],[-.55,20.3,'reglette'],[.36,20.65,'bac'],[-.42,21.0,'reglette'],[.42,21.35,'reglette'],[-.55,21.75,'plat'],[.36,22.1,'bac'],[-.44,22.5,'reglette'],[.42,22.85,'reglette'],[-.5,23.25,'bac'],[.36,23.6,'bac']]}];
const VOIE={};for(const v of VOIES)VOIE[v.id]=v;
/* ----- Les fours à cristaux ----- quatre poches dans la pierre, une par couleur. Dehors, seulement une veine du minéral : elle court, s'écarte, puis se referme.
   x, y : là où elle s'écarte, c'est là qu'il faut frapper ; pts : son tracé ; mx : la cavité est dessinée à l'envers une fois sur deux */
const FOURS=[
  {id:'blanc',x:2.72,y:1.66,mx:1,pts:[[1.98,.78],[2.24,1.16],[2.5,1.42],[2.72,1.66],[2.98,1.84],[3.3,2.14],[3.52,2.5]]},
  {id:'violet',x:6.2,y:7.3,mx:-1,pts:[[4.66,5.25],[5.1,5.62],[5.5,6.32],[5.92,6.88],[6.2,7.3],[6.4,7.72],[6.56,8.12]]},
  {id:'vert',x:-4.62,y:14.12,mx:1,pts:[[-4.12,12.35],[-4.42,12.95],[-4.44,13.55],[-4.62,14.12],[-4.6,14.66],[-4.36,15.12],[-4.3,15.6]]},
  {id:'dore',x:-1.36,y:20.45,mx:-1,pts:[[-2.02,18.95],[-1.8,19.4],[-1.5,19.88],[-1.36,20.45],[-1.3,20.98],[-1.04,21.5],[-.98,22.1]]}];
for(const f of FOURS){f.rx=.44;f.ry=.5}
/* la grotte de Barnabé, au bout de L'Écaille : le cul-de-sac n'en est pas un (js/vlog.js) */
const GROTTE={x:4.05,y:15.22,rx:.42,ry:.50,mx:1};

/* sommets des culs-de-sac : si l'on y reste bloqué, le jeu finit par le dire (sauf en hardcore) */
const CULS=[{x0:3,x1:5.7,y:7.15,mot:'le toit barre tout, redescends'},{x0:2.3,x1:4.4,y:14.35,voix:true,mot:'on dirait que quelqu\u2019un parle, à droite'}];

/* ----- Où peut-on se tenir debout ? ----- */
const PIED0={id:'pied',y:0,x0:-2.6,x1:2.6,d:5.2};
/* la vire (ou le sol) sous un corps à l'abscisse x dont les pieds sont à la hauteur y ; null : le vide */
const platSous=(x,y)=>{if(LIEU!=='roche')return PIED0;let b=null;for(const p of PLATS)if(p.y<=y+.05&&x>p.x0-.14&&x<p.x1+.14&&(!b||p.y>b.y))b=p;return b};
const solSous=(x,y)=>{const p=platSous(x,y);return p?p.y:-400};
/* demi-largeur où l'on peut déplacer la tête */
const bordX=()=>LIEU==='roche'?XR:1.9;
