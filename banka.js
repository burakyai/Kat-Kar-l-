// BANKA — bankalar, kredi notu, taksitli kredi, proje kredisi, ipotek, vadeli hesap, alıcılara konut kredisi. Motorun üstüne eklenir.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./kadro.js') : kok.KK, P = K.Oyun.prototype;
// m: faize eklenen aylık puan, min: istenen kredi notu, pay: toplam limitin ne kadarını tek başına verir
const BANKA = {
 cinar:{ad:'Çınar Bankası',n:'Köklü ve dengeli',m:0,min:1000,pay:.5,lv:1}, kule:{ad:'Kule Yatırım',n:'Büyük projelerin bankası, en düşük faiz',m:-.35,min:1400,pay:.8,lv:7},
 marti:{ad:'Martı Bank',n:'Küçük esnafa da kapısı açık',m:.35,min:700,pay:.4,lv:1}, hizir:{ad:'Hızır Finans',n:'Not sormaz, faizi ağırdır',m:1.4,min:0,pay:.25,lv:1}};
const KREDI = {
 isletme:{ad:'İşletme kredisi',n:'Teminatsız. Her ay eşit taksit ödersin.',m:0,vade:[6,12,24]},
 proje:{ad:'Proje kredisi',n:'Süren bir inşaat için. Taksit yok, her daire satışının yarısı krediye gider.',m:-.5,vade:[0]},
 ipotek:{ad:'İpotekli kredi',n:'Biten binandaki boş daireler teminat olur. Uzun vade, düşük faiz.',m:-.7,vade:[12,24,36]}};
const VADE = {1:.3, 3:.35, 6:.4}; // vadeli hesap: ay -> politika faizinin kaçta kaçı
const sik = (v,a,b) => Math.max(a, Math.min(b, v)), R = Math.random;
const taksitHesap = (ana, r, ay) => r > 0 ? ana*r/(1 - Math.pow(1 + r, -ay)) : ana/ay;
// eski kayıtlar ve yeni oyun
const eskiT = P.tamamla;
P.tamamla = function () { eskiT.call(this); const s = this.s; if (!s.banka) { s.banka = {not:Math.round(sik(850 + s.itibar*3 + Math.min(300, s.ist.bitti*12), 300, 1900)), faiz:2.4, hedef:2.4, kredi:[], mevduat:[], konut:null, gec:0, h:[2.4]}; const b = s.borc; s.borc = 0; if (b > 0) this.krediEkle('cinar', 'isletme', b, 12, null, true); if (s.gorev > 5) s.gorev++; } this.borcTopla(); return this; };
P.borcTopla = function () { const s = this.s; s.borc = s.banka.kredi.reduce((t,k) => t + k.kalan, 0); if (s.borc < 1) s.borc = 0; return s.borc; };
P.notu = function () { return Math.round(this.s.banka.not); };
P.notDegis = function (x) { const b = this.s.banka; b.not = sik(b.not + x, 300, 1900); };
P.notAd = n => n >= 1500 ? 'Çok iyi' : n >= 1200 ? 'İyi' : n >= 900 ? 'Orta' : n >= 600 ? 'Zayıf' : 'Çok zayıf';
// toplam borç sınırı: seviye, ciro, merkez ofis ve kredi notu belirler
const eskiL = P.limit;
P.limit = function () { const l = eskiL.call(this); return this.s.banka ? l*(.55 + this.s.banka.not/1900*.75) : l; };
P.bankaBos = function (b) { const s = this.s, B = BANKA[b]; if (s.lv < B.lv || s.banka.not < B.min || s.banka.gec > 0 && b !== 'hizir') return 0; const ac = s.banka.kredi.filter(k => k.b === b).reduce((t,k) => t + k.kalan, 0); return Math.floor(Math.max(0, Math.min(this.limit()*B.pay - ac, this.limit() - s.borc))/1e5)*1e5; };
P.krediBos = function () { let t = 0; for (const b in BANKA) t += this.bankaBos(b); return Math.max(0, Math.min(t, this.limit() - this.s.borc)); };
P.faizOran = function (b, t) { const k = this.s.banka; return Math.max(.6, k.faiz*.45, (k.faiz + BANKA[b].m + KREDI[t].m + (1900 - k.not)/1900*1.1)*(this.faizCarpan ? this.faizCarpan() : 1)); }; // aylık yüzde
P.projeTavan = function (p) { return Math.floor(this.kalanMasraf(p)*.75/1e5)*1e5; };
P.ipotekTavan = function (p) { return Math.floor(this.bosDaire(p)*p.birim*this.s.endeks*.5/1e5)*1e5; };
// teminat olabilecek projeler
P.teminatlar = function (t) { const s = this.s, d = new Set(s.banka.kredi.filter(k => k.i != null).map(k => k.i)); return Object.values(s.proje).filter(p => !d.has(p.i) && (t === 'proje' ? this.asama(p) !== 'bitti' && this.projeTavan(p) >= 1e6 : this.asama(p) === 'bitti' && this.bosDaire(p) > 0)).map(p => p.i); };
P.krediTavan = function (b, t, i) { const p = i != null ? this.s.proje[i] : null, x = this.bankaBos(b); if (t === 'isletme') return x; if (!p) return 0; return Math.min(x, t === 'proje' ? this.projeTavan(p) : this.ipotekTavan(p)); };
P.krediEkle = function (b, t, x, ay, i, sessiz) { const s = this.s, r = this.faizOran(b, t), k = {id:++s.sayac, b, t, ana:x, kalan:x, r, ay, gun:Math.floor(s.gun) + 30, i:i ?? null, gec:0, bas:Math.floor(s.gun)}; k.taksit = ay ? Math.round(taksitHesap(x, r/100, ay)) : 0; s.banka.kredi.push(k); this.borcTopla(); if (!sessiz) { s.para += x; this.notDegis(-4); } return k; };
P.krediAl = function (b, t, x, ay, i = null) { const s = this.s, B = BANKA[b], T = KREDI[t]; x = Math.floor(x/1e5)*1e5; if (s.lv < B.lv) return `${B.ad} seviye ${B.lv} istiyor.`; if (s.banka.not < B.min) return `${B.ad} en az ${B.min} kredi notu istiyor.`; if (s.banka.gec > 0 && b !== 'hizir') return 'Gecikmiş taksitin varken yeni kredi çıkmaz.'; if (!T.vade.includes(ay)) return 'Vade seç.'; if (t !== 'isletme' && (i == null || !this.teminatlar(t).includes(i))) return 'Uygun bir proje seç.'; if (x < 1e6) return 'En az 1 Mn çekebilirsin.'; if (x > this.krediTavan(b, t, i)) return 'Banka bu tutarı onaylamadı.'; this.krediEkle(b, t, x, ay, i); this.ekle('iyi', `${B.ad}: ${this.tl(x)} hesabında`); return null; };
P.krediKapat = function (id, x = 1e18) { const s = this.s, k = s.banka.kredi.find(q => q.id === id); if (!k) return 'Kredi bulunamadı.'; x = Math.min(x, k.kalan, Math.max(0, s.para)); if (x < 1) return 'Kasada ödeyecek para yok.'; s.para -= x; this.kalanDus(k, x); return null; };
P.kalanDus = function (k, x) { const s = this.s; k.kalan -= x; if (k.kalan < 1) { k.kalan = 0; s.banka.kredi = s.banka.kredi.filter(q => q !== k); s.banka.gec = s.banka.kredi.reduce((t,q) => t + (q.gec ? 1 : 0), 0); if (s.gun - k.bas >= 60) this.notDegis(k.ana >= 5e6 ? 30 : 12); this.ekle('iyi', `${BANKA[k.b].ad} kredisi kapandı`); } else if (k.ay) k.taksit = Math.round(taksitHesap(k.kalan, k.r/100, k.ay)); this.borcTopla(); };
// kadronun ve testlerin kullandığı kısa yollar
P.krediCek = function (x) { const s = this.s; x = Math.min(x, this.krediBos()); if (x < 1e6) return 'Bankalar şu an kredi vermiyor.'; let kal = Math.floor(x/1e5)*1e5; const l = Object.keys(BANKA).sort((a,b) => this.faizOran(a, 'isletme') - this.faizOran(b, 'isletme')); for (const b of l) { const y = Math.min(kal, this.bankaBos(b)); if (y < 1e6) continue; const v = s.banka.kredi.find(k => k.b === b && k.t === 'isletme' && !k.gec); if (v) { const r = this.faizOran(b, 'isletme'); v.r = (v.r*v.kalan + r*y)/(v.kalan + y); v.kalan += y; v.ana = v.kalan; v.ay = 12; v.taksit = Math.round(taksitHesap(v.kalan, v.r/100, 12)); s.para += y; this.notDegis(-4); this.borcTopla(); } else this.krediEkle(b, 'isletme', y, 12, null); kal -= y; if (kal < 1e6) break; } return null; };
P.krediOde = function (x) { const s = this.s; x = Math.min(x, s.borc, Math.max(0, s.para)); if (x < 1) return 'Ödenecek tutar yok.'; for (const k of [...s.banka.kredi].sort((a,b) => b.gec - a.gec || b.r - a.r)) { const y = Math.min(x, k.kalan); if (y < 1) break; s.para -= y; x -= y; this.kalanDus(k, y); } return null; };
P.taksitToplam = function () { return this.s.banka.kredi.reduce((t,k) => t + k.taksit, 0); };
P.konkordato = function () { const s = this.s; if (s.para >= 0) return 'Buna gerek yok.'; s.para = 8e6; for (const k of s.banka.kredi) { k.kalan = Math.round(k.kalan*.6); k.ay = Math.max(24, k.ay); k.t = 'isletme'; k.i = null; k.gec = 0; k.gun = Math.floor(s.gun) + 60; k.taksit = Math.round(taksitHesap(k.kalan, k.r/100, k.ay)); } s.banka.gec = 0; s.banka.not = Math.min(s.banka.not, 450); this.borcTopla(); this.itibar(-25); this.ekle('kotu', 'Borçlar yapılandırıldı, itibarın ve kredi notun düştü'); return null; };
// vadeli hesap
P.mevduatOran = function (ay) { return this.s.banka.faiz*VADE[ay]; };
P.mevduatAc = function (x, ay) { const s = this.s; x = Math.floor(x/1e5)*1e5; if (!VADE[ay]) return 'Vade seç.'; if (s.banka.mevduat.length >= 4) return 'En çok 4 vadeli hesabın olabilir.'; if (x < 1e6) return 'En az 1 Mn yatırabilirsin.'; if (s.para < x) return 'Kasada yeterli para yok.'; s.para -= x; s.banka.mevduat.push({id:++s.sayac, x, ay, r:this.mevduatOran(ay), bas:s.gun, bit:s.gun + ay*30}); return null; };
P.mevduatBoz = function (id) { const s = this.s, m = s.banka.mevduat.find(q => q.id === id); if (!m) return 'Hesap bulunamadı.'; s.para += m.x; s.banka.mevduat = s.banka.mevduat.filter(q => q !== m); return null; };
P.mevduatToplam = function () { return this.s.banka.mevduat.reduce((t,m) => t + m.x, 0); };
// alıcılara konut kredisi anlaşması: satış hızlanır, her satıştan bankaya komisyon kesilir
P.konutBedel = function () { return Math.round((1.5e6 + this.s.lv*4e5)/1e5)*1e5; };
P.konutAc = function (b) { const s = this.s; if (s.banka.konut) return 'Zaten bir bankayla anlaşman var.'; if (b === 'hizir') return 'Hızır Finans konut kredisi vermiyor.'; if (s.lv < BANKA[b].lv || s.banka.not < BANKA[b].min) return `${BANKA[b].ad} şartlarını karşılamıyorsun.`; const f = this.konutBedel(); if (s.para < f) return 'Kasada yeterli para yok.'; s.para -= f; s.banka.konut = {b, bit:s.gun + 180}; this.ekle('iyi', `${BANKA[b].ad} alıcılarına konut kredisi veriyor`); return null; };
const eski = {satisHizi:P.satisHizi, sat:P.sat, gunluk:P.gunluk};
P.konutEtki = function () { const k = this.s.banka && this.s.banka.konut; return k ? {cinar:1.35, kule:1.45, marti:1.28}[k.b] : 1; };
P.faizEtki = function () { return this.s.banka ? sik(1 - (this.s.banka.faiz - 2.4)*.13, .8, 1.15) : 1; };
P.satisHizi = function (p) { return eski.satisHizi.call(this, p)*this.konutEtki()*this.faizEtki(); };
P.sat = function (p, n, c = 1) { let f = eski.sat.call(this, p, n, c); if (!f) return f; const s = this.s, b = s.banka; if (!b) return f; if (b.konut) { const x = Math.round(f*.025); s.para -= x; p.gelir -= x; f -= x; } const k = b.kredi.find(q => q.i === p.i && (q.t === 'proje' || q.t === 'ipotek')); if (k) { const x = Math.min(k.kalan, f*.5, Math.max(0, s.para)); if (x > 0) { s.para -= x; this.kalanDus(k, x); } } return f; };
P.haciz = function (k) { const s = this.s, l = Object.values(s.proje).filter(p => this.bosDaire(p) > 0 && this.asama(p) === 'bitti').sort((a,b) => (b.i === k.i) - (a.i === k.i)); let al = 0; for (const p of l) { while (k.kalan > 0 && this.bosDaire(p) > 0) { const v = p.birim*s.endeks*.7; p.satilan++; al++; const x = Math.min(v, k.kalan); p.gelir += x; k.kalan -= x; s.para += v - x; } if (k.kalan < 1) break; } this.notDegis(-280); this.itibar(-8); if (k.kalan < 1) { s.banka.kredi = s.banka.kredi.filter(q => q !== k); this.ekle('kotu', `${BANKA[k.b].ad} ${al} dairene haciz koyup borcu kapattı`); } else { k.ay = Math.max(12, k.ay) + 12; k.t = 'isletme'; k.i = null; k.r = Math.min(6, k.r + .6); k.gec = 0; k.taksit = Math.round(taksitHesap(k.kalan, k.r/100, k.ay)); this.ekle('kotu', al ? `${BANKA[k.b].ad} ${al} dairene haciz koydu, kalan borcu uzattı` : `${BANKA[k.b].ad} borcunu ağır faizle uzattı`); } this.borcTopla(); };
P.bankaGun = function (g) { const s = this.s, b = s.banka; if (!b) return;
 if (g % 30 === 0) { if (R() < .22) b.hedef = 1.7 + R()*1.8; const e = b.faiz; b.faiz = sik(b.faiz + (b.hedef - b.faiz)*.3 + (R() - .5)*.08, 1.5, 3.8); b.h.push(+b.faiz.toFixed(2)); if (b.h.length > 36) b.h.shift(); if (Math.floor(e*2) !== Math.floor(b.faiz*2)) this.ekle('bilgi', b.faiz > e ? 'Faizler yükseliyor, konut satışları yavaşlar' : 'Faizler düşüyor, alıcılar canlanıyor'); if (!b.gec) this.notDegis(1 + (s.itibar - 50)*.04); }
 for (const k of [...b.kredi]) { if (g < k.gun) continue; k.gun += 30; const r = k.r/100;
  if (k.t === 'proje') { const p = s.proje[k.i]; k.kalan += k.kalan*r; if (!p || this.asama(p) === 'bitti' && s.gun - p.bitis > 180 || p && this.asama(p) === 'bitti' && !this.bosDaire(p)) { k.t = 'isletme'; k.i = null; k.ay = 6; k.taksit = Math.round(taksitHesap(k.kalan, r, 6)); this.ekle('bilgi', `${BANKA[k.b].ad} proje kredisi 6 taksite bağlandı`); } continue; }
  const fz = k.kalan*r, od = Math.min(k.taksit, k.kalan + fz);
  if (s.para >= od) { s.para -= od; k.kalan = k.kalan + fz - od; k.ay = Math.max(0, k.ay - 1); if (k.gec) k.gec = 0; this.notDegis(6); if (k.kalan < 1 || k.ay === 0) { const art = k.kalan; k.kalan = 0; s.para -= Math.max(0, art); b.kredi = b.kredi.filter(q => q !== k); this.notDegis(k.ana >= 5e6 ? 30 : 12); this.ekle('iyi', `${BANKA[k.b].ad} kredisi kapandı`); } }
  else { k.gec++; k.kalan += fz + od*.04; k.taksit = Math.round(taksitHesap(k.kalan, r, Math.max(1, k.ay))); this.notDegis(-70); if (k.gec >= 3) this.haciz(k); else this.ekle('kotu', `${BANKA[k.b].ad} taksiti ödenemedi${k.gec === 2 ? ', sıradaki gecikmede haciz gelir' : ''}`); } }
 b.gec = b.kredi.reduce((t,k) => t + (k.gec ? 1 : 0), 0); this.borcTopla();
 for (const m of [...b.mevduat]) if (g >= m.bit) { const f = Math.round(m.x*m.r/100*m.ay); s.para += m.x + f; b.mevduat = b.mevduat.filter(q => q !== m); this.ekle('iyi', `Vadeli hesap doldu: +${this.tl(f)} faiz`); }
 if (b.konut && g >= b.konut.bit) { b.konut = null; this.ekle('bilgi', 'Konut kredisi anlaşmasının süresi doldu'); } };
P.gunluk = function (g) { eski.gunluk.call(this, g); this.bankaGun(g); };
K.GOREV.splice(5, 0, {ad:'İlk kredini al',d:'Şirket ekranındaki Banka bölümünden bir teklif seç.',k:o=>o.s.banka&&(o.s.banka.kredi.length>0||o.s.ist.bitti>=4),o:1e6});
Object.assign(K, {BANKA, KREDI, VADE, taksitHesap});
if (typeof module !== 'undefined') module.exports = K;
})(this);
