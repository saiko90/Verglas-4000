"""Cherche tout seul les vires, les voies et les fissures de chaque longueur dans le vrai relief. Écrit sommet/plans.js. Le grimpeur simulé vérifie ensuite."""
import numpy as np,json,sys,os
from longueurs import XS,YS,h
from scipy.ndimage import gaussian_filter,map_coordinates,uniform_filter1d
NOMS={1:['Les Feuillets','La Dalle Moseley','La Gouttière','Le Pas du Grand','L’Échine','La Marche de neige','Le Coin gris','La Sortie du matin','Le Raccourci'],
 2:['Le Pied rouge','Les Écailles','La Cheminée de la Tour','Le Fil rouge','La Lame','Le Balcon rouge','Les Trois Marches','La Tête de la Tour','Le Dernier Gradin'],
 3:['Le Vieux Chanvre','La Rampe blanche','Le Mur noir','Le Nœud','La Grande Écharde','Le Couloir d’ombre','L’Aplomb','La Main froide','Le Bout de la corde'],
 4:['La Longe','Le Damier','Les Lits de neige','La Dent creuse','Le Pas de l’aigle','La Voie des guides','Le Grand Pli','La Plaque','Le Souffle court'],
 5:['Le Seuil','La Face sud','L’Escalier du ciel','Le Bastion','La Ligne claire','Le Rempart','La Couture','Les Derniers Mètres','La Porte du ciel']}
VIRES={1:['Vire des Feuillets','Vire Moseley','Vire de neige','Vire haute','Vire du bord'],2:['Vire rouge','Le Balcon','Vire de la Lame','Vire haute','Vire du bord'],3:['Vire d’ombre','La Chaire','Vire du Chanvre','Vire haute','Vire du bord'],4:['Vire des Lits','Le Reposoir','Vire de l’aigle','Vire haute','Vire du bord'],5:['Vire du Seuil','La Terrasse sud','Vire du Bastion','Vire haute','Vire du bord']}
TYPES=[['bac','reglette','bac','bac','reglette','plat','bac'],['reglette','bac','plat','reglette','bac','reglette','plat'],['reglette','bac','bac','plat','reglette','bac','reglette']]
COUL=['#c8741a','#1c7f86','#a8371f','#6a3fa0','#2f6fb0','#b88a16','#2c8a4a','#8a4a2c','#1c6f5a','#a13f6e']
INFOS=json.load(open('sortie/infos.json')); lire=lambda R,x,y:map_coordinates(R,[(np.asarray(y,float)-YS[0])/h,(np.asarray(x,float)-XS[0])/h],order=1,mode='nearest')
def vires(R,rng,xs0):
    X=np.arange(-6.3,6.31,.125); Y=np.arange(3.8,21.01,.125); xx,yy=np.meshgrid(X,Y); nat=lire(R,xx,yy-.6)-lire(R,xx,yy+.6); zz=lire(R,xx,yy); S=np.full(nat.shape,-9.); W=27
    for j in range(len(Y)):
        for i in range(W//2,len(X)-W//2):
            a=slice(i-W//2,i+W//2+1); n=nat[j,a]; z=zz[j,a]; p=np.polyfit(X[a],z,1); r=np.std(z-np.polyval(p,X[a])); S[j,i]=min(n.mean(),1.6)+.6*min(np.percentile(n,15),1.)-.8*r-.55*abs(p[0])-.05*abs(X[i])
    # enchaînement : écarts de 4,3 à 7,4 m, la dernière à 4 à 6,3 m du haut
    best=S.max(1); arg=S.argmax(1); K={}; 
    def va(y0,x0):
        k=(round(y0,3),round(x0,1))
        if k in K: return K[k]
        r=(-99,[]); fin=24-y0
        if 3.9<=fin<=6.4: r=(-.05*(fin-5.2)**2-.5*max(0,abs(x0-xs0)-1.4),[])
        for j in range(len(Y)):
            e=Y[j]-y0
            if e<4.2 or e>7.4: continue
            for i in np.argsort(S[j])[::-1][:1].tolist()+[int(np.argmax(np.where(X>1.2,S[j],-9))),int(np.argmax(np.where(X<-1.2,S[j],-9)))]:
                if S[j,i]<-3: continue
                q=va(Y[j],X[i]); v=S[j,i]-.10*(e-5.6)**2+.10*min(abs(X[i]-x0),3)-(.5*max(0,abs(X[i]-x0)-4.2))+q[0]
                if v>r[0]: r=(v,[(j,i)]+q[1])
        K[k]=r; return r
    sys.setrecursionlimit(5000); note,L=va(0,0.); V=[]
    for j,i in L:
        a,b=i-13,i+13
        while b-a<44 and a>1 and nat[j,a-1]>.45 and abs(zz[j,a-1]-zz[j,a])<.12: a-=1
        while b-a<44 and b<len(X)-2 and nat[j,b+1]>.45 and abs(zz[j,b+1]-zz[j,b])<.12: b+=1
        V.append(dict(y=round(float(Y[j]),2),x0=round(float(X[a]),2),x1=round(float(X[b]),2),nat=round(float(nat[j,a:b+1].mean()),2),s=round(float(S[j,i]),2)))
    return V
def chemin(R,xa,ya,xb,yb,autres,rng,creux=None,guide=None,da=(-9,9),db=(-9,9),al=None,dep=None):
    ys=np.arange(ya,yb+1e-6,.5); xs=np.arange(-6.2,6.21,.125); xx,yy=np.meshgrid(xs,ys); dy=(lire(R,xx,yy+.35)-lire(R,xx,yy-.35))/.7; dx=(lire(R,xx+.25,yy)-lire(R,xx-.25,yy))/.5; C=5*np.maximum(0,dy+.05)+.9*np.maximum(0,-dy-1.15)+1.1*np.maximum(0,abs(dx)-.7)+.25*rng.random(xx.shape)
    if al is not None: C+=7*np.maximum(0,al(xx,yy)-.80)
    for o in autres: 
        ox=np.interp(ys,[p[1] for p in o],[p[0] for p in o],left=np.nan,right=np.nan); m=~np.isnan(ox); C[m]+=3*np.clip(1.15-abs(xs[None]-ox[m][:,None]),0,1)
    if guide is not None:
        gx=np.interp(ys,[p[1] for p in guide],[p[0] for p in guide]); d=abs(xs[None]-gx[:,None]); C=np.where((d>.34)&(d<.85),0,8)+.6*(d-.55)**2+.15*rng.random(xx.shape)-1.6*np.clip(lire(creux,xx,yy)*6,-.5,1)
    D=np.full(C.shape,1e9); B=np.zeros(C.shape,int); i0=int(np.argmin(abs(xs-xa))); D[0]=(8*(xs-xa)**2 if guide is None else 0)+C[0]+1e5*((xs<da[0]-1e-6)|(xs>da[1]+1e-6))
    if dep is not None: D[0]+=9*np.maximum(0,dep(xs)-.62)
    for j in range(1,len(ys)):
        for k in range(-6,7):
            s=np.roll(D[j-1],k); 
            if k>0: s[:k]=1e9
            if k<0: s[k:]=1e9
            v=s+C[j]+.055*k*k; m=v<D[j]; D[j][m]=v[m]; B[j][m]=k
    e=D[-1]+(8*(xs-xb)**2 if guide is None else 0)+1e5*((xs<db[0]-1e-6)|(xs>db[1]+1e-6)); i=int(np.argmin(e)); P=[i]
    for j in range(len(ys)-1,0,-1): i-=B[j][i]; P.append(i)
    P=xs[P[::-1]]; P=np.convolve(np.r_[P[:1],P,P[-1:]],[.25,.5,.25],'valid'); n=max(2,int(round((yb-ya)/1.5))); t=np.linspace(ya,yb,n+1); return [[round(float(np.interp(a,ys,P)),2),round(float(a),2)] for a in t]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); dans=lambda x,a,b,m:ss(a-m,a+m*.3,x)*ss(-b-m,-b+m*.3,-x)
def paroi(R,PL):
    """la paroi telle que le jeu la fabrique (mur.js) : vires aplanies, bord du haut arrondi ; il ne manque que les petites lames du rocher"""
    xx,yy=np.meshgrid(XS,YS); y=np.minimum(yy,24.); dy=np.zeros_like(xx); o=np.zeros_like(xx)
    for p in PL:
        X=dans(xx,p['x0'],p['x1'],.55); nat=lire(R,xx,np.full_like(xx,p['y']-p['w']))-lire(R,xx,np.full_like(xx,p['y']+p['w'])); b=np.maximum(0,p['d']-nat)*.5*X; m=(y>p['y']-3.4)&(y<p['y']+4.4); H=y>p['y']; e=p['w']*X*np.exp(-abs(y-p['y'])/.7)
        dy+=m*np.where(H,e,-e); o+=m*np.where(H,-b*(1-ss(p['y']+1.3,p['y']+4.3,y)),b*ss(p['y']-3.3,p['y']-.1,y))
    h=np.maximum(0,yy-24); return lire(R,xx,y+dy)+o-.12*h-1.05*np.minimum(h,.35)**2-np.maximum(0,h-.35)*1.3
class Mur:
    def __init__(s,Z): s.Z=Z
    def __call__(s,x,y): return lire(s.Z,np.atleast_1d(x),np.atleast_1d(y))
    def un(s,x,y): return float(s(x,y)[0])
    def d3(s,a,b): return float(np.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2+(s.un(a[0],a[1])-s.un(b[0],b[1]))**2))
    def bosse(s,x,y): z=s([x,x,x],[y,y+.16,y-.16]); return float(2*z[0]-z[1]-z[2])
    def allonge(s,r,h):
        """la plus petite allonge qui permet de tenir r et d'atteindre h, corps placé au mieux (les hanches et les genoux restent dehors, comme dans grimpe.js)"""
        tx,ty=np.meshgrid(np.linspace(min(r[0],h[0])-.1,max(r[0],h[0])+.1,5),np.linspace(r[1]-.35,r[1]+.62,12)); tx,ty=tx.ravel(),ty.ravel(); z=np.max([s(tx,ty),s(tx,ty-.65)-.30,s(tx,ty-1.5)-.76,s(tx-.16,ty)-.24,s(tx+.16,ty)-.24],0)+.49; b=9
        for q in (-1,1):
            d=lambda p,e:np.sqrt((tx+e*.17-p[0])**2+(ty-.24-p[1])**2+(z-.03-s.un(p[0],p[1]))**2); b=min(b,float(np.maximum(d(r,-q),d(h,q)).min()))
        return b
def carte(W):
    """allonge nécessaire partout sur le mur, corps droit : une fonction de (x, y)"""
    from scipy.interpolate import RegularGridInterpolator
    X=np.arange(-6.5,6.51,.5); Y=np.arange(.8,24.01,.4); A=np.zeros((len(Y),len(X)))
    for j,y in enumerate(Y):
        u=y+np.arange(0,.52,.04)
        for i,x in enumerate(X): z=W(np.full(len(u),x),u); q=int(np.argmax(np.hypot(u-y,z-z[0])>=.40)) or len(u)-1; A[j,i]=min(W.allonge((x-.18,y),(x+.18,float(u[q]))),1.6)
    A=gaussian_filter(A,.6); f=RegularGridInterpolator((Y,X),A,bounds_error=False,fill_value=None); return lambda x,y:f(np.stack([np.clip(y,.8,24),np.clip(x,-6.5,6.5)],-1))
def depart(W,x,y0):
    """debout sur une vire (ou au pied), le plus près possible du rocher : distance de l'épaule à la première prise"""
    x=np.atleast_1d(np.asarray(x,float)); f=lambda dx,y:W(x+dx,np.full(len(x),y)); z=np.max([f(0,y0+1.62),f(0,y0+.97)-.30,f(0,y0+.12)-.76,f(-.16,y0+1.62)-.24,f(.16,y0+1.62)-.24],0)+.36; return np.sqrt(.17**2+(y0+1.38-(y0+1.45))**2+(z-f(0,y0+1.45))**2)
def prises(W,pts,y1,rng,pas,amp,types,fin=None):
    """une prise tous les « pas » mètres le long de la pente, une main à gauche, l'autre à droite, posée si possible sur une arête du rocher. Jamais plus de 74 cm entre deux prises, mesurés dans l'espace"""
    px=lambda y:float(np.interp(y,[p[1] for p in pts],[p[0] for p in pts])); y=pts[0][1]; L=[]; q=0; c=rng.random()<.5
    def poser(y,q):
        s=1 if (q%2==0)==c else -1; b=None
        for dy in (-.05,0,.05):
            for dx in (-.08,0,.08):
                X,Y=px(y+dy)+s*amp+dx,y+dy; v=W.bosse(X,Y)*9-abs(dx)*1.2-abs(dy)*1.2+.12*rng.random()
                if L: v-=6*max(0,W.d3(L[-1],(X,Y))-.68)
                if Y<=y1+.01 and abs(X)<6.7 and (b is None or v>b[0]): b=(v,X,Y)
        return b
    b=poser(y,0); L.append([round(b[1],2),round(b[2],2),types[0]]); q=1
    while y<y1-.12:
        for f in (1,.86,.72,.58,.44,.32):
            u=y; a=np.array([px(y),y,W.un(px(y),y)])
            while u<y1:
                u+=.02
                if np.linalg.norm(np.array([px(u),u,W.un(px(u),u)])-a)>=pas*f: break
            u=min(u,y1); b=poser(u,q)
            if b and W.d3(L[-1],(b[1],b[2]))<=.74: break
        if b: L.append([round(b[1],2),round(b[2],2),'bac' if W.bosse(b[1],b[2])>.055 else types[q%len(types)]])
        q+=1; y=u
    return L
def plan(k,graine=0):
    rng=np.random.default_rng(100*k+graine); d=np.load(f'sortie/face{k}.npz'); R=gaussian_filter(d['R'],1.2); top=d['top']; I=INFOS[str(k)]; V=vires(R,rng,(I['som'][0]+I['som'][1])/2); AO=uniform_filter1d(gaussian_filter(R,4),17,axis=1)-gaussian_filter(R,4)
    foot=dict(id='pied',nom='Le pied',y=0,x0=-3.1,x1=3.6,d=1.75,w=.75); PL=[foot]; N=['choucas','grande','soleil','cabane','haut']
    for i,v in enumerate(V): PL.append(dict(id=N[i],nom=VIRES[k][i],y=v['y'],x0=v['x0'],x1=v['x1'],d=round(float(np.clip(.6+.65*v['nat'],1.05,1.4)),2),w=.6))
    for p in PL:  # le relais : du côté où il gêne le moins, à hauteur de poitrine
        p['rx']=round(p['x1']-.45 if (p['x0']+p['x1'])/2<0 else p['x0']+.45,2); p['ry']=round(p['y']+(1.0 if p['y'] else .9),2)
    W=Mur(paroi(R,PL)); AL=carte(W); VO=[]; FI=[]; TJ={}; n=0; dur=(k-1)/4; bilan=[]; CO=[]
    for i,A in enumerate(PL):
        B=PL[i+1] if i+1<len(PL) else dict(id='sommet',y=24.,x0=I['som'][0]-.15,x1=I['som'][1]+.15); so=B['id']=='sommet'; a0,a1,b0,b1=A['x0']+.4,A['x1']-.4,B['x0']+.55,B['x1']-.55; yb=23.86 if so else B['y']-.70
        if A['id']!='pied':
            X=np.arange(A['x0']+.35,A['x1']-.3,.52); VO.append(dict(id=f'g{i+1}',n=0,nom='',P=[[round(float(x),2),round(A['y']+1.22+.07*(-1)**q,2),'bac' if q%2==0 else 'reglette'] for q,x in enumerate(X)]))
        nb=3 if i==0 else 2; C=np.linspace(b0,b1,nb) if b1-b0>.9*(nb-1) else np.linspace((b0+b1)/2-.45*(nb-1),(b0+b1)/2+.45*(nb-1),nb); D=np.linspace(max(a0,min(C)-1.4),min(a1,max(C)+1.4),nb)
        if max(D)-min(D)<1.1*(nb-1): m=np.clip((max(D)+min(D))/2,a0+.55*(nb-1),a1-.55*(nb-1)); D=np.linspace(m-.55*(nb-1),m+.55*(nb-1),nb)
        # le bord de la vire du dessus : des prises communes à toutes les voies qui y arrivent
        bord=[] if so else [[round(float(x),2),round(B['y']-.31+.02*(-1)**z,2),'bac' if z%2==0 else 'reglette'] for z,x in enumerate(np.arange(B['x0']+.25,B['x1']-.2,.48))]; faits=[]; sorties=[]
        for q in range(nb):
            mieux=None; typ=TYPES[(q+i)%3]
            for e in range(12):          # plusieurs tracés, on garde celui qui demande le moins d'allonge
                pts=chemin(R,float(np.clip(D[q]+(rng.uniform(-.4,.4) if e else 0),a0,a1)),A['y']+1.35,float(np.clip(C[q]+(rng.uniform(-.4,.4) if e else 0),b0,b1)),yb,faits,rng,da=(A['x0']+.25,A['x1']-.25),db=(B['x0']+.4,B['x1']-.4),al=AL,dep=lambda x:depart(W,x,A['y'])); L=prises(W,pts,yb,rng,.365+.05*dur+.012*q,.19+.02*(q%2),typ)
                S=[(x,24.17,'bac') for x in np.arange(I['som'][0],I['som'][1]+.01,.42)] if so else bord; x=min(S,key=lambda p:W.d3(L[-1],p)); al=[W.allonge(a,b) for a,b in zip(L,L[1:]+[x])]; note=max(max(al),.84)+.6*max(0,W.d3(L[-1],x)-.72)+.15*sum(max(0,a-.84) for a in al)
                if mieux is None or note<mieux[0]-.004: mieux=(note,pts,L,max(al),W.d3(L[-1],x))
            _,pts,L,am,dx=mieux; faits.append(pts); sorties.append(pts[-1][0]); n+=1; id=f'r{n}'; bilan.append((id,round(am,2),round(dx,2),round(float(depart(W,pts[0][0],A['y'])[0]),2)))
            VO.append(dict(id=id,n=n,nom=NOMS[k][(n-1)%len(NOMS[k])],c=COUL[(n-1)%len(COUL)],pts=pts,P=L)); TJ[id]=dict(v=[id]+([f'g{i+1}'] if i else [])+(['sommet'] if so else [f'e{i+2}']),p=A['id'],x=round(pts[0][0],2),**(dict(som=1) if so else dict(y=round(B['y']-.42,2),x0=round(B['x0']-.2,2),x1=round(B['x1']+.2,2))))
        # les grosses cordes des guides : une par section, scellée au bout de la vire du dessus, qui pend jusqu'à portée de main de celle du dessous
        if k==3:
            c=[B['x0']+.35,B['x1']-.35] if not so else [B['x0']+.6]; bas=[float(np.clip(x,A['x0']+.3,A['x1']-.3)) for x in c]; q=int(np.argmin([abs(a-b) for a,b in zip(c,bas)])); CO.append([[round(bas[q],2),round(A['y']+.85,2)],[round(c[q],2),23.95 if so else round(B['y']+1.0,2)]])
        if not so: VO.append(dict(id=f'e{i+2}',n=0,nom='',P=[p for p in bord if min(abs(p[0]-x) for x in sorties)<1.15]))
        # une fissure par section, le long de la voie du milieu ou de la première : c'est là qu'on pose ses coinceurs
        for q in ([0,2] if i==0 else [i%2]):
            f=chemin(R,0,A['y']+(1.0 if i else 1.1),0,B['y']-.55,[],rng,creux=AO,guide=faits[q]); f=[[round(x+float(rng.uniform(-.07,.07)),2),y] for x,y in f]; L=sum(np.hypot(f[z][0]-f[z-1][0],f[z][1]-f[z-1][1]) for z in range(1,len(f))); z1=round(L*rng.uniform(.28,.4),2); z2=round(L*rng.uniform(.6,.72),2); FI.append(dict(pts=f,z=[[z1,round(z1+.8,2),'d'],[z2,round(z2+.7,2),'l']]))
    return dict(k=k,nom=I['nom'],E=I['E'],N=I['N'],az=I['az'],alt=I['alt'],zd=I['zd'],zt=round(I['zt'],2),tr=[I['terr'][2],I['terr'][0]],som=I['som'],plats=PL,fis=FI,voies=VO,traj=TJ,**(dict(cordes=CO) if CO else {})),bilan
if __name__=='__main__':
    O=[]
    for k in range(1,6):
        p,V=plan(k); O.append(p); print(k,p['nom'],'vires',[v['y'] for v in p['plats']],'allonge et sortie de chaque voie :',' '.join('%s %.2f/%.2f/%.2f'%v for v in V),'| fissures',len(p['fis']))
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sommet','plans.js'),'w').write('/* Les longueurs au-dessus du refuge : vires, voies et fissures cherchées dans le vrai relief par outils/cervin/plan_auto.py, puis vérifiées par un grimpeur simulé. Relief : ©swisstopo. */\nconst LONGUEURS='+json.dumps(O,ensure_ascii=False,separators=(',',':'))+';\n')
