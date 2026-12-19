"""harita.json dosyasını açık verilerden kurar. Depo kökünden çalıştır: python3 arac/harita_kur.py
Önce veriler (hepsi OpenStreetMap kaynaklı, ODbL):
  git clone https://github.com/ozanyerli/istanbul-districts-geojson data/istanbul-districts-geojson
  git clone https://github.com/sahircansurmeli/istanbul-geojson data/istanbul-geojson
  git clone https://github.com/FTKomiro/istanbul-major-roads-geojson data/istanbul-major-roads-geojson
  istanbul_major_roads.rar arşivini roads/ klasörüne aç
Gerekenler: pip install shapely numpy"""
import re as _re, json as _json
_s=open('data/istanbul-geojson/mahalle_geojson.json').read()   # kaynakta eksik virgüller var, onarılır
_s=_re.sub(r'\}(\s*)\{',r'},\1{',_s); _s=_re.sub(r',(\s*[\]}])',r'\1',_s)
mahalleler=_json.loads(_s)['features']
import json,math,collections,random,warnings
warnings.filterwarnings('ignore')
import numpy as np, shapely
from shapely.geometry import shape,LineString,Point,Polygon,box,MultiLineString
from shapely.ops import unary_union,linemerge,transform
from shapely.strtree import STRtree
from shapely import affinity
random.seed(7)
LON0,LAT0=28.98,41.03
KX=111320*math.cos(math.radians(LAT0)); KY=110950
P=lambda x,y:((x-LON0)*KX,-(y-LAT0)*KY)
prj=lambda g:transform(lambda x,y,z=None:((np.asarray(x)-LON0)*KX,-(np.asarray(y)-LAT0)*KY),g)
win=box(*P(28.50,41.25),*P(29.47,40.80))
polys=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>3000]
def enc(cs):
    o=[];px=py=0
    for x,y in cs:
        x=round(x);y=round(y);o+=[x-px,y-py];px,py=x,y
    return o
def ring(g,t): return [[enc(r.coords) for r in [p.exterior,*p.interiors]] for p in polys(g.simplify(t))]
il=[(f['properties']['name'],prj(shape(f['geometry'])).buffer(0)) for f in json.load(open('data/istanbul-districts-geojson/istanbul-districts.json'))['features']]
il=[(n,g.intersection(win)) for n,g in il]; il=[(n,g) for n,g in il if not g.is_empty and n!='Silivri']
land=unary_union([g for _,g in il]).buffer(1)
koc=box(*P(29.36,41.16),*P(29.47,40.80)).difference(land.buffer(5)); koc=max(polys(koc),key=lambda p:p.area)
D=[]
for n,g in il:
    c=max(polys(g),key=lambda p:p.area); c=shapely.maximum_inscribed_circle(c,tolerance=50).coords[0]
    D.append(dict(n=n,c=[round(c[0]),round(c[1])],a=round(g.area/1e6,1),p=ring(g,12)))
idx={d['n']:i for i,d in enumerate(D)}
M=[];mg=[]
for f in mahalleler:
    n=f['properties']['display_name'].split(',')[0].replace(' Mahallesi','').replace(' Mah.','').strip()
    g=prj(shape(f['geometry'])).buffer(0).intersection(win)
    if g.is_empty or not polys(g): continue
    c=g.representative_point(); d=[a for a,b in il if b.contains(c)]
    if not d: continue
    M.append(dict(n=n,d=idx[d[0]],c=[round(c.x),round(c.y)],r=round(math.sqrt(g.area)),p=ring(g,25)));mg.append(g)
mt=STRtree(mg)
R=json.load(open('roads/istanbul_major_roads.geojson'))['features']
cls={'motorway':0,'trunk':1,'primary':2,'secondary':3}
G=collections.defaultdict(list)
for f in R:
    h=f['properties']['highway']; l=prj(shape(f['geometry'])).intersection(win)
    if l.is_empty: continue
    k=cls.get(h.replace('_link',''))
    G[(k+(4 if 'link' in h else 0),f['properties'].get('name') or '')].append(l)
names=[''];ni={'':0};roads=[];cand=[]
for (k,n),ls in G.items():
    fl=[]
    for l in ls: fl+=[x for x in (l.geoms if hasattr(l,'geoms') else [l]) if x.geom_type=='LineString']
    u=linemerge(MultiLineString(fl)) if len(fl)>1 else fl[0]
    if n not in ni: ni[n]=len(names);names.append(n)
    for l in (u.geoms if hasattr(u,'geoms') else [u]):
        s=l.simplify(4 if k<8 else 8)
        roads.append([k,ni[n],enc(s.coords)])
        if k in(2,3) and l.length>160 and n: cand.append((n,k,l))
print('roads',len(roads),'names',len(names),'cand',len(cand))
# arsalar
allr=[prj(shape(f['geometry'])) for f in R]; rt=STRtree(allr)
W={0:17,1:15,2:11,3:8}
plots=[];pg=[]
per=collections.defaultdict(list)
for c in cand:
    mid=c[2].interpolate(.5,normalized=True)
    for n,g in il:
        if g.contains(mid): per[n].append(c);break
for n,g in il:
    need=16 if g.area>9e6 else 12; got=0;tries=0; inner=g.buffer(-30)
    while got<need and tries<6000 and per[n]:
        tries+=1
        rn,k,l=random.choices(per[n],weights=[c[2].length for c in per[n]])[0]
        s=random.uniform(40,l.length-40); a=l.interpolate(s);b=l.interpolate(min(l.length,s+6)); 
        if a.distance(b)<3: continue
        ang=math.atan2(b.y-a.y,b.x-a.x); side=random.choice([-1,1])
        t=random.random(); w=random.uniform(26,42) if t<.5 else random.uniform(42,75) if t<.85 else random.uniform(75,120)
        h=w*random.uniform(.6,.95); off=side*(W[k]+h/2+4)
        cx,cy=a.x-math.sin(ang)*off,a.y+math.cos(ang)*off
        q=affinity.translate(affinity.rotate(box(-w/2,-h/2,w/2,h/2),math.degrees(ang),origin=(0,0)),cx,cy)
        if not inner.contains(q): continue
        if any(allr[i].distance(q)<6 for i in rt.query(q.buffer(8))): continue
        if any(p.distance(q)<260 for p in pg): continue
        mi=[i for i in mt.query(Point(cx,cy)) if mg[i].contains(Point(cx,cy))]
        if not mi: continue
        pg.append(q);got+=1
        plots.append([round(cx,1),round(cy,1),round(w,1),round(h,1),round(ang,3),idx[n],int(mi[0]),ni[rn],side])
    print(n,got,end=' | ')
B=[round(v) for v in win.bounds]
out=dict(b=B,koc=ring(koc,20),d=D,m=M,names=names,r=roads,plots=plots)
s=json.dumps(out,ensure_ascii=False,separators=(',',':')); open('harita.json','w').write(s); print('\nKB',len(s.encode())//1024,'mah',len(M),'arsa',len(plots))
