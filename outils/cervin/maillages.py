"""Trois anneaux de vrai relief autour du mur : lidar (0-46 m), swissALTI3D 0,5 m (42-280 m), swissALTI3D 2 m (260-2700 m)."""
import numpy as np,pyfqmr,sys
from terrain import *
from scipy.ndimage import gaussian_filter,median_filter
from scipy.interpolate import LinearNDInterpolator
from ombres import ombre,soleil,S
sE,sN,te=soleil(); c=copernic(); d2=relief2(c)
OEIL=[(0,1.7,.8),(-5,1.7,.9),(5,1.7,.9),(0,7.,-1.5),(5.5,8.,-2.),(-5,13.4,-4.),(0,13.4,-4.),(3.,18.,-6.),(-1.,25.8,-10.5),(1.5,26.,-12.),(-7.5,6.1,17.)]
def horizon(H,o,rmax,na=1440,nr=700,r0=.8):
    """angle de l'horizon déjà masqué, vu de o : tableau (azimut, rayon)"""
    a=(np.arange(na)+.5)/na*2*np.pi-np.pi; r=np.exp(np.linspace(np.log(r0),np.log(rmax),nr)); x=o[0]+np.sin(a)[:,None]*r; z=o[2]+np.cos(a)[:,None]*r; E,N=lv95(x,z); y=H(E,N)-ALT0-o[1]; e=np.arctan2(y,r); return np.maximum.accumulate(e,1),r
def vus(H,P,rmax,marge):
    v=np.zeros(len(P),bool)
    for o in OEIL:
        M,r=horizon(H,o,rmax); d=P-np.array(o); q=np.hypot(d[:,0],d[:,2]); e=np.arctan2(d[:,1],q); i=((np.arctan2(d[:,0],d[:,2])+np.pi)/(2*np.pi)*len(M)).astype(int)%len(M); k=np.clip(np.searchsorted(r,q*.985)-1,0,len(r)-1); v|=e>=M[i,k]-np.radians(marge)
    return v
def grille(H,ri,re,h,flou=0):
    """grille du terrain (altitude en fonction du plan), triangles compris entre deux rayons"""
    n=int(re/h)+1; g=np.arange(-n,n+1)*h; x,z=np.meshgrid(g,g,indexing='ij'); E,N=lv95(x,z); y=H(E,N)-ALT0
    if flou: y=gaussian_filter(median_filter(y,3),flou)          # une arête fine, vue par une grille, devient une scie : on l'adoucit
    P=np.stack([x,y,z],-1).reshape(-1,3); m=2*n+1; i,j=np.meshgrid(np.arange(m-1),np.arange(m-1),indexing='ij'); a=(i*m+j).ravel(); b=a+1; d=a+m; e=d+1
    p=((i+j)%2).ravel()==0; F=np.concatenate([np.stack([a,b,d],1)[p],np.stack([b,e,d],1)[p],np.stack([a,b,e],1)[~p],np.stack([a,e,d],1)[~p]]); r=np.hypot(P[:,0],P[:,2]); R=r[F]; return P,F[(R.max(1)<re)&(R.min(1)>ri)]
def compacte(P,F): u,i=np.unique(F,return_inverse=True); return P[u],i.reshape(-1,3)
def reduire(P,F,n,agg=5,bord=True):
    ec=abs(P).max()/20; P=P/ec
    s=pyfqmr.Simplify(); s.setMesh(P,F); s.simplify_mesh(target_count=n,aggressiveness=agg,preserve_border=bord,verbose=False); p,f,_=s.getMesh(); return np.asarray(p)*ec,np.asarray(f)
def oriente(P,F): # vers le ciel
    n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); w=n[:,1]<0; F=F.copy(); F[w]=F[w][:,[0,2,1]]; return F
# --- hauteurs
a05=mosaique('alti05',.5,range(2616,2619),range(1090,1093)); v=np.isnan(a05); NN,EE=np.meshgrid(1093000-(np.arange(a05.shape[0])+.5)*.5,2616000+(np.arange(a05.shape[1])+.5)*.5,indexing='ij'); a05[v]=d2(EE[v],NN[v]); H05=Grille(a05,2616000.,1093000.,.5)
L=np.load('solvay.npy'); L=L[L[:,3]!=6]; X,Y,Z=local(L[:,0]+2617000.,L[:,1]+1091000.,L[:,2]); w=(np.hypot(X,Z)<56); X,Y,Z=X[w],Y[w],Z[w]
k=np.round(X/.3).astype(int)*100000+np.round(Z/.3).astype(int); od=np.lexsort((-Y,k)); k2=k[od]; s=od[np.r_[True,k2[1:]!=k2[:-1]]]; X,Y,Z=X[s],Y[s],Z[s]; T=LinearNDInterpolator(np.stack([X,Z],1),Y); print('points lidar gardés',len(X))
def terrasse(x,z,y):
    # la terrasse de la cabane : le lidar voit le toit, pas le sol. On la pose à plat, à sa vraie hauteur
    t=np.radians(52); u=x*np.cos(t)+z*np.sin(t); v=-x*np.sin(t)+z*np.cos(t); d=np.maximum(np.maximum(-16.3-u,u+9.0),np.maximum(-12.2-v,v+4.2)); k=np.clip(1-d/.7,0,1); y=y*(1-k)+24.33*k
    k=np.clip(np.minimum((x+4.6)/.6,(3.0-x)/.8),0,1)*np.clip((z+16.6)/.8,0,1)*(z<-10.2)*(y>23.2); return y*(1-k)+24.33*k
class Lidar:
    def __call__(s,E,N): x,_,z=local(np.asarray(E,float),np.asarray(N,float),0.); y=T(np.stack([np.ravel(x),np.ravel(z)],1)).reshape(np.shape(x)); r=H05(E,N)-ALT0; return terrasse(x,z,np.where(np.isnan(y),r,y))+ALT0
HL=Lidar()
class Tout:   # le meilleur relief disponible à chaque distance
    def __call__(s,E,N):
        x,_,z=local(E,N,0.); r=np.hypot(x,z); y=d2(E,N); m=r<900; y[m]=H05(E[m],N[m]); m=r<50; y[m]=HL(E[m],N[m]); return y
HT=Tout()
def rogne(P,F,v,q=None):
    """coupe net le maillage là où v (une valeur par sommet) change de signe, et garde le côté positif : pas de dents sur les bords. q : seulement ces triangles"""
    q=np.ones(len(F),bool) if q is None else q; s=v>=0; k=s[F].sum(1); reste=F[~q|(k==3)]; T=F[q&(k>0)&(k<3)]; P=list(P); neuf={}; L=[]
    def coin(a,b):
        c=(min(a,b),max(a,b))
        if c not in neuf: t=v[a]/(v[a]-v[b]); neuf[c]=len(P); P.append(np.asarray(P[a])*(1-t)+np.asarray(P[b])*t)
        return neuf[c]
    for t in T:
        o=[]
        for i in range(3):
            a,b=int(t[i]),int(t[(i+1)%3])
            if s[a]: o.append(a)
            if s[a]!=s[b]: o.append(coin(a,b))
        for i in range(1,len(o)-1): L.append((o[0],o[i],o[i+1]))
    return np.array(P,float),np.concatenate([reste,np.array(L,int).reshape(-1,3)])
def enfonce(P,F,w,d):
    """repousse des sommets dans la roche, selon la normale : à la jonction de deux anneaux, c'est toujours le plus fin des deux qu'on voit"""
    n=np.zeros_like(P); f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for i in range(3): np.add.at(n,F[:,i],f)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; return P-n*(np.clip(w,0,1)*d)[:,None]
def anneau(nom,H,ri,re,h,n,marge,agg=5,trou=None,bord=False,elargir=2,recul=0.,flou=0):
    P,F=grille(H,max(0,ri-2*h),re+2*h,h,flou); print(nom,'brut',len(F)); vis=vus(HT,P,re*1.02,marge)
    for _ in range(elargir): w=vis[F].any(1); vis=vis.copy(); vis[F[w].ravel()]=True      # on garde aussi les voisins : moins de trous, moins de bords
    F=F[vis[F].any(1)]
    if trou is not None: P,F=trou(P,F)
    P,F=compacte(P,F); r=np.hypot(P[:,0],P[:,2]); P,F=rogne(P,F,re-r); P,F=compacte(P,F)
    if ri: r=np.hypot(P[:,0],P[:,2]); P,F=rogne(P,F,r-ri); P,F=compacte(P,F)
    print('  visible',len(F)); P,F=reduire(P,F,n,agg,bord); F=oriente(P,F); P,F=compacte(P,F)
    if recul: r=np.hypot(P[:,0],P[:,2]); P=enfonce(P,F,1.6-(r-ri)/(recul*3),recul)
    print('  réduit',len(F),'sommets',len(P)); return P,F
def tout():
    # le trou où se place le mur que l'on grimpe
    sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); cime=lambda x:24+2.1*sm(2.2,4.8,x)
    def trou(P,F):  # les bords sont coupés net : à la verticale sur les côtés, à l'horizontale en haut
        def z(): T=P[F]; c=T.mean(1); return T[:,:,1],c[:,0],(c[:,1]>-12.)&(c[:,2]>-14.6)
        y,x,q=z(); F=F[~(q&(x>-4.9)&(x<2.5)&(y.min(1)<24.25))]          # devant la cabane, c'est le mur qui porte le bord de la terrasse
        y,x,q=z(); P,F=rogne(P,F,np.maximum(abs(P[:,0])-7.22,P[:,1]-24.),q&(x<=-4.9)&(y.min(1)<24.05))
        y,x,q=z(); return rogne(P,F,abs(P[:,0])-7.22,q&(x>2.2)&(y.max(1)<cime(x)+.1))
    M={'C':anneau('C',d2,255,2700,7.,14000,.25,elargir=2,recul=1.5),'B':anneau('B',H05,43.5,272,1.,10000,.8,elargir=4,bord=True,recul=.35,flou=.4),'A':anneau('A',HL,16.6,46,.4,8000,1.5,trou=trou,bord=True,elargir=5,recul=.16,flou=.5),
       'P':anneau('P',HL,0,17.5,.22,9500,3.,trou=trou,bord=True,elargir=8,flou=.62)}
    P=M['P'][0]; w=(P[:,1]>-12.6)&(P[:,1]<26.6)&(P[:,2]>-15); P[w,2]-=.16*np.clip((8.3-abs(P[w,0]))/.8,0,1)
    np.savez('mailles.npz',**{k+q:v for k,(P,F) in M.items() for q,v in (('P',P.astype(np.float32)),('F',F.astype(np.int32)))})

if __name__=='__main__': tout()
