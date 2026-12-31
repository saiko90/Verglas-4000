"""Tous les points laser à moins de 60 m du fil, du refuge au sommet."""
import laspy,numpy as np
from terrain import *
from scipy.spatial import cKDTree
F=np.load('fil.npy'); F=F[F[:,1]>-90]; E,N=lv95(F[:,0],F[:,2]); T=cKDTree(np.stack([E,N],1)); L=[]
with laspy.open('brut/las/2617_1091.las') as f:
    print(f.header.point_count,f.header.mins,f.header.maxs)
    for p in f.chunk_iterator(2_000_000):
        x,y,z=np.asarray(p.x),np.asarray(p.y),np.asarray(p.z); m=(x>E.min()-60)&(x<E.max()+60)&(y>N.min()-60)&(y<N.max()+60)&(z>3850); x,y,z,c=x[m],y[m],z[m],np.asarray(p.classification)[m]
        if len(x): d,_=T.query(np.stack([x,y],1),workers=2); m=d<60; L.append(np.stack([x[m]-2617000,y[m]-1091000,z[m],c[m]],1).astype(np.float32))
P=np.concatenate(L); np.save('haut.npy',P); print(P.shape,P.min(0),P.max(0),{int(k):int((P[:,3]==k).sum()) for k in np.unique(P[:,3])})
