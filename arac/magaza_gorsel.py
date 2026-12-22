"""App Store ekran görüntüleri: 1320x2868, saydamlıksız. Oyunu 440x956 @3x açar, gelişmiş bir kaydı yükler, sahneleri çeker,
üstüne başlık koyup magaza/ekran/ altına yazar. Kullanım: python3 arac/magaza_gorsel.py (önce /tmp/durum.json: bot kaydı)"""
import asyncio,subprocess,sys,time,os,json,base64
from playwright.async_api import async_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); CIK=f'{KOK}/magaza/ekran'
DURUM=open('/tmp/durum.json').read()
BASLIK=[('İstanbul\'un gerçek sokaklarında','müteahhit ol'),('Her binada kararı sen ver','Mimar, beton, cephe, mutfak'),('AVM kur, dükkânları','markalara kirala'),
        ('Arsayı bul, sahibiyle anlaş','Kat karşılığı ya da satın al'),('İstanbul\'dan Ankara\'ya','5 şehir, gerçek haritalar'),('Kamu ihalelerine gir','Okul, metro, stadyum yap')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox']); c=await b.new_context(viewport={'width':440,'height':956},device_scale_factor=3,has_touch=True,is_mobile=True,locale='tr-TR')
    pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.goto('http://localhost:8197/index.html'); await pg.wait_for_function("document.getElementById('fbt').textContent=='Şirketi kur'",timeout=60000)
    await pg.evaluate("CZ.avm=true;CZ.bil={y:0,p:0,k:0};cuzdanYaz(true)")
    await pg.evaluate(f"kur(JSON.parse({json.dumps(DURUM)}))"); await pg.wait_for_function("S&&H",timeout=20000); await pg.wait_for_timeout(1500)
    temiz="$('dia').hidden=true;O.olaylar.length=0;S.olay=null;S.sonOlay=1e9;S.hiz=0;S.rehber=null;document.querySelectorAll('#bil,#bek').forEach(x=>x.hidden=true)"
    await pg.evaluate(temiz+";S.ad='Yörük Yapı';S.para=Math.max(S.para,2.4e9);ust()")
    # AVM: büyük bir arsada Şehir AVM'si kur, bitir, doldur
    await pg.evaluate("""(()=>{S.lv=Math.max(S.lv,14);const a=O.arsa.filter(a=>a.m2>=4600&&a.m2<9000&&S.acik.includes(a.d)&&O.sh(a.d)===0&&!S.proje[a.i]&&!S.ofisA[a.i]&&!S.rakip[a.i])[0];window.ai=a.i;S.ilan[a.i]={t:'benim',maliyet:0,bit:1e9};O.basla(a.i,{tip:'avm_s',temel:2,kalite:2,karma:1});const p=S.proje[a.i];let n=0;while(O.asama(p)!=='bitti'&&n++<4000){S.para=5e10;S.olay=null;const x=O.isBekleyen(p);if(x)O.isSec(a.i,x.k,x.s.length-1);O.ilerle(2)}O.olaylar.length=0;S.para=2.4e9;for(let k=0;k<6;k++){O.avmDoldur(a.i);p.pop=Math.min(95,p.pop+12);p.tk={}}O.guvAnlas(a.i,3);p.pop=88})()""")
    # karar bekleyen bir apartman: lüks semtte mutfak kararı
    await pg.evaluate("""(()=>{const a=O.arsa.filter(a=>a.m2>=900&&a.m2<1800&&S.acik.includes(a.d)&&O.sh(a.d)===0&&!S.proje[a.i]&&!S.ofisA[a.i]&&!S.rakip[a.i]).sort((x,y)=>O.m2Fiyat(y)-O.m2Fiyat(x))[0];window.bi=a.i;S.ilan[a.i]={t:'benim',maliyet:0,bit:1e9};O.basla(a.i,{tip:'butik',temel:2,kalite:2,karma:1});const p=S.proje[a.i];let n=0;while(n++<3000){S.olay=null;const x=O.isBekleyen(p);if(x&&x.k==='mutfak')break;if(x)O.isSec(a.i,x.k,x.k==='mimar'?2:x.s.length-1);O.ilerle(1)}p.satis=true;O.olaylar.length=0;S.para=2.4e9})()""")
    await pg.evaluate(temiz+";ust()")
    async def cek(ad,js,bekle=None,kay=None):
      await pg.evaluate(temiz); await pg.evaluate(js); await pg.wait_for_timeout(1400)
      if bekle: await pg.wait_for_selector(bekle)
      if kay: await pg.evaluate(kay); await pg.wait_for_timeout(500)
      await pg.evaluate("document.querySelectorAll('#bil,#bek').forEach(x=>x.hidden=true)")
      await pg.screenshot(path=f'/tmp/ek_{ad}.png')
    await cek('1harita',"kapat();const p=S.proje[bi],a=O.arsa[bi];H.sehirSec(0);H.k={x:a.x+30,y:a.y-10,s:2.2};H.kirli=true")
    await cek('2karar',"ac('arsa',bi)",'.isk',"document.querySelector('.isk').scrollIntoView({block:'center'})")
    await cek('3avm',"tut={};ac('arsa',ai)",'.krk',"$('ic').scrollTop=0")
    i=await pg.evaluate("(()=>{const l=Object.entries(S.ilan).filter(([i,l])=>l.t==='kat'&&!S.proje[i]);return l.length?+l[0][0]:null})()")
    if i is None: i=await pg.evaluate("(()=>{const a=O.arsa.filter(a=>a.m2>=700&&S.acik.includes(a.d)&&O.sh(a.d)===0&&!S.proje[a.i]&&!S.ilan[a.i]&&!S.ofisA[a.i])[3];S.ilan[a.i]={t:'kat',istek:45,pay:45,bit:S.gun+60};return a.i})()")
    await cek('4arsa',f"ac('arsa',{i})")
    await cek('5kadro',"ac('sehirler')")
    await pg.evaluate("if(S.ihale.length<2)O.ihaleAc(Math.floor(S.gun))"); await cek('6santiyeler',"ac('ihaleler')")
    await b.close()
  assert not er,er
  # başlıklı çerçeve: üstte başlık, altta oyun ekranı
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox']); pg=await b.new_page(viewport={'width':1320,'height':2868},device_scale_factor=1)
    for n,(ad,(u,a)) in enumerate(zip(['1harita','2karar','3avm','4arsa','5kadro','6santiyeler'],BASLIK)):
      v=base64.b64encode(open(f'/tmp/ek_{ad}.png','rb').read()).decode()
      await pg.set_content(f"""<html><body style="margin:0;width:1320px;height:2868px;background:linear-gradient(180deg,#163F98,#0F2C6E);font-family:'Barlow Condensed','Arial Narrow',sans-serif;overflow:hidden;position:relative">
      <div style="position:absolute;top:150px;left:0;right:0;text-align:center;color:#fff"><div style="font-size:112px;font-weight:800;line-height:1.02;letter-spacing:-1px">{u}</div><div style="font-size:84px;font-weight:600;color:#FFB35C;margin-top:18px">{a}</div></div>
      <img src="data:image/png;base64,{v}" style="position:absolute;left:110px;top:620px;width:1100px;border-radius:64px;box-shadow:0 30px 80px #0008;border:14px solid #0A1C47"></body></html>""")
      await pg.wait_for_timeout(300); await pg.screenshot(path=f'{CIK}/{n+1}.png',full_page=False)
    await b.close()
s=subprocess.Popen([sys.executable,'-m','http.server','8197'],cwd=KOK,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main())
finally: s.kill()
from PIL import Image
for f in sorted(os.listdir(CIK)):
  im=Image.open(f'{CIK}/{f}').convert('RGB'); im.save(f'{CIK}/{f}'); print(f,im.size,im.mode)
