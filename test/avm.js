// AVM paketi: tipler, dükkân planı, kiralama, satış, tahliye, güvenlik, sözleşme bitişi, kat karşılığı payı, malzeme ihalesi, kayıt uyumu
const K = require('../avm.js'), A = require('assert'), H = require('./harita.js');
const yeni = () => { const o = K.Oyun.yeni(H, 'T', '#f60', 'Esenyurt'), s = o.s; s.lv = 16; s.para = 5e10; s.ekip = {kazi:9, kaba:9, ince:9}; s.oto = 1; return o; };
const bitir = (o, i) => { const p = o.s.proje[i]; let n = 0; while (o.asama(p) !== 'bitti' && n++ < 4000) { if (o.s.para < 1e9) o.s.para = 5e10; o.ilerle(2); } A.equal(o.asama(p), 'bitti', 'AVM bitmedi'); return p; };
const arsaBul = (o, min, ver = 'benim', pay) => { const a = o.arsa.filter(a => a.m2 >= min && !o.s.proje[a.i] && !(o.s.ofisA && o.s.ofisA[a.i]))[0]; o.s.ilan[a.i] = ver === 'benim' ? {t:'benim', maliyet:0, bit:1e9} : {t:'anlasma', kok:'kat', pay, bit:1e9}; return a; };
const plan = tip => ({tip, temel:2, kalite:1, karma:1});

// 1) paket yoksa AVM başlamaz, plan hesabı dükkân ve kira verir
let o = yeni(); let a = arsaBul(o, 5000);
A.match(o.basla(a.i, plan('avm_s')), /AVM paketi/);
for (const t of Object.keys(K.AVM)) { const T = K.TIP[t]; if (a.m2 < T.min) continue; const h = o.hesap(a, plan(t), {t:'sat'}); A(h.gla > 1000 && h.dk >= 15 && h.kiraAy > 0 && h.deger > 0 && h.ciro > 0, t); if (t === 'avm_r') A(h.n > 20 && h.benim === h.n, 'rezidans dairesi yok'); else A.equal(h.n, 0); console.log(T.ad.padEnd(15), `${h.gla} m² kiralanabilir, ${h.dk} dükkân, ${h.n} daire, tam dolu ayda ${o.tl(h.kiraAy)}, inşaat ${o.tl(h.maliyet)}, değer ${o.tl(h.ciro)}`); }
// plan her seferinde aynı
A.deepEqual(o.dukkanUret(a.i, 'avm_d', 9000), o.dukkanUret(a.i, 'avm_d', 9000));
// proje müdürü kendi başına AVM seçmez
A(!K.TIP[o.enIyiPlan(a.i, {t:'sat'}).pl.tip].avm);

// 2) Şehir AVM'si: kur, malzeme ihalesi aç, bitir
o.avmIzin = true; A.equal(o.basla(a.i, plan('avm_s')), null); let p = o.s.proje[a.i];
A(p.dk.length > 20 && p.dk.some(d => d.cp === 'market') && p.dk.some(d => d.t === 'y') && p.dk.every(d => d.d === 0), 'dükkân planı');
A(p.dk.filter(d => d.k === 0).length && p.dk.filter(d => d.k === 2).length, 'üç kat');
A(o.mihaleUygun(p)); A.equal(o.mihaleAc(a.i), null); A(o.mihaleAc(a.i)); A.match(o.mihaleSec(a.i, 0), /henüz/);
o.ilerle(6); A(p.mi && p.mi.l && p.mi.l.length >= 3, 'teklif gelmedi'); A(p.mi.l.every(t => t.ind > 0 && t.ind < .2 && t.g > .5 && t.kq > .5));
const ind = p.mi.l[0].ind; A.equal(o.mihaleSec(a.i, 0), null); A(p.ted && !p.mi && p.ted.ind === ind);
const depo0 = JSON.stringify(o.s.depo); bitir(o, a.i); A.equal(JSON.stringify(o.s.depo), depo0, 'tedarikçili projede depo kullanılmamalı');
A.equal(o.dukkanSat(a.i, 999), 'Bu dükkânı satamazsın.');

// 3) teklifler, kiralama, doldurma
const j0 = p.dk.findIndex(d => d.t === 'n'); const t0 = o.dukkanTeklif(a.i, j0); A(t0.length >= 1 && t0.every(t => t.r > 0 && K.MK[t.m] && !K.MK[t.m].cp));
A.deepEqual(o.dukkanTeklif(a.i, j0), t0, 'teklifler sabit kalmalı');
const jc = p.dk.findIndex(d => d.cp === 'market'); const tc = o.dukkanTeklif(a.i, jc); A(tc.length && tc.every(t => K.MK[t.m].cp === 'market'), 'çapa teklifi');
const jy = p.dk.findIndex(d => d.t === 'y'); A(o.dukkanTeklif(a.i, jy).every(t => ['yemek', 'kafe'].includes(K.MK[t.m].kat)), 'yemek katı');
A.equal(o.dukkanKirala(a.i, j0, t0[0].m), null); A.equal(p.dk[j0].d, 1); A.equal(p.dk[j0].r, t0[0].r); A(o.dukkanKirala(a.i, j0, t0[0].m));
const n = o.avmDoldur(a.i); A(n > 10, 'doldurma ' + n); A(o.avmDoluluk(p) > .75, 'doluluk ' + o.avmDoluluk(p)); const markalar = p.dk.filter(d => d.m).map(d => d.m); A.equal(new Set(markalar).size, markalar.length, 'aynı marka iki kez');
console.log(`Şehir AVM: ${p.dk.length} dükkânın ${p.dk.filter(d => d.d === 1).length} tanesi kirada, doluluk %${Math.round(o.avmDoluluk(p)*100)}, ${o.avmCesit(p)} kategori, ayda ${o.tl(o.avmKiraAy(p))} kira, ${o.tl(o.avmGiderAy(p))} gider`);

// 4) günlük gelir, güvenlik ve popülerlik
let k0 = o.s.para; o.gunluk(Math.floor(o.s.gun) + 1); const fark = o.s.para - k0; A(Number.isFinite(fark));
A.equal(o.guvAnlas(a.i, 3), null); A.equal(p.guv, 3); const pop0 = p.pop; for (let g = 0; g < 120; g++) o.gunluk(Math.floor(o.s.gun) + 1 + g); A(p.pop > pop0, 'popülerlik artmalı ' + pop0 + '→' + p.pop);
A(o.avmGiderAy(p) > 0 && o.avmKiraAy(p) > o.avmGiderAy(p), 'kira gideri karşılamalı'); A.equal(o.guvAnlas(a.i, null), null); A.equal(p.guv, null); A(o.avmHedefPop(p) < p.pop + 1);

// 5) satış, tahliye, sözleşme bitişi
const jk = p.dk.findIndex(d => d.d === 1), dv = o.dukkanDeger(p, jk); k0 = o.s.para; A.equal(o.dukkanSat(a.i, jk), null); A.equal(o.s.para - k0, dv); A.equal(p.dk[jk].d, 2); A(p.dk[jk].m, 'kiracı satıştan sonra kalır');
const jt = p.dk.findIndex(d => d.d === 1), tb = o.tahliyeBedel(p, jt); k0 = o.s.para; A.equal(o.tahliye(a.i, jt), null); A.equal(k0 - o.s.para, tb); A.equal(p.dk[jt].d, 0);
p.dk.filter(d => d.d === 1).forEach(d => d.b = o.s.gun - 1); const kir0 = p.dk.filter(d => d.d === 1).length; o.gunluk(Math.floor(o.s.gun) + 1); const kir1 = p.dk.filter(d => d.d === 1);
A(kir1.every(d => d.b > o.s.gun), 'yenilenen sözleşme uzamalı'); A(kir1.length < kir0 && kir1.length > 0, `bitiş: ${kir0} → ${kir1.length}`);
A(o.sirketDeger() > 0);

// 6) kat karşılığı: arsa sahibine dükkân düşer
o = yeni(); o.avmIzin = true; a = arsaBul(o, 2600, 'anlasma', 40); A.equal(o.basla(a.i, plan('avm_k')), null); p = o.s.proje[a.i];
const sah = p.dk.filter(d => d.d === 3).length, nor = p.dk.filter(d => d.t !== 'c').length; A(Math.abs(sah/nor - .4) < .05, `sahip payı ${sah}/${nor}`); A(p.dk.filter(d => d.d === 3).every(d => d.t !== 'c'));
bitir(o, a.i); A.equal(o.dukkanSat(a.i, p.dk.findIndex(d => d.d === 3)), 'Bu dükkânı satamazsın.');

// 7) rezidanslı AVM: daireler de satılır
a = arsaBul(o, 3600); A.equal(o.basla(a.i, plan('avm_r')), null); p = o.s.proje[a.i]; A(p.n > 20 && p.dk.length > 10); bitir(o, a.i); const fs = o.sat(p, 5); A(fs > 0 && p.satilan === 5, 'rezidans satışı');
p.satis = true; o.ilerle(60); A(p.satilan > 0, 'rezidans daireleri satılmalı');

// 8) büyük konut projesinde malzeme ihalesi; küçükte açılmaz
o = yeni(); a = o.arsa.find(x => x.m2 >= 9000); o.s.ilan[a.i] = {t:'benim', maliyet:0, bit:1e9}; A.equal(o.basla(a.i, plan('karma')), null); p = o.s.proje[a.i]; A(p.alan >= 15000 && o.mihaleUygun(p)); o.mihaleAc(a.i); o.ilerle(6); o.mihaleSec(a.i, p.mi.l.length - 1); const h0 = p.harcanan; o.ilerle(80); A(p.harcanan > h0);
const b = o.arsa.find(x => x.m2 < 1200 && !o.s.proje[x.i]); o.s.ilan[b.i] = {t:'benim', maliyet:0, bit:1e9}; o.basla(b.i, plan('apartman')); A(!o.mihaleUygun(o.s.proje[b.i])); A.match(o.mihaleAc(b.i), /15\.000/);

// 9) kayıt ve geri yükleme
const y = new K.Oyun(H, JSON.parse(JSON.stringify(o.s))); A.equal(y.avmlar().length, o.avmlar().length);
const e = JSON.parse(JSON.stringify(o.s)); for (const q of Object.values(e.proje)) if (q.dk) { delete q.tk; delete q.guv; delete q.pop; } const z = new K.Oyun(H, e); A(z.avmlar().every(q => q.tk && q.pop >= 0 && q.guv === null));
A.equal(new Set(K.MARKA.map(m => m.k)).size, 48); A.equal(K.MARKA.filter(m => m.kat !== 'hizmet').length, 40); A.equal(K.GUV.length, 4); A.equal(K.TED.length, 4); A(K.GOREV.length >= 95);
console.log('AVM testi geçti,', K.MARKA.length, 'marka,', K.GOREV.length, 'görev');
