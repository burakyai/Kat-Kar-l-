"""ChatGPT sayfasını tek tek oyun görseline böler.
Kullanım (depo kökünden): python3 arac/kes.py gorsel-kaynak/binalar.webp binalar
Gerekenler: pip install pillow numpy scipy scikit-image"""
import sys,json,os
import numpy as np
from PIL import Image
from collections import deque
SAYFA={'kisi2':(3,2,['kisi_'+x for x in 'memur muhtar fenomen mimar yatirimci teyze'.split()],340),'zil':(2,1,['ikon_z_acik','ikon_z_kapali'],200),'eser':(3,2,['eser_'+x for x in 'okul hastane stadyum metro kavsak kongre'.split()],340),'donem':(4,2,['ikon_d_'+x for x in 'tokmak ihale deprem takvim hedef borsa kalkan sehir'.split()],200),'sehirler':(3,2,['sehir_'+x for x in 'istanbul trabzon antalya ankara izmir anahtar'.split()],340),'patron':(3,2,[f'kisi_patron{i}' for i in range(6)],340),'banka':(4,2,['ikon_b_'+x for x in 'cinar kule marti hizir kasa not kumbara konut'.split()],200),'elit':(3,2,[f'aday_e{i}' for i in range(6)],300),'magaza':(4,2,['ikon_m_'+x for x in 'hiz bilet reklamsiz elit sandik hediye klaket magaza'.split()],180),'kadro':(4,3,[f'aday_{i}' for i in range(12)],240),'ofisler':(4,2,[f'ofis_{i}' for i in range(8)],420),'reklam':(4,3,['ikon_k_'+x for x in 'ilan pano radyo sosyal tv gala'.split()]+['ikon_g_'+x for x in 'arsa proje saha satis finans reklam'.split()],160),'tvreklam':(1,1,['tvreklam'],900),'binalar':(3,2,['bina_apartman','bina_butik','bina_site','bina_ofis','bina_rezidans','bina_karma'],520),
'simgeler1':(4,3,['ikon_'+x for x in 'cimento demir tugla ince kazi kaba para anahtar kaya orta gevsek yildiz'.split()],160),
'simgeler2':(4,2,['ikon_'+x for x in 'harita santiye arsa malzeme sirket gorev kilit ayar'.split()],160),
'kisiler':(3,2,['kisi_'+x for x in 'usta denetci komsu satici sahip rakip'.split()],360),
'asamalar':(4,2,['saha_'+x for x in 'eski cukur temel kaba1 kaba2 ince agac malzeme'.split()],440),'taban':(3,2,['taban_'+x for x in 'bos santiye bahce eski cim otopark'.split()],460),'dekor':(4,3,['dekor_'+x for x in 'ev sari pembe bakkal cami park cay okul agac servi araba taksi'.split()],300),'manzara':(1,1,['manzara'],1200),'kapak':(1,1,['kapak'],1200),'uygulama':(1,1,['uygulama'],1024),
'avm':(3,2,['bina_avm_k','bina_avm_s','bina_avm_d','bina_avm_r','ikon_a_guv','ikon_m_avm'],520),
'logo1':(4,3,['logo_'+x for x in 'kozde pidemiz burgerhan nene tavuk wok pizza simit fincan karamel kutup pirlanta'.split()],200),
'logo2':(4,3,['logo_'+x for x in 'dantel zarif kentli lale beyefendi nehir pamuk ruzgar kampus adim taban topuk'.split()],200),
'logo3':(4,3,['logo_'+x for x in 'patika huma deri atak ritim zirve maraton sarj parfum gul minik ada'.split()],200),
'logo4':(4,3,['logo_'+x for x in 'voltaj bereket yildiz carsi kalkan nobet demirkapi sahingoz celikhan kayaoglu toprak ustayapi'.split()],200),
'logo5':(3,3,['logo_'+x for x in 'eczane kuafor optik kuru doviz tamir kirtasiye cicek adim'.split()],200)}
def saydam(im):
    a=np.array(im.convert('RGBA'))
    if (a[...,3]<20).mean()>.08: return a
    h,w=a.shape[:2]; z=np.median(np.concatenate([a[0,:,:3],a[-1,:,:3],a[:,0,:3],a[:,-1,:3]]),0)
    yakin=(np.abs(a[...,:3].astype(int)-z).sum(2)<48); from scipy import ndimage as N
    et,_=N.label(yakin); ken=set(et[0])|set(et[-1])|set(et[:,0])|set(et[:,-1]); ken.discard(0); a[np.isin(et,list(ken)),3]=0; return a
def kes(yol,ad,hedef='img'):
    s,r,l,b=SAYFA[ad]; im=Image.open(yol); os.makedirs(hedef,exist_ok=True)
    if s*r==1: im=im.convert('RGB'); im.thumbnail((b,b)); uz='.png' if ad=='uygulama' else '.jpg'; im.save(f'{hedef}/{l[0]}{uz}',quality=86); l=[l[0]+uz]
    else:
        from scipy import ndimage as N
        a=saydam(im); h,w=a.shape[:2]; tum=a[...,3]>30
        # hücreler: her satır ve sütun sınırını en boş yerden geçir, sonra her pikseli en yakın çekirdeğe ver
        cek=np.zeros((h,w),int)
        for k in range(s*r):
            cx=int((k%s+.5)*w/s); cy=int((k//s+.5)*h/r); dx,dy=int(w/s*.22),int(h/r*.22); cek[cy-dy:cy+dy,cx-dx:cx+dx]=k+1
        cek[~(a[...,3]>30)]=0
        from skimage.segmentation import watershed
        uz=N.distance_transform_edt(tum); et=watershed(-uz,cek,mask=tum); hucre={k:[k+1] for k in range(s*r) if (et==k+1).any()}
        for k,x in enumerate(l):
            assert k in hucre,f'{x} bulunamadı'; m=np.isin(et,hucre[k]); q=a.copy(); q[~m,3]=0; i=Image.fromarray(q); i=i.crop(i.getchannel('A').getbbox()); i.thumbnail((b,b),Image.LANCZOS)
            if x.startswith(('ikon_','logo_')): k2=Image.new('RGBA',(b,b)); k2.paste(i,((b-i.width)//2,(b-i.height)//2)); i=k2
            i.save(f'{hedef}/{x}.webp',quality=88,method=6)
        l=[x+'.webp' for x in l]
    p=f'{hedef}/liste.json'; v=json.load(open(p)) if os.path.exists(p) else []; json.dump(sorted(x for x in set(v)|set(l) if not x.startswith('uygulama')),open(p,'w')); return l
if __name__=='__main__': print(kes(sys.argv[1],sys.argv[2]))
