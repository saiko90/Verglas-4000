"""Le Cervin lui-même, au mètre près : une image de 2,56 km de côté, tirée de swissALTI3D (50 cm), qui donne la pente (rouge, vert) et le rocher (bleu). La neige tient sur les vraies vires et dans les vrais couloirs. Écrit sommet/cervin.jpg."""
import numpy as np,os
from terrain import *
from PIL import Image
from scipy.ndimage import gaussian_filter
T=1792; CX,CZ,D=-339.,-272.,1280.                                        # centre (le sommet) et demi-côté, dans le repère du refuge
a=mosaique('alti05',.5,range(2616,2619),range(1090,1093)); d2=relief2(copernic()); v=np.isnan(a); NN,EE=np.meshgrid(1093000-(np.arange(a.shape[0])+.5)*.5,2616000+(np.arange(a.shape[1])+.5)*.5,indexing='ij'); a[v]=d2(EE[v],NN[v]); print('trous %.2f %%'%(v.mean()*100)); del NN,EE,v
G1=Grille(gaussian_filter(a,2.4),2616000.,1093000.,.5); G2=Grille(gaussian_filter(a,14.),2616000.,1093000.,.5)
S=2*D/T; z,x=np.meshgrid(CZ-D+(np.arange(T)+.5)*S,CX-D+(np.arange(T)+.5)*S,indexing='ij'); e=1.4
B1=Grille(gaussian_filter(d2.Z,.9),2614000.,1095000.,2.); B2=Grille(gaussian_filter(d2.Z,3.5),2614000.,1095000.,2.)          # hors des trois kilomètres levés à 50 cm : le relief à 2 m
def h(G,x,z):
    E,N=lv95(x,z); w=np.clip(np.minimum(np.minimum(E-2616012,2618988-E),np.minimum(N-1090012,1092988-N))/60,0,1); r=(B1 if G is G1 else B2)(E,N); m=w>0; r[m]=r[m]*(1-w[m])+G(E[m],N[m])*w[m]; return r
def pente(G,e): n=np.stack([h(G,x-e,z)-h(G,x+e,z),np.full_like(x,2*e),h(G,x,z-e)-h(G,x,z+e)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
n=pente(G1,e); m=pente(G2,5.); bos=(h(G1,x,z)-h(G2,x,z))/2.2
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# la neige : là où la pente fine se couche, plus encore dans les creux, un peu plus au nord ; le vent balaie les arêtes
nord=n[...,0]*R_[1]+n[...,2]*O[1]
roc=ss(.745,.625,n[...,1]-np.clip(bos,-1,1)*.085+nord*.05)
P=lambda v:(np.clip(v,0,1)*255+.5).astype('uint8'); im=np.stack([P(n[...,0]*.5+.5),P(n[...,2]*.5+.5),P(roc)],-1)
o=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sommet','cervin.jpg'); Image.fromarray(im).save(o,quality=80,subsampling=0,optimize=True); print(os.path.getsize(o)//1024,'Ko','rocher moyen %.2f'%roc.mean())
