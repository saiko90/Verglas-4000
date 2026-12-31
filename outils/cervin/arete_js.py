"""Écrit survol/arete.js : le fil de l'arête, les lieux et les sommets d'alentour, dans le repère du mur."""
import numpy as np,json,os
from terrain import *
F=np.load('fil.npy'); P=[[round(float(v),1) for v in p] for p in F[::2]]; P[-1]=[round(float(v),1) for v in F[-1]]
S=[('Mont Rose',2633205.5,1087349.6),('Lyskamm',2630500,1085400),('Breithorn',2623971.75,1087760.75),('Dom',2632500.25,1104798.1),('Täschhorn',2632375.5,1103631.5),('Rimpfischhorn',2634483.25,1096939),('Weisshorn',2621453.25,1105564.75),('Zinalrothorn',2619460.5,1101508.9),('Ober Gabelhorn',2617752.5,1098579.4),('Dent Blanche',2613414.75,1098085.5),('Dent d’Hérens',2612896,1090945.4),('Zermatt',2623848.25,1096267.5),('Gornergrat',2626812.5,1092476.1)]
c=copernic(); d=relief2(c); A=[]
for n,E,N in S: x,y,z=local(E,N,max(c(E+a*30,N+b*30) for a in range(-3,4) for b in range(-3,4)) if n not in('Zermatt',) else c(E,N)); A.append([n,round(float(x)),round(float(y)),round(float(z))]); print(n,round(float(y+ALT0)))
hx,_,hz=local(2618468.5,1092314.25,0.); hy=float(d(2618468.5,1092314.25))-ALT0; ix,_,iz=local(2616968.,1091632.,0.)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','survol','arete.js'),'w').write('/* Fil de l’arête du Hörnli, de la cabane au sommet, et sommets d’alentour. Repère du mur (voir README). Relief : ©swisstopo. Fichier produit par outils/cervin/arete_js.py. */\nconst ARETE='+json.dumps({'fil':P,'hornli':[round(float(hx),1),round(hy,1),round(float(hz),1)],'monts':A},ensure_ascii=False,separators=(',',':'))+';\n')
