import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
from PIL import Image
P=np.load('solvay.npy'); m=P[:,3]!=6; P=P[m]
x0,x1,y0,y1=350,520,840,1000; h=.25
I=LinearNDInterpolator(P[:,:2],P[:,2]); X,Y=np.meshgrid(np.arange(x0,x1,h),np.arange(y1,y0,-h)); Z=I(X,Y); print(Z.shape,np.nanmin(Z),np.nanmax(Z),np.isnan(Z).mean())
np.save('z025.npy',Z.astype('float32'))
gy,gx=np.gradient(np.nan_to_num(Z,nan=4000),h); gy=-gy; s=np.degrees(np.arctan(np.hypot(gx,gy)))
L=np.array([-.5,.35,.8]); L/=np.linalg.norm(L); n=np.stack([-gx,-gy,np.ones_like(gx)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); sh=np.clip((n*L).sum(-1),0,1)
im=np.stack([sh*255]*3,-1); # courbes de niveau tous les 10 m
c=np.abs((Z/10)%1); im[(c<.03)]=[255,120,60]; im[np.abs(Z-4003)<.25]=[60,220,255]; im[np.abs(Z-3914)<.25]=[60,255,120]
Image.fromarray(im.astype('uint8')).resize((1360,1280)).save('ombre.png')
sl=np.zeros(Z.shape+(3,)); 
for a,b,co in ((0,35,(70,150,70)),(35,45,(180,200,80)),(45,55,(240,180,60)),(55,65,(240,110,50)),(65,75,(200,40,60)),(75,91,(120,20,120))): sl[(s>=a)&(s<b)]=co
Image.fromarray((sl*(.4+.6*sh[...,None])).astype('uint8')).resize((1360,1280)).save('pente.png')
a=Image.open('ombre.png').crop((0,0,1360,1280)); b=Image.open('pente.png'); R=Image.new('RGB',(2720,1280)); R.paste(a,(0,0)); R.paste(b,(1360,0)); R.resize((1900,894)).save('v.jpg',quality=88)
