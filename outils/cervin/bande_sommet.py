"""Panorama lointain (au-delà de 7 km) vu du sommet du Cervin, déroulé sur 360 degrés dans l'orientation du repère du refuge. Écrit sortie/sommet/loin_a.jpg et loin_b.jpg, pour la page sommet/."""
import numpy as np,os
from terrain import *
from ombres import S
from PIL import Image
from scipy.ndimage import gaussian_filter
W,HH=6144,512; HMIN,HMAX=-24.,2.6                                    # degrés
ES,NS,AS=2617046.,1091674.,4480.
c=copernic(); d2=relief2(c)
Z=c.Z; hp=Z-gaussian_filter(Z,3.0); Z=Z+.8*hp*np.clip((Z-2300)/600,0,1); c=Grille(Z,c.x0,c.y1,c.h)
Zs=gaussian_filter(Z,1.); gy,gx=np.gradient(Zs,30.); G=(Grille(gx,c.x0,c.y1,30.),Grille(-gy,c.x0,c.y1,30.))
lieu=lambda x,z:(ES+x*R_[0]+z*O[0],NS+x*R_[1]+z*O[1])
r=np.exp(np.linspace(np.log(6300),np.log(78000),1540)); az=(np.arange(W)+.5)/W*2*np.pi-np.pi; ele=HMAX-(np.arange(HH)+.5)/HH*(HMAX-HMIN)
A=np.zeros((HH,W),np.float32); D=np.zeros((HH,W),np.float32); V=np.zeros((HH,W),bool); drop=r*r/(2*6371000)*.87
for i0 in range(0,W,256):
    a=az[i0:i0+256]; E,N=lieu(np.sin(a)[:,None]*r[None],np.cos(a)[:,None]*r[None]); h=c(E,N); e=np.degrees(np.arctan2(h-drop-AS,r)); M=np.maximum.accumulate(e,1)
    for k in range(len(a)):
        q=np.searchsorted(M[k],ele,'left'); ok=q<len(r); q=np.minimum(q,len(r)-1); V[:,i0+k]=ok; D[:,i0+k]=r[q]; A[:,i0+k]=h[k,q]
a2=np.broadcast_to(az,(HH,W)); E,N=lieu(np.sin(a2)*D,np.cos(a2)*D); gx,gy=G[0](E,N),G[1](E,N); n=np.stack([-(gx*R_[0]+gy*R_[1]),np.ones_like(gx),-(gx*O[0]+gy*O[1])],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); ech=lambda z:Grille(z.astype(np.float32),2540000.,1166000.,30.)(E,N); omb=ech(np.load('omb30.npy')); bos=ech((c.Z-gaussian_filter(c.Z,4))/22.)
def bruit(e,g=512,s=0): t=np.random.default_rng(s).random((g,g)).astype(np.float32); return map_coordinates(t,[(N/e)%g,(E/e)%g],order=1,mode='wrap')
def fbm(e,o=3,s=0): return sum(bruit(e/2**k,s=s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
B1=fbm(420,3,1); B2=fbm(130,3,7); ny=n[...,1]; l=n@S
roc=ss(.83,.70,ny-np.clip(bos,-1,1)*.05+(B1-.5)*.12+(B2-.5)*.22)*ss(1750,2350,A); foret=ss(2200,2060,A+(B1-.5)*320)*ss(1150,1420,A+(B2-.5)*200)*ss(.995,.975,ny)*(1-roc*.6)*ss(.30,.42,B2)
glacier=ss(.93,.975,ny)*ss(2500,2900,A)*ss(3650,3300,A)*ss(.52,.62,fbm(260,2,11))*.35; bd=(ss(0,.10,l+(B2-.5)*.18)*.55+ss(.36,.5,l+(B2-.5)*.2)*.45)*omb
al=np.clip((A-900)/3900,0,1); di=np.clip(np.log(D/1900)/np.log(78000/1900),0,1); Va=gaussian_filter(V.astype(np.float32),.6); P=lambda x:(np.clip(x,0,1)*255+.5).astype('uint8')
def comble(x):
    x=x.copy(); last=np.argmax(V,0)
    for i in range(W): x[:last[i],i]=x[min(last[i],HH-1),i]
    return x
a=np.stack([P(comble(roc)),P(np.where(V,.32+.68*comble(foret),.32)*Va),P(comble(bd))],-1); q=np.stack([P(comble(al)),P(comble(di)),P(comble(np.clip(.5+(B1-.5)*1.1-glacier,0,1)))],-1)
os.makedirs('sortie/sommet',exist_ok=True); Image.fromarray(a).save('sortie/sommet/loin_a.jpg',quality=82,subsampling=0,optimize=True); Image.fromarray(q).resize((W//2,HH//2),Image.BOX).save('sortie/sommet/loin_b.jpg',quality=88,subsampling=0,optimize=True)
print('visible %.2f'%V.mean(),'altitudes',A[V].min(),A[V].max(),[os.path.getsize('sortie/sommet/loin_%s.jpg'%k)//1024 for k in 'ab'],'Ko','oeil',[round(float(v),1) for v in local(ES,NS,AS)])
