"""Ankara, İzmir, Antalya ve Trabzon haritalarını kurar: sehir/*.json. Depo kökünden çalıştır: python3 arac/sehir_kur.py ILCELER.geojson MAHALLE_KLASORU YOLAGI.bin
Kaynaklar:
  ilçeler  : HDX COD-AB Türkiye (CC BY-IGO), github.com/ttezer/turkiye-harita-verisi dist/geojson/districts.geojson
  Ankara mahalleleri : Şeffaf Ankara (CC BY 4.0), aynı depo dist/geojson/mahalle-geometrileri-by-district-v2
  yollar   : OpenStreetMap (ODbL), github.com/yolgezerahmet/rangehop-veri 'yolagi' yayını
İzmir, Antalya ve Trabzon'da semt adları aşağıdaki yaklaşık noktalardan gelir, mahalle sınırı çizilmez.
Gerekenler: pip install shapely numpy"""
import warnings; warnings.filterwarnings('ignore')
import sys,json,math,random,struct,collections
import numpy as np, shapely
from shapely.geometry import shape,LineString,MultiLineString,Point,box
from shapely.ops import unary_union,linemerge,transform
from shapely.strtree import STRtree
from shapely import affinity
ILCE,MAH,YOL=sys.argv[1:4]
S={
'ankara':dict(p='06',w=(32.42,39.72,33.08,40.13),il={'Çankaya','Keçiören','Yenimahalle','Mamak','Etimesgut','Sincan','Altındağ','Pursaklar','Gölbaşı'},semt=None),
'izmir':dict(p='35',w=(26.86,38.26,27.36,38.62),il={'Konak','Karşıyaka','Bornova','Buca','Bayraklı','Çiğli','Gaziemir','Karabağlar','Balçova','Narlıdere','Güzelbahçe','Menemen'},semt={
 'Alsancak':(38.438,27.143),'Kordon':(38.429,27.137),'Güzelyalı':(38.394,27.082),'Basmane':(38.422,27.148),'Eşrefpaşa':(38.408,27.131),'Göztepe':(38.399,27.094),'Bostanlı':(38.456,27.096),'Mavişehir':(38.470,27.078),'Atakent':(38.466,27.094),'Yamanlar':(38.489,27.130),'Evka 3':(38.468,27.229),'Ege Üniversitesi':(38.459,27.215),'Pınarbaşı':(38.441,27.262),'Altındağ':(38.440,27.187),'Şirinyer':(38.393,27.154),'Tınaztepe':(38.371,27.207),'Yıldız':(38.393,27.178),'Manavkuyu':(38.456,27.174),'Salhane':(38.450,27.167),'Evka 2':(38.505,27.063),'Ataşehir':(38.487,27.073),'Sarnıç':(38.334,27.176),'Yeşillik':(38.385,27.130),'Üçkuyular':(38.404,27.070),'İnciraltı':(38.409,27.035),'Sahilevleri':(38.396,27.005),'Yelki':(38.360,26.870),'Ulukent':(38.550,27.053),'Koyundere':(38.570,27.060),'Uzundere':(38.371,27.092)}),
'antalya':dict(p='07',w=(30.50,36.78,31.02,37.12),il={'Muratpaşa','Kepez','Konyaaltı','Aksu','Döşemealtı'},semt={
 'Kaleiçi':(36.885,30.706),'Lara':(36.857,30.760),'Güzeloba':(36.858,30.790),'Fener':(36.853,30.735),'Meltem':(36.890,30.675),'Işıklar':(36.880,30.710),'Konyaaltı sahili':(36.872,30.650),'Uncalı':(36.890,30.622),'Hurma':(36.852,30.600),'Liman':(36.840,30.610),'Arapsuyu':(36.882,30.645),'Varsak':(36.970,30.715),'Santral':(36.922,30.690),'Kuzeyyaka':(36.935,30.665),'Altınova':(36.930,30.770),'Göksu':(36.925,30.730),'Çalkaya':(36.915,30.815),'Kundu':(36.858,30.880),'Perge':(36.955,30.850),'Yeşilbayır':(37.010,30.630),'Çıplaklı':(37.000,30.660)}),
'trabzon':dict(p='61',w=(39.48,40.87,39.98,41.06),il={'Ortahisar','Akçaabat','Yomra','Arsin'},semt={
 'Meydan':(41.005,39.730),'Boztepe':(40.998,39.738),'Beşirli':(41.003,39.690),'Yalıncak':(40.986,39.790),'Kalkınma':(40.995,39.770),'Pelitli':(40.990,39.780),'Bahçecik':(40.992,39.712),'Toklu':(40.995,39.700),'Akyazı':(41.012,39.655),'Söğütlü':(41.020,39.610),'Yıldızlı':(41.018,39.625),'Darıca':(41.035,39.520),'Kaşüstü':(40.965,39.830),'Sancak':(40.955,39.855),'Çukurçayır':(40.975,39.725)})}
b=open(YOL,'rb').read(); n=struct.unpack('<I',b[4:8])[0]; H=json.loads(b[8:8+n]); B={'i32':4,'u32':4,'f32':4,'u16':2,'u8':1}; T={'i32':'<i4','u32':'<u4','f32':'<f4','u16':'<u2','u8':'u1'}
o=len(b)-sum(B[t]*k for _,t,k in H['diziler']); A={}
def coz(bas,hiz):
    q=bas; r={}
    for ad,t,k in H['diziler']:
        if hiz: q=(q+hiz-1)//hiz*hiz
        r[ad]=(q,t,k); q+=B[t]*k
    return q,r
for hz in (0,4,8):
    for bas in (8+n,(8+n+3)//4*4,(8+n+7)//8*8,(8+n+15)//16*16):
        s,r=coz(bas,hz)
        if s==len(b): R=r; break
    else: continue
    break
else: raise SystemExit('dosya düzeni tanınmadı')
A={k:np.frombuffer(b,T[t],c,q) for k,(q,t,c) in R.items()}
lat,lon=A['enlem6']/1e6,A['boylam6']/1e6; assert 35<lat.min()<37 and 41<lat.max()<43 and 25<lon.min()<27,(lat.min(),lat.max(),lon.min(),lon.max())
kay=np.repeat(np.arange(H['n']),np.diff(A['bas'])); gB=A['gBas']
# geometri: parça başına ilk nokta tam, kalanı fark (büyük değer yeni başlangıç demektir)
def geom(p,ters):
    s,e=gB[p],gB[p+1]; y,x=A['gEnlem'][s:e].astype(np.int64),A['gBoylam'][s:e].astype(np.int64); return np.cumsum(y)/1e6,np.cumsum(x)/1e6
ilc=json.load(open(ILCE))['features']; AD={d['id']:d['name'] for d in json.load(open(ILCE.replace('geojson/districts.geojson','json/districts.json')))}; ad=lambda f:AD[f['properties']['id']]
out={}
def yap(k,c):
    random.seed(7+len(k)); x0,y0,x1,y1=c['w']; L0,F0=(x0+x1)/2,(y0+y1)/2; KX,KY=111320*math.cos(math.radians(F0)),110950
    prj=lambda g:transform(lambda x,y,z=None:((np.asarray(x)-L0)*KX,-(np.asarray(y)-F0)*KY),g); win=box(*[v for v in ((x0-L0)*KX,-(y1-F0)*KY,(x1-L0)*KX,-(y0-F0)*KY)])
    polys=lambda g,a=3000:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>a]
    def enc(cs):
        o=[];px=py=0
        for x,y in cs: x=round(x);y=round(y);o+=[x-px,y-py];px,py=x,y
        return o
    ring=lambda g,t,a=3000:[[enc(r.coords) for r in [p.exterior,*p.interiors]] for p in polys(g.simplify(t),a)]
    ic=[];dis=[]
    for f in ilc:
        g0=shape(f['geometry']); 
        if not g0.intersects(box(x0,y0,x1,y1)): continue
        g=prj(g0).buffer(0).intersection(win)
        if g.is_empty: continue
        (ic if f['properties']['parent_id']=='TR-P-'+c['p'] and ad(f) in c['il'] else dis).append((ad(f),g,f['properties']['id']))
    assert {a for a,_,_ in ic}==c['il'],(k,c['il']-{a for a,_,_ in ic},[a for a,_,_ in dis])
    ic.sort(key=lambda q:q[0]); D=[]
    for a,g,_ in ic: m=shapely.maximum_inscribed_circle(max(polys(g),key=lambda p:p.area),tolerance=50).coords[0]; D.append(dict(n=a,c=[round(m[0]),round(m[1])],a=round(g.area/1e6,1),p=ring(g,14)))
    koc=ring(unary_union([g for _,g,_ in dis]).buffer(1),25,20000) if dis else []
    M=[];mg=[]
    if c['semt'] is None:
        for j,(a,g,i) in enumerate(ic):
            for f in json.load(open(f'{MAH}/{i}.geojson'))['features']:
                q=prj(shape(f['geometry'])).buffer(0).intersection(win)
                if q.is_empty or not polys(q): continue
                r=q.representative_point(); M.append(dict(n=f['properties']['name'],d=j,c=[round(r.x),round(r.y)],r=round(math.sqrt(q.area)),p=ring(q,40)));mg.append(q)
    else:
        for a,(la,lo) in c['semt'].items():
            q=Point((lo-L0)*KX,-(la-F0)*KY); j=min(range(len(ic)),key=lambda j:ic[j][1].distance(q)); M.append(dict(n=a,d=j,c=[round(q.x),round(q.y)],r=600,p=[]))
    # yollar
    e=.01; i0=(lat>y0-e)&(lat<y1+e)&(lon>x0-e)&(lon<x1+e); hed=A['hedef']; se=np.where(i0[kay]&i0[hed])[0]; gor=set(); G=collections.defaultdict(list); hep=[]
    for q in se:
        p=int(A['parca'][q]); ters=p>>31; pp=p&0x7fffffff; u=(min(kay[q],hed[q]),max(kay[q],hed[q]))
        if u in gor: continue
        gor.add(u); t=int(A['tip'][q]); li=int(A['limit'][q])
        if pp<H['P'] and gB[pp+1]-gB[pp]>0: y,x=geom(pp,ters)
        else: y=x=np.array([])
        a,z=(kay[q],hed[q]) if not ters else (hed[q],kay[q]); ys=np.concatenate([[lat[a]],y,[lat[z]]]); xs=np.concatenate([[lon[a]],x,[lon[z]]])
        d=np.hypot(np.diff(xs),np.diff(ys)).max()
        if d>.06: ys,xs=ys[[0,-1]],xs[[0,-1]]
        l=prj(LineString(zip(xs,ys))).intersection(win)
        if l.is_empty: continue
        G[(t,li)].append(l); hep.append(l)
    return dict(k=k,ic=ic,D=D,koc=koc,M=M,mg=mg,G=G,hep=hep,win=win,enc=enc)
def bitir(r):
    """yolları birleştir, arsaları cadde kenarlarına yerleştir"""
    enc,ic,win=r['enc'],r['ic'],r['win']; sin=collections.defaultdict(list); roads=[]; cand=[]; names=['','Ana cadde üstü','Cadde üstü']
    for (t,li),ls in r['G'].items(): sin[(4 if li<=60 else 0) if t==0 else (1 if li>=110 else 2) if t==1 else 3]+=ls
    for k,ls in sin.items():
        fl=[x for l in ls for x in (l.geoms if hasattr(l,'geoms') else [l]) if x.geom_type=='LineString']; u=linemerge(MultiLineString(fl))
        for l in (u.geoms if hasattr(u,'geoms') else [u]):
            if l.length<(150 if k==3 else 60): continue
            q=l.simplify(9 if k==3 else 6); roads.append([k,0,enc(q.coords)])
            if k in(2,3) and l.length>160: cand.append((k,l))
    allr=r['hep']; rt=STRtree(allr); W={0:17,1:15,2:11,3:8}; plots=[];pg=[];per=collections.defaultdict(list)
    for c in cand:
        m=c[1].interpolate(.5,normalized=True)
        for j,(a,g,_) in enumerate(ic):
            if g.contains(m): per[j].append(c);break
    mt=STRtree(r['mg']) if r['mg'] else None
    for j,(a,g,_) in enumerate(ic):
        # arsalar ilçenin yapılaşmış yerinde, yolların sık olduğu yerde olsun
        got=0;tries=0; inner=g.buffer(-30); yog=np.array([len(rt.query(l.interpolate(.5,normalized=True).buffer(900))) for _,l in per[j]],float); ag=[l.length*(y**1.6) for (_,l),y in zip(per[j],yog)]
        while got<16 and tries<9000:
            tries+=1; k,l=random.choices(per[j],weights=ag)[0]; s=random.uniform(40,l.length-40); a0=l.interpolate(s);b0=l.interpolate(min(l.length,s+6))
            if a0.distance(b0)<3: continue
            ang=math.atan2(b0.y-a0.y,b0.x-a0.x); side=random.choice([-1,1]); t=random.random(); w=random.uniform(26,42) if t<.5 else random.uniform(42,75) if t<.8 else random.uniform(75,120); h=w*random.uniform(.6,.95); off=side*(W[k]+h/2+4)
            cx,cy=a0.x-math.sin(ang)*off,a0.y+math.cos(ang)*off; q=affinity.translate(affinity.rotate(box(-w/2,-h/2,w/2,h/2),math.degrees(ang),origin=(0,0)),cx,cy)
            if not inner.contains(q) or any(allr[i].distance(q)<6 for i in rt.query(q.buffer(8))) or any(p.distance(q)<260 for p in pg): continue
            pt=Point(cx,cy)
            if mt:
                mi=[i for i in mt.query(pt) if r['mg'][i].contains(pt)]
                if not mi: continue
                mi=int(mi[0])
            else:
                uz=sorted((math.hypot(m['c'][0]-cx,m['c'][1]-cy),i) for i,m in enumerate(r['M']) if m['n'] and not m.get('y') and m['d']==j)
                if uz and uz[0][0]<1700: mi=uz[0][1]
                else: # bilinen bir semte uzaksa ilçenin yönüyle anılır
                    c=r['D'][j]['c']; dx,dy=cx-c[0],cy-c[1]; yon=('Merkez' if math.hypot(dx,dy)<1500 else ('Kuzey' if dy<0 else 'Güney') if abs(dy)>abs(dx) else ('Doğu' if dx>0 else 'Batı')); nm=f'{a} {yon}'; v=[i for i,m in enumerate(r['M']) if m['n']==nm]
                    if v: mi=v[0]
                    else: mi=len(r['M']); r['M'].append(dict(n=nm,d=j,c=[round(cx),round(cy)],r=0,p=[],y=1))
            pg.append(q);got+=1; plots.append([round(cx,1),round(cy,1),round(w,1),round(h,1),round(ang,3),j,mi,1 if k==2 else 2,side])
        assert got>=10,(a,got)
    return dict(b=[round(v) for v in win.bounds],koc=r['koc'],d=r['D'],m=r['M'],names=names,r=roads,plots=plots)
if __name__=='__main__':
    import os; os.makedirs('sehir',exist_ok=True)
    for k,c in S.items():
        o=bitir(yap(k,c)); s=json.dumps(o,ensure_ascii=False,separators=(',',':')); open(f'sehir/{k}.json','w').write(s); print(k,len(s.encode())//1024,'KB ilçe',len(o['d']),'semt',len(o['m']),'yol',len(o['r']),'arsa',len(o['plots']),o['b'])
