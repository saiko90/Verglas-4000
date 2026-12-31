import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter,gaussian_filter1d
from PIL import Image,ImageDraw
P=np.load('solvay.npy'); E0,N0,az,alt0=391,928,106,3979.4
o=np.array([np.sin(np.radians(az)),np.cos(np.radians(az))]); r=np.array([-o[1],o[0]])
dE,dN=P[:,0]-E0,P[:,1]-N0; X=dE*r[0]+dN*r[1]; Z=dE*o[0]+dN*o[1]; Y=P[:,2]-alt0
w=(abs(X)<22)&(Z>-24)&(Z<30)&(P[:,3]!=6); X,Y,Z=X[w],Y[w],Z[w]; print(len(X))
# un seul point (le plus haut) par petite case de 12 cm : pas de points en double
k=np.round(X/.12).astype(int)*100000+np.round(Z/.12).astype(int); od=np.lexsort((-Y,k)); k2=k[od]; g=np.r_[True,k2[1:]!=k2[:-1]]; s=od[g]; X,Y,Z=X[s],Y[s],Z[s]; print(len(X))
T=LinearNDInterpolator(np.stack([X,Z],1),Y)
h=.0625; xs=np.arange(-16,16.001,h); ys=np.arange(-12.5,28.001,h); zz=np.arange(-22,26,.02)
R=np.zeros((len(ys),len(xs)),np.float32)
for i,x in enumerate(xs):
    a=T(np.stack([np.full_like(zz,x),zz],1)); a=np.where(np.isnan(a),-99,a); m=np.maximum.accumulate(a[::-1])[::-1]; R[:,i]=np.interp(-ys,-m,zz)
np.save('tin.npy',R)
def vue(R,nom,h=h,x0=-16,y0=-12.5,k=3):
    gy,gx=np.gradient(R,h); n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); L=np.array([.5,.5,.7]); L/=np.linalg.norm(L); s=np.clip((n*L).sum(-1),0,1); im=np.stack([s*235+10]*3,-1); q=np.clip((n[...,1]-.7)/.2,0,1)[...,None]; im=im*(1-q)+np.array([150,190,255])*q; im=im[::-1].clip(0,255).astype('uint8'); I=Image.fromarray(im).resize((R.shape[1]*k,R.shape[0]*k)); D=ImageDraw.Draw(I)
    for y in range(-12,29,2): Yp=(R.shape[0]-1-(y-y0)/h)*k; D.line([(0,Yp),(14,Yp)],fill=(255,80,40)); D.text((16,Yp-5),str(y),fill=(255,60,20))
    for x in range(-14,16,2): D.text(((x-x0)/h*k,4),str(x),fill=(255,60,20)); D.line([((x-x0)/h*k,16),((x-x0)/h*k,26)],fill=(255,80,40))
    I.save(nom,quality=88); print(I.size)
vue(R,'v2.jpg')
