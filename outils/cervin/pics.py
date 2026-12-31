"""Les sommets qu'on voit vraiment depuis le Cervin : noms, places et altitudes de swissNAMES3D (fichier CSV à mettre dans brut/), visibilité calculée dans le relief, courbure de la Terre et réfraction comprises. La liste de sommet/horizon.js en vient."""
import csv,sys,numpy as np
from terrain import *
c=copernic(); ES,NS,AS=2617046.,1091674.,4478.+1.7
L={}
with open('brut/swissNAMES3D_PKT.csv',encoding='utf-8-sig') as f:
    for r in csv.DictReader(f,delimiter=';'):
        if 'ipfel' not in r['OBJEKTART']: continue
        try: h=float(r['HOEHE'])
        except ValueError: continue
        E,N=float(r['E']),float(r['N'])
        if h<2900 or not(2541000<E<2691000 and 1019000<N<1165000): continue
        L[r['NAME'],round(E),round(N)]=(h,r['OBJEKTART'],r['SPRACHCODE'],r['STATUS'])
print(len(L),'sommets suisses')
def voir(E,N,h,tol=.05):
    """angle du sommet, et marge au-dessus du relief situé devant lui"""
    d=np.hypot(E-ES,N-NS); a=np.arctan2(E-ES,N-NS); r=np.arange(120.,d-max(250.,d*.012),30.); z=c(ES+r*np.sin(a),NS+r*np.cos(a)); e=np.degrees(np.arctan2(z-r*r/(2*6371000)*.87-AS,r)); m=np.degrees(np.arctan2(h-d*d/(2*6371000)*.87-AS,d)); return d,np.degrees(a)%360,m,m-(e.max() if len(e) else -9)
if __name__=='__main__':
    R=[]
    for (n,E,N),(h,t,sp,st) in L.items():
        d,a,m,g=voir(E,N,h)
        if g>-.03 and d>1500: R.append((a,n,h,d/1000,m,g,t,st,E,N))
    R.sort(); print(len(R),'visibles')
    for r in R:
        if r[2]>3600 or r[4]>-1.6: print('%5.1f° %-30s %4d m %5.1f km  %5.2f° marge %5.2f %s %s'%(r[0],r[1],r[2],r[3],r[4],r[5],r[6][:9],r[7][:9]))
