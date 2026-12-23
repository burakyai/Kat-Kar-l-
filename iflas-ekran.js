// İflas ekranları: üstte geri sayım şeridi, kriz masası, iflas penceresi ve batan şirketlerin listesi. bildirim.js'ten önce yüklenir.
const gunY = n => `${n} gün`;
// geri sayım üst çubuktaki kasanın altında: tarih yerine kalan gün, kasa kırmızı yanar
function iflasSerit() { const e = $('kasa'); if (!S) return; const f = S.ifl || {}, k = S.iflas ? null : O.iflasKalan(), kon = !S.iflas && O.konkSurer();
  e.classList.toggle('krz', k != null); e.classList.toggle('krk2', k != null && k <= 15); e.classList.toggle('kon2', k == null && kon);
  if (k != null) $('tar').textContent = `İflasa ${gunY(k)}${O.iflasAsama() === 'icra' ? ' · icra' : ''}`; else if (kon) $('tar').textContent = `Konkordato · ${gunY(Math.ceil(f.kb - S.gun))}`;
  e.setAttribute('aria-label', k != null ? `Kasa ekside, iflasa ${k} gün. Kriz masasını aç` : 'Banka'); }
{ const eskiUst = ust; ust = function () { eskiUst(); iflasSerit(); if (S && S.iflas && $('dia').hidden) iflasGoster(); }; }

EKRAN.kriz = () => { const f = S.ifl, k = O.iflasKalan(), a = O.acilSatis(true), m = O.mevduatToplam ? O.mevduatToplam() : 0, kb = O.konkSurer() ? 0 : O.krediBos(), g = f.g, av = O.avmlar ? O.avmlar().filter(p => O.asama(p) === 'bitti' && p.dk.some(d => d.d === 0 || d.d === 1)) : [];
  const adim = (gun, ad, n) => `<div class="kra ${g >= gun ? 'ok' : ''}"><b>${gun}. gün</b><span>${ad}</span><small>${n}</small></div>`;
  return { b: 'Kriz masası', a: S.para < 0 ? `Kasa ${tl(S.para)} · ${k} gün kaldı` : 'Kasa artıda', im: () => JSON.stringify([S.para < 0, f.g, f.k, Math.round(S.para / 1e6), tut.kn]),
    h: `${konus('usta', 'Nuri Usta', S.para < 0 ? (k <= 15 ? 'Patron, saat işliyor. Elde ne varsa satıp kasayı artıya geçirmemiz lazım, yoksa kepenk iner.' : 'Kasa eksiye düştü. Panik yok ama oyalanmayalım; alacaklılar beklemez.') : 'Kasa artıda, icra düştü. Bir dahaki sefere nakdi yakından izleyelim.')}
    ${S.para < 0 ? `<div class="krs">${adim(1, 'Uyarı', 'Kasa ekside')}${adim(K.IFLAS.el, 'El koyma', 'Vadeli hesaplar gider')}${adim(K.IFLAS.icra, 'İcra', 'Malzeme ve boş daireler ucuza satılır')}${adim(K.IFLAS.son, f.k ? 'İflas' : 'Mahkeme', f.k ? 'Şirket kapanır' : 'Konkordato ya da iflas')}</div>
    <p class="mut">${gunY(g)} geçti. Kasa artıya geçtiği an sayaç sıfırlanır.</p>` : ''}
    <h3 class="bsl">Kasayı kurtar</h3>
    <button class="sat" data-a="acilsat" ${a.n ? '' : 'disabled'}><div><h3>Acil satış</h3><small>${a.n ? `${a.n} satılık daire yatırımcıya %20 indirimle, hemen · itibar biraz düşer` : 'Satışa açık boş dairen yok'}</small></div><b class="kon">${a.n ? '+' + tl(a.tl) : '—'}</b></button>
    <button class="sat" data-a="kcek" ${kb >= 1e6 ? '' : 'disabled'}><div><h3>Kredi çek</h3><small>${O.konkSurer() ? 'Konkordato sürerken bankalar kredi vermez' : kb >= 1e6 ? 'En ucuz bankalardan, işletme kredisi' : 'Bankalar şu an kredi vermiyor'}</small></div><b class="kon">${kb >= 1e6 ? '+' + tl(kb) : '—'}</b></button>
    ${m > 0 ? `<button class="sat" data-a="kmboz"><div><h3>Vadeli hesapları boz</h3><small>Faizinden vazgeçersin</small></div><b class="kon">+${tl(m)}</b></button>` : ''}
    ${av.length ? `<button class="sat" data-a="kravm" data-v="${av[0].i}"><div><h3>AVM’den dükkân sat</h3><small>${av.length} AVM, krokide dükkâna dokun</small></div><b class="kon">Aç</b></button>` : ''}
    <h3 class="bsl">Son çare</h3>
    ${f.k ? `<p class="uy k">Konkordato hakkını ${O.konkSurer() ? 'kullanıyorsun, koruma ' + gunY(Math.ceil(f.kb - S.gun)) + ' daha sürer' : 'kullandın'}. Bir daha eksiye düşüp ${K.IFLAS.son} gün kalırsan şirket iflas eder.</p>`
      : `<p>Konkordato ömürde bir kez verilir. Eksi kasa 36 ay vadeli borca döner, bütün borçların %25 iner, taksitler 90 gün ertelenir. Karşılığında kredi notun ve itibarın çöker, 90 gün kredi alamazsın. ${K.IFLAS.son}. güne kadar istemezsen mahkeme kendisi verir.</p>
      <button class="tam ${tut.kn ? 'ana' : ''}" data-a="konkiste" ${S.para < 0 ? '' : 'disabled'}>${tut.kn ? 'Emin misin? Bu tek hakkın' : 'Konkordato iste'}</button>`}` }; };

function iflasGoster() { const f = S.iflas; if (!f) return; const yil = f.yil ? `${f.yil} yıl ${Math.floor(f.gun % 360 / 30)} ay` : `${Math.floor(f.gun / 30)} ay`;
  pencere(`<div class="ifp"><h2>${ESC(S.ad)} iflas etti</h2>${konus('usta', 'Nuri Usta', 'Kepenkleri indirdik patron. Bu işte batan da olur, yeniden kuran da. Ben yine buradayım, yeni şirkette de yanındayım.')}
   <p class="mut">${ESC(f.neden)}</p>${oz([['Ayakta kaldı', yil], ['Seviye', f.lv], ['Biten bina', f.bitti], ['Satılan daire', f.satilan], ['En yüksek değer', tl(f.mx)], ['Toplam ciro', tl(f.ciro)]])}
   <p class="mut">Satın aldığın paketler, hızlandırmalar ve biletler yeni şirkette de seninle.</p><button class="ana tam" data-yeni>Yeni şirket kur</button></div>`);
  $('dia').onclick = e => { if (!e.target.closest('[data-yeni]')) return; CZ.mezar ||= []; CZ.mezar.unshift({ ad: S.ad, renk: S.renk, gun: f.gun, lv: f.lv, bitti: f.bitti, satilan: f.satilan, mx: f.mx, t: Date.now() }); CZ.mezar.length = Math.min(CZ.mezar.length, 12); cuzdanYaz(true);
    try { localStorage.removeItem(ANAHTAR); } catch (x) {} Odeme.yedekYaz(ANAHTAR, '', true); if (typeof skCikar === 'function') skCikar(S.kid); pkap(); O = S = null; baslangic(); }; }
// başlangıç ekranında batan şirketler
{ const eskiB = baslangic; baslangic = function () { eskiB(); let e = $('mez'); if (!e) { e = document.createElement('div'); e.id = 'mez'; $('yeni').appendChild(e); } const l = (CZ.mezar || []).slice(0, 4);
  e.innerHTML = l.length ? `<span class="eti">Batan şirketlerin</span>${l.map(m => `<div class="mzr"><i style="background:${ESC(m.renk || '#888')}"></i><b>${ESC(m.ad)}</b><small>Sv ${m.lv} · ${Math.floor(m.gun / 360) ? Math.floor(m.gun / 360) + ' yıl' : Math.floor(m.gun / 30) + ' ay'} · ${m.bitti} bina</small></div>`).join('')}` : ''; }; }

Object.assign(IS, {
  kriz: () => ac('kriz'),
  acilsat: () => { const r = O.acilSatis(); if (r.n) { ses(2); bildir(`${r.n} daire satıldı, ${tl(r.tl)}`, 'iyi'); } yenile(); },
  kcek: () => dene(O.krediCek(O.krediBos())), kmboz: () => { for (const x of [...S.banka.mevduat]) O.mevduatBoz(x.id); yenile(); },
  kravm: e => { tut = { avm: +e.v }; ac('santiye', +e.v, 0); },
  konkiste: () => { if (!tut.kn) { tut.kn = 1; return yenile(); } tut.kn = 0; dene(O.konkordato()); }
});
{ const eskiK = $('kasa').onclick; $('kasa').onclick = () => { if (S && !S.iflas && S.para < 0) return ac('kriz'); eskiK(); }; }
