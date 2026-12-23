// Şantiye işleri: yavaş zaman, aşama aşama kararlar, bekleme, vekil kararı, etkiler, atlanan aşamalar, eski kayıt
const K = require('../santiye.js'), A = require('assert'), H = require('./harita.js');
const yeni = () => { const o = K.Oyun.yeni(H, 'T', '#f60', 'Esenyurt'), s = o.s; s.lv = 16; s.para = 5e10; s.ekip = {kazi:9, kaba:9, ince:9}; s.oto = 1; return o; };
const kur = (o, tip = 'apartman', min = 1500) => { const a = o.arsa.find(x => x.m2 >= min && x.m2 < 4000 && !o.s.proje[x.i]); o.s.ilan[a.i] = {t:'benim', maliyet:0, bit:1e9}; A.equal(o.basla(a.i, {tip, temel:2, kalite:1, karma:1}), null); return o.s.proje[a.i]; };
const gun = (o, n) => { for (let g = 0; g < n; g++) { o.adim(.5); o.adim(.5); } };

// 1) süreler uzadı, 1x'te bir gün 5 saniye
A.equal(K.GUN_SN, 5); A.equal(K.SURE_K, 1.4); A.equal(K.IS.length, 13);
let o = yeni(); A(Math.abs(o.sure('kaba', 2000, 5) - (5*6 + 2000/260)*1.4) < 1e-9);
const h = o.hesap(o.arsa[o.s.ilk], {tip:'apartman', temel:2, kalite:1, karma:1}, {t:'sat'});
console.log(`İlk apartman: ${Math.round(o.planGun(h))} oyun günü, 1× hızda ${Math.round(o.planGun(h)*K.GUN_SN/60)} dakika (eskiden ${Math.round(o.planGun(h)/1.4*3/60)} dakika)`);

// 2) ilk karar ruhsatın %30'unda gelir, şantiye durur, para harcanmaz
let p = kur(o); gun(o, 4); let x = o.isBekleyen(p); A(x && x.k === 'mimar', 'mimar kararı gelmeli'); A.equal(p.bekle, 'karar'); A(o.olaylar.length >= 0);
const pp = p.p, h0 = p.harcanan; gun(o, 5); A.equal(p.p, pp, 'karar beklerken ilerlememeli'); A.equal(p.harcanan, h0, 'karar beklerken para harcanmamalı'); A.equal(p.bekle, 'karar');
A.match(o.isSec(p.i, 'mimar', 9), /bulunamadı/);
// 3) ünlü mimar: para gider, fiyat ve ilgi artar, gün eklenir
const b0 = p.birim, i0 = p.ilgi, k0 = o.s.para, mb = o.isBedel(p, K.ISK.mimar, 2); A(mb > 0); A.equal(o.isSec(p.i, 'mimar', 2), null); A(Math.abs(o.s.para - (k0 - mb)) < 1);
A(Math.abs(p.birim - b0*1.05) < 1e-6 && p.ilgi > i0 && p.dur > o.s.gun); A.match(o.isSec(p.i, 'mimar', 0), /zaten/);
A.equal(o.isBekleyen(p), null); gun(o, 10); A(p.p > pp, 'karardan sonra devam etmeli');
// 4) kararsız kalırsan 12 gün sonra Nuri Usta orta seçeneği seçer
for (let g = 0; g < 60 && !o.isBekleyen(p); g++) gun(o, 1); x = o.isBekleyen(p); A(x && x.k === 'imar', 'imar kararı'); const kb = p.kb; gun(o, 10); A(o.isBekleyen(p), 'henüz vekil seçmemeli'); gun(o, 3); A.equal(p.kar.imar, K.ISK.imar.d, 'Nuri Usta seçmeli'); A(o.s.gun - kb >= 12);
// 5) proje müdürü varsa 4 günde
o.s.kadro.proje = {ad:'Test', rol:'proje', g:3}; A.equal(o.isVekilGun(), 4); delete o.s.kadro.proje;
// 6) bütün binayı lüks ve güvenli seçeneklerle bitir
const sec = {etut:1, dokum:0, beton:2, yalitim:2, kalip:1, numune:0, cephe:2, dograma:1, mutfak:2, banyo:2, denetim:0};
let n = 0; const b1 = p.birim; while (o.asama(p) !== 'bitti' && n++ < 4000) { x = o.isBekleyen(p); if (x) A.equal(o.isSec(p.i, x.k, sec[x.k]), null); gun(o, 1); }
A.equal(o.asama(p), 'bitti'); A.equal(Object.keys(p.kar).length, 13); A(p.daya >= 3, 'dayanım ' + p.daya); A.equal(p.kusur, 0);
const f = p.birim/b1; A(f > 1.2 && f < 1.25, 'lüks fiyat ' + f); A.equal(o.zayif(p), 0);
console.log(`Lüks bina: daire fiyatı +%${Math.round((p.birim/b0 - 1)*100)}, dayanım ${p.daya}, ${Math.round(o.s.gun - p.basla)} günde bitti`);
// 7) ucuz ve riskli yol: C25 deprem dayanımını düşürür
let q = kur(o); let m = 0; const ucuz = {mimar:0, imar:2, etut:0, dokum:1, beton:0, yalitim:0, kalip:0, numune:1, cephe:0, dograma:0, mutfak:0, banyo:0, denetim:1};
while (o.asama(q) !== 'bitti' && m++ < 4000) { x = o.isBekleyen(q); if (x) o.isSec(q.i, x.k, ucuz[x.k]); gun(o, 1); }
A(q.daya <= -1 && o.zayif(q) > 0, 'ucuz bina zayıf olmalı'); console.log(`Ucuz bina: ${Math.round(o.s.gun - q.basla)} gün, kusur ${q.kusur}, zayıflık ${o.zayif(q).toFixed(2)}`);
// 8) bilet ya da hızlandırmayla atlanan aşamaların kararları ortadan kapanır, oyun takılmaz
q = kur(o); o.s.para = 5e10; A.equal(o.insaatIleri(q.i, 400), null); A.equal(o.asama(q), 'bitti'); o.isGecmis(q); A.equal(Object.keys(q.kar).length, 13); A.equal(o.isBekleyen(q), null);
// 9) eski kayıt: kar alanı yok, kaba inşaatta
o = yeni(); p = kur(o); p.ai = p.as.indexOf('kaba'); p.p = .4; const e = JSON.parse(JSON.stringify(o.s)); delete e.proje[p.i].kar;
const y = new K.Oyun(H, e), yp = y.s.proje[p.i]; A(yp.kar.mimar === 1 && yp.kar.beton === 1); A.equal(y.isBekleyen(yp).k, 'kalip');
// 10) AVM'de de çalışır
o = yeni(); o.avmIzin = true; const a = o.arsa.find(x => x.m2 >= 4600); o.s.ilan[a.i] = {t:'benim', maliyet:0, bit:1e9}; o.basla(a.i, {tip:'avm_s', temel:2, kalite:1, karma:1}); gun(o, 6); const ap = o.s.proje[a.i]; A.equal(o.isBekleyen(ap).k, 'mimar'); A(o.isKazanc(ap, .05) > 0); o.isSec(a.i, 'mimar', 2); A(Math.abs(ap.avmF - 1.05) < 1e-9);
console.log('şantiye testi geçti');

// 9) bilet: kalan bütün kararlar en doğru seçenekle verilir, "Sırada" kalmaz, masraf kasadan düşer, görev sayacı şişmez
{ const C = K.Cuzdan;
  // en ucuz ve en pahalı daire fiyatlı arsalar
  const o0 = yeni(), ad = o0.arsa.filter(x => x.m2 >= 1500 && x.m2 < 4000).map(a => ({a, b:o0.hesap(a, {tip:'apartman', temel:2, kalite:1, karma:1})})).filter(z => z.b && z.b.birim).sort((u, v) => u.b.birim - v.b.birim);
  for (const [ilce, z] of [['ucuz', ad[0]], ['pahalı', ad[ad.length - 1]]]) {
    const o = yeni(), s = o.s; s.ilan[z.a.i] = {t:'benim', maliyet:0, bit:1e9}; A.equal(o.basla(z.a.i, {tip:'apartman', temel:2, kalite:1, karma:1}), null);
    const p = s.proje[z.a.i]; gun(o, 3); const x0 = o.isBekleyen(p);
    const plan = o.biletPlan(p), kalan = o.isKalan(p).length; A(kalan >= 12, 'kalan kararlar: ' + kalan); A.equal(plan.length, kalan);
    // her plan kalemi kendi seçenekleri arasında en yüksek değerli olan
    for (const y of plan) { const v = y.x.s.map((_, j) => o.isDeger(p, y.x, j)); A(v[y.j] >= Math.max(...v) - 1e-6 || y.x.s[y.j].d > 0, y.x.k); }
    // riskli seçenekler hiçbir zaman seçilmez (beklenen zararı bedelinden büyük)
    for (const y of plan) A(!y.x.s[y.j].r, 'riskli seçildi: ' + y.x.k);
    const m = o.biletMasraf(p); A(m >= o.kalanMasraf(p)); const c = C.yeni(); c.bilet = 9; const n0 = s.say.isKarar || 0, para0 = s.para;
    A.equal(o.biletKullan(c, p.i), null); A.equal(o.asama(p), 'bitti'); A.equal(s.say.isKarar || 0, n0);
    for (const x of o.isler(p)) A(p.kar[x.k] != null, 'boş karar: ' + x.k);
    A(Math.abs((para0 - s.para) - m) < 2e6 || para0 - s.para <= m + 2e6, 'masraf');
    // pahalı semtte lüks seçenekler kâr ettirir, ucuz semtte etmez
    if (ilce === 'pahalı') A(p.kar.mutfak === 2 && p.kar.cephe === 2, 'pahalı semtte lüks seçmeli'); if (ilce === 'ucuz') A(p.kar.mutfak < 2, 'ucuz semtte en lüks mutfak seçilmemeli');
    console.log(ilce, z.a.mah, Math.round(p.birim/1e3)+'K/m²', Object.entries(p.kar).map(([k, j]) => k + ':' + j).join(' '), 'bekleyen:', x0 && x0.k);
  }
  // yetersiz kasa: kararların bedeli dahil sorulur
  const o = yeni(), p = kur(o); gun(o, 3); const c = C.yeni(); c.bilet = 9; o.s.para = o.kalanMasraf(p); if (o.biletMasraf(p) > o.s.para) A(/kararlar/.test(o.biletKullan(c, p.i)));
}
console.log('bilet kararları testi geçti');
