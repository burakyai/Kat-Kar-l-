# Şirketlerim: birden çok şirket, geçiş, yenileme sonrası devam, silme. Çalıştır: python3 test/sirketler.py
import asyncio,subprocess,sys,time,json
from playwright.async_api import async_playwright
import os
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox']); c=await b.new_context(viewport={'width':440,'height':956},device_scale_factor=2); pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    async def bekle_bas(): await pg.wait_for_function("document.getElementById('fbt').textContent=='Şirketi kur' || !document.getElementById('bas').hidden",timeout=60000)
    await pg.goto('http://localhost:8197/index.html'); await bekle_bas(); await pg.wait_for_function("VERI",timeout=60000)
    sus="()=>{$('dia').hidden=true;O.olaylar.length=0;S.olay=null;S.hiz=0;S.rehber=null;document.querySelectorAll('#bil,#bek').forEach(x=>x.hidden=true)}"
    await pg.fill('#fad','Alfa Yapı'); await pg.click('#fbt'); await pg.wait_for_function("S&&H",timeout=20000); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"({sus})();rehBitir();S.para=123456789;kaydet(true)")
    A=await pg.evaluate("S.kid"); print('A kid',A, 'liste', await pg.evaluate("skListe().map(x=>x.ad)"))
    # ayarlar -> şirketlerim
    await pg.evaluate("ac('ayar')"); await pg.wait_for_timeout(400); t=await pg.inner_text('#ic'); assert 'Şirketlerim' in t and 'Bu şirketi sil' in t, t[:300]
    await pg.click('#ic [data-a=sirketlerac]'); await pg.wait_for_timeout(400); t=await pg.inner_text('#ic'); assert 'şu an oynuyorsun' in t
    await pg.screenshot(path='/tmp/sk1.png')
    await pg.click('#ic [data-a=skyeni]'); await pg.wait_for_timeout(800)
    assert not await pg.evaluate("$('bas').hidden"); bt=await pg.inner_text('#sks'); assert 'Alfa Yapı' in bt, bt
    await pg.screenshot(path='/tmp/sk2.png')
    await pg.fill('#fad','Beta İnşaat'); await pg.click('#fbt'); await pg.wait_for_function("S&&S.ad=='Beta İnşaat'",timeout=20000); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"({sus})();rehBitir&&rehBitir();S.para=5000;kaydet(true)")
    B=await pg.evaluate("S.kid"); assert B!=A; print('liste',await pg.evaluate("skListe().map(x=>x.ad+':'+x.para)"))
    # geçiş A
    await pg.evaluate("ac('sirketler')"); await pg.wait_for_timeout(400); await pg.click(f'#ic [data-a=skac][data-v="{A}"]'); await pg.wait_for_function("S&&S.ad=='Alfa Yapı'",timeout=20000); await pg.wait_for_timeout(800)
    pa=await pg.evaluate("S.para"); assert pa>=100e6, pa; print('A açıldı para',pa)
    # sayfa yenile: A devam etmeli, liste iki şirket
    await pg.reload(); await pg.wait_for_function("S&&H",timeout=60000); await pg.wait_for_timeout(1000)
    assert await pg.evaluate("S.ad")=='Alfa Yapı'; assert len(await pg.evaluate("skListe()"))==2
    # B'ye geç, sonra B'yi sil -> menü, A listede
    await pg.evaluate(f"({sus})();ac('sirketler')"); await pg.wait_for_timeout(400); await pg.click(f'#ic [data-a=skac][data-v="{B}"]'); await pg.wait_for_function("S&&S.ad=='Beta İnşaat'",timeout=20000); await pg.wait_for_timeout(800)
    assert await pg.evaluate("S.para")>=4000
    await pg.evaluate(f"({sus})();ac('ayar')"); await pg.wait_for_timeout(300); await pg.click('#ic [data-a=sil]'); await pg.wait_for_timeout(200); t=await pg.inner_text('#ic [data-a=sil]'); assert 'diğerleri kalır' in t, t
    await pg.click('#ic [data-a=sil]'); await pg.wait_for_timeout(800)
    assert not await pg.evaluate("$('bas').hidden"); l=await pg.evaluate("skListe().map(x=>x.ad)"); assert l==['Alfa Yapı'], l
    # menüden A devam
    await pg.click('#sks [data-sk]'); await pg.wait_for_function("S&&S.ad=='Alfa Yapı'",timeout=20000); print('menüden A açıldı')
    # diğer şirketi sil (iki tıkla)
    await pg.evaluate(f"({sus})();skYeniKur()"); await pg.wait_for_timeout(500); await pg.fill('#fad','Gama'); await pg.click('#fbt'); await pg.wait_for_function("S&&S.ad=='Gama'",timeout=20000); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"({sus})();rehBitir&&rehBitir();ac('sirketler')"); await pg.wait_for_timeout(400); await pg.click(f'#ic [data-a=sksil][data-v="{A}"]'); await pg.wait_for_timeout(200); await pg.click(f'#ic [data-a=sksil][data-v="{A}"]'); await pg.wait_for_timeout(300)
    l=await pg.evaluate("skListe().map(x=>x.ad)"); assert l==['Gama'], l; assert await pg.evaluate(f"localStorage.getItem(ANAHTAR+'.sk.{A}')") is None
    await pg.screenshot(path='/tmp/sk3.png')
    print('hatalar',er); assert not er
    await b.close()
s=subprocess.Popen([sys.executable,'-m','http.server','8197'],cwd=K,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main()); print('ŞİRKETLER TESTİ GEÇTİ')
finally: s.kill()
