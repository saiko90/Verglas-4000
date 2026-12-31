"""Relief réel autour de la cabane Solvay, dans le repère du mur : x le long du mur vers la droite, y vers le haut, z vers le vide."""
import numpy as np,rasterio,glob,os,re
from scipy.ndimage import map_coordinates
E0,N0,AZ,ALT0,ZD=2617391.,1091928.,106.,3979.4,10.4
O=np.array([np.sin(np.radians(AZ)),np.cos(np.radians(AZ))]); R_=np.array([-O[1],O[0]])
def local(E,N,A): dE,dN=E-E0,N-N0; return dE*R_[0]+dN*R_[1],A-ALT0,dE*O[0]+dN*O[1]-ZD
def lv95(x,z): z=z+ZD; return E0+x*R_[0]+z*O[0],N0+x*R_[1]+z*O[1]
def wgs(E,N):
    y=(E-2600000)/1e6; x=(N-1200000)/1e6
    l=2.6779094+4.728982*y+.791484*y*x+.1306*y*x*x-.0436*y**3; f=16.9023892+3.238272*x-.270978*y*y-.002528*x*x-.0447*y*y*x-.0140*x**3
    return l*100/36,f*100/36
class Grille:
    def __init__(s,Z,x0,y1,h): s.Z,s.x0,s.y1,s.h=Z,x0,y1,h        # coin haut-gauche, centre de la première case en x0+h/2
    def __call__(s,E,N,o=1): c=(np.asarray(E,float)-s.x0)/s.h-.5; l=(s.y1-np.asarray(N,float))/s.h-.5; r=map_coordinates(s.Z,[np.atleast_1d(l),np.atleast_1d(c)],order=o,mode="nearest"); return r if np.ndim(E) else float(r[0])
    def dedans(s,E,N): return (E>s.x0)&(N<s.y1)&(E<s.x0+s.h*s.Z.shape[1])&(N>s.y1-s.h*s.Z.shape[0])
def mosaique(pre,h,xs,ys,bandes=1):
    n=int(1000/h); H=np.full((len(ys)*n,len(xs)*n)+((3,) if bandes==3 else ()),np.nan if bandes==1 else 0,np.float32 if bandes==1 else np.uint8)
    for j,y in enumerate(sorted(ys,reverse=True)):
        for i,x in enumerate(xs):
            f=f'brut/{pre}_{x}-{y}.tif'
            if not os.path.exists(f): continue
            with rasterio.open(f) as d:
                if bandes==1: a=d.read(1).astype(np.float32); a[(a<100)|(a>5000)]=np.nan; H[j*n:(j+1)*n,i*n:(i+1)*n]=a[:n,:n]
                else: H[j*n:(j+1)*n,i*n:(i+1)*n]=np.moveaxis(d.read([1,2,3]),0,-1)[:n,:n]
    return H
def copernic():
    if os.path.exists('cop30.npy'): return Grille(np.load('cop30.npy'),2540000.,1166000.,30.)
    h=30.; x0,y1=2540000.,1166000.; nx,ny=int(152000/h),int(148000/h); T={}
    for f in glob.glob('brut/cop_*.tif'):
        m=re.search(r'N(\d+)_00_E(\d+)',f); T[int(m[1]),int(m[2])]=rasterio.open(f).read(1).astype(np.float32)
    big=np.concatenate([np.concatenate([T[a,b] for b in (6,7,8)],1) for a in (46,45)],0); print('Copernicus',big.shape); H=np.zeros((ny,nx),np.float32); s=big.shape[0]/2.
    for j0 in range(0,ny,500):
        N,E=np.meshgrid(y1-(np.arange(j0,min(ny,j0+500))+.5)*h,x0+(np.arange(nx)+.5)*h,indexing='ij'); lo,la=wgs(E,N); H[j0:j0+500]=map_coordinates(big,[(47-la)*s-.5,(lo-6)*s-.5],order=1,mode='nearest')
    np.save('cop30.npy',H); return Grille(H,x0,y1,h)
def relief2(cop):
    if os.path.exists('dem2.npy'): return Grille(np.load('dem2.npy'),2614000.,1095000.,2.)
    H=mosaique('alti2',2.,range(2614,2621),range(1089,1095)); v=np.isnan(H); print('sans swissALTI3D : %.1f %%'%(v.mean()*100))
    # là où swisstopo s'arrête (côté italien), Copernicus prend le relais, raccordé en douceur
    from scipy.ndimage import distance_transform_edt,gaussian_filter
    N,E=np.meshgrid(1095000-(np.arange(H.shape[0])+.5)*2,2614000+(np.arange(H.shape[1])+.5)*2,indexing='ij'); C=cop(E,N,1).astype(np.float32); d=(H-C); d[v]=0; i=distance_transform_edt(v,return_distances=False,return_indices=True); e=d[tuple(i)]; dist=distance_transform_edt(v)*2; C2=C+gaussian_filter(e,20)*np.exp(-dist/300); H[v]=C2[v]; np.save('dem2.npy',H); return Grille(H,2614000.,1095000.,2.)
if __name__=='__main__':
    c=copernic(); print('Dufourspitze (carte 4634) :',c.Z[int((1166000-1087300)/30)-15:int((1166000-1087300)/30)+15,int((2633250-2540000)/30)-15:int((2633250-2540000)/30)+15].max()); r=relief2(c); print('Cervin (carte 4478) :',r.Z.max(), 'minimum',np.nanmin(r.Z)); print('cabane :',r(2617386.,1091928.))
    j,i=np.unravel_index(r.Z.argmax(),r.Z.shape); print('sommet en',2614000+i*2,1095000-j*2, 'repère du mur',local(2614000+i*2.,1095000-j*2.,r.Z.max()))
    for n,E,N in (('Mont Rose',2633250,1087300),('Lyskamm',2630500,1085400),('Breithorn',2626000,1087700),('Dom',2632300,1104900),('Zermatt',2624300,1096800),('Weisshorn',2622500,1105600)):
        x,y,z=local(E,N,c(E,N)); print(n,'distance %.1f km'%(np.hypot(x,z)/1000),'à %.0f deg de la droite du dos (+ = à gauche du mur quand on lui tourne le dos...)'%np.degrees(np.arctan2(x,z)),'hauteur vue %.1f deg'%np.degrees(np.arctan2(y,np.hypot(x,z))))
