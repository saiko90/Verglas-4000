import json,urllib.request as u,os,sys,concurrent.futures as c
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'brut','') ; os.makedirs(B,exist_ok=True)
base='https://data.geo.admin.ch/'
def href(col,an,tu,mot):
    j=json.load(u.urlopen(f'{base}api/stac/v1/collections/{col}/items/{an}_{tu}',timeout=60)); return next(v['href'] for k,v in j['assets'].items() if mot in k)
def prend(t):
    col,an,tu,mot,nom=t; p=B+nom
    if os.path.exists(p): return nom,'déjà'
    try:
        h=href(col,an,tu,mot); u.urlretrieve(h,p+'.part'); os.rename(p+'.part',p); return nom,os.path.getsize(p)
    except Exception as e: return nom,'ECHEC '+str(e)[:120]
L=[('ch.swisstopo.swisssurface3d','swisssurface3d_2022','2617-1091','las.zip','lidar_2617-1091.las.zip'),('ch.swisstopo.swissimage-dop10','swissimage-dop10_2023','2617-1091','_0.1_','photo10_2617-1091.tif')]
for x in range(2614,2621):
    for y in range(1089,1095): L.append(('ch.swisstopo.swissalti3d','swissalti3d_2024',f'{x}-{y}','_2_2056_5728.tif',f'alti2_{x}-{y}.tif')); L.append(('ch.swisstopo.swissimage-dop10','swissimage-dop10_2023',f'{x}-{y}','_2_2056.tif',f'photo2_{x}-{y}.tif'))
for t in ('2617-1091','2617-1092','2618-1092','2618-1091','2616-1091','2617-1090','2616-1090','2616-1092'): L.append(('ch.swisstopo.swissalti3d','swissalti3d_2024',t,'_0.5_2056_5728.tif',f'alti05_{t}.tif'))
with c.ThreadPoolExecutor(6) as ex:
    for r in ex.map(prend,L): print(*r,flush=True)
print('fini')
