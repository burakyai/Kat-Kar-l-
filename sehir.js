// ŞEHİRLER — Trabzon, Antalya, Ankara, İzmir. Haritaları tek listeye ekler, her şehre kendi kuralını verir.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./magaza.js') : kok.KK, P = K.Oyun.prototype;
// sıra değişmez: kayıtlardaki arsa ve ilçe numaraları bu sıraya göredir, yeni şehir yalnızca sona eklenir
const SEHIR = [
 {k:'istanbul',ad:'İstanbul',lv:1,b:0,n:'Her şeyin başladığı yer.',r:1},
 {k:'trabzon',ad:'Trabzon',lv:7,b:90e6,ilk:'Ortahisar',n:'Arsalar %15 ucuz. Kışın satışlar yavaşlar.',r:.5},
 {k:'antalya',ad:'Antalya',lv:9,b:180e6,ilk:'Kepez',n:'Yazın satışlar patlar, kışın durulur.',r:.6},
 {k:'ankara',ad:'Ankara',lv:11,b:320e6,ilk:'Mamak',n:'Piyasa dalgalanması az hissedilir. Ofis binaları %15 pahalı satılır.',r:.4},
 {k:'izmir',ad:'İzmir',lv:13,b:520e6,ilk:'Buca',n:'Daireler %20 hızlı satılır. Deprem riski yüksektir.',r:1.35}];
Object.assign(K.ILCE, {
 'Ortahisar':[44,7,1],'Arsin':[34,7,2],'Yomra':[42,8,1],'Akçaabat':[40,8,2],
 'Kepez':[48,9,1],'Aksu':[46,9,2],'Döşemealtı':[52,10,2],'Muratpaşa':[84,12,0],'Konyaaltı':[98,14,0],
 'Mamak':[42,11,1],'Sincan':[38,11,1],'Altındağ':[44,11,1],'Pursaklar':[40,12,2],'Keçiören':[50,12,1],'Etimesgut':[54,13,1],'Yenimahalle':[66,14,1],'Gölbaşı':[70,15,2],'Çankaya':[102,17,0],
 'Menemen':[44,13,2],'Buca':[58,13,1],'Karabağlar':[60,13,1],'Gaziemir':[62,14,1],'Çiğli':[64,14,1],'Güzelbahçe':[104,15,2],'Bornova':[78,15,0],'Bayraklı':[86,16,0],'Balçova':[92,16,1],'Narlıdere':[110,17,2],'Karşıyaka':[112,18,1],'Konak':[118,19,0]});
// [istanbul, trabzon, antalya, ankara, izmir] dosyalarını motorun okuduğu tek haritada birleştirir
K.haritaBirlestir = l => { const H = {d:[],m:[],names:[],plots:[],sehir:[]}; l.forEach((h, sh) => { const D = H.d.length, M = H.m.length, N = H.names.length; H.sehir.push({b:h.b,koc:h.koc,r:h.r,N,D,M,dn:h.d.length,mn:h.m.length}); for (const d of h.d) H.d.push({...d, sh}); for (const m of h.m) H.m.push({...m, d:m.d + D}); H.names.push(...h.names); for (const p of h.plots) { const q = [...p]; q[5] += D; q[6] += M; q[7] += N; H.plots.push(q); } }); return H; };
const eski = {tamamla:P.tamamla, ilceAc:P.ilceAc, satisHizi:P.satisHizi, arsaDeger:P.arsaDeger, hesap:P.hesap, tarih:P.tarih};
P.sh = function (d) { return this.H.d[d].sh || 0; };
P.tamamla = function () { eski.tamamla.call(this); this.s.sehir ||= [0]; return this; };
P.ilceGorunur = function (n) { return this.s.sehir ? this.s.sehir.includes(this.sh(this.ilce.indexOf(n))) : true; };
P.ilceAc = function (d) { const k = this.sh(d); if (!this.s.sehir.includes(k)) return `Önce ${SEHIR[k].ad} bölge müdürlüğünü aç.`; return eski.ilceAc.call(this, d); };
P.sehirAc = function (k) { const s = this.s, S = SEHIR[k]; if (!S || !this.H.sehir || !this.H.sehir[k]) return 'Bu şehir henüz yok.'; if (s.sehir.includes(k)) return null; if (s.lv < S.lv) return `Seviye ${S.lv} gerekiyor.`; if (s.para < S.b) return 'Kasada yeterli para yok.'; s.para -= S.b; s.sehir.push(k); const d = this.ilce.findIndex((n,i) => n === S.ilk && this.sh(i) === k); s.acik.push(d); this.ilanDoldur(); this.xpVer(120); this.itibar(5); this.ekle('iyi', `${S.ad} bölge müdürlüğü açıldı`); return null; };
P.satisHizi = function (p) { const v = eski.satisHizi.call(this, p), k = this.sh(this.arsa[p.i].d); if (!k) return v; const ay = Math.floor(Math.floor(this.s.gun)%360/30); return v*(k === 1 ? (ay > 9 || ay < 3 ? .8 : 1) : k === 2 ? (ay > 3 && ay < 9 ? 1.6 : ay > 10 || ay < 2 ? .7 : 1) : k === 3 ? 1/(.4 + .6*this.s.endeks) : k === 4 ? 1.2 : 1); };
P.arsaDeger = function (a) { const v = eski.arsaDeger.call(this, a); return this.sh(a.d) === 1 ? Math.round(v*.85/1e4)*1e4 : v; };
P.hesap = function (a, pl, l) { const h = eski.hesap.call(this, a, pl, l); if (pl.tip === 'ofis' && this.sh(a.d) === 3) { h.birim *= 1.15; h.ciro *= 1.15; } return h; };
K.GOREV.push({ad:'Şehir dışına çık',d:'Şirket ekranındaki Şehirler bölümünden ikinci bir şehir aç.',k:o=>(o.s.sehir||[]).length>1,o:120e6,x:300});
Object.assign(K, {SEHIR});
if (typeof module !== 'undefined') module.exports = K;
})(this);
