"""Le vrai Cervin, vu du côté de Zermatt, en quelques milliers de triangles, pour remplacer la pyramide du jeu."""
import numpy as np,base64,json
from terrain import *
from maillages import reduire,compacte,oriente
from scipy.ndimage import gaussian_filter
c=copernic(); d=relief2(c); SE,SN,SA=2617048.,1091674.,4478.
VUE=52.                                   # azimut d'où l'on regarde (Zermatt est à 55 degrés)
h=7.; n=int(2100/h); g=np.arange(-n,n+1)*h; X,Y=np.meshgrid(g,g,indexing='ij')      # X vers l'est, Y vers le nord
Z=Grille(gaussian_filter(d.Z,1.2),2614000.,1095000.,2.)(SE+X,SN+Y); r=np.hypot(X,Y)
# la jupe : au-delà de 1500 m, on plonge doucement sous la vallée du jeu
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); Zj=Z-900*ss(1350,2080,r)
P=np.stack([X,Zj-SA,-Y],-1).reshape(-1,3); m=2*n+1; i,j=np.meshgrid(np.arange(m-1),np.arange(m-1),indexing='ij'); a=(i*m+j).ravel(); b=a+1; e=a+m; f=e+1; p=((i+j)%2).ravel()==0
F=np.concatenate([np.stack([a,b,e],1)[p],np.stack([b,f,e],1)[p],np.stack([a,b,f],1)[~p],np.stack([a,f,e],1)[~p]]); R=r.ravel()[F]; F=F[R.max(1)<2080]; F=oriente(P,F)
# vu de loin, d'un peu plus bas que la moitié de la montagne : on garde ce qui regarde le joueur, avec de la marge
v=np.array([np.sin(np.radians(VUE)),0,-np.cos(np.radians(VUE))]); oe=[v*2020+np.array([0,-1180,0]),v*2020+np.array([0,-1050,0])+np.array([v[2],0,-v[0]])*500,v*2020+np.array([0,-1050,0])-np.array([v[2],0,-v[0]])*500]
# visibilité : horizon le long de chaque rayon, depuis chaque oeil
G=lambda x,z:Grille(gaussian_filter(d.Z,1.2),2614000.,1095000.,2.)(SE+x,SN-z)-SA-900*ss(1350,2080,np.hypot(x,z))
vis=np.zeros(len(P),bool)
for o in oe:
    na=1600; ra=np.linspace(20,4300,900); az=(np.arange(na)+.5)/na*2*np.pi-np.pi; x=o[0]+np.sin(az)[:,None]*ra; z=o[2]+np.cos(az)[:,None]*ra; w=np.hypot(x,z)<2080; y=np.where(w,G(x,z),-4000)-o[1]; M=np.maximum.accumulate(np.arctan2(y,ra),1)
    q=P-o; D=np.hypot(q[:,0],q[:,2]); k=((np.arctan2(q[:,0],q[:,2])+np.pi)/(2*np.pi)*na).astype(int)%na; l=np.clip(np.searchsorted(ra,D-26)-1,0,899); vis|=np.arctan2(q[:,1],D)>=M[k,l]-np.radians(.25)
for _ in range(3): w=vis[F].any(1); vis[F[w].ravel()]=True
F=F[vis[F].any(1)]; P,F=compacte(P,F); print('visible',len(F)); P,F=reduire(P,F,5200,5,False); F=oriente(P,F); P,F=compacte(P,F); print('gardés',len(F),len(P))
gn=Grille(gaussian_filter(d.Z,3.5),2614000.,1095000.,2.); gy,gx=np.gradient(gn.Z,2.); E,N=SE+P[:,0],SN-P[:,2]; sx,sy=Grille(gx,2614000.,1095000.,2.)(E,N),Grille(-gy,2614000.,1095000.,2.)(E,N); ny=1/np.sqrt(1+sx*sx+sy*sy)
cour=Grille(d.Z-gaussian_filter(d.Z,14.),2614000.,1095000.,2.)(E,N)/14; rng=np.random.default_rng(2); alt=P[:,1]+SA
# la face nord reste plaquée de neige ; l'est est sèche, sauf ses couloirs
az=np.degrees(np.arctan2(-sx,-sy)); nord=np.clip(np.cos(np.radians(az-352)),0,1); est=np.clip(np.cos(np.radians(az-108)),0,1)
# les strates : des bancs où la neige s'accroche, un peu inclinés, bien visibles en face est
ban=.5+.5*np.sin((alt+.10*P[:,0]+.06*P[:,2])*2*np.pi/86+1.2*np.sin(alt/37.)); roc=ss(.86,.72,ny+np.clip(-cour,-1,1)*.05)*(.90-.25*ss(.35,.9,nord)*ss(.25,.55,ny)-.17*ban*ss(.2,.7,est)-.10*ban+rng.normal(0,.035,len(P))); roc=np.clip(roc,0,1); print('roche',roc.mean())
# repère du jeu : le joueur est du côté « VUE » ; tourné et mis à l'échelle dans le jeu lui-même
P[:,1]=np.maximum(P[:,1],-2600); q=np.round(P/.09); assert abs(q).max()<32767; q=q.astype('<i2'); b64=lambda a:base64.b64encode(a.tobytes()).decode()
s="/* Le vrai Cervin, tiré du relief swissALTI3D de swisstopo, réduit à quelques milliers de triangles. x : est, y : hauteur sous le sommet, z : sud, en mètres une fois multiplié par e. Fichier produit par un script. */\nconst VRAI={vue:%g,e:.09,p:'%s',c:'%s',i:'%s'};\n"%(VUE,b64(q),b64((roc*255).round().astype('u1')),b64(F.astype('<u2')))
open('sortie/cervin.js','w').write(s); print(len(s)//1024,'Ko', 'y min',P[:,1].min())
