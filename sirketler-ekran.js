// ŞİRKETLERİM: birden çok şirket (kayıt), aralarında geçiş.
// Oynanan şirket her zamanki gibi ANAHTAR'da durur ve kendiliğinden kaydedilir.
// Kenara alınan şirketler ANAHTAR.sk.<id>'de, kısa özetleri ANAHTAR.sirketler listesinde tutulur.
// Hepsi bu cihaza, iPhone'da uygulamanın kendi kalıcı alanına ve bağlıysa Claude hesabına yazılır.
const SK = ANAHTAR + '.sirketler', SK_MAX = 10, skA = id => ANAHTAR + '.sk.' + id;
let skBulutOk = false;
function skListe() { try { const l = JSON.parse(localStorage.getItem(SK)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function skYaz(l, zorla) { const j = JSON.stringify(l); try { localStorage.setItem(SK, j); } catch (e) {} Odeme.yedekYaz(SK, j, zorla); if (zorla && bulutKok) bulutKok.doc('sirketler').set({ l: j, son: Date.now() }).catch(() => {}); }
const skOzet = s => ({ id: s.kid, ad: s.ad, renk: s.renk, lv: s.lv, para: Math.round(s.para), gun: s.gun | 0, son: s.son || Date.now() });
const skTl = x => K.Oyun.prototype.tl.call(null, x), skYeniId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

// oynanan şirketin özeti listede hep güncel kalsın
function skKaydet(zorla) { if (!S || !S.kid) return; const l = skListe(), i = l.findIndex(x => x.id === S.kid), o = skOzet(S); if (i < 0) l.unshift(o); else l[i] = o; skYaz(l, zorla || i < 0); }
{ const eskiK = kaydet; kaydet = function (zorla) { if (S && !S.kid) S.kid = skYeniId(); eskiK(zorla); skKaydet(zorla); }; }

// şirketi kenara al: tam kaydı kendi yerine yaz
function skPark() { if (!S) return; if (!S.kid) S.kid = skYeniId(); kaydet(true); const j = JSON.stringify(S), k = skA(S.kid); try { localStorage.setItem(k, j); } catch (e) { bildir('Cihazda yer kalmadı, şirket yalnızca hesabına yazılabildi', 'kotu'); } Odeme.yedekYaz(k, j, true); if (bulutKok) bulutKok.doc('sk_' + S.kid).set({ j, son: S.son }).catch(() => {}); }
async function skOku(id) { let j = null; try { j = localStorage.getItem(skA(id)); } catch (e) {} if (!j) try { j = await Odeme.yedekOku(skA(id)); } catch (e) {} if (!j && bulutKok) try { const d = await bulutKok.doc('sk_' + id).get(); if (d.exists) j = d.data().j; } catch (e) {} if (!j) { const a = yerel(); if (a && a.kid === id) return a; } try { const s = JSON.parse(j); return s && s.v >= 1 && s.proje ? s : null; } catch (e) { return null; } }
function skCikar(id) { if (!id) return; skYaz(skListe().filter(x => x.id !== id), true); try { localStorage.removeItem(skA(id)); } catch (e) {} Odeme.yedekYaz(skA(id), '', true); if (bulutKok) bulutKok.doc('sk_' + id).delete().catch(() => {}); }

// geçiş: oynananı kenara al, seçileni aç
async function skAc(id) { if (S && S.kid === id) { kapat(); return; } const s = await skOku(id); if (!s) return bildir('Bu şirketin kaydı bulunamadı', 'kotu'); if (S) skPark(); kapat(); pkap(); s.kid = id; kur(s); kaydet(true); bildir(`${s.ad} açıldı`, 'iyi'); }
// yeni şirket: oynananı kenara al, kuruluş ekranına dön
function skYeniKur() { if (skListe().length >= SK_MAX) return bildir(`En fazla ${SK_MAX} şirketin olabilir, önce birini sil`, 'kotu'); if (S) skPark(); kapat(); pkap(); S = O = null; baslangic(); }

const skSure = g => g >= 360 ? Math.floor(g / 360) + ' yıl' + (g % 360 >= 30 ? ' ' + Math.floor(g % 360 / 30) + ' ay' : '') : Math.max(0, Math.floor(g / 30)) + ' ay';
const skSaat = t => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// oyun içi ekran
EKRAN.sirketler = () => { const l = skListe(); if (S && !l.some(x => x.id === S.kid)) l.unshift(skOzet(S)); return { b: 'Şirketlerim', a: `${l.length} şirket · en fazla ${SK_MAX}`, im: () => JSON.stringify(skListe().map(x => x.id)) + tut.sks,
  h: `<div class="uy i">Her şirket ayrı kaydedilir. Birine geçince diğeri kaldığı yerde bekler; döndüğünde sen yokken geçen günler işlenir.</div><div class="lis">${l.map(x => { const ben = S && x.id === S.kid; return `<div><div class="sat"><i style="width:30px;height:30px;border-radius:8px;flex:none;background:${ESC(x.renk || '#888')}"></i><div><h3>${ESC(x.ad)}${ben ? ' · <span style="color:var(--yesil,#1F8A4C)">şu an oynuyorsun</span>' : ''}</h3><small>Seviye ${+x.lv} · ${skTl(+x.para)} · ${skSure(+x.gun)} · ${skSaat(x.son)}</small></div></div>${ben ? '' : `<div class="iki" style="margin-top:8px"><button class="mavi" data-a="skac" data-v="${ESC(x.id)}">Bu şirkete geç</button><button data-a="sksil" data-v="${ESC(x.id)}">${tut.sks === x.id ? 'Emin misin? Silinir' : 'Sil'}</button></div>`}</div>`; }).join('')}</div><button class="ana tam" data-a="skyeni">Yeni şirket kur</button><p class="mut">Yeni şirket kurunca bu şirket silinmez, listede bekler. Satın aldığın paketler, hızlandırmalar ve biletler bütün şirketlerinde geçerli.</p>` }; };
Object.assign(IS, {
  sirketlerac: () => ac('sirketler'), skac: e => skAc(e.v), skyeni: () => skYeniKur(),
  sksil: e => { if (tut.sks !== e.v) { tut.sks = e.v; return yenile(); } tut.sks = null; skCikar(e.v); ses(1); bildir('Şirket silindi', 'bilgi'); yenile(); },
  // "Baştan başla" artık yalnızca oynanan şirketi siler, diğerleri kalır
  sil: () => { if (!tut.sil) { tut.sil = 1; return yenile(); } tut.sil = 0; const id = S && S.kid; S = null; O = null; try { localStorage.removeItem(ANAHTAR); } catch (e) {} Odeme.yedekYaz(ANAHTAR, '', true); skCikar(id); kapat(); baslangic(); }
});
// Ayarlar ekranına "Şirketlerim" düğmesi; "Baştan başla" yazısı netleşir
{ const eskiA = EKRAN.ayar; EKRAN.ayar = function (...a) { const r = eskiA.apply(this, a); r.h = r.h.replace('<button class="ana tam" data-a="kayitac">', '<button class="ana tam" data-a="sirketlerac">Şirketlerim · yeni şirket kur</button><button class="tam" data-a="kayitac">')
  .replace(/>(Emin misin\? Bütün ilerleme silinir|Baştan başla)</, () => `>${tut.sil ? 'Emin misin? Bu şirket silinir, diğerleri kalır' : 'Bu şirketi sil'}<`); return r; }; }

// açılış ekranı: kayıtlı şirketler
{ const eskiB = baslangic; baslangic = function () { eskiB(); skBasCiz(); if (!skListe().length) skUzaktan(); }; }
function skBasCiz() { let e = $('sks'); if (!e) { e = document.createElement('div'); e.id = 'sks'; $('yeni').parentNode.insertBefore(e, $('yeni')); }
  const l = skListe(); e.innerHTML = l.length ? `<span class="eti">Şirketlerin</span>${l.map(x => `<button type="button" class="skb" data-sk="${ESC(x.id)}"><i style="background:${ESC(x.renk || '#888')}"></i><span><b>${ESC(x.ad)}</b><small>Seviye ${+x.lv} · ${skTl(+x.para)} · ${skSure(+x.gun)}</small></span><em>Devam et</em></button>`).join('')}<span class="eti" style="margin-top:6px">ya da yeni şirket kur</span>` : '';
  const dolu = l.length >= SK_MAX; $('fbt').disabled = dolu || !VERI; if (dolu) $('fbt').textContent = `En fazla ${SK_MAX} şirket, önce birini sil`; }
$('bas').addEventListener('click', e => { const b = e.target.closest('[data-sk]'); if (!b || !VERI) return; e.preventDefault(); b.disabled = true; b.querySelector('em').textContent = 'Açılıyor'; skAc(b.dataset.sk).finally(() => { b.disabled = false; }); });
// bu cihazda liste yoksa iPhone yedeğinden ya da Claude hesabından getir
async function skUzaktan() { let j = null; try { j = await Odeme.yedekOku(SK); } catch (e) {} if (!j && bulutKok && !skBulutOk) try { skBulutOk = true; const d = await bulutKok.doc('sirketler').get(); if (d.exists) j = d.data().l; } catch (e) {} try { const l = JSON.parse(j); if (Array.isArray(l) && l.length && !skListe().length) { try { localStorage.setItem(SK, j); } catch (e) {} if (!$('bas').hidden) skBasCiz(); } } catch (e) {} }
