import json,urllib.request as u
def items(col,bbox):
    url=f"https://data.geo.admin.ch/api/stac/v1/collections/{col}/items?bbox={bbox}&limit=100"; L=[]
    while url:
        j=json.load(u.urlopen(url,timeout=60)); L+=j['features']; url=next((l['href'] for l in j.get('links',[]) if l['rel']=='next'),None)
    return L
import sys
for col,b in (('ch.swisstopo.swisssurface3d','7.645,45.967,7.690,45.990'),('ch.swisstopo.swissalti3d','7.645,45.967,7.690,45.990'),('ch.swisstopo.swissimage-dop10','7.645,45.967,7.690,45.990')):
    print('==',col)
    for f in items(col,b):
        print(f['id'],[ (k.split('_')[-3:] if len(k)>40 else k, v.get('file:size')) for k,v in f['assets'].items()][:6])
