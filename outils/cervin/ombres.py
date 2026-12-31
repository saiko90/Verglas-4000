"""Ombres portées pour le soleil du jeu (azimut 67 degrés, 11,5 degrés de haut) sur une grille d'altitudes."""
import numpy as np
from scipy.ndimage import map_coordinates
S=np.array([.62,.2,.76]); S/=np.linalg.norm(S)
def ombre(Z,h,sE,sN,te,pas=None,doux=12.):
    """Z : lignes du nord au sud. (sE,sN) : vers le soleil, unitaire. te : tangente de sa hauteur. Renvoie 1 au soleil, 0 à l'ombre."""
    pas=pas or h; H,W=Z.shape; L=int(np.hypot(H,W)*h/pas)+2; cy,cx=(H-1)/2,(W-1)/2; t=(np.arange(L)-L/2)*pas/h
    # axe u : on s'éloigne du soleil ; axe v : perpendiculaire
    du=(sN,-sE); dv=(sE,sN)      # (ligne, colonne)
    u,v=np.meshgrid(t,t,indexing='ij'); lin=cy+u*du[0]+v*dv[0]; col=cx+u*du[1]+v*dv[1]; A=map_coordinates(Z,[lin,col],order=1,mode='nearest').astype(np.float32)
    B=A+np.arange(L)[:,None]*pas*te; M=np.maximum.accumulate(B,0); d=(M-B); lum=np.clip(1-d/doux,0,1).astype(np.float32)
    j,i=np.meshgrid(np.arange(H),np.arange(W),indexing='ij'); a=j-cy; b=i-cx; uu=(a*du[0]+b*du[1])*h/pas+L/2; vv=(a*dv[0]+b*dv[1])*h/pas+L/2
    return map_coordinates(lum,[uu,vv],order=1,mode='nearest')
def soleil():
    from terrain import R_,O
    e=S[0]*R_[0]+S[2]*O[0]; n=S[0]*R_[1]+S[2]*O[1]; l=np.hypot(e,n); return e/l,n/l,S[1]/l
if __name__=='__main__':
    from terrain import *; from PIL import Image
    sE,sN,te=soleil(); print('azimut',np.degrees(np.arctan2(sE,sN))%360,'hauteur',np.degrees(np.arctan(te))); c=copernic(); r=ombre(c.Z,30.,sE,sN,te,60.,40.); np.save('omb30.npy',r); d=relief2(c); r2=ombre(d.Z,2.,sE,sN,te,4.,6.); np.save('omb2.npy',r2); print(r.mean(),r2.mean())
    Image.fromarray((r2[::3,::3]*255).astype('uint8')).save('v.png')
