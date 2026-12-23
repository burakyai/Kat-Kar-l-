// ŞANTİYE İŞLERİ — dünya yavaşlar, her bina aşama aşama karar ister. avm.js'ten sonra yüklenir, motorun en üstüdür.
// Her aşamada belli bir ilerlemede bir iş kalemi açılır; oyuncu seçene kadar o şantiye durur.
// Proje müdürü varsa 4 gün, yoksa Nuri Usta 12 gün sonra ortadaki seçeneği seçer, oyun kilitlenmez.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./avm.js') : kok.KK, P = K.Oyun.prototype, R = Math.random;
// inşaat aşamaları eskisinden bu kadar uzun sürer
const SURE_K = 1.4;
// b: TL / m² inşaat alanı (endeksle büyür), f: daire fiyatına etki, i: alıcı ilgisi, d: deprem dayanımı, g: ek gün (eksi ise kazandırır),
// r: risk olasılığı, rk: risk gerçekleşirse ne olur {k: kusur, b: ceza TL/m², g: gün, it: itibar}
const S = (ad, n, o) => ({ad, n, ...o});
const IS = [
 {k:'mimar',a:'ruhsat',e:.3,ad:'Mimari proje',n:'Binanın planını kim çizecek?',d:1,s:[
  S('Hazır tip proje','Hızlı ve ucuz, ama sıradan.',{f:-.02,g:-4}), S('Mahallenin mimarı','Düzgün, işini bilen bir büro.',{b:120}), S('Ünlü mimarlık ofisi','Dergilere çıkan bir tasarım, alıcı bayılır.',{b:1700,f:.05,i:.05,g:4})]},
 {k:'imar',a:'ruhsat',e:.75,ad:'Belediye imar onayı',n:'Dosya belediyede sıra bekliyor.',d:1,s:[
  S('Sırada bekle','Para yok, sabır var.',{g:10}), S('İmar takipçisi tut','Evrakı masa masa o gezdirir.',{b:120}), S('Eksik evrakla gönder','Şansın yaver giderse hemen çıkar.',{r:.4,rk:{g:22},rn:'Dosya eksik evrak yüzünden geri döndü'})]},
 {k:'etut',a:'hafriyat',e:.2,ad:'Zemin etüdü',n:'Sondaj ekibi geldi, ne kadar derin baksın?',d:0,s:[
  S('Standart etüt','Yönetmeliğin istediği kadar.',{}), S('Detaylı sondaj','Zemini santim santim tanırsın.',{b:90,d:1,g:2})]},
 {k:'dokum',a:'hafriyat',e:.6,ad:'Hafriyat dökümü',n:'Kamyonlar toprağı nereye döksün?',d:0,s:[
  S('Lisanslı döküm sahası','Uzak ve pahalı ama temiz iş.',{b:90}), S('Yakındaki boş arazi','Bedava. Zabıta görmezse.',{r:.35,rk:{b:420,it:-3},rn:'Kaçak döküme ceza kesildi'})]},
 {k:'beton',a:'temel',e:.3,ad:'Beton sınıfı',n:'Temele hangi beton dökülsün?',d:1,s:[
  S('C25','Ucuz, sınırda.',{b:-140,d:-1}), S('C30','Standart, güvenli.',{}), S('C35, katkılı','Depremde fark yaratır, alıcıya da anlatırsın.',{b:350,d:1,f:.01})]},
 {k:'yalitim',a:'temel',e:.8,ad:'Temel su yalıtımı',n:'Bodruma su girmesin.',d:1,s:[
  S('Tek kat bitüm','Ucuz, yıllar sonra rutubet yapabilir.',{r:.25,rk:{k:1},rn:'Bodrumda rutubet çıktı'}), S('Çift kat membran','Sağlam iş.',{b:120}), S('Membran ve drenaj','Kuru bodrum, kuru otopark.',{b:260,f:.01})]},
 {k:'kalip',a:'kaba',e:.2,ad:'Kalıp sistemi',n:'Katlar hangi kalıpla dökülsün?',d:1,s:[
  S('Ahşap kalıp','Ucuz, ama her kat yavaş.',{g:9}), S('Çelik tünel kalıp','Kiralık, hızlı.',{b:260})]},
 {k:'numune',a:'kaba',e:.55,ad:'Beton dökümü denetimi',n:'Mikser geldi, numune alınsın mı?',d:0,s:[
  S('Numune al, laboratuvara yolla','İki gün bekler, içi rahat olur.',{b:40,g:2,d:1}), S('Dökmeye devam','Zaman kazanırsın.',{r:.18,rk:{k:1},rn:'Bir katın betonu düşük dayanım çıktı'})]},
 {k:'cephe',a:'kaba',e:.9,ad:'Cephe',n:'Bina dışarıdan nasıl görünecek?',d:1,s:[
  S('Sıva ve boya','Klasik.',{}), S('Mantolama ve taş detay','Sıcak tutar, şık durur.',{b:1000,f:.03}), S('Kompozit ve cam cephe','Sokağın en gösterişli binası.',{b:2200,f:.06,i:.05,g:3})]},
 {k:'dograma',a:'ince',e:.2,ad:'Pencere doğraması',n:'Pencereler ne olsun?',d:0,s:[
  S('PVC, çift cam','Herkesin taktığı.',{}), S('Isı yalıtımlı alüminyum','İnce kasa, geniş cam.',{b:700,f:.02})]},
 {k:'mutfak',a:'ince',e:.45,ad:'Mutfak',n:'Alıcının ilk baktığı yer.',d:1,s:[
  S('Hazır modül','Sade ve işlevli.',{}), S('Lake dolap, granit tezgâh','Göz doldurur.',{b:1000,f:.03}), S('Ankastre setli İtalyan mutfak','Ev sahibinin gururu.',{b:2300,f:.06,i:.04})]},
 {k:'banyo',a:'ince',e:.7,ad:'Banyo ve zemin',n:'Zemin kaplaması ve vitrifiye.',d:1,s:[
  S('Seramik','Temiz, kolay.',{}), S('Parke ve gömme vitrifiye','Sıcak bir ev.',{b:700,f:.02}), S('Doğal taş ve akıllı ev','Işık, perde, ısıtma telefondan.',{b:1900,f:.05,i:.05})]},
 {k:'denetim',a:'iskan',e:.4,ad:'Yapı denetim son kontrolü',n:'Denetçi eksik listesi çıkardı.',d:0,s:[
  S('Eksikleri gider','Birkaç gün ve biraz para.',{b:150,g:4,kd:1}), S('Eksikle teslim et','Alıcı fark ederse ağzına alır.',{r:.4,rk:{k:1,it:-2},rn:'Alıcılar eksikleri fark etti'})]}];
const ISK = Object.fromEntries(IS.map(x => [x.k, x]));
const eski = {sure:P.sure, adim:P.adim, gunluk:P.gunluk, zayif:P.zayif, tamamla:P.tamamla};

P.sure = function (k, alan, kat) { return eski.sure.call(this, k, alan, kat)*SURE_K; };
P.zayif = function (p) { return Math.max(0, eski.zayif.call(this, p) - (p.daya || 0)*.3); };
P.isler = function (p) { return IS.filter(x => p.as.includes(x.a)); };
P.isBedel = function (p, x, j) { return Math.round((x.s[j].b || 0)*p.alan*this.s.endeks/1e3)*1e3; };
// bekleyen iş: içinde bulunduğun aşamada eşiği geçilmiş, kararı verilmemiş ilk kalem
P.isBekleyen = function (p) { if (!p || !p.as) return null; const k = this.asama(p); if (k === 'bitti') return null; p.kar ||= {}; this.isGecmis(p);
 return IS.find(x => x.a === k && p.p >= x.e - 1e-9 && p.kar[x.k] == null) || null; };
// atlanan aşamaların (bilet, reklam, hızlandırma) kalemleri sessizce ortadaki seçenekle kapanır, para alınmaz
P.isGecmis = function (p) { p.kar ||= {}; for (const x of IS) { const j = p.as.indexOf(x.a); if (j >= 0 && j < p.ai && p.kar[x.k] == null) p.kar[x.k] = x.d; } };
P.isSec = function (i, kk, j, kim, sessiz) { const s = this.s, p = s.proje[i]; if (!p) return 'Şantiye bulunamadı.'; const x = ISK[kk]; if (!x || !x.s[j]) return 'Seçenek bulunamadı.'; p.kar ||= {}; if (p.kar[kk] != null) return 'Bu karar zaten verildi.';
 const b = this.isBedel(p, x, j); if (b > 0 && s.para < b && !kim) return `Kasada ${this.tl(b)} yok.`; const o = x.s[j]; s.para -= b; if (b > 0) p.harcanan += b; else p.harcanan = Math.max(0, p.harcanan + b);
 p.kar[kk] = j; if (o.f) { p.birim *= 1 + o.f; if (p.dk) p.avmF = (p.avmF || 1)*(1 + o.f); } if (o.i) p.ilgi = Math.max(.05, p.ilgi + o.i); if (o.d) p.daya = (p.daya || 0) + o.d; if (o.kd) p.kusur = Math.max(0, (p.kusur || 0) - o.kd);
 if (o.g > 0) p.dur = Math.max(p.dur || 0, s.gun) + o.g; else if (o.g < 0) p.p = Math.min(.999, p.p + -o.g/this.sure(x.a, p.alan, p.kat));
 if (o.r && R() < o.r) { const rk = o.rk, a = this.arsa[i]; if (rk.k) p.kusur = (p.kusur || 0) + rk.k; if (rk.g) p.dur = Math.max(p.dur || 0, s.gun) + rk.g; if (rk.it) this.itibar(rk.it); if (rk.b) { const c = Math.round(rk.b*p.alan*s.endeks/1e3)*1e3; s.para -= c; p.harcanan += c; }
  this.ekle('kotu', `${a.mah}: ${o.rn}`, {i:+i}); }
 s.say.isKarar = (s.say.isKarar || 0) + 1; if (sessiz) return null; if (kim) this.ekle('bilgi', `${this.arsa[i].mah}: ${kim}, ${x.ad.toLowerCase()} için “${o.ad}” dedi`, {i:+i}); else this.xpVer(2); return null; };
const eskiDD = P.dukkanDeger, eskiKB = P.kiraBirim;
if (eskiDD) { P.dukkanDeger = function (p, j) { return Math.round(eskiDD.call(this, p, j)*(p.avmF || 1)/1e4)*1e4; }; P.kiraBirim = function (p) { return eskiKB.call(this, p)*(p.avmF || 1); }; }
// fiyat etkisinin bu binada kalan satılık/kiralık değere yansıması
P.isKazanc = function (p, f) { if (p.dk) return f*this.ticariM2(this.arsa[p.i])*this.s.endeks*p.gla*(1 - (p.payO || 0)) + (p.n ? f*p.birim*this.s.endeks*Math.max(0, p.benim - p.satilan - p.kira) : 0); return f*p.birim*this.s.endeks*Math.max(0, p.benim - p.satilan - p.kira); };
P.isVekilGun = function () { return this.s.kadro && this.s.kadro.proje ? 4 : 12; };

// motorun adımı bekleyen şantiyeye para ve malzeme harcamasın diye proje geçici olarak durdurulur
P.adim = function (dt) { const s = this.s, bek = [];
 for (const i in s.proje) { const p = s.proje[i]; const x = this.isBekleyen(p); if (x) { if (p.kb == null) { p.kb = s.gun; this.ekle('bilgi', `${this.arsa[i].mah}: ${x.ad.toLowerCase()} için kararını bekliyor`, {i:+i}); } bek.push([p, p.dur]); p.dur = Math.max(p.dur || 0, s.gun + dt + 1); } else p.kb = null; }
 eski.adim.call(this, dt);
 for (const [p, d] of bek) { p.dur = d; p.bekle = 'karar'; } };

P.gunluk = function (g) { eski.gunluk.call(this, g); const s = this.s, v = this.isVekilGun();
 for (const i in s.proje) { const p = s.proje[i], x = this.isBekleyen(p); if (!x || p.kb == null || s.gun - p.kb < v) continue;
  this.isSec(+i, x.k, x.d, s.kadro && s.kadro.proje ? 'Proje müdürün' : 'Nuri Usta'); p.kb = null; } };
P.tamamla = function () { eski.tamamla.call(this); for (const p of Object.values(this.s.proje)) { p.kar ||= {}; this.isGecmis(p); } return this; };
P.isOzet = function (p) { const k = p.kar || {}, l = this.isler(p).filter(x => k[x.k] != null); return {verilen:l.length, toplam:this.isler(p).length, fiyat:l.reduce((t, x) => t*(1 + (x.s[k[x.k]].f || 0)), 1) - 1}; };

// BİLETLE BİTİRME: kalan kararlar en doğru seçenekle verilir.
// "En doğru" = bu binada beklenen net katkısı en yüksek olan: fiyat etkisinin kalan dairelere yansıması
// + ilgi, dayanım ve kusur giderme değeri − bedel − riskin beklenen zararı. Süre etkisi sayılmaz, bina zaten anında biter.
P.isDeger = function (p, x, j) { const o = x.s[j], V = Math.max(1, p.birim*this.s.endeks*Math.max(1, p.benim || p.alan/100)), b = this.isBedel(p, x, j);
 let v = this.isKazanc(p, o.f || 0) - b + (o.i || 0)*.2*V + (o.d || 0)*.015*V + (o.kd || 0)*.03*V;
 if (o.r) { const rk = o.rk || {}; v -= o.r*((rk.b ? rk.b*p.alan*this.s.endeks : 0) + (rk.k || 0)*.03*V + Math.abs(rk.it || 0)*.005*V); }
 return v; };
// eşitlikte güvenli olan (risksiz, dayanımı yüksek) seçilir
P.isEnIyi = function (p, x) { let en = 0, ev = -Infinity; x.s.forEach((o, j) => { const v = this.isDeger(p, x, j) + (o.r ? -1 : 0) + (o.d || 0); if (v > ev + 1e-6) { ev = v; en = j; } }); return en; };
// henüz verilmemiş bütün kararlar (bekleyen dahil), sırasıyla
P.isKalan = function (p) { p.kar ||= {}; return IS.filter(x => p.as.includes(x.a) && p.kar[x.k] == null && p.as.indexOf(x.a) >= p.ai); };
P.biletPlan = function (p) { return this.isKalan(p).map(x => { const j = this.isEnIyi(p, x); return {x, j, b:this.isBedel(p, x, j)}; }); };
P.biletMasraf = function (p) { return this.kalanMasraf(p) + this.biletPlan(p).reduce((t, y) => t + Math.max(0, y.b), 0); };
const eskiBilet = P.biletKullan;
P.biletKullan = function (c, i) { const s = this.s, p = s.proje[i]; if (!p || this.asama(p) === 'bitti') return 'Bu inşaat zaten bitti.';
 const b = this.biletBedeli(p); if (c.bilet < b) return 'Yeterli biletin yok.'; const m = this.biletMasraf(p); if (s.para < m) return `Kalan iş ve kararlar için kasada ${this.tl(m)} olmalı.`;
 const plan = this.biletPlan(p), n0 = s.say.isKarar || 0;
 for (const y of plan) this.isSec(+i, y.x.k, y.j, 'Bilet', true);
 s.say.isKarar = n0; // otomatik kararlar "kendin ver" görevine sayılmaz
 p.kb = null; p.dur = 0; p.bekle = null;
 const e = eskiBilet.call(this, c, i); if (e) return e; this.isGecmis(p);
 if (plan.length) this.ekle('iyi', `${this.arsa[i].mah}: ${plan.length} şantiye kararı en doğru seçenekle verildi`, {i:+i});
 return null; };
// bitmiş binada verilmemiş karar kalmasın (eski kayıtlar ve hızlandırmalar)
const eskiBitir = P.bitir; P.bitir = function (p) { eskiBitir.call(this, p); p.kar ||= {}; for (const x of IS) if (p.as.includes(x.a) && p.kar[x.k] == null) p.kar[x.k] = x.d; };

// görevler
K.GOREV.push(
 {ad:'Şantiyede söz sahibi ol',d:'Şantiye ekranında açılan 25 iş kararını kendin ver.',k:o=>(o.s.say.isKarar||0)>=25,v:o=>[o.s.say.isKarar||0,25],o:30e6,x:120},
 {ad:'Lüks dokunuş',d:'Bir binada cephe, mutfak ve banyoda en pahalı seçeneği seç.',k:o=>Object.values(o.s.proje).some(p=>p.kar&&p.kar.cephe===2&&p.kar.mutfak===2&&p.kar.banyo===2),o:60e6,x:200},
 {ad:'Deprem dostu',d:'Detaylı sondaj, C35 beton ve beton numunesiyle bir bina bitir.',k:o=>Object.values(o.s.proje).some(p=>o.asama(p)==='bitti'&&p.kar&&p.kar.etut===1&&p.kar.beton===2&&p.kar.numune===0),o:50e6,x:200});

Object.assign(K, {IS, ISK, SURE_K});
if (typeof module !== 'undefined') module.exports = K;
})(this);
