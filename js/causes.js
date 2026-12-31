/* ===================== Pourquoi je suis tombé =====================
   Chaque fois qu'une main lâche, on note la vraie raison. Si une chute suit, elle est dite une fois la chute finie, en une phrase, avec quoi faire la prochaine fois.
   Rien ne s'affiche pendant qu'on tombe. Au bilan, la raison la plus fréquente est rappelée. */
const RAISONS={                /* titre, conseil (courts, pour tenir sur l'étiquette), et le mot du bilan */
  lache:['Tu as lâché prise','garde toujours une main fermée','main ouverte'],
  double:['Tu as lâché prise','un deuxième appui fait lâcher','main ouverte'],
  cale:['Main pas calée','attends toujours le déclic','main pas calée'],
  rafale:['Arraché par le vent','à deux mains dès que ça siffle','rafale'],
  bras:['Bras vidé','repose-le dès qu\u2019il brûle','bras vidé'],
  casse:['Prise cassée','méfie-toi des craquelées','prise cassée'],
  pierre:['Touché par une pierre','ça gronde ? colle-toi au mur','pierre'],
  saute:['Coinceur arraché','trop fragile pour ton poids','coinceur arraché'],
  plan:['Piolet mal planté','coup sec et droit, bleu foncé','piolet mal planté'],
  levier:['Tu as fait levier','garde le manche contre la glace','levier sur le piolet'],
  glace:['La glace a cassé','frappe loin de l\u2019autre piolet','glace cassée'],
  retire:['Plus aucun piolet','plante l\u2019autre avant de retirer','piolet retiré'],
  poignee:['Poignée desserrée','garde une main serrée','poignée desserrée'],
  pont:['Pont pas sondé','tape la neige avant d\u2019avancer','pont pas sondé'],
  sourd:['Ça sonnait creux','bruit sourd : passe ailleurs','pont trop mince'],
  bordpont:['À côté du pont','sonde aussi sur les côtés','bord du pont'],
  trou:['Tombé dans le trou','regarde devant tes pieds','crevasse ouverte']};
const Cause={c:null,t:-9,der:null,taps:[],
  /* k : la raison, a : la main ou le piolet concerné */
  noter(k,a){this.c={k,i:a?.i};this.t=now},
  /* plus rien ne tient : la dernière main qui a lâché donne la raison */
  chute(k){const c=k?{k}:this.c&&now-this.t<1.5?this.c:{k:LIEU==='glace'?'retire':'lache'};this.c=null;this.der=c;const L=Jeu.st.causes??={};L[c.k]=(L[c.k]||0)+1},
  dire(d=1.2){const c=this.der;if(!c)return;this.der=null;wait(d).then(()=>{if(['menu','sommet','chute','crev'].includes(Jeu.etat))return;let[a,b]=RAISONS[c.k];if(c.k==='bras'&&c.i!==undefined)a=`Bras ${c.i?'droit':'gauche'} vidé`;note('raison');etiquette(tete.p.clone().add(cote(.02,.13,-.58)),a,b,AMBRE,4.4)})},
  /* les coups de sonde du glacier : a-t-on tapé là où ça a cédé ? */
  sonder(p,creux){this.taps.push({x:p.x-Glacier.o.x,z:p.z-Glacier.o.z,creux});if(this.taps.length>14)this.taps.shift()},
  pont(d,x,z){const L=this.taps.filter(t=>Math.hypot(t.x-x,t.z-z)<1.5);this.chute(d.s<0?'trou':L.some(t=>t.creux)?'sourd':L.length?'bordpont':'pont')},
  /* pour le bilan : la raison qui revient le plus */
  resume(L=Jeu.st.causes){const e=Object.entries(L||{}).sort((a,b)=>b[1]-a[1])[0];return e?RAISONS[e[0]][2]:''},
  joindre(A,B){for(const k in B||{})A[k]=(A[k]||0)+B[k];return A}};
