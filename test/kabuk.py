"""iPhone kabuğunu sahte App Store, AdMob ve depo ile dener. Önce: cd app && npm install && npm run build
Kullanım: python3 test/kabuk.py"""
import asyncio,subprocess,sys,os,time
from playwright.async_api import async_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/app/www'
SAHTE="""(()=>{const K='__apple',oku=()=>JSON.parse(sessionStorage.getItem(K)||'{"n":1,"acik":[],"hep":[],"pref":{}}'),yaz=d=>sessionStorage.setItem(K,JSON.stringify(d)),L={};window.__izle=true;window.__cokme=false;window.__iptal=false;
const ol=(a,e)=>(L[a]||[]).slice().forEach(f=>f(e||{}));window.__apple=oku;
const M={NativePurchases:{purchaseProduct:async o=>{if(!o.productIdentifier.startsWith('com.burakyoruk.katkarsiligi.')||o.autoAcknowledgePurchases!==false)throw Error('kötü istek');if(window.__iptal)throw Error('User cancelled');const d=oku(),t={transactionId:'T'+d.n++,productIdentifier:o.productIdentifier};d.acik.push(t);d.hep.push(t);yaz(d);if(window.__cokme)await new Promise(()=>{});return t},finishTransaction:async o=>{const d=oku();d.acik=d.acik.filter(t=>t.transactionId!==o.transactionId);yaz(d)},getUnfinishedTransactions:async()=>({transactions:oku().acik}),restorePurchases:async()=>{},getPurchases:async()=>({purchases:oku().hep.filter(t=>!/bilet|hiz1|hiz10/.test(t.productIdentifier))}),getProducts:async o=>({products:o.productIdentifiers.map((p,i)=>({identifier:p,priceString:'₺'+(i+1)+',00'}))})},
AdMob:{initialize:async()=>{window.__adInit=(window.__adInit||0)+1},trackingAuthorizationStatus:async()=>({status:window.__att||'notDetermined'}),requestTrackingAuthorization:async()=>{window.__attSor=1;window.__att='denied'},prepareRewardVideoAd:async()=>{},showRewardVideoAd:()=>new Promise(()=>{setTimeout(()=>{if(window.__izle)ol('onRewardedVideoAdReward',{amount:1});ol('onRewardedVideoAdDismissed')},300)}),prepareInterstitial:async()=>{},showInterstitial:async()=>{setTimeout(()=>ol('interstitialAdDismissed'),200)}},
Preferences:{set:async o=>{const d=oku();d.pref[o.key]=o.value;yaz(d)},get:async o=>({value:oku().pref[o.key]||null}),remove:async o=>{const d=oku();delete d.pref[o.key];yaz(d)}}};
window.Capacitor={isNativePlatform:()=>true,nativePromise:(p,m,o)=>M[p][m](o||{}),addListener:(p,e,f)=>{(L[e]||=[]).push(f);return Promise.resolve({remove:async()=>{L[e]=L[e].filter(x=>x!==f)}})}}})()"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox']); c=await b.new_context(viewport={'width':393,'height':800},has_touch=True,locale='tr-TR'); pg=await c.new_page(); er=[]; dis=[]
    pg.on('pageerror',lambda e:er.append(str(e))); pg.on('request',lambda r:dis.append(r.url) if 'localhost' not in r.url and not r.url.startswith(('data:','blob:')) else None); await pg.add_init_script(SAHTE)
    await pg.goto('http://localhost:8196/index.html'); await pg.wait_for_function("document.getElementById('fbt').textContent=='Şirketi kur'",timeout=30000); await pg.click('#fbt'); await pg.wait_for_function("S"); await pg.wait_for_timeout(1500); await pg.evaluate("rehBitir()")
    assert await pg.evaluate("!Odeme.deneme()&&/^₺\\d+,00$/.test(Odeme.yaz('bilet5'))"); assert not dis,dis
    await pg.evaluate("ac('magaza')"); await pg.click('[data-a=al][data-v=bilet5]'); await pg.wait_for_function("CZ.bilet===6"); await pg.wait_for_function("__apple().acik.length===0")
    await pg.evaluate("__iptal=true;void satinAl('bilet5')"); await pg.wait_for_timeout(300); assert await pg.evaluate("CZ.bilet===6&&!reklamda"); await pg.evaluate("__iptal=false")
    await pg.evaluate("void satinAl('hizK')"); await pg.wait_for_function("CZ.hiz4K")
    # ödeme alındı ama uygulama kapandı: açılışta ürün gelir, ikinci açılışta tekrar gelmez
    await pg.evaluate("kaydet(true);cuzdanYaz(true);__cokme=true;void satinAl('bilet5')"); await pg.wait_for_timeout(300); assert await pg.evaluate("CZ.bilet===6&&__apple().acik.length===1")
    for _ in range(2): await pg.reload(); await pg.wait_for_function("S&&CZ.bilet===11&&__apple().acik.length===0",timeout=20000)
    # ödüllü reklam: yarıda kapatana ödül yok
    await pg.evaluate("window.r1=null;CZ.hiz2=0;odulluIzle('hiz2',()=>{CZ.hiz2+=600}).then(x=>r1=x)"); await pg.wait_for_function("r1===true&&CZ.hiz2>=590"); h=await pg.evaluate("__izle=false,CZ.hiz2=0"); await pg.evaluate("r1=null;odulluIzle('hiz2',()=>{CZ.hiz2+=600}).then(x=>r1=x)"); await pg.wait_for_function("r1===false&&CZ.hiz2===0&&!reklamda")
    await pg.evaluate("CZ.araSon=0;S.ist.bitti=5;araBekliyor=true;araReklam()"); await pg.wait_for_function("CZ.araSon>0&&!reklamda")
    # iOS sayfa deposunu silse bile oyun ve cüzdan geri gelir
    await pg.evaluate("S.para=123456789;kaydet(true);cuzdanYaz(true)"); await pg.wait_for_timeout(200); await pg.evaluate("S=null;localStorage.clear()"); await pg.reload(); await pg.wait_for_function("S",timeout=20000); assert await pg.evaluate("S.para>1.1e8&&CZ.bilet===11&&CZ.hiz4K")
    await pg.evaluate("CZ.hiz4K=false;CZ.alinan={};IS.geri()"); await pg.wait_for_function("CZ.hiz4K"); assert await pg.evaluate("CZ.bilet===11")
    await pg.wait_for_function("window.__attSor===1&&window.__adInit>=1",timeout=8000)
    assert not er,er; print('kabuk testi geçti'); await b.close()
s=subprocess.Popen([sys.executable,'-m','http.server','8196'],cwd=KOK,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main())
finally: s.kill()
