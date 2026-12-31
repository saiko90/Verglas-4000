"""Écrit donnees.js : le mur (grille 12,5 cm) et les trois anneaux, compactés."""
import numpy as np,base64
from terrain import *
from maillages import H05,HL,d2,c,oriente
from ombres import ombre,soleil,S
from scipy.ndimage import gaussian_filter
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); b64=lambda a:base64.b64encode(a.tobytes()).decode()
def bruit(E,N,e,s,g=512): t=np.random.default_rng(s).random((g,g)).astype(np.float32); return map_coordinates(t,[(N/e)%g,(E/e)%g],order=1,mode='wrap')
def fbm(E,N,e,o=3,s=0): return sum(bruit(E,N,e/2**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
M=np.load('mailles.npz'); sE,sN,te=soleil(); o2=Grille(np.load('omb2.npy'),2614000.,1095000.,2.); o05=Grille(ombre(H05.Z.astype(np.float32),.5,sE,sN,te,1.,2.5),2616000.,1093000.,.5)
out={}; tot=0
for k,H,h,s1,s2,ech in (('P',None,.22,2.,9,1/900),('A',None,.4,1.5,6,1/400),('B',H05.Z,.5,3.,20.,1/80),('C',d2.Z,2.,3.5,16.,1/11)):
    P,F=M[k+'P'].astype(float),M[k+'F']; E,N=lv95(P[:,0],P[:,2])
    if k in 'AP':
        n=int(48/h) if k=='A' else int(19/h); g=(np.arange(-n,n+1))*h; x,z=np.meshgrid(g,g,indexing='ij'); e_,n_=lv95(x,z); Y=HL(e_,n_)-ALT0; Ys=gaussian_filter(Y,s1*.6); gx,gz=np.gradient(Ys,h); f=lambda A:map_coordinates(A,[P[:,0]/h+n,P[:,2]/h+n],order=1,mode='nearest'); nx,nz=-f(gx),-f(gz); cour=f(Y-gaussian_filter(Y,s2))/1.6; om=o05(E,N)
    else:
        G=Grille(gaussian_filter(H,s1),2616000. if k=='B' else 2614000.,1093000. if k=='B' else 1095000.,h); gy,gxx=np.gradient(G.Z,h); a=Grille(gxx,G.x0,G.y1,h)(E,N); b=Grille(-gy,G.x0,G.y1,h)(E,N); nx=-(a*R_[0]+b*R_[1]); nz=-(a*O[0]+b*O[1]); cour=Grille(H-gaussian_filter(H,s2),G.x0,G.y1,h)(E,N)/(5. if k=='B' else 16.); om=(o05 if k=='B' else o2)(E,N)
    nn=np.stack([nx,np.ones_like(nx),nz],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); e={'P':1.6,'A':3.,'B':9.,'C':70.}[k]; B1,B2=fbm(E,N,e*3,3,1),fbm(E,N,e,2,5)
    roc=ss(.83,.71,nn[:,1]-np.clip(cour,-1,1)*.06+(B1-.5)*.14+(B2-.5)*.20)*ss(1750,2350,P[:,1]+ALT0); ton=np.clip(.5+.32*np.clip(cour,-1.2,1.2)+(B1-.5)*.7,0,1)
    q=np.round(P/ech); assert abs(q).max()<32767,(k,abs(q).max()); assert len(P)<65536
    out[k]=dict(e=ech,p=b64(q.astype('<i2')),n=b64(np.round(nn*127).astype('i1')),c=b64((np.stack([roc,om,ton],-1)*255).round().astype('u1')),i=b64(F.astype('<u2'))); tot+=len(F); print(k,len(P),len(F),'roche %.2f'%roc.mean(),'soleil %.2f'%om.mean())
# --- le mur lui-même : relief lissé juste ce qu'il faut (les points du lidar sont espacés d'environ 35 cm)
R=np.load('tin.npy'); x0,y0,h=-16,-12.5,.0625; R=np.where(R<-14,np.nan,R)
for i in range(R.shape[1]):       # au-dessus de la terrasse, on prolonge
    v=np.isnan(R[:,i]); 
    if v.any(): R[v,i]=R[np.argmax(v)-1,i]
Rs=gaussian_filter(R,[2.2,2.6]); i0=int((-8.5-x0)/h); G=Rs[::2,i0:i0+int(17/h)+1:2]-10.4; print('mur',G.shape,G.min(),G.max())
import json; J={'mur':{'x0':-8.5,'y0':-12.5,'h':.125,'nx':G.shape[1],'ny':G.shape[0],'e':.001,'z':b64(np.round(G*1000).astype('<i2'))},**out}
open('sortie/donnees.js','w').write('/* Relief réel du Cervin autour de la cabane Solvay, tiré des données ouvertes de swisstopo (swissSURFACE3D, swissALTI3D) et de Copernicus (GLO-30). Fichier produit par un script. */\nconst CERVIN='+json.dumps(J,separators=(',',':'))+';\n'); import os; print(tot,'triangles',os.path.getsize('sortie/donnees.js')//1024,'Ko')
