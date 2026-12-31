import numpy as np
from terrain import *
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
from ombres import S
b=np.load('bande.npz'); A,D,n,V=b['A'],b['D'],b['n'],b['V']; H,W=A.shape; HMIN,HMAX=-27.,6.5
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); rng=np.random.default_rng(4)
az=(np.arange(W)+.5)/W*2*np.pi-np.pi; a2=np.broadcast_to(az,(H,W)); E,N=lv95(np.sin(a2)*D,np.cos(a2)*D)
c=copernic(); d2=relief2(c); m=d2.dedans(E,N)&(E>2614100)&(E<2620900)&(N>1089100)&(N<1094900)
def ech(z30,z2): r=Grille(z30.astype(np.float32),2540000.,1166000.,30.)(E,N); r[m]=Grille(z2.astype(np.float32),2614000.,1095000.,2.)(E[m],N[m]); return r
omb=ech(np.load('omb30.npy'),np.load('omb2.npy'))
bos=ech((c.Z-gaussian_filter(c.Z,4))/22.,(d2.Z-gaussian_filter(d2.Z,12))/6.)              # arêtes positives, couloirs négatifs
# bruit posé sur le terrain (et non sur l'image) : il suit les pentes
def bruit(e,g=512,s=0):
    t=np.random.default_rng(s).random((g,g)).astype(np.float32); return map_coordinates(t,[(N/e)%g,(E/e)%g],order=1,mode='wrap')
def fbm(e,o=3,s=0): return sum(bruit(e/2**k,s=s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
B1=fbm(420,3,1); B2=fbm(130,3,7); ny=n[...,1]; l=n@S
roc=ss(.83,.70,ny-np.clip(bos,-1,1)*.05+(B1-.5)*.12+(B2-.5)*.22)*ss(1750,2350,A)
foret=ss(2200,2060,A+(B1-.5)*320)*ss(1150,1420,A+(B2-.5)*200)*ss(.995,.975,ny)*(1-roc*.6)*ss(.30,.42,B2)
glacier=ss(.93,.975,ny)*ss(2500,2900,A)*ss(3650,3300,A)*ss(.52,.62,fbm(260,2,11))*.35                         # séracs et glace bleue, à peine
bd=(ss(0,.10,l+(B2-.5)*.18)*.55+ss(.36,.5,l+(B2-.5)*.2)*.45)*omb
al=np.clip((A-900)/3900,0,1); di=np.clip(np.log(D/1900)/np.log(78000/1900),0,1)
Va=V.astype(np.float32); Va=gaussian_filter(Va,.6)
P=lambda x:(np.clip(x,0,1)*255+.5).astype('uint8')
# hors du relief, on prolonge les valeurs du bord pour que la compression ne bave pas sur la crête
def comble(x):
    x=x.copy(); last=np.argmax(V,0); 
    for i in range(W): x[:last[i],i]=x[min(last[i],H-1),i]
    return x
a=np.stack([P(comble(roc)),P(np.where(V,.32+.68*comble(foret),.32)*Va),P(comble(bd))],-1); q=np.stack([P(comble(al)),P(comble(di)),P(comble(np.clip(.5+(B1-.5)*1.1-glacier,0,1)))],-1)
Image.fromarray(a).save('sortie/loin_a.jpg',quality=84,subsampling=0,optimize=True); Image.fromarray(q).resize((W//2,H//2),Image.BOX).save('sortie/loin_b.jpg',quality=88,subsampling=0,optimize=True)
import os; print([os.path.getsize('sortie/loin_%s.jpg'%k)//1024 for k in 'ab'],'Ko')
