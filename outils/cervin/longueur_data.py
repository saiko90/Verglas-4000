"""Fabrique chaque longueur au-dessus du refuge : le mur (12,5 cm), le relief proche (anneau de 17,5 m) et sa terrasse. Écrit sortie/l<k>.bin et sortie/infos.json."""
import numpy as np,json,sys,pyfqmr
from longueurs import LG,P,face,points,axes,XS,YS,h
from terrain import mosaique,relief2,copernic,Grille
from ombres import ombre,soleil
from maillages import rogne,enfonce,compacte,oriente,reduire,horizon
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter,median_filter,map_coordinates
CHOIX=[1,2,3,4,7]; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def mur(g):
    """profondeur du mur, lissée selon ce que le laser a vraiment vu : fin là où il y a des points, plus doux là où la paroi est trop raide pour lui"""
    R,_=face(g['E'],g['N'],g['az'],g['alt']); j=(YS>.3)&(YS<1.3); zd=float(np.nanmedian(R[j][:,abs(XS)<3])); R=R-zd; X,Y,Z=points(g['E'],g['N'],g['az'],g['alt']); Z=Z-zd
    top=np.array([YS[np.where(~np.isnan(R[:,i]))[0].max()] for i in range(R.shape[1])]); top=gaussian_filter(median_filter(top,9),4)
    for i in range(R.shape[1]): v=np.isnan(R[:,i]); R[v,i]=R[np.argmax(v)-1,i] if v.any() else 0
    i=((X-XS[0])/h).round().astype(int); k=((Y-YS[0])/h).round().astype(int); ok=(i>=0)&(i<len(XS))&(k>=0)&(k<len(YS)); i,k,z=i[ok],k[ok],Z[ok]; pr=abs(z-R[k,i])<.6; D=np.zeros(R.shape); np.add.at(D,(k[pr],i[pr]),1); D=gaussian_filter(D,7)/h/h      # points par m2 de mur
    f=ss(1.2,4.,D); A=gaussian_filter(R,[2.4,2.8]); B=gaussian_filter(gaussian_filter(R,[4,9]),[3,3]); return A*f+B*(1-f),top,zd,D
class Sol:
    """hauteur du terrain autour de la longueur, dans son repère"""
    def __init__(s,g,zd):
        X,Y,Z=points(g['E'],g['N'],g['az'],g['alt'],30,60,60); Z=Z-zd; k=np.round(X/.3).astype(int)*100000+np.round(Z/.3).astype(int); od=np.lexsort((-Y,k)); k2=k[od]; q=od[np.r_[True,k2[1:]!=k2[:-1]]]; s.T=LinearNDInterpolator(np.stack([X[q],Z[q]],1),Y[q]); s.g,s.zd=g,zd
    def lv(s,x,z): o,r=axes(s.g['az']); z=z+s.zd; return s.g['E']+x*r[0]+z*o[0]+2617000,s.g['N']+x*r[1]+z*o[1]+1091000
    def __call__(s,x,z): y=s.T(np.stack([np.ravel(x),np.ravel(z)],1)).reshape(np.shape(x)); E,N=s.lv(x,z); r=H05(E,N)-s.g['alt']; return np.where(np.isnan(y),r,y)
a05=mosaique('alti05',.5,range(2616,2619),range(1090,1093)); v=np.isnan(a05); d2=relief2(copernic()); NN,EE=np.meshgrid(1093000-(np.arange(a05.shape[0])+.5)*.5,2616000+(np.arange(a05.shape[1])+.5)*.5,indexing='ij'); a05[v]=d2(EE[v],NN[v]); H05=Grille(a05,2616000.,1093000.,.5)
sE,sN,te=soleil(); o05=Grille(ombre(a05,.5,sE,sN,te,1.,2.5),2616000.,1093000.,.5)
def bruit(E,N,e,s,g=512): t=np.random.default_rng(s).random((g,g)).astype(np.float32); return map_coordinates(t,[(N/e)%g,(E/e)%g],order=1,mode='wrap')
def fbm(E,N,e,o=3,s=0): return sum(bruit(E,N,e/2**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def proche(g,zd,R,top,H=.22,RE=17.5,n=9000):
    S=Sol(g,zd); m=int(RE/H)+3; q=np.arange(-m,m+1)*H; x,z=np.meshgrid(q,q,indexing='ij'); y=S(x,z); y=gaussian_filter(median_filter(y,3),.62)
    # la terrasse du haut, juste derrière le bord du mur
    j24=int(round((24-YS[0])/h)); hw,pr,xc=g.get('terrasse',(3.1,3.4,0.)); zt=float(np.median(R[j24][abs(XS-xc)<hw-.5])); a=ss(-.35,1.25,hw-abs(x-xc))*np.clip((zt+.9-z)/.5,0,1)*ss(-.5,1.5,z-(zt-pr)); bo=gaussian_filter(np.random.default_rng(int(g['alt'])).standard_normal(x.shape),4.)*1.15; y=y*(1-a)+(24.33+bo*np.clip(ss(.8,2.2,np.hypot(x-(-.6 if g['alt']>4440 else xc),z-zt+1.0)),0,1))*a
    PP=np.stack([x,y,z],-1).reshape(-1,3); M=2*m+1; i,j=np.meshgrid(np.arange(M-1),np.arange(M-1),indexing='ij'); A=(i*M+j).ravel(); B=A+1; C=A+M; D=C+1; p=((i+j)%2).ravel()==0; F=np.concatenate([np.stack([A,B,C],1)[p],np.stack([B,D,C],1)[p],np.stack([A,B,D],1)[~p],np.stack([A,D,C],1)[~p]])
    # le trou du mur : tout ce que la paroi que l'on grimpe représente déjà
    cime=lambda u:24+(np.minimum(np.interp(u,XS,top)-.1,26.2)-24)*ss(hw-.4,hw+1.1,abs(u-xc)); T=PP[F]; c=T.mean(1); q0=(c[:,1]>-12.)&(abs(c[:,0])<7.4); zf=np.array([np.interp(c[:,1],YS,R[:,int(np.clip(round((u-XS[0])/h),0,len(XS)-1))])[k] if False else 0 for k,u in enumerate(c[:,0][:0])])
    zmur=map_coordinates(R,[(c[:,1]-YS[0])/h,(c[:,0]-XS[0])/h],order=1,mode='nearest'); sous=T[:,:,1].min(1)<np.where(abs(c[:,0]-xc)<hw,24.25,np.maximum(cime(c[:,0]),np.minimum(24.25,cime(c[:,0])+.2))); dv=abs(c[:,2]-zmur)<2.6; w=q0&sous&dv&(abs(T[:,:,0]).min(1)<7.22)
    PP,F=rogne(PP,F,abs(PP[:,0])-7.22,w); r=np.hypot(PP[:,0],PP[:,2]); PP,F=compacte(PP,F); r=np.hypot(PP[:,0],PP[:,2]); PP,F=rogne(PP,F,RE-r); PP,F=compacte(PP,F)
    # ce qu'on voit depuis les vires et la paroi
    rr=np.exp(np.linspace(np.log(.6),np.log(RE*1.05),260)); vu=np.zeros(len(PP),bool); G=lambda a,b:map_coordinates(y,[a/H+m,b/H+m],order=1,mode='nearest')
    for oy in (1.7,5,9,13,17,21,25.9):
        for ox in (-5,-2.5,0,2.5,5):
            oz=float(map_coordinates(R,[[(oy-YS[0])/h],[(ox-XS[0])/h]],order=1,mode='nearest')[0])+.75; az=(np.arange(720)+.5)/720*2*np.pi-np.pi; hh=G(ox+np.sin(az)[:,None]*rr,oz+np.cos(az)[:,None]*rr)-oy; e=np.maximum.accumulate(np.arctan2(hh,rr),1); d=PP-np.array([ox,oy,oz]); dq=np.hypot(d[:,0],d[:,2]); k=np.clip(np.searchsorted(rr,dq*.97)-1,0,len(rr)-1); ia=((np.arctan2(d[:,0],d[:,2])+np.pi)/(2*np.pi)*720).astype(int)%720; vu|=np.arctan2(d[:,1],dq)>=e[ia,k]-np.radians(4)
    for _ in range(7): w=vu[F].any(1); vu=vu.copy(); vu[F[w].ravel()]=True
    F=F[vu[F].any(1)]; PP,F=compacte(PP,F); print('   anneau',len(F),end=' '); PP,F=reduire(PP,F,n,5,True); F=oriente(PP,F); PP,F=compacte(PP,F); print('→',len(F))
    w=(PP[:,1]>-12.6)&(PP[:,1]<26.8); PP[w,2]-=.16*np.clip((8.3-abs(PP[w,0]))/.8,0,1)*(PP[w,1]<24.2)
    Ys=gaussian_filter(y,1.2); gx,gz=np.gradient(Ys,H); f=lambda A:map_coordinates(A,[PP[:,0]/H+m,PP[:,2]/H+m],order=1,mode='nearest'); nn=np.stack([-f(gx),np.ones(len(PP)),-f(gz)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True); cour=f(y-gaussian_filter(y,9))/1.6; E,N=S.lv(PP[:,0],PP[:,2]); B1,B2=fbm(E,N,4.8,3,1),fbm(E,N,1.6,2,5)
    roc=ss(.83,.71,nn[:,1]-np.clip(cour,-1,1)*.06+(B1-.5)*.14+(B2-.5)*.20); ton=np.clip(.5+.32*np.clip(cour,-1.2,1.2)+(B1-.5)*.7,0,1); om=o05(E,N); return PP,F,nn,np.stack([roc,om,ton],-1),zt
if __name__=='__main__':
    L=[int(a) for a in sys.argv[1].split(',')] if len(sys.argv)>1 else CHOIX; infos={}
    try: infos=json.load(open('sortie/infos.json'))
    except Exception: pass
    for n in L:
        g=LG[n]; k=CHOIX.index(n)+1; R,top,zd,D=mur(g); PP,F,nn,C,zt=proche(g,zd,R,top); i0=int(round((-8.5-XS[0])/h)); M=R[::2,i0:i0+int(17/h)+1:2][:325]; ny,nx=M.shape; tp=top[i0:i0+int(17/h)+1:2]
        q=np.round(PP*900); assert abs(q).max()<32767 and len(PP)<65536 and abs(M).max()<32
        entete=np.array([nx,ny,len(PP),len(F)],'<i4').tobytes(); b=entete+np.round(M*1000).astype('<i2').tobytes()+np.round(tp*1000).astype('<i2').tobytes()
        b+=b'\0'*((-len(b))%4)+q.astype('<i2').tobytes(); b+=b'\0'*((-len(b))%4)+np.round(nn*127).astype('i1').tobytes(); b+=b'\0'*((-len(b))%4)+(np.clip(C,0,1)*255).round().astype('u1').tobytes(); b+=b'\0'*((-len(b))%4)+F.astype('<u2').tobytes()
        open(f'sortie/l{k}.bin','wb').write(b); np.savez(f'sortie/face{k}.npz',R=R,top=top,D=D); infos[str(k)]=dict(terr=g.get('terrasse',(3.1,3.4,0.)),som=g.get('som',(-2.3,1.7)),n=n,nom=g['nom'],E=g['E'],N=g['N'],az=g['az'],alt=g['alt'],zd=round(zd,3),zt=round(zt,3)); print(k,g['nom'],'zd %.2f'%zd,'bord du haut z %.2f'%zt,'couverture %.0f %%'%(100*(D[(YS>0)&(YS<24)][:,abs(XS)<4]>1.2).mean()),len(b)//1024,'Ko')
    json.dump(infos,open('sortie/infos.json','w'))
    print('à copier dans sommet/ : sortie/l1.bin à l5.bin')
