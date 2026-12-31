"""Toute la montagne pour le survol : un arbre de carreaux de 32 mailles, de 512 m par maille au loin à 1 m le long de l'arête du Hörnli. Écrit survol/relief.bin et la ligne d'arête."""
import numpy as np,gzip,json,sys,os
from terrain import *
from ombres import ombre,soleil
from scipy.ndimage import gaussian_filter,gaussian_filter1d
cop=copernic(); d2=relief2(cop)
a05=mosaique('alti05',.5,range(2616,2619),range(1090,1093)); v=np.isnan(a05); NN,EE=np.meshgrid(1093000-(np.arange(a05.shape[0])+.5)*.5,2616000+(np.arange(a05.shape[1])+.5)*.5,indexing='ij'); a05[v]=d2(EE[v],NN[v]); del NN,EE,v
# --- la ligne d'arête : des points connus, puis on cherche le vrai fil dans chaque coupe en travers
PTS=np.array([(2618468,1092314),(2618035,1092216),(2617826,1092133),(2617609,1092067),(2617392,1091941),(2617296,1091897),(2617179,1091828),(2617142,1091778),(2617119,1091718),(2617081,1091668),(2617049,1091673)],float)
H1=Grille(gaussian_filter(a05,2.),2616000.,1093000.,.5)
def fil():
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(PTS,axis=0).T))]; t=np.arange(0,s[-1],6.); E=np.interp(t,s,PTS[:,0]); N=np.interp(t,s,PTS[:,1]); E,N=gaussian_filter1d(E,4,mode='nearest'),gaussian_filter1d(N,4,mode='nearest')
    dE,dN=np.gradient(E),np.gradient(N); l=np.hypot(dE,dN); dE/=l; dN/=l; u=np.arange(-36,36.1,1.); L=E[:,None]-dN[:,None]*u; M=N[:,None]+dE[:,None]*u; h=H1(L,M)-.004*u**2; k=h.argmax(1); q=gaussian_filter1d(u[k],2.5,mode='nearest'); w=np.clip(np.minimum(t/40,(t[-1]-t)/40),0,1); q=q*w
    E,N=E-dN*q,N+dE*q; x,y,z=local(E,N,H1(E,N)); return np.stack([x,y,z],1),E,N
FIL,FE,FN=fil(); D3=np.r_[0,np.cumsum(np.linalg.norm(np.diff(FIL,axis=0),axis=1))]; print('arête',len(FIL),'points, longueur %.0f m'%D3[-1],'de',(FIL[0,1]+ALT0).round(),'à',(FIL[-1,1]+ALT0).round())
# --- relief adouci selon la taille de la maille
R0=8192.; NIV=10; CL=[512/2**l for l in range(NIV)]; SRC={}
def bord(E,N): return np.clip(np.minimum(np.minimum(E-2614000,2621000-E),np.minimum(N-1089000,1095000-N))/400,0,1)
for l,c in enumerate(CL):
    if c<=2: SRC[l]=(Grille(gaussian_filter(a05,.42*c/.5),2616000.,1093000.,.5),None)
    else: SRC[l]=(Grille(gaussian_filter(d2.Z,min(60,.42*c/2)),2614000.,1095000.,2.),Grille(gaussian_filter(cop.Z,max(.3,.42*c/30)),cop.x0,cop.y1,30.))
def haut(l,E,N):
    a,b=SRC[l]
    if b is None: return a(E,N)
    w=bord(E,N); r=b(E,N)
    if (w>0).any(): m=w>0; r[m]=r[m]*(1-w[m])+a(E[m],N[m])*w[m]
    return r
sE,sN,te=soleil(); o05=Grille(ombre(a05,.5,sE,sN,te,1.,2.5),2616000.,1093000.,.5); o2=np.load('omb2.npy'); o30=np.load('omb30.npy'); OMB={}
for l,c in enumerate(CL): OMB[l]=(o05,None) if c<=2 else (Grille(gaussian_filter(o2,min(60,.4*c/2)),2614000.,1095000.,2.),Grille(gaussian_filter(o30,max(.3,.4*c/30)),cop.x0,cop.y1,30.))
def lum(l,E,N):
    a,b=OMB[l]
    if b is None: return a(E,N)
    w=bord(E,N); r=b(E,N); m=w>0
    if m.any(): r[m]=r[m]*(1-w[m])+a(E[m],N[m])*w[m]
    return r
# --- quels carreaux : la finesse suit la distance à l'arête
DM=[1e9,1e9,1e9,9000,4600,2500,1500,1000,230,62]; F2=FIL[:,[0,2]]
def loin(x0,z0,s):  # distance de l'arête au carré
    dx=np.maximum(np.maximum(x0-F2[:,0],F2[:,0]-x0-s),0); dz=np.maximum(np.maximum(z0-F2[:,1],F2[:,1]-z0-s),0); return np.hypot(dx,dz).min()
T=[(0,0,0)]; f=[(0,0,0)]
while f:
    g=[]
    for l,i,j in f:
        if l+1>=NIV: continue
        s=16384/2**l; x0,z0=-R0+i*s,-R0+j*s
        if loin(x0,z0,s)<DM[l+1]: q=[(l+1,2*i+a,2*j+b) for a in(0,1) for b in(0,1)]; T+=q; g+=q
    f=g
print(len(T),'carreaux',[sum(t[0]==l for t in T) for l in range(NIV)])
# --- écriture : hauteurs en entiers, différences ligne à ligne, octets forts et faibles séparés (se compresse mieux)
E1=[];HI=[];LO=[];SO=[]; k=np.arange(-1,34)
for l,i,j in T:
    s=16384/2**l; c=s/32; x0,z0=-R0+i*s,-R0+j*s; z,x=np.meshgrid(z0+k*c,x0+k*c,indexing='ij'); E,N=lv95(x,z); y=haut(l,E,N)-ALT0; pas=.015*c; q=np.round(y/pas).astype(np.int64); b=int(q.min()); q=q-b; assert q.max()<65536,(l,q.max())
    d=np.diff(q,axis=1,prepend=0); d[1:,0]=np.diff(q[:,0]); d[0,0]=0; b+=0; e=np.where(d>=0,2*d,-2*d-1); assert e.max()<65536; HI.append((e>>8).astype(np.uint8).ravel()); LO.append((e&255).astype(np.uint8).ravel()); SO.append((lum(l,E[1:-1,1:-1],N[1:-1,1:-1])*15).round().astype(np.uint8).ravel()); E1.append((l,i,j,b,int(q[0,0])))
en=np.array(E1,'<i4'); brut=np.array([len(T),35,33],'<i4').tobytes()+en.tobytes()+np.concatenate(HI).tobytes()+np.concatenate(LO).tobytes()+np.concatenate(SO).tobytes(); z=gzip.compress(brut,9)
sortie=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','survol',''); open(sortie+'relief.bin','wb').write(z); print('brut',len(brut)//1024,'Ko, compressé',len(z)//1024,'Ko')
json.dump({'fil':[[round(float(a),1) for a in p] for p in FIL[::2]]},open('sortie/fil.json','w')); np.save('fil.npy',FIL)
