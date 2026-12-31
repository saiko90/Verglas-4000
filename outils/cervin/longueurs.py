"""Longueurs au-dessus du refuge : pour chacune, un repère, la profondeur du mur tous les 6,25 cm, et une vue de face pour choisir."""
import numpy as np,sys,json
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
from PIL import Image,ImageDraw
P=np.load('haut.npy').astype(float); P=P[(P[:,3]!=6)&~((P[:,3]==1)&(P[:,2]>4466))]      # sans le refuge, ni les alpinistes que le laser a vus debout au sommet
# terrasse : (demi-largeur, profondeur, centre) du replat en haut du mur ; som : où l'on peut sortir, là où la pente se grimpe encore à la main (voir carte_al.py)
LG={1:dict(nom='La dalle Moseley',E=365,N=908.5,az=120,alt=4006.,terrasse=(3.1,3.4,-.5),som=(-2.9,1.3)),2:dict(nom='La Tour Rouge',E=278,N=880,az=110,alt=4099.,terrasse=(3.1,3.4,1.4),som=(-.6,3.4)),
 3:dict(nom='Les cordes fixes',E=165,N=827,az=350,alt=4234.,terrasse=(3.1,3.4,-1.6),som=(-3.8,.3)),4:dict(nom='Au-dessus des cordes',E=140,N=815,az=350,alt=4257.,terrasse=(3.1,3.4,-.6),som=(-2.9,1.2)),
 5:dict(nom='Vers le Toit',E=111,N=755,az=330,alt=4351.),6:dict(nom='Le Toit',E=115,N=668,az=80,alt=4411.),7:dict(nom='Le sommet',E=45.5,N=658.4,az=190,alt=4453.4,terrasse=(2.5,2.6,-2.1),som=(-4.3,-2.0))}
h=.0625; XS=np.arange(-16,16.001,h); YS=np.arange(-12.5,32.001,h)
def axes(az): o=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); return o,np.array([-o[1],o[0]])
def points(E0,N0,az,alt,R=26,haut=40,bas=26):
    o,r=axes(az); dE,dN=P[:,0]-E0,P[:,1]-N0; X=dE*r[0]+dN*r[1]; Z=dE*o[0]+dN*o[1]; Y=P[:,2]-alt; w=(abs(X)<R)&(abs(Z)<34)&(Y<haut)&(Y>-bas-30); return X[w],Y[w],Z[w]
def face(E0,N0,az,alt,pas=.02):
    """z(x,y) : le plus loin vers le vide où le terrain atteint encore l'altitude y"""
    X,Y,Z=points(E0,N0,az,alt); k=np.round(X/.12).astype(int)*100000+np.round(Z/.12).astype(int); od=np.lexsort((-Y,k)); k2=k[od]; s=od[np.r_[True,k2[1:]!=k2[:-1]]]; T=LinearNDInterpolator(np.stack([X[s],Z[s]],1),Y[s]); zz=np.arange(-30,26,pas); R=np.zeros((len(YS),len(XS)),np.float32)
    for i,x in enumerate(XS):
        a=T(np.stack([np.full_like(zz,x),zz],1)); a=np.where(np.isnan(a),-99,a); m=np.maximum.accumulate(a[::-1])[::-1]; q=np.interp(-YS,-m,zz); q[YS>m.max()]=np.nan; R[:,i]=q
    return R,len(X)
def vue(R,nom,k=3,titre='',plats=()):
    G=np.where(np.isnan(R),-40,R); gy,gx=np.gradient(gaussian_filter(G,1.2),h); n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); L=np.array([.5,.5,.7]); L/=np.linalg.norm(L); s=np.clip((n*L).sum(-1),0,1); im=np.stack([s*235+10]*3,-1); q=np.clip((n[...,1]-.62)/.2,0,1)[...,None]; im=im*(1-q)+np.array([150,190,255])*q; im[np.isnan(R)]=(30,40,70); im=im[::-1].clip(0,255).astype('uint8'); I=Image.fromarray(im).resize((R.shape[1]*k//2,R.shape[0]*k//2),Image.LANCZOS); D=ImageDraw.Draw(I); K=k/2
    for y in range(-12,32,2): Yp=(R.shape[0]-1-(y-YS[0])/h)*K; D.line([(0,Yp),(10,Yp)],fill=(255,80,40)); D.text((12,Yp-5),str(y),fill=(255,60,20))
    for x in range(-14,16,2): D.text(((x-XS[0])/h*K-4,14),str(x),fill=(255,60,20)); D.line([((x-XS[0])/h*K,0),((x-XS[0])/h*K,10)],fill=(255,80,40))
    for a in (0,24): Yp=(R.shape[0]-1-(a-YS[0])/h)*K; D.line([(I.width*.27,Yp),(I.width*.73,Yp)],fill=(255,200,60))
    D.text((I.width/2-60,28),titre,fill=(255,220,120)); 
    if nom: I.save(nom,quality=88)
    return I
if __name__=='__main__':
    L=[int(a) for a in sys.argv[1].split(',')] if len(sys.argv)>1 else list(LG); I=[]
    for k in L:
        g=LG[k]; R,n=face(g['E'],g['N'],g['az'],g['alt']); np.save(f'face{k}.npy',R); m=np.median(R[:,(abs(XS)<4)],1); j=lambda y:int((y-YS[0])/h); print(k,g['nom'],'points',n,'recul %.1f'%(m[j(0)]-m[j(23.7)]),'pente %.0f'%np.degrees(np.arctan2(23.7,m[j(0)]-m[j(23.7)])),'z pied %.1f'%m[j(0)]); I.append(vue(R,None,3,f"{k} {g['nom']} {g['alt']:.0f}"))
    W=Image.new('RGB',(I[0].width*3,I[0].height*((len(I)+2)//3))); [W.paste(a,((i%3)*I[0].width,(i//3)*I[0].height)) for i,a in enumerate(I)]; W.resize((2000,int(2000*W.height/W.width)),Image.LANCZOS).save('faces.jpg',quality=88)
