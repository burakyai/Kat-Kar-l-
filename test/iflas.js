// İflas: sayaç, el koyma, icra, mahkeme konkordatosu, ikinci düşüşte iflas, çevrimdışı koruma, acil satış, kredi yasağı, eski kayıt
const K = require('../iflas.js'), A = require('assert'), H = require('./harita.js');
const yeni = () => { const o = K.Oyun.yeni(H, 'T', '#f60', 'Esenyurt'); o.s.lv = 8; return o; };
const gun = (o, n, para) => { for (let g = 0; g < n; g++) { if (para != null) o.s.para = para; o.ilerle(1); o.olaylar.length = 0; } };

// 1) eksiye düşünce sayaç işler, artıya geçince sıfırlanır
let o = yeni(), s = o.s; A.deepEqual(s.ifl, {g:0, k:0, kb:0, mx:0});
gun(o, 5, -2e6); A(s.ifl.g >= 4 && s.ifl.g <= 5); A.equal(o.iflasAsama(), 'uyari'); A.equal(o.iflasKalan(), 45 - s.ifl.g);
s.para = 1e7; gun(o, 1); A.equal(s.ifl.g, 0); A.equal(o.iflasKalan(), null);
// 2) 15. gün vadeli hesaplara el konur, 30. gün icra
s.para = 5e7; A.equal(o.mevduatAc(2e7, 3), null); A.equal(s.banka.mevduat.length, 1); s.depo.cimento = 200; s.depo.demir = 20;
gun(o, 16, -3e6); A.equal(s.banka.mevduat.length, 0, 'mevduata el konmalı'); A.equal(o.iflasAsama(), 'haciz');
// icra testinde mevduat parası geri eksiye çekilir
for (let i = 0; i < 40 && s.ifl.g < 30; i++) gun(o, 1, -3e6); A(s.depo.cimento < 1e-6 && s.depo.demir < 1e-6, 'icrada malzeme satılmalı'); A.equal(o.iflasAsama(), 'icra', s.para + ' ' + s.ifl.g);
// 3) 45. gün: konkordato hakkı varsa mahkeme verir, para eksi kasa vadeli borca döner
const borc0 = s.borc; for (let i = 0; i < 30 && !s.ifl.k; i++) gun(o, 1, -3e6); A.equal(s.ifl.k, 1, 'mahkeme konkordatosu'); A(!s.iflas); A.equal(s.ifl.g, 0); A(s.para >= -1e6); A(s.borc > borc0, 'eksi kasa borca dönmeli'); A(o.konkSurer());
A.match(o.krediCek(1e7), /Konkordato sürerken/); A.match(o.krediAl('marti', 'isletme', 1e7, 12), /Konkordato sürerken/);
A.match(o.konkordato(), /Buna gerek yok|hakkını kullandın/);
// 4) ikinci düşüş: 45 gün sonra iflas, dünya durur
gun(o, 46, -4e6); A(s.iflas, 'iflas etmeli'); A.equal(s.iflas.konk, 1); A(s.iflas.neden.includes('konkordato')); A.equal(s.hiz, 0);
const g0 = s.gun; o.ilerle(30); A.equal(s.gun, g0, 'iflas sonrası zaman durmalı'); A.equal(o.cevrimdisi(36000), null); A.match(o.konkordato(), /iflas/);
console.log('iflas:', s.iflas.neden, `${s.iflas.gun}. gün`);
// 5) çevrimdışı geçen günler sayaca yazılmaz
o = yeni(); s = o.s; s.para = -1e9; o.cevrimdisi(5*200); A.equal(s.ifl.g, 0, 'çevrimdışında sayaç işlememeli'); A(!s.iflas);
// 6) elle konkordato: kasa eksiyken bir kez
o = yeni(); s = o.s; A.match(o.konkordato(), /gerek yok/); s.para = -5e6; A.equal(o.konkordato(), null); A.equal(s.para, 0); A.equal(s.ifl.k, 1); s.para = -1; A.match(o.konkordato(), /hakkını kullandın/);
A(s.banka.not <= 420); A(s.banka.kredi.some(k => k.ay === 36 && k.gun >= s.gun + 89), 'vadeli borç 90 gün sonra başlamalı');
// 7) acil satış: satıştaki boş daireler %20 indirimle
o = yeni(); s = o.s; s.para = 5e9; s.ekip = {kazi:9, kaba:9, ince:9}; s.oto = 1; const a = o.arsa[s.ilk]; s.ilan[a.i] = {t:'benim', maliyet:0, bit:1e9}; A.equal(o.basla(a.i, {tip:'apartman', temel:2, kalite:1, karma:1}), null);
const p = s.proje[a.i]; let n = 0; while (o.asama(p) !== 'bitti' && n++ < 3000) { const x = o.isBekleyen(p); if (x) o.isSec(p.i, x.k, x.d); gun(o, 1); }
p.satis = true; const on = o.acilSatis(true), k0 = s.para; A(on.n > 0 && on.tl > 0); A.equal(o.bosDaire(p), on.n); const r = o.acilSatis(); A.equal(r.n, on.n); A(Math.abs(s.para - k0 - on.tl) < 10); A.equal(o.bosDaire(p), 0);
A(Math.abs(on.tl/on.n - o.fiyat(p)*.8) < 1, '%20 indirim');
// 8) eski kayıt: ifl alanı eklenir
const e = JSON.parse(JSON.stringify(s)); delete e.ifl; const y = new K.Oyun(H, e); A.deepEqual(y.s.ifl, {g:0, k:0, kb:0, mx:0});
console.log('iflas testi geçti');
