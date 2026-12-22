"""Telefon boyutunda gerçek tarayıcıda oynar: yeni oyun, anlaşma, inşaat, bütün ekranlar, kayıt.
Kullanım: python3 test/ekran.py   (pip install playwright && playwright install chromium)"""
import asyncio,subprocess,sys,os,time
from playwright.async_api import async_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox']); c=await b.new_context(viewport={'width':393,'height':800},has_touch=True,locale='tr-TR',ignore_https_errors=True)
    pg=await c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.goto('http://localhost:8199/index.html'); await pg.wait_for_function("document.getElementById('fbt').textContent=='Şirketi kur'",timeout=30000)
    await pg.click('#fbt'); await pg.wait_for_timeout(3500)
    reh=lambda n:pg.wait_for_function(f"S.rehber==={n}&&document.getElementById('reh')&&!document.getElementById('reh').hidden")
    await reh(0); await pg.click('#gst'); await reh(1); await pg.wait_for_selector('#hlk:not([hidden])'); await pg.click('[data-a=teklif]'); await reh(2); await pg.click('[data-k=temel][data-v="1"]'); await pg.click('[data-r=ok]'); await reh(3); await pg.click('[data-a=basla]'); await reh(4); await pg.click('[data-r=ok]'); await pg.evaluate("for(let q=0;q<90&&O.asama(S.proje[S.ilk])!=='temel';q++){O.ilerle(1);S.olay=null}O.olaylar.length=0"); await reh(5); await pg.evaluate("ac('arsa',S.ilk)"); await pg.click('[data-a=satis]'); await reh(6); await pg.click('#kap'); await pg.click('[data-n=sirket]'); await reh(7); await pg.click('[data-r=ok]'); await pg.wait_for_function("S.rehber===null&&!document.getElementById('reh')"); await pg.click('#kap')
    await pg.evaluate("O.ilerle(62);S.olay=null;S.sonOlay=1e9;O.olaylar.length=0;S.para=9e7;S.lv=5")
    assert await pg.evaluate("Object.keys(S.proje).length")==1
    tas=await pg.evaluate("""()=>{const r={};for(const k of ['genel','kadro','ofisler','reklam']){SEK=k;ac('sirket');r[k]=$('ic').scrollWidth-$('ic').clientWidth}for(const k of ['malzeme','santiyeler','ilanlar','gorev','ayar','kayit']){ac(k);r[k]=$('ic').scrollWidth-$('ic').clientWidth}ac('arsa',S.ilk);r.santiye=$('ic').scrollWidth-$('ic').clientWidth;return r}""")
    assert all(v<=0 for v in tas.values()),tas
    assert await pg.evaluate("O.iseAl(S.aday.find(a=>a.rol==='satis').id)===null&&O.merkezBuyut()===null&&O.reklamVer('tv',-1,'aile')===null")
    assert await pg.evaluate("kodCoz(kodla(S)).lv===S.lv&&kodCoz('bozuk')===null")
    # mağaza: deneme satın alma, bilet, hız, ödüllü reklam, elit kadro
    tas=await pg.evaluate("()=>{const r={};for(const k of ['magaza','hiz','elit']){ac(k);r[k]=$('ic').scrollWidth-$('ic').clientWidth}return r}"); assert all(v<=0 for v in tas.values()),tas
    await pg.evaluate("ac('magaza')"); await pg.click('[data-a=al][data-v=bilet5]'); await pg.click('[data-z="1"]'); await pg.wait_for_function("CZ.bilet===6")
    await pg.evaluate("ac('arsa',S.ilk)"); await pg.click('[data-a=bilet]'); await pg.click('[data-a=bilet]'); await pg.wait_for_function("O.asama(S.proje[S.ilk])==='bitti'&&CZ.bilet===5")
    await pg.wait_for_function("!$('dia').hidden"); await pg.click('#dia [data-t]'); await pg.evaluate("CZ.hiz4=0;S.hiz=1;ac('hiz')"); await pg.click('[data-v="4"]'); assert await pg.evaluate('S.hiz')==1
    await pg.click('[data-a=rhiz]'); await pg.wait_for_selector('#rek button:not([hidden]):not(.vaz)',timeout=9000); await pg.click('#rek button:not(.vaz)'); assert await pg.evaluate('S.hiz===2&&CZ.hiz2>590')
    await pg.evaluate("ac('elit')"); await pg.click('[data-a=al][data-v=elit_satis]'); await pg.click('[data-z="1"]'); await pg.wait_for_function("S.kadro.satis&&S.kadro.satis.elit")
    await pg.evaluate("O.elitBirak('satis')"); assert await pg.evaluate("O.kadroSay()")==1
    # banka: kasaya dokun, kredi çek, çeyreğini öde, vadeli hesap aç ve boz, konut kredisi anlaşması yap
    await pg.evaluate("kapat();$('dia').hidden=true;S.para=6e7;S.borc=0;S.banka.kredi=[];S.banka.not=1300;S.lv=8"); await pg.click('#kasa'); tas=await pg.evaluate("()=>{const r={};for(const k of ['banka','kredi','mevduat','konutk']){ac(k);r[k]=$('ic').scrollWidth-$('ic').clientWidth}SEK='banka';ac('sirket');return r}"); assert all(v<=0 for v in tas.values()),tas
    await pg.click('[data-a=git2][data-v=kredi]'); await pg.click('[data-k=kb][data-v=cinar]'); await pg.click('[data-k=kv][data-v="24"]'); await pg.evaluate("$('kx').value=8e6;$('kx').dispatchEvent(new Event('input',{bubbles:true}))"); p0=await pg.evaluate('S.para'); await pg.click('[data-a=kal]'); assert await pg.evaluate("S.banka.kredi[0].ay===24&&S.banka.kredi[0].ana===8e6&&S.banka.kredi[0].b==='cinar'&&S.para")>p0+7e6
    await pg.click('[data-a=kode][data-k="4"]'); assert await pg.evaluate("Math.abs(S.borc-6e6)<2e5")
    await pg.click('[data-a=git2][data-v=mevduat]'); await pg.click('[data-k=mv][data-v="6"]'); await pg.click('[data-a=mac]'); assert await pg.evaluate("S.banka.mevduat[0].ay")==6
    await pg.click('[data-a=mboz]'); await pg.click('[data-a=mboz]'); assert await pg.evaluate("S.banka.mevduat.length")==0
    await pg.evaluate("ac('konutk')"); await pg.click('[data-a=konutac][data-v=marti]'); assert await pg.evaluate("S.banka.konut.b")=='marti'
    # dönem: bütün yeni ekranlar, artırma, ihale, şehir, deprem, ödül, halka arz
    await pg.evaluate("kapat();$('dia').hidden=true;S.para=4e9;S.lv=16;S.itibar=90;S.hiz=0;S.sonOlay=1e9;O.mezatAc(S.gun);O.ihaleAc(S.gun);O.olaylar.length=0")
    tas=await pg.evaluate("()=>{const r={};for(const k of ['rakipler','ihaleler','sehirler','deprem','oduller','borsa']){ac(k);r[k]=$('ic').scrollWidth-$('ic').clientWidth}ac('ihale',S.ihale[0].id);r.ihale=$('ic').scrollWidth-$('ic').clientWidth;return r}"); assert all(v<=0 for v in tas.values()),tas
    await pg.click('[data-a=ihalever]'); await pg.wait_for_selector('#dia .sirl'); await pg.click('#dia [data-t]')
    await pg.evaluate("window.mi=+Object.keys(S.ilan).find(i=>S.ilan[i].t==='mezat');ac('arsa',mi)")
    for _ in range(60):
      if await pg.evaluate("tut.son===2"): break
      await pg.click('[data-a=mezat]:not([disabled])',timeout=8000); await pg.wait_for_function("!tut.bek",timeout=9000)
    assert await pg.evaluate("S.ilan[mi].t")=='benim'; await pg.click('[data-a=mzplan]'); await pg.wait_for_selector('[data-a=basla]')
    await pg.evaluate("ac('sehirler')"); await pg.click('[data-a=sehir][data-v="4"]'); await pg.wait_for_selector('#dia [data-t]'); await pg.click('#dia [data-t]'); assert await pg.evaluate("H.sh===4&&S.sehir.includes(4)")
    await pg.wait_for_timeout(2000); await pg.evaluate("H.sehirSec(0);ac('oduller')"); await pg.click('[data-a=gunluk]'); assert await pg.evaluate("O.gunlukDurum(CZ).alindi")
    await pg.evaluate("ac('borsa')"); await pg.click('[data-a=arz]'); await pg.click('[data-a=arz]'); await pg.click('#dia [data-t]'); assert await pg.evaluate("!!S.borsa")
    await pg.evaluate("S.proje[S.ilk].guvenli=false;S.proje[S.ilk].ai=99;S.proje[S.ilk].kusur=1;O.depremOl(S.gun,0,6.9)"); await pg.click('#dia [data-g="1"]'); await pg.click('[data-a=onar]'); assert await pg.evaluate("!S.proje[S.ilk].hasar")
    # görevler: günün beş işi, hediye, sırası gelmemiş şirket görevi, gün dönünce yenilenme
    await pg.evaluate("$('dia').hidden=true;O.olaylar.length=0;S.gun5=null;S.lv=40;S.hiz=0;ac('gorev')"); assert await pg.evaluate("document.querySelectorAll('.g5>div').length===5&&$('ic').scrollWidth<=$('ic').clientWidth")
    await pg.evaluate("S.gun5.h.forEach(h=>h.b-=h.n);yenile()")
    for _ in range(5): await pg.click('[data-a=g5al]:not([disabled])')
    h4=await pg.evaluate('CZ.hiz4'); await pg.click('[data-a=g5hep]'); assert await pg.evaluate('CZ.hiz4')==h4+600
    p0=await pg.evaluate("O.gorevHazir().length"); assert p0>3; await pg.click('[data-a=galhep]'); assert await pg.evaluate("O.gorevHazir().filter(j=>!/milyar|Seviye/.test(K.GOREV[j].ad)).length")<=2
    await pg.evaluate("S.gun5.no--;O.gun5Bak();yenile()"); await pg.click('[data-a=g5git]'); await pg.evaluate("kapat()")
    # bildirimler: kapalıyken hiçbir şey araya girmez, karar kartta bekler, hata yazısı yine görünür, ayar kalıcıdır
    await pg.evaluate("kapat();$('dia').hidden=true;$('bil').textContent='';O.olaylar.length=0;S.olay=null"); await pg.click('#zil'); assert await pg.evaluate("$('ic').scrollWidth<=$('ic').clientWidth"); await pg.click('[data-a=bilhep]'); assert await pg.evaluate("bilHep()"); await pg.click('#kap')
    await pg.evaluate("S.gun=Math.max(S.gun,900);S.sonOlay=S.gun;O.ekle('iyi','Deneme haberi');O.olaylar.push({tur:'seviye',metin:'x',ac:[]},{tur:'bitti',i:S.ilk,metin:'y'},{tur:'satis',n:1,f:5e6});S.olay={id:'futbol',i:null}"); await pg.wait_for_selector('#bek:not([hidden])'); await pg.wait_for_timeout(700); assert await pg.evaluate("$('dia').hidden&&!$('bil').children.length&&S.log[0].m==='Deneme haberi'")
    await pg.click('#bek'); await pg.click('#dia [data-o="1"]'); await pg.click('#dia [data-t]'); await pg.wait_for_function("$('bek').hidden&&!S.olay")
    await pg.evaluate("S.olay={id:'futbol',i:null};S.sonOlay=S.gun-21"); await pg.wait_for_function("!S.olay&&S.log[0].m.startsWith('Nuri Usta karar verdi')"); assert await pg.evaluate("$('dia').hidden")
    await pg.evaluate("bildir('Kasada yeterli para yok','kotu')"); assert await pg.evaluate("$('bil').children.length===1")
    await pg.evaluate("$('zil').click()"); assert 'Deneme haberi' in await pg.inner_text('.hbr'); await pg.click('[data-a=bilhep]'); await pg.click('#kap'); await pg.evaluate("O.olaylar.push({tur:'seviye',metin:'x',ac:[]})"); await pg.click('#dia [data-sus]'); assert await pg.evaluate("!bilAcik('p')&&bilAcik('y')&&bilAcik('k')&&$('dia').hidden"); await pg.evaluate("bilYaz('p',1)")
    # AVM paketi: paketi al, Şehir AVM'si kur, malzeme ihalesi, kroki, kiralama, doldurma, güvenlik, satış
    await pg.evaluate("kapat();$('dia').hidden=true;O.olaylar.length=0;S.olay=null;S.sonOlay=1e9;S.lv=16;S.para=5e10;S.ekip={kazi:9,kaba:9,ince:9};S.oto=1;H.sehirSec(0);for(const d of O.ilce.map((n,d)=>d).filter(d=>O.sh(d)===0&&K.ILCE[O.ilce[d]]))if(!S.acik.includes(d))S.acik.push(d);window.ai=O.arsa.filter(a=>a.m2>=4600&&O.sh(a.d)===0&&!S.proje[a.i]&&!S.ofisA[a.i]&&!S.rakip[a.i])[0].i;S.ilan[ai]={t:'benim',maliyet:0,bit:1e9};ac('arsa',ai)")
    await pg.click('[data-k=tip][data-v=avm_s]'); await pg.wait_for_selector('.avp'); await pg.click('[data-a=al][data-v=avmP]'); await pg.click('[data-z="1"]'); await pg.wait_for_function("CZ.avm&&!document.querySelector('.avp')")
    await pg.click('[data-a=basla]'); await pg.wait_for_function("S.proje[ai]&&S.proje[ai].dk.length>20"); await pg.evaluate("$('dia').hidden=true;ac('arsa',ai)")
    await pg.click('[data-a=mihac]'); await pg.evaluate("O.ilerle(6);yenile()"); await pg.click('[data-a=mihsec][data-v="0"]'); assert await pg.evaluate("!!S.proje[ai].ted")
    # şantiye kararı: kart çıkar, seçince şantiye devam eder
    await pg.evaluate("O.olaylar.length=0;S.olay=null;$('dia').hidden=true;ac('arsa',ai)"); await pg.wait_for_selector('.isk [data-a=issec][data-k=mimar]')
    assert await pg.evaluate("S.proje[ai].bekle==='karar'"); tas=await pg.evaluate("$('ic').scrollWidth-$('ic').clientWidth"); assert tas<=0,tas
    await pg.evaluate("document.querySelector('.isk').scrollIntoView()"); await pg.screenshot(path='/tmp/karar.png')
    await pg.click('.isk [data-a=issec][data-k=mimar][data-v="2"]'); assert await pg.evaluate("S.proje[ai].kar.mimar===2&&!O.isBekleyen(S.proje[ai])")
    await pg.wait_for_selector('.isl'); assert await pg.evaluate("document.querySelector('.isl summary').textContent.includes('1/13')")
    await pg.evaluate("const p=S.proje[ai];let n=0;while(O.asama(p)!=='bitti'&&n++<3000){S.para=5e10;S.olay=null;O.ilerle(3)}O.olaylar.length=0;$('dia').hidden=true;ac('arsa',ai)")
    await pg.wait_for_selector('.krk'); assert await pg.evaluate("document.querySelectorAll('.krk .dk').length===S.proje[ai].dk.filter(d=>d.k===0).length")
    j=await pg.evaluate("S.proje[ai].dk.findIndex(d=>d.k===0&&d.t==='n'&&d.d===0)"); await pg.click(f'.krk [data-a=dukkan][data-v="{j}"]'); await pg.wait_for_selector('[data-a=kirala]')
    tas=await pg.evaluate("$('ic').scrollWidth-$('ic').clientWidth"); assert tas<=0,tas
    await pg.click('[data-a=kirala]'); await pg.wait_for_selector('.krk'); assert await pg.evaluate(f"S.proje[ai].dk[{j}].d===1")
    await pg.click('[data-a=avk][data-v="2"]'); assert await pg.evaluate("document.querySelectorAll('.krk .dk').length===S.proje[ai].dk.filter(d=>d.k===2).length")
    await pg.click('[data-a=avmdoldur]'); assert await pg.evaluate("O.avmDoluluk(S.proje[ai])>.6")
    assert await pg.evaluate("(()=>{const k=document.querySelector('.krk').getBoundingClientRect(),l=document.querySelector('.krkk+.leg').getBoundingClientRect();return k.bottom<=l.top})()")
    await pg.wait_for_function("SAHNE.b_avm_s&&SAHNE.b_avm_s.hazir")
    await pg.screenshot(path='/tmp/avm_kroki.png',full_page=False); await pg.evaluate("$('ic').scrollTop=0"); await pg.wait_for_timeout(400); await pg.screenshot(path='/tmp/avm_ust.png')
    await pg.click('[data-a=avmguv]'); tas=await pg.evaluate("$('ic').scrollWidth-$('ic').clientWidth"); assert tas<=0,tas; await pg.click('[data-a=guv][data-v="2"]'); assert await pg.evaluate("S.proje[ai].guv===2")
    await pg.click('[data-a=avmdon]'); await pg.click('[data-a=avk][data-v="0"]'); await pg.click(f'.krk [data-a=dukkan][data-v="{j}"]'); await pg.click('[data-a=dsat]'); await pg.click('[data-a=dsat]'); assert await pg.evaluate(f"S.proje[ai].dk[{j}].d===2")
    await pg.click('[data-a=avmdon]'); tas=await pg.evaluate("$('ic').scrollWidth-$('ic').clientWidth"); assert tas<=0,tas
    await pg.evaluate("ac('magaza')"); assert await pg.evaluate("document.querySelector('[data-a=al][data-v=avmP]').textContent.length>0")
    await pg.evaluate("kapat();const a=O.arsa[ai];H.k={x:a.x,y:a.y,s:1.4};H.kirli=true"); await pg.wait_for_timeout(900); await pg.screenshot(path='/tmp/avm_harita.png')
    # haritadaki evler: tuvaller silinse bile çizilir
    await pg.evaluate("const a=O.arsa[S.ilk];H.sehirSec(0);H.k={x:a.x,y:a.y,s:3.2};H.kirli=true"); await pg.wait_for_timeout(900)
    ev=lambda:pg.evaluate("(()=>{const r=H.dkR;return r.length===12&&r.every(x=>x instanceof HTMLImageElement&&x.complete&&x.naturalWidth>50)})()"); assert await ev()
    renk=lambda:pg.evaluate("(()=>{const d=H.ob.getContext('2d').getImageData(0,0,H.ob.width,H.ob.height).data,s=new Set();for(let i=0;i<d.length;i+=404)s.add(d[i]>>3<<10|d[i+1]>>3<<5|d[i+2]>>3);return s.size})()"); n1=await renk(); assert n1>400,n1
    await pg.evaluate("H.ob.width=H.ob.width;H.kirli=true"); await pg.wait_for_timeout(700); assert await renk()>n1*.8
    await pg.evaluate("kaydet(true)"); await pg.reload(); await pg.wait_for_timeout(4000); assert await pg.evaluate("S&&O.kadroSay()===1&&CZ.bilet===5&&CZ.elit.satis&&CZ.avm&&Object.values(S.proje).some(p=>p.dk&&p.dk.some(d=>d.d===1))")
    # iflas: geri sayım şeridi, kriz masası, konkordato, ikinci düşüşte iflas penceresi ve yeni şirket
    await pg.evaluate("$('dia').hidden=true;O.olaylar.length=0;S.olay=null;S.sonOlay=1e9;S.para=-8e7;S.hiz=1;ust()"); await pg.wait_for_selector('#kasa.krz')
    assert 'İflasa' in await pg.text_content('#tar'); await pg.screenshot(path='/tmp/kasa.png')
    await pg.click('#kasa'); await pg.wait_for_selector('.krs'); tas=await pg.evaluate("$('ic').scrollWidth-$('ic').clientWidth"); assert tas<=0,tas
    await pg.screenshot(path='/tmp/kriz.png'); await pg.click('[data-a=konkiste]'); await pg.click('[data-a=konkiste]'); assert await pg.evaluate("S.ifl.k===1&&S.para>=0&&O.konkSurer()")
    await pg.evaluate("ust()"); assert 'Konkordato' in await pg.text_content('#tar') and not await pg.evaluate("$('kasa').classList.contains('krz')")
    await pg.evaluate("kapat();$('dia').hidden=true;for(let i=0;i<60&&!S.iflas;i++){S.para=-8e7;O.ilerle(1);O.olaylar.length=0}ust()"); await pg.wait_for_selector('.ifp [data-yeni]')
    await pg.screenshot(path='/tmp/iflas.png'); g0=await pg.evaluate("S.gun"); await pg.wait_for_timeout(800); assert await pg.evaluate(f"S.gun==={g0}")
    await pg.click('.ifp [data-yeni]'); await pg.wait_for_selector('#yeni:not([hidden])'); assert await pg.evaluate("CZ.mezar.length>=1&&CZ.avm&&!localStorage.getItem(ANAHTAR)&&document.querySelector('#mez .mzr')")
    await pg.screenshot(path='/tmp/mezar.png'); await pg.click('#fbt'); await pg.wait_for_function("S&&!S.iflas&&S.ifl.k===0&&S.ist.bitti===0&&$('bas').hidden")
    assert not er,er; print('ekran testi geçti'); await b.close()
s=subprocess.Popen([sys.executable,'-m','http.server','8199'],cwd=KOK,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main())
finally: s.kill()
