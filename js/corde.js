/* ===================== Corde et matériel comptés =====================
   La corde part du dernier relais, passe par chaque protection et finit au baudrier. Quand il n'y a plus de mou, elle retient le grimpeur.
   Pour s'en sortir : redescendre au relais et la remonter, récupérer des coinceurs restés plus bas, ou accrocher sa tente, qui sert de relais n'importe où. */
Va.mou=99;Va.baseId='pied';
/* le trajet de la corde, du relais au baudrier */
Va.trace=function(){return[this.base,...this.coins.map(c=>c.p),...this.fil().slice(1)]};
Va.tendu=function(L=this.trace()){let s=0;for(let i=1;i<L.length;i++)s+=L[i].distanceTo(L[i-1]);return s};
/* ce qu'il reste pour descendre sous la dernière protection */
Va.reste=function(){if(LIEU!=='roche')return 15;let s=0,p=this.base;for(const c of this.coins){s+=c.p.distanceTo(p);p=c.p}return Math.max(.6,regle().corde-s-.75)};
Va.conseil=function(){const q=platSous(tete.p.x,rig.position.y);if(q&&q.y&&q.id!==this.baseId&&rig.position.y-q.y<1.6)return'tire d\u2019abord la boucle jaune du relais';return this.coins.some(c=>c.fixe&&c.id!==this.baseId)?'redescends au relais et remonte ta corde':Sac.st.tente?'accroche ta tente ici, elle sert de relais':'récupère des coinceurs plus bas, ou redescends'};
/* appelée une fois le corps placé : la corde retient celui qui la tend */
Va.retenir=function(){if(LIEU!=='roche'||Jeu.intro||!['sol','grimpe','corde'].includes(Jeu.etat)){this.mou=99;return}const L=this.trace(),n=L.length,p=rig.position,m=this.mou=regle().corde-this.tendu(L);if(facile())return;
  if(m>4.5)this.av3=false;else if(m<3&&!this.av3&&Jeu.etat==='grimpe'){this.av3=true;Vie.mot=`CORDE ${Math.max(1,Math.round(m))} M`;Vie.tm=5;S.bip(P[0].hp);for(const a of P)hap(a,.35,90);etiquette(tete.p.clone().add(V(-.04,-.02,-.52)),`Plus que ${Math.max(1,Math.round(m))} m de corde`,'',AMBRE,2.4)}
  if(Jeu.etat!=='grimpe'||Jeu.retab)return;
  /* à un mètre d'une vire, elle s'étire assez pour finir */
  const q=bordVire(tete.p.x,p.y,p.y+tete.l.y+.75),ex=-m-(q&&tete.p.x>q.x0&&tete.p.x<q.x1?1.3:0);if(ex<=0)return;
  const A=L[n-2],B=L[n-1],dx=A.x-B.x,dy=A.y-B.y,l=Math.hypot(dx,dy)||1,k=Math.min(ex,.22),f=solSous(tete.p.x,p.y),mx=dx/l*k,my=Math.max(dy/l*k,f-p.y);p.x+=mx;p.y+=my;for(const a of P){a.r0.x+=mx;a.r0.y+=my}
  if(!(this.bc>now)){this.bc=now+3.4;note('bout');S.corde();for(const a of P)hap(a,.7,140);if(!Tuto.proposer('bout','bout0'))etiquette(tete.p.clone().add(V(0,.0,-.5)),'À bout de corde',this.conseil(),CORAIL,3)}};
/* plus rien à la taille */
Va.aSec=function(){S.clic();etiquette(tete.p.clone().add(V(0,-.2,-.45)),'Plus de coinceur',this.coins.some(c=>c.m)?'récupère ceux du bas : serre la sangle, tire vers toi':'tu grimpes sans filet',AMBRE,2.6)};
/* pendu d'une main à un mauvais coinceur, il finit par sauter */
Va.peser=function(a,dt,seul){const c=a.h.coin;if(!seul||c.q>=.5)return;c.u=(c.u||0)+dt*(hard()?1.4:1);if((a.vb2=(a.vb2||0)-dt)<0){a.vb2=.12;hap(a,.4,40);S.frotte()}if(c.u>.6+c.q*3){S.arrache(c.p);hap(a,1,180);Eclats.pierre(c.p,V(0,0,1),8);this.enlever(c);etiquette(c.p.clone().add(V(0,.1,.1)),'Il saute !','un mauvais coinceur ne se charge pas',CORAIL,2);Cause.noter('saute',a);lacherMain(a)}};
Va.enlever=function(c){if(c.m)sc.remove(c.m);const i=this.coins.indexOf(c);if(i>=0)this.coins.splice(i,1)};
/* la main serrée sur la sangle, on tire droit vers soi : il sort de la fissure et reste dans la main */
Va.tirerCoin=function(a){const d=t0.copy(a.hl).sub(a.g0).applyQuaternion(rig.quaternion),c=a.h.coin;if(d.z<.055||Math.abs(d.y)>.12||Math.abs(d.x)>.13)return;
  if((a.tc||0)<now){a.tc=now+.07;hap(a,.25+d.z*3,24)}if(d.z<.12)return;
  if(c.rel){if(!(a.tn>now)){a.tn=now+2;etiquette(c.p.clone().add(V(0,.13,.1)),'C\u2019est ton relais','toute ta corde part de lui',AMBRE,2)}return}
  if(Jeu.etat==='corde'||tenus().length<2&&Jeu.etat!=='sol'&&this.ancre()===c.p){if(!(a.tn>now)){a.tn=now+2;etiquette(c.p.clone().add(V(0,.13,.1)),'Tu es pendu dessus','tiens-toi au rocher avant de l\u2019enlever',AMBRE,2)}return}
  this.oter(c,a)};
Va.oter=function(c,a){this.enlever(c);this.stock=Math.min(dot(),this.stock+1);note('recup');S.clac(c.p);Eclats.poudre(c.p,5,.04,.3,.5,.4);if(a){lacherMain(a);hap(a,.7,70);a.coin=!M().auto}etiquette(c.p.clone().add(V(0,.13,.1)),'Coinceur récupéré',`${this.stock} à ta taille`,EAU,1.5)};
/* à la souris : on clique un coinceur posé */
Va.clicCoin=function(e){if(LIEU!=='roche'||!joue())return false;let b=null,bd=innerHeight*.045;for(const c of this.coins){if(!c.m||Math.hypot(c.p.x-tete.p.x,c.p.y-tete.p.y)>1.25)continue;tv.copy(c.p).project(cam);if(tv.z>1)continue;const d=Math.hypot((tv.x+1)/2*innerWidth-e.clientX,(1-tv.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;b=c}}if(!b)return false;if(Jeu.etat==='corde'&&this.ancre()===b.p){etiquette(b.p.clone().add(V(0,.13,.1)),'Tu es pendu dessus','reprends une prise avant de l\u2019enlever',AMBRE,2);return true}this.oter(b,null);return true};
/* on replie la tente alors que la corde part d'elle : il faut un autre point pour tenir */
Va.quitterTente=function(){if(this.baseId!=='tente')return true;const p=platSous(tete.p.x,rig.position.y);if(p&&rig.position.y-p.y<.3){this.baseId=p.id;this.base.set(p.rx,p.ry-.1,F(p.rx,p.ry)+.09);return true}
  const c=[...this.coins].reverse().find(c=>c.m&&c.q>=.45);if(!c){etiquette(tete.p.clone().add(V(0,.02,-.5)),'Elle porte ta corde','coince d\u2019abord une bonne protection',AMBRE,2.6);return false}
  c.rel=true;this.baseId='coin';this.base.copy(c.p);etiquette(c.p.clone().add(V(0,.15,.1)),'Nouveau relais','ta corde part de ce coinceur',EAU,2.2);return true};
/* nouveau relais en un point : la corde repart de là, le matériel est revenu à la taille */
Va.relais=function(id,p){for(const c of this.coins)if(c.m)sc.remove(c.m);this.coins.length=0;this.stock=dot();this.tir=0;this.baseId=id;this.base.copy(p)};
/* évanoui alors que la tente servait de relais : on s'y réveille */
Va.reveil=function(){this.relais('tente',V(Tente.c.x,Tente.c.y,F(Tente.c.x,Tente.c.y)+.09));for(const a of P){a.etat='main';a.tenu=false;a.h=null;a.tr=0;a.br=null;a.coin=false;a.vise=null;a.oc=null;a.force=1;a.sec=0}Jeu.el=null;Jeu.retab=null;Dangers.neuf();if(!Tente.av)Tente.av={y:Tente.o.y,x:Tente.c.x,z:1,e:'corde'};Tente.av.e=Tente.av.e==='sol'?'sol':'corde';Jeu.etat='tente';const p=Tente.pt(0,0,.38);placer(p.x,Tente.o.y+TETE-tete.l.y,p.z,true);Tente.duv=0;Tente.porte=0};
