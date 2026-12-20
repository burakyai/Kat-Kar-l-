// ÖDEME VE REKLAM KÖPRÜSÜ
// App Store sürümünde kabuk, window.KKYerel nesnesini tanımlar ve işler Apple ile reklam ağına gider:
//   satinAl(urunId)  -> Promise<{ok, islem, iptal}>   islem: Apple işlem kimliği (aynı işlem iki kez teslim edilmez)
//   geriYukle()      -> Promise<[urunId]>             daha önce alınmış kalıcı ürünler
//   fiyatlar()       -> Promise<{urunId: "₺29,99"}>   mağazadaki yerel fiyatlar
//   odulluReklam(yer)-> Promise<boolean>              sonuna kadar izlendiyse true
//   araReklam()      -> Promise<void>
//   teslim(islem), bekleyen(), kayitYaz(k, v), kayitOku(k): isteğe bağlı, app/kabuk.js içinde açıklanır
// KKYerel yoksa oyun deneme modundadır: para çekilmez, reklam yerine deneme ekranı çıkar.
const Odeme = {
  fiyat: {}, yerel: () => window.KKYerel || null, deneme: () => !window.KKYerel,
  async basla() { try { if (this.yerel()) this.fiyat = await this.yerel().fiyatlar() || {}; } catch (e) {} },
  yaz(id) { return this.fiyat[id] || '₺' + KK.URUN[id].tl.toFixed(2).replace('.', ','); },
  satinAl(id) { const y = this.yerel(); return y ? y.satinAl(id) : this.denemeAl(id); },
  teslim(islem) { const y = this.yerel(); if (y && y.teslim && islem) Promise.resolve(y.teslim(islem)).catch(() => {}); },
  async bekleyen() { const y = this.yerel(); return y && y.bekleyen ? await y.bekleyen() : []; },
  // telefonun kendi deposundaki ikinci kopya: en sık 20 saniyede bir yazılır
  yz: {}, yedekYaz(k, j, zorla) { const y = this.yerel(); if (!y || !y.kayitYaz || (!zorla && Date.now() - (this.yz[k] || 0) < 20000)) return; this.yz[k] = Date.now(); Promise.resolve(y.kayitYaz(k, j)).catch(() => {}); },
  async yedekOku(k) { const y = this.yerel(); return y && y.kayitOku ? await y.kayitOku(k) : null; },
  async geriYukle() { const y = this.yerel(); return y ? await y.geriYukle() : []; },
  denemeAl(id) { const u = KK.URUN[id]; return new Promise(r => { pencere(`<div style="text-align:center">${ikon('m_' + u.ik, 84)}<h2>${u.ad}</h2><p>${u.n || 'Efsane çalışan'}</p></div><p class="uy">Deneme modundasın, <b>para çekilmez</b>. App Store sürümünde burada Apple'ın ödeme penceresi çıkacak: ${this.yaz(id)}.</p><button class="ana tam" data-z="1">Ücretsiz dene</button><button class="tam" data-z="0">Vazgeç</button>`); $('dia').onclick = e => { const b = e.target.closest('[data-z]'); if (!b) return; pkap(); r(b.dataset.z === '1' ? { ok: true, islem: 'deneme-' + Date.now() } : { iptal: true }); }; }); },
  odullu(yer) { const y = this.yerel(); return y ? y.odulluReklam(yer) : this.denemeReklam(5, true); },
  ara() { const y = this.yerel(); return y ? y.araReklam() : this.denemeReklam(3, false); },
  denemeReklam(sn, odullu) { return new Promise(r => { const v = document.createElement('div'); v.id = 'rek'; v.setAttribute('role', 'dialog'); v.innerHTML = `<div>${ikon('m_klaket', 110)}<h2>Reklam alanı</h2><p>Burada gerçek reklam çıkacak. Şimdilik deneme ekranı.</p><b></b><button class="tam" hidden>${odullu ? 'Ödülü al' : 'Kapat'}</button>${odullu ? '<button class="tam vaz">Ödülden vazgeç</button>' : ''}</div>`; document.body.append(v); const [son, vaz] = v.querySelectorAll('button'); let k = sn; const say = () => { v.querySelector('b').textContent = k > 0 ? k : ''; if (k <= 0) { son.hidden = false; if (vaz) vaz.hidden = true; clearInterval(t); } k--; }, t = setInterval(say, 1000); say(); const kap = o => { clearInterval(t); v.remove(); r(o); }; son.onclick = () => kap(true); if (vaz) vaz.onclick = () => kap(false); }); }
};
