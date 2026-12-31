"""Panorama lointain (au-delà de 2,4 km) vu du mur, déroulé sur 360 degrés : classe du sol, relief, altitude, distance."""
import numpy as np
from terrain import *
from scipy.ndimage import gaussian_filter
W,HH=6144,640; HMIN,HMAX=-27.,6.5                                   # degrés
YV=16.                                                               # hauteur de l'oeil dans le repère du mur
c=copernic(); d2=relief2(c)
Z=c.Z; hp=Z-gaussian_filter(Z,3.0); Z=Z+.8*hp*np.clip((Z-2300)/600,0,1); c=Grille(Z,c.x0,c.y1,c.h)
Zs=gaussian_filter(Z,1.); gy,gx=np.gradient(Zs,30.); G=(Grille(gx,c.x0,c.y1,30.),Grille(-gy,c.x0,c.y1,30.))
Z2s=gaussian_filter(d2.Z,3.); gy2,gx2=np.gradient(Z2s,2.); G2=(Grille(gx2,2614000.,1095000.,2.),Grille(-gy2,2614000.,1095000.,2.))
r=np.exp(np.linspace(np.log(1900),np.log(78000),1600)); az=(np.arange(W)+.5)/W*2*np.pi-np.pi     # az=0 : droit vers le vide (+z), positif vers +x
ele=HMAX-(np.arange(HH)+.5)/HH*(HMAX-HMIN)
A=np.zeros((HH,W),np.float32); D=np.zeros((HH,W),np.float32); NX=np.zeros((HH,W,3),np.float32); V=np.zeros((HH,W),bool)
drop=r*r/(2*6371000)*.87
for i0 in range(0,W,256):
    a=az[i0:i0+256]; x=np.sin(a)[:,None]*r[None]; z=np.cos(a)[:,None]*r[None]; E,N=lv95(x,z); h=c(E,N); m=d2.dedans(E,N)&(E>2614100)&(E<2620900)&(N>1089100)&(N<1094900); h[m]=d2(E[m],N[m])
    e=np.degrees(np.arctan2(h-drop-(ALT0+YV),r)); M=np.maximum.accumulate(e,1)
    for k in range(len(a)):
        q=np.searchsorted(M[k],ele,'left'); ok=q<len(r); q=np.minimum(q,len(r)-1); V[:,i0+k]=ok; D[:,i0+k]=r[q]; A[:,i0+k]=h[k,q]
az2=np.broadcast_to(az,(HH,W)); E,N=lv95(np.sin(az2)*D,np.cos(az2)*D); gx,gy=G[0](E,N),G[1](E,N); m=d2.dedans(E,N); gx[m]=G2[0](E[m],N[m]); gy[m]=G2[1](E[m],N[m])
n=np.stack([-(gx*R_[0]+gy*R_[1]),np.ones_like(gx),-(gx*O[0]+gy*O[1])],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
np.savez('bande.npz',A=A.astype(np.float32),D=D.astype(np.float32),n=n.astype(np.float32),V=V); print('visible',V.mean(), 'altitudes',A[V].min(),A[V].max())
