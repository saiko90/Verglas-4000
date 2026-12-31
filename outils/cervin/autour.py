"""Le dessin fin des montagnes à moins de huit kilomètres : une image de 16 km de côté qui donne, tous les 10 m, la pente (rouge et vert) et la part de rocher (bleu). Le relief en triangles reste léger, l'image lui rend ses détails. Écrit sommet/autour.jpg."""
import numpy as np,os,sys
from terrain import *
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
T=1536; c=copernic(); d2=relief2(c)
Z=c.Z; hp=Z-gaussian_filter(Z,3.0); Z=Z+.8*hp*np.clip((Z-2300)/600,0,1); cb=Grille(gaussian_filter(Z,.6),c.x0,c.y1,c.h); ca=Grille(gaussian_filter(d2.Z,2.2),2614000.,1095000.,2.)
bord=lambda E,N:np.clip(np.minimum(np.minimum(E-2614000,2621000-E),np.minimum(N-1089000,1095000-N))/400,0,1)
def haut(x,z):
    E,N=lv95(x,z); w=bord(E,N); r=cb(E,N); m=w>0; r[m]=r[m]*(1-w[m])+ca(E[m],N[m])*w[m]; return r
S=16384./T; z,x=np.meshgrid(-8192+(np.arange(T)+.5)*S,-8192+(np.arange(T)+.5)*S,indexing='ij'); e=5.
h=haut(x,z); n=np.stack([haut(x-e,z)-haut(x+e,z),np.full_like(h,2*e),haut(x,z-e)-haut(x,z+e)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); A=h.astype(np.float64)
print('altitudes',A.min().round(),A.max().round())
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
bos=(A-gaussian_filter(A,6))/16.                                        # crêtes et creux : le vent dénude les unes, la neige remplit les autres
roc=ss(.84,.70,n[...,1]-np.clip(bos,-1,1)*.06)
P=lambda v:(np.clip(v,0,1)*255+.5).astype('uint8'); im=np.stack([P(n[...,0]*.5+.5),P(n[...,2]*.5+.5),P(roc)],-1)
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sommet','autour.jpg')
Image.fromarray(im).save(o,quality=84,subsampling=0,optimize=True); print(os.path.getsize(o)//1024,'Ko','rocher moyen %.2f'%roc.mean())
