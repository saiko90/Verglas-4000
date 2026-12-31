import numpy as np
from scipy.interpolate import RegularGridInterpolator
Z=np.load('z025.npy'); Z=np.where(np.isnan(Z),np.nanmin(Z),Z); xs=np.arange(350,520,.25); ys=np.arange(1000,840,-.25)
A=RegularGridInterpolator((ys[::-1],xs),Z[::-1],bounds_error=False,fill_value=None)
def profil(E0,N0,az,X,Y,alt0,zmax=16,zmin=-14,dz=.05):
    """z(x,y) : le plus loin possible vers l'extérieur où le terrain atteint encore l'altitude y"""
    o=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); r=np.array([-o[1],o[0]]); zz=np.arange(zmin,zmax,dz); R=np.zeros((len(Y),len(X)))
    for i,x in enumerate(X):
        E=E0+x*r[0]+zz*o[0]; N=N0+x*r[1]+zz*o[1]; h=A(np.stack([N,E],1))-alt0
        m=np.maximum.accumulate(h[::-1])[::-1]   # altitude max atteinte en allant vers l'extérieur depuis z
        R[:,i]=np.interp(-Y,-m,zz)
    return R
if __name__=='__main__':
    Y=np.arange(0,24.01,.5); best=[]
    for az in range(70,136,8):
        for N0 in range(900,938,4):
            X=np.arange(-5,5.01,1.); E0=391; alt0=3979.4; R=profil(E0,N0,az,X,Y,alt0); rec=(R[0]-R[-1]); best.append((np.degrees(np.arctan(24/np.clip(np.median(rec),.1,99))),az,N0,round(float(np.median(rec)),1),round(float(rec.std()),1),round(float(R[-1].std()),1)))
    best.sort(reverse=True); [print('pente %.0f  azimut %d  N0 %d  recul %.1f  écarts %.1f %.1f'%b) for b in best[:14]]
