// İFLAS — kasa ekside kalırsa icra, konkordato ve iflas. santiye.js'ten sonra yüklenir, motorun en üstüdür.
// Sayaç: 1. gün uyarı, 15. gün alacaklılar vadeli hesaplara el koyar, 30. gün icra (malzeme ve boş daireler ucuza gider),
// 45. gün hâlâ eksideysen: konkordato hakkın duruyorsa mahkeme verir, kullandıysan iflas.
// Çevrimdışı geçen günler sayaca yazılmaz: oyuncu yokken şirket batmaz.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./santiye.js') : kok.KK, P = K.Oyun.prototype;
const IFLAS = {el:15, icra:30, son:45, konkSure:90, konkIndirim:.25};
const eski = {gunluk:P.gunluk, ilerle:P.ilerle, cevrimdisi:P.cevrimdisi, tamamla:P.tamamla, krediAl:P.krediAl, krediCek:P.krediCek};

P.tamamla = function () { eski.tamamla.call(this); this.s.ifl ||= {g:0, k:0, kb:0, mx:0}; return this; };
P.konkSurer = function () { return this.s.ifl.kb > this.s.gun; };
P.iflasKalan = function () { return this.s.para < 0 ? Math.max(0, IFLAS.son - this.s.ifl.g) : null; };
P.iflasAsama = function () { const g = this.s.ifl.g; return this.s.para >= 0 ? null : g >= IFLAS.icra ? 'icra' : g >= IFLAS.el ? 'haciz' : 'uyari'; };

// oyuncu iflas ederse dünya durur
P.ilerle = function (g) { if (this.s.iflas) return; return eski.ilerle.call(this, g); };
P.cevrimdisi = function (sn, ust) { if (this.s.iflas) return null; this.cevrim = 1; try { return eski.cevrimdisi.call(this, sn, ust); } finally { this.cevrim = 0; } };

P.gunluk = function (g) { eski.gunluk.call(this, g); const s = this.s, f = s.ifl; if (s.iflas) return;
 if (g % 30 === 0) f.mx = Math.max(f.mx || 0, this.sirketDeger());
 if (s.para >= 0) { if (f.g) this.ekle('iyi', 'Kasa yeniden artıda, icra takibi düştü'); f.g = 0; return; }
 if (this.cevrim) return;
 f.g++;
 if (f.g === 1) this.ekle('kotu', `Kasa ekside. ${IFLAS.son} gün içinde artıya geçmezsen şirket iflas eder`);
 if (f.g === IFLAS.el) { const m = this.mevduatToplam ? this.mevduatToplam() : 0; if (m > 0) { for (const x of [...s.banka.mevduat]) this.mevduatBoz(x.id); this.ekle('kotu', `Alacaklılar vadeli hesaplarına el koydu: ${this.tl(m)}`); } else this.ekle('kotu', 'Alacaklılar kapıda. 30 gün kaldı'); }
 if (f.g === IFLAS.icra) { const r = this.icra(); this.ekle('kotu', `İcra: ${r.daire} daire ve depodaki malzeme ucuza satıldı, ${this.tl(r.tl)} kasaya girdi. ${IFLAS.son - IFLAS.icra} gün kaldı`); }
 if (f.g >= IFLAS.son) { if (f.k < 1) { this.konkordato(true); } else this.iflasEt('Kasa 45 gün ekside kaldı, konkordato hakkın daha önce kullanılmıştı.'); } };

// icra: depodaki malzeme %55'e, bitmiş binalardaki boş daireler %70'e satılır, borç kapanana kadar
P.icra = function () { const s = this.s; let tl = 0, daire = 0;
 for (const m in s.depo) { const x = s.depo[m]*this.malzFiyat(m)*.55; if (x > 0) { tl += x; s.para += x; s.depo[m] = 0; } }
 const l = Object.values(s.proje).filter(p => this.asama(p) === 'bitti' && this.bosDaire(p) > 0).sort((a, b) => a.birim - b.birim);
 for (const p of l) while (s.para < 0 && this.bosDaire(p) > 0) { tl += this.sat(p, 1, .7/(1 + (p.fark || 0))); daire++; }
 return {tl, daire}; };

// acil satış: oyuncunun kendi elindeki can simidi, satılabilir dairelerin hepsini yatırımcıya %20 indirimle
P.acilSatis = function (sor) { const s = this.s, l = Object.values(s.proje).filter(p => p.satis !== false && this.bosDaire(p) > 0 && K.ON_FIYAT[this.asama(p)]); let n = 0, tl = 0;
 for (const p of l) { const k = this.bosDaire(p); n += k; tl += this.fiyat(p)*.8*k; if (!sor) this.sat(p, k, .8); }
 if (!sor && n) { s.say.acilSatis = (s.say.acilSatis || 0) + 1; this.itibar(-3); this.ekle('bilgi', `${n} daire yatırımcıya toptan satıldı: ${this.tl(tl)}`); }
 return {n, tl}; };

// konkordato: ömürde bir kez. Bedava para yok: eksi kasa 36 ay vadeli borca döner, borçlar %25 iner, taksitler 90 gün ertelenir.
P.konkordato = function (mahkeme) { const s = this.s, f = s.ifl; if (s.iflas) return 'Şirket iflas etti.'; if (s.para >= 0) return 'Buna gerek yok.'; if (f.k >= 1) return 'Konkordato hakkını kullandın. Mahkeme ikinci kez koruma vermez.';
 const ac = -s.para; s.para = 0; f.k++; f.kb = s.gun + IFLAS.konkSure; f.g = 0;
 for (const k of s.banka.kredi) { k.kalan = Math.round(k.kalan*(1 - IFLAS.konkIndirim)); k.ay = Math.max(24, k.ay); k.gec = 0; k.gun = Math.floor(s.gun) + IFLAS.konkSure; k.taksit = Math.round(K.taksitHesap(k.kalan, k.r/100, k.ay)); }
 this.krediEkle('hizir', 'isletme', Math.round(ac/1e5)*1e5 + 1e5, 36, null, true); const y = s.banka.kredi[s.banka.kredi.length - 1]; y.gun = Math.floor(s.gun) + IFLAS.konkSure; y.r = Math.min(y.r, 2.2); y.taksit = Math.round(K.taksitHesap(y.kalan, y.r/100, 36)); s.para = 0;
 s.banka.gec = 0; s.banka.not = Math.min(s.banka.not, 420); this.borcTopla(); this.itibar(-25);
 this.ekle('kotu', mahkeme ? 'Mahkeme konkordato verdi: 90 gün koruma. Bu son şansın, bir daha eksiye düşersen iflas edersin' : 'Konkordato kabul edildi: 90 gün koruma, eksi kasa 36 ay vadeli borca döndü'); return null; };
// konkordato süresince bankalar kredi vermez
P.krediAl = function (...a) { return this.s.ifl && this.konkSurer() ? 'Konkordato sürerken bankalar kredi vermez.' : eski.krediAl.apply(this, a); };
P.krediCek = function (x) { return this.s.ifl && this.konkSurer() ? 'Konkordato sürerken bankalar kredi vermez.' : eski.krediCek.call(this, x); };

P.iflasEt = function (neden) { const s = this.s; if (s.iflas) return; const f = s.ifl;
 s.iflas = {gun:Math.floor(s.gun), neden, lv:s.lv, bitti:s.ist.bitti, satilan:s.ist.satilan, ciro:s.ist.ciro, mx:Math.max(f.mx || 0, 0), borc:s.borc - s.para, yil:Math.max(0, Math.floor(s.gun/360)), konk:f.k};
 s.hiz = 0; this.ekle('kotu', `${s.ad} iflas etti`); };

Object.assign(K, {IFLAS});
// ÖDÜL DENGESİ (v0.14): şirket görevleri işten kazanılandan fazla para veriyordu, batmak imkânsızdı.
// İlk adımları öğreten küçük ödüller (2 Mn'ye kadar) aynı kalır, üstündeki kısmın yarısından azı (ODUL_ORAN) verilir.
// Bütün modüller görevlerini ekledikten sonra (iflas.js zincirin sonu) bir kez uygulanır.
K.ODUL_ORAN = .45; // ölçüldü: dikkatli oyuncu 24 oyunda 1, pervasız 12 oyunda 4 kez batıyor
K.odulKis = o => o <= 2e6 ? o : Math.round((2e6 + (o - 2e6)*K.ODUL_ORAN)/5e5)*5e5;
if (!K.GOREV.kisildi) { K.GOREV.forEach(g => { if (g.o) g.o = K.odulKis(g.o); }); K.GOREV.kisildi = true; }

if (typeof module !== 'undefined') module.exports = K;
})(this);
