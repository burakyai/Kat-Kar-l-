// iPhone kabuğu: oyunu Apple'ın ödeme sistemine, Google AdMob'a ve telefonun kalıcı deposuna bağlar. Yalnızca uygulamanın içinde çalışır.
(() => {
  const C = window.Capacitor; if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  // REKLAM KİMLİKLERİ: aşağıdakiler Google'ın deneme kimlikleridir, para kazandırmaz. AdMob hesabı açılınca üçü de değişecek (uygulama kimliği ios-customize.py içinde).
  const REKLAM = { deneme: true, odullu: 'ca-app-pub-3940256099942544/1712485313', ara: 'ca-app-pub-3940256099942544/4411468910' };
  const ON = 'com.burakyoruk.katkarsiligi.', ids = () => Object.keys(KK.URUN).map(k => ON + k.toLowerCase()), oyunId = p => Object.keys(KK.URUN).find(k => ON + k.toLowerCase() === p);
  const N = (m, o) => C.nativePromise('NativePurchases', m, o || {}), A = (m, o) => C.nativePromise('AdMob', m, o || {}), D = (m, o) => C.nativePromise('Preferences', m, o || {});
  const sure = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('süre doldu')), ms))]);
  let reklamHazir = null; const basla = () => reklamHazir ||= A('initialize', { initializeForTesting: REKLAM.deneme });
  // bir olay gelene kadar dinler, sonra dinleyicileri kaldırır
  const bekle = (olaylar, is) => new Promise((coz, red) => { const L = []; let bitti = false; const kap = (f, v) => { if (bitti) return; bitti = true; L.forEach(l => Promise.resolve(l).then(x => x && x.remove && x.remove()).catch(() => {})); f(v); }; for (const [ad, f] of Object.entries(olaylar)) L.push(C.addListener('AdMob', ad, e => f(e, v => kap(coz, v), x => kap(red, new Error(x))))); Promise.resolve(is()).catch(e => kap(red, e)); });
  const ortak = id => ({ adId: id, isTesting: REKLAM.deneme, npa: true });
  window.KKYerel = {
    async satinAl(id) { try { const t = await N('purchaseProduct', { productIdentifier: ON + id.toLowerCase(), productType: 'inapp', quantity: 1, autoAcknowledgePurchases: false }); return t && t.transactionId ? { ok: true, islem: String(t.transactionId) } : { iptal: true }; } catch (e) { const m = String(e && (e.code || '') + ' ' + (e.message || e)); if (/cancel|iptal|pending/i.test(m)) return { iptal: true }; throw e; } },
    // ürün oyuncuya verildikten sonra Apple'a "teslim ettim" denir; arada uygulama kapanırsa işlem bekleyen listesinde kalır
    teslim: islem => N('finishTransaction', { transactionId: String(islem) }),
    async bekleyen() { const r = await N('getUnfinishedTransactions'); return ((r && (r.transactions || r.purchases)) || []).map(t => ({ id: oyunId(t.productIdentifier), islem: String(t.transactionId), geri: !!t.revocationDate })).filter(t => t.id && !t.geri); },
    async geriYukle() { await N('restorePurchases'); const r = await N('getPurchases', { productType: 'inapp', onlyCurrentEntitlements: true }); return ((r && r.purchases) || []).filter(p => !p.revocationDate).map(p => oyunId(p.productIdentifier)).filter(Boolean); },
    async fiyatlar() { const r = await sure(N('getProducts', { productIdentifiers: ids(), productType: 'inapp' }), 6000), f = {}; for (const p of (r && r.products) || []) { const k = oyunId(p.identifier); if (k) f[k] = p.priceString; } return f; },
    async odulluReklam() { await basla(); await sure(A('prepareRewardVideoAd', ortak(REKLAM.odullu)), 15000); let odul = false; return bekle({ onRewardedVideoAdReward: () => { odul = true; }, onRewardedVideoAdDismissed: (e, ok) => setTimeout(() => ok(odul), 250), onRewardedVideoAdFailedToShow: (e, ok, hata) => hata('reklam açılamadı') }, () => { A('showRewardVideoAd').catch(() => {}); }); },
    async araReklam() { await basla(); await sure(A('prepareInterstitial', ortak(REKLAM.ara)), 8000); await bekle({ interstitialAdDismissed: (e, ok) => ok(), interstitialAdFailedToShow: (e, ok) => ok() }, () => A('showInterstitial')); },
    // iOS yer açmak için sayfa deposunu silebilir; kaydın ikinci kopyası uygulamanın kendi deposunda durur
    kayitYaz: (k, v) => D('set', { key: k, value: v }), async kayitOku(k) { const r = await D('get', { key: k }); return r && r.value || null; }, kayitSil: k => D('remove', { key: k })
  };
})();
