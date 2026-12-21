// AVM PAKETİ — dört AVM tipi (rezidanslısı dahil), dükkân planı, markalara kiralama ve satış, güvenlik firmaları
// ve büyük projelerde malzeme ihalesi. olay.js'ten sonra yüklenir, motorun en üstüne eklenir.
// Markalar, güvenlik firmaları ve tedarikçiler uydurmadır; gerçek bir firmayla ilgisi yoktur.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./olay.js') : kok.KK, P = K.Oyun.prototype;
const sik = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.random;
const rnd = s => { let t = (s + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ——— tipler: kk dükkân katı, pay kiralanabilir alan oranı, avm o alanın AVM'ye giden kısmı (gerisi rezidans)
const AVM = {
 avm_k:{ad:'Mahalle AVM',lv:7,kat:3,min:2500,f:1,e:1.05,n:'İki katlı, market ve yemek katlı',avm:1,kk:2,pay:.64,orani:1,capa:['market'],mx:3800},
 avm_s:{ad:'Şehir AVM',lv:10,kat:4,min:4500,f:1,e:1.2,n:'Sinemalı, üç katlı alışveriş merkezi',avm:1,kk:3,pay:.62,orani:1,capa:['market','sinema','moda'],mx:7500},
 avm_r:{ad:'AVM + Rezidans',lv:12,kat:30,min:3500,f:1.38,e:1.45,n:'AVM podyumu, üstünde rezidans kuleleri',avm:1,kk:3,pay:.6,orani:.42,capa:['market','sinema'],mx:7000},
 avm_d:{ad:'Dev AVM',lv:14,kat:5,min:8000,f:1,e:1.55,n:'Dört kat, cam kubbe, bütün çapa mağazalar',avm:1,kk:4,pay:.6,orani:1,capa:['market','sinema','moda','elektronik'],mx:11500}};
Object.assign(K.TIP, AVM);

// ——— markalar: k kategori, q prestij (1-3), a uygun dükkân m² aralığı, c renk, cp çapa mağaza
const KAT = {yemek:'Yemek',kafe:'Kafe ve tatlı',giyim:'Giyim',casual:'Günlük giyim',ayakkabi:'Ayakkabı',canta:'Çanta ve deri',spor:'Spor',elektronik:'Elektronik',kozmetik:'Kozmetik',cocuk:'Çocuk ve oyuncak',taki:'Takı',hizmet:'Esnaf ve hizmet',market:'Market',sinema:'Sinema',moda:'Büyük mağaza'};
const M = (k, ad, kat, q, a, c, cp) => ({k, ad, kat, q, a, c, cp:cp || 0});
const MARKA = [
 M('kozde','Közde Usta','yemek',2,[40,140],'#B8401F'), M('pidemiz','Pidemiz','yemek',1,[40,120],'#C77C1E'), M('burgerhan','Burgerhan','yemek',2,[50,160],'#D9442B'), M('nene','Nene Mantı','yemek',2,[40,120],'#9C5B2E'),
 M('tavuk','Tavuk Ateşi','yemek',1,[40,130],'#E0772A'), M('wok','Lezzet Wok','yemek',2,[40,130],'#B3262B'), M('pizza','Pizza Tava','yemek',1,[50,150],'#2E7D32'), M('simit','Simit Sokağı','yemek',1,[30,100],'#A8662B'),
 M('fincan','Fincan Kahve','kafe',2,[60,180],'#5B3A29'), M('karamel','Karamel Pastane','kafe',2,[60,200],'#C98A4B'), M('kutup','Kutup Dondurma','kafe',1,[30,100],'#2F8FCF'),
 M('dantel','Dantel Moda','giyim',2,[120,420],'#B0306A'), M('zarif','Zarif Butik','giyim',3,[80,260],'#2B2B2B'), M('kentli','Kentli Giyim','giyim',2,[150,500],'#1F4E8C'), M('lale','Lale Moda','giyim',1,[100,360],'#C2185B'),
 M('beyefendi','Beyefendi Takım','giyim',3,[100,320],'#1B2A41'), M('nehir','Nehir Denim','giyim',2,[100,300],'#2C5D9E'),
 M('pamuk','Sokak Pamuk','casual',1,[100,350],'#6A8E3A'), M('ruzgar','Rüzgar Casual','casual',2,[120,380],'#0F8F8A'), M('kampus','Kampüs','casual',1,[80,260],'#E5A823'),
 M('adim','Adım Ayakkabı','ayakkabi',1,[80,260],'#6D4C41'), M('taban','Taban Sokak','ayakkabi',2,[80,240],'#37474F'), M('topuk','Topuk','ayakkabi',3,[60,180],'#8E244D'), M('patika','Patika Bot','ayakkabi',2,[80,220],'#556B2F'),
 M('huma','Çantacı Hüma','canta',2,[50,160],'#7B4B94'), M('deri','Deri Ustası','canta',3,[50,180],'#7A4A21'),
 M('atak','Atak Spor','spor',2,[150,520],'#D32F2F'), M('ritim','Ritim Sport','spor',2,[120,420],'#1565C0'), M('zirve','Zirve Outdoor','spor',3,[150,480],'#2E7D5B'), M('maraton','Maraton','spor',1,[100,360],'#F57C00'),
 M('sarj','Şarj Noktası','elektronik',1,[30,120],'#00838F'), M('parfum','Parfüm Atölyesi','kozmetik',3,[50,160],'#6A1B9A'), M('gul','Gül Kozmetik','kozmetik',2,[60,220],'#D81B60'),
 M('minik','Minik Adım','cocuk',2,[80,260],'#43A047'), M('ada','Oyuncak Adası','cocuk',1,[120,420],'#FBC02D'), M('pirlanta','Pırlanta Köşesi','taki',3,[30,120],'#B8860B'),
 // markasız esnaf: logosu yok, kirası düşük ama her AVM'de aranır
 M('eczane','Eczane','hizmet',1,[50,200],'#2E7D32'), M('kuafor','Kuaför','hizmet',1,[50,180],'#8E24AA'), M('optik','Optik','hizmet',1,[40,160],'#455A64'), M('kuru','Kuru Temizleme','hizmet',1,[40,140],'#0277BD'),
 M('doviz','Döviz Bürosu','hizmet',1,[30,120],'#827717'), M('tamir','Telefon Tamiri','hizmet',1,[30,120],'#546E7A'), M('kirtasiye','Kırtasiye','hizmet',1,[60,260],'#EF6C00'), M('cicek','Çiçekçi','hizmet',1,[30,120],'#C2185B'),
 M('voltaj','Voltaj Elektronik','elektronik',2,[700,2600],'#1E88E5','elektronik'), M('bereket','Bereket Market','market',1,[600,3200],'#2E7D32','market'),
 M('yildiz','Yıldız Sinemaları','sinema',2,[900,3400],'#283593','sinema'), M('carsi','Moda Çarşısı','moda',2,[800,3000],'#AD1457','moda')];
const MK = Object.fromEntries(MARKA.map(m => [m.k, m]));
// güvenlik firmaları: q kalite, f aylık TL / kiralanabilir m²
const GUV = [{k:'kalkan',ad:'Kalkan Güvenlik',q:.5,f:16,n:'En ucuzu. Gece vardiyası zayıf.'},{k:'nobet',ad:'Nöbet Koruma',q:.68,f:24,n:'Kamera odası var, devriye düzenli.'},
 {k:'demirkapi',ad:'Demir Kapı Güvenlik',q:.84,f:34,n:'Eğitimli kadro, hızlı müdahale.'},{k:'sahingoz',ad:'Şahin Göz Güvenlik',q:.96,f:48,n:'En pahalısı. Olay neredeyse hiç olmaz.'}];
// malzeme tedarikçileri: ind indirim aralığı, g teslim güveni, kq kalite
const TED = [{k:'celikhan',ad:'Çelikhan Demir',ind:[.12,.18],g:[.6,.75],kq:[.55,.75]},{k:'kayaoglu',ad:'Kayaoğlu Çimento',ind:[.08,.13],g:[.75,.88],kq:[.7,.88]},
 {k:'toprak',ad:'Toprak Tuğla',ind:[.1,.15],g:[.68,.82],kq:[.62,.8]},{k:'ustayapi',ad:'Usta Yapı Malzeme',ind:[.04,.08],g:[.9,.98],kq:[.88,.98]}];

const avmMi = p => !!(p && K.TIP[p.tip] && K.TIP[p.tip].avm);
const benimD = p => (p.dk || []).filter(d => d.d === 0 || d.d === 1);
const bittiMi = (o, p) => o.asama(p) === 'bitti';
const eski = {hesap:P.hesap, basla:P.basla, gunluk:P.gunluk, tamamla:P.tamamla, sirketDeger:P.sirketDeger, bitir:P.bitir};

// ——— proje hesabı: AVM'de daire yerine dükkân, rezidanslıda ikisi birden
// AVM arsanın en fazla mx m²'sine oturur, kalanı açık otopark ve meydandır
P.hesap = function (a, pl, ilan) { const T = K.TIP[pl.tip]; if (!T || !T.avm) return eski.hesap.call(this, a, pl, ilan); const h = eski.hesap.call(this, a.m2 > T.mx ? {...a, m2:T.mx} : a, pl, ilan);
 const ka = Math.round(h.alan*T.orani), gla = Math.round(ka*T.pay/10)*10, dk = this.dukkanUret(a.i, pl.tip, gla, 0).length, pay = ilan && ilan.t !== 'sat' ? ilan.pay/100 : 0;
 const tm = this.ticariM2(a), kiraAy = gla*tm*.0058, deger = gla*tm*(1 - pay);
 let n = 0, sahipN = 0, benim = 0; if (T.orani < 1) { n = Math.max(2, Math.floor((h.alan - ka)*.88/K.KARMA[pl.karma].m)); sahipN = Math.round(n*pay); benim = n - sahipN; }
 const kat = T.orani < 1 ? h.kat : T.kk;
 return {...h, n, sahipN, benim, kat, gla, dk, kiraAy, deger, ciro:h.birim*benim*this.s.endeks + deger*this.s.endeks}; };
// ticari m² değeri: konut m²'sinin bir buçuk katı, endeksle oynar
P.ticariM2 = function (a) { return this.m2Fiyat(a)*1.45; };
// dükkân planı her arsa ve tip için aynı çıkar; t: c çapa, y yemek katı, n normal; d: 0 boş, 1 kirada, 2 satıldı, 3 arsa sahibinin
P.dukkanUret = function (i, tip, gla) { const T = K.TIP[tip], F = T.kk, l = [], kat = gla/F; let z = i*131 + tip.length*17; const r = () => rnd(z++);
 const cpa = T.capa.filter(c => c !== 'sinema' || gla > 3500), oran = {market:.12, sinema:.1, moda:.08, elektronik:.06};
 for (let k = 0; k < F; k++) { let kal = kat; const ust = k === F - 1 && F > 1;
  for (const c of cpa) { const yer = c === 'market' ? 0 : c === 'sinema' ? F - 1 : c === 'moda' ? Math.min(1, F - 1) : Math.min(2, F - 1); if (yer !== k) continue; const a = Math.round(sik(gla*oran[c], 600, 3200)/10)*10; l.push({k, a, t:'c', cp:c, d:0}); kal -= a; }
  if (ust) { const n = Math.max(4, Math.min(10, Math.round(kat/260))); for (let j = 0; j < n; j++) { const a = 40 + Math.round(r()*8)*10; l.push({k, a, t:'y', d:0}); kal -= a; } kal -= Math.min(kal*.25, 400); }
  const boy = [70, 90, 110, 130, 160, 190, 230, 280, 340, 420], bk = sik(Math.sqrt(gla/7000), 1, 1.7); while (kal > 70) { let a = Math.round(boy[Math.floor(r()*boy.length)]*bk/10)*10; if (a > kal) a = Math.max(60, Math.round(kal/10)*10); l.push({k, a, t:'n', d:0}); kal -= a; } }
 return l; };

P.basla = function (i, pl) { const T = K.TIP[pl.tip], l = this.s.ilan[i]; if (T && T.avm && !this.avmIzin) return 'AVM yapmak için AVM paketi gerekir.';
 const pay = l && l.t === 'anlasma' ? (l.pay || 0)/100 : 0, e = eski.basla.call(this, i, pl); if (e || !T || !T.avm) return e;
 const p = this.s.proje[i], h = this.hesap(this.arsa[i], pl, pay ? {t:p.kok, pay:pay*100} : null);
 Object.assign(p, {gla:h.gla, dk:this.dukkanUret(i, pl.tip, h.gla), pop:35, guv:null, tk:{}, avmGelir:0, payO:pay});
 // kat karşılığında arsa sahibinin payı kadar normal dükkân onun olur, katlara yayılır
 if (pay > 0) { const nr = p.dk.map((d, j) => j).filter(j => p.dk[j].t !== 'c'), n = Math.round(nr.length*pay); for (let x = 0; x < n; x++) p.dk[nr[Math.floor(x*nr.length/n)]].d = 3; }
 return null; };

// ——— AVM durumu
P.avmDoluluk = function (p) { const l = p.dk.filter(d => d.d !== 3); if (!l.length) return 0; const top = l.reduce((t, d) => t + d.a, 0), dolu = l.filter(d => d.d === 1 || (d.d === 2 && d.m)).reduce((t, d) => t + d.a, 0); return dolu/top; };
P.avmKiraAy = function (p) { return p.dk.filter(d => d.d === 1).reduce((t, d) => t + d.r, 0); };
P.avmGiderAy = function (p) { const e = this.s.endeks, g = p.guv != null ? GUV[p.guv].f*p.gla*e : 0, bos = p.dk.filter(d => d.d === 0).reduce((t, d) => t + d.a, 0)*42*e; return Math.round(g + bos + p.gla*14*e); };
P.avmZiyaret = function (p) { return Math.round(p.gla*(p.pop || 0)*.09); };
P.avmCesit = function (p) { return new Set(p.dk.filter(d => d.m).map(d => MK[d.m].kat)).size; };
P.avmHedefPop = function (p) { const a = this.arsa[p.i], dol = this.avmDoluluk(p), cap = p.dk.filter(d => d.t === 'c'), capD = cap.length ? cap.filter(d => d.m).length/cap.length : 1;
 const g = p.guv != null ? GUV[p.guv].q*12 : -14, q = p.dk.filter(d => d.m).reduce((t, d) => t + MK[d.m].q, 0)/Math.max(1, p.dk.filter(d => d.m).length);
 return sik(18 + dol*38 + Math.min(1, this.avmCesit(p)/10)*14 + capD*10 + g + this.sinif(a)*3 + (q - 1.5)*4 - (p.hasar ? 25 : 0) - (p.kusur || 0)*3, 0, 100); };
P.dukkanAd = function (p, j) { const d = p.dk[j], no = p.dk.slice(0, j + 1).filter(x => x.k === d.k).length; return `${['Z', 'A', 'B', 'C', 'D'][d.k]}-${String(no).padStart(2, '0')}`; };
P.dukkanDeger = function (p, j) { const d = p.dk[j], a = this.arsa[p.i]; return Math.round(d.a*this.ticariM2(a)*this.s.endeks*(.82 + (p.pop || 0)/250)*(d.t === 'c' ? .85 : d.t === 'y' ? 1.15 : 1)*(d.d === 1 ? 1.12 : 1)/1e4)*1e4; };
P.kiraBirim = function (p) { return this.ticariM2(this.arsa[p.i])*this.s.endeks*.0058; };

// ——— marka teklifleri: boş dükkân başına 2-4 teklif, 20 günde bir yenilenir
P.dukkanTeklif = function (i, j) { const s = this.s, p = s.proje[i]; if (!p || !p.dk || !p.dk[j]) return []; const d = p.dk[j]; if (d.d !== 0) return [];
 const t = p.tk[j]; if (t && t.g > s.gun) return t.l.filter(x => !p.dk.some(y => y.m === x.m && (y.d === 1 || y.d === 2)));
 const var_ = new Set(p.dk.filter(y => y.m && (y.d === 1 || y.d === 2)).map(y => y.m)), a = this.arsa[p.i], ust = 1 + this.sinif(a)*.6 + (p.pop || 0)/45;
 let l = MARKA.filter(m => !var_.has(m.k) && (d.t === 'c' ? m.cp === d.cp : d.t === 'y' ? (m.kat === 'yemek' || m.kat === 'kafe') : !m.cp && m.kat !== 'yemek' && d.a >= m.a[0]*.8 && d.a <= m.a[1]*1.25) && m.q <= ust + .5);
 l = l.sort(() => R() - .5).slice(0, d.t === 'c' ? 1 + (R() < .5 ? 1 : 0) : 2 + Math.floor(R()*3));
 const b = this.kiraBirim(p)*d.a*(d.t === 'c' ? .62 : d.t === 'y' ? 1.25 : 1)*(.7 + (p.pop || 0)/170);
 const tl = l.map(m => ({m:m.k, r:Math.round(b*(.82 + m.q*.07 + R()*.22)/500)*500, g:[720, 1080, 1440][Math.floor(R()*3)] + (d.t === 'c' ? 720 : 0)})).sort((x, y) => y.r - x.r);
 p.tk[j] = {g:s.gun + 20, l:tl}; return tl; };
P.dukkanKirala = function (i, j, m) { const s = this.s, p = s.proje[i]; if (!p || !p.dk) return 'AVM bulunamadı.'; if (!bittiMi(this, p)) return 'AVM henüz açılmadı.'; if (p.hasar) return 'Hasarlı AVM onarılmadan kiralanamaz.';
 const d = p.dk[j]; if (!d || d.d !== 0) return 'Bu dükkân boş değil.'; const t = this.dukkanTeklif(i, j).find(x => x.m === m); if (!t) return 'Bu teklif artık geçerli değil.';
 Object.assign(d, {d:1, m, r:t.r, b:s.gun + t.g, bas:s.gun}); delete p.tk[j]; s.say.dukkanKira = (s.say.dukkanKira || 0) + 1; this.xpVer(3); return null; };
P.avmDoldur = function (i) { const p = this.s.proje[i]; let n = 0; if (!p || !p.dk) return 0; for (let j = 0; j < p.dk.length; j++) if (p.dk[j].d === 0) { const t = this.dukkanTeklif(i, j)[0]; if (t && !this.dukkanKirala(i, j, t.m)) n++; } return n; };
P.dukkanSat = function (i, j) { const s = this.s, p = s.proje[i]; if (!p || !p.dk) return 'AVM bulunamadı.'; if (!bittiMi(this, p)) return 'AVM henüz açılmadı.'; if (p.hasar) return 'Hasarlı AVM onarılmadan satılamaz.'; const d = p.dk[j]; if (!d || (d.d !== 0 && d.d !== 1)) return 'Bu dükkânı satamazsın.';
 const f = this.dukkanDeger(p, j); d.d = 2; d.sf = f; s.para += f; p.gelir += f; s.ist.ciro += f; s.say.dukkanSat = (s.say.dukkanSat || 0) + 1; delete p.tk[j]; this.xpVer(4); return null; };
P.tahliye = function (i, j) { const s = this.s, p = s.proje[i], d = p && p.dk && p.dk[j]; if (!d || d.d !== 1) return 'Bu dükkânda kiracın yok.'; const b = this.tahliyeBedel(p, j); if (s.para < b) return 'Kasada yeterli para yok.'; s.para -= b; p.harcanan += b; const m = MK[d.m].ad; Object.assign(d, {d:0, m:null, r:0, b:0}); delete p.tk[j]; this.ekle('bilgi', `${m} tazminatını alıp dükkânı boşalttı`); return null; };
P.tahliyeBedel = function (p, j) { return p.dk[j].r*3; };
P.guvAnlas = function (i, f) { const p = this.s.proje[i]; if (!p || !p.dk) return 'AVM bulunamadı.'; if (f == null) { if (p.guv == null) return 'Zaten güvenlik firman yok.'; p.guv = null; this.ekle('kotu', 'AVM güvenliksiz kaldı'); return null; } if (!GUV[f]) return 'Firma bulunamadı.'; p.guv = f; this.ekle('iyi', `${GUV[f].ad} ile anlaştın`); return null; };

// ——— malzeme ihalesi: büyük projelerde tedarikçilerden teklif al, malzeme depoya uğramadan şantiyeye gelir
P.mihaleUygun = function (p) { if (!p || p.ted || p.mi) return false; const as = this.asama(p); return (p.alan >= 15000 || avmMi(p)) && ['yikim', 'ruhsat', 'hafriyat', 'temel', 'kaba'].includes(as); };
P.mihaleAc = function (i) { const s = this.s, p = s.proje[i]; if (!p) return 'Şantiye bulunamadı.'; if (!this.mihaleUygun(p)) return p.ted ? 'Zaten bir tedarikçin var.' : p.mi ? 'İhale zaten açık.' : 'Malzeme ihalesi 15.000 m² üstü projelerde ve AVM’lerde, kaba inşaat bitmeden açılır.'; p.mi = {g:s.gun + 5, l:null}; s.say.mihale = (s.say.mihale || 0) + 1; this.ekle('bilgi', `${this.arsa[i].mah}: malzeme ihalesi açıldı, teklifler 5 gün içinde`); return null; };
P.mihaleTeklif = function (p) { const u = (a) => a[0] + R()*(a[1] - a[0]), l = [...TED].sort(() => R() - .5).slice(0, 3 + (R() < .5 ? 1 : 0)); return l.map(t => ({f:TED.indexOf(t), ind:+u(t.ind).toFixed(3), g:+u(t.g).toFixed(2), kq:+u(t.kq).toFixed(2)})).sort((a, b) => b.ind - a.ind); };
P.mihaleSec = function (i, j) { const p = this.s.proje[i]; if (!p || !p.mi || !p.mi.l) return 'Teklifler henüz gelmedi.'; const t = p.mi.l[j]; if (!t) return 'Teklif bulunamadı.'; p.ted = t; p.mi = null; this.ekle('iyi', `${TED[t.f].ad} ile malzeme anlaşması: %${Math.round(t.ind*100)} indirim`); return null; };
P.mihaleIptal = function (i) { const p = this.s.proje[i]; if (!p) return 'Şantiye bulunamadı.'; if (!p.ted && !p.mi) return 'İptal edilecek ihale yok.'; p.ted = null; p.mi = null; return null; };

// ——— zaman: kira, gider, popülerlik, sözleşme bitişi, hırsızlık, tedarikçi gecikmesi
P.gunluk = function (g) { eski.gunluk.call(this, g); const s = this.s;
 for (const i in s.proje) { const p = s.proje[i];
  if (p.mi && !p.mi.l && s.gun >= p.mi.g) { p.mi.l = this.mihaleTeklif(p); this.ekle('bilgi', `${this.arsa[i].mah}: ${p.mi.l.length} tedarikçi teklif verdi`, {i:+i}); }
  if (p.ted && !bittiMi(this, p)) { const as = this.asama(p); if (['temel', 'kaba', 'ince'].includes(as)) {
   if (R() < (1 - p.ted.g)*.05 && !(p.dur > s.gun)) { p.dur = s.gun + 2 + Math.floor(R()*4); this.ekle('kotu', `${TED[p.ted.f].ad} teslimatı gecikti, ${this.arsa[i].mah} bekliyor`, {i:+i}); }
   if (R() < (1 - p.ted.kq)*.012) { p.kusur = (p.kusur || 0) + 1; this.ekle('kotu', `${this.arsa[i].mah}: ${TED[p.ted.f].ad} kalitesiz malzeme getirdi`, {i:+i}); } } }
  if (!p.dk || !bittiMi(this, p)) continue;
  const net = (p.hasar ? 0 : this.avmKiraAy(p)) - this.avmGiderAy(p); s.para += net/30; p.avmGelir = (p.avmGelir || 0) + net/30; if (net > 0) p.gelir += net/30; else p.harcanan -= net/30;
  p.pop = sik((p.pop || 0) + (this.avmHedefPop(p) - (p.pop || 0))*.06, 0, 100);
  for (let j = 0; j < p.dk.length; j++) { const d = p.dk[j]; if (d.d !== 1 || d.b > s.gun) continue; const m = MK[d.m];
   if (R() < .3 + p.pop/140) { d.r = Math.round(d.r*(1.06 + R()*.12)/500)*500; d.b = s.gun + 720 + Math.floor(R()*3)*360; this.ekle('iyi', `${m.ad} sözleşmesini yeniledi`, {i:+i}); }
   else { Object.assign(d, {d:0, m:null, r:0, b:0}); this.ekle('kotu', `${m.ad} AVM’den ayrıldı, dükkân boşaldı`, {i:+i}); } }
  const kd = p.dk.filter(d => d.d === 1); if (kd.length && R() < .006*(p.guv == null ? 1 : 1 - GUV[p.guv].q)*Math.min(3, kd.length/15)) { const d = kd[Math.floor(R()*kd.length)], m = MK[d.m]; p.pop = Math.max(0, p.pop - 6);
   if (R() < .25) { Object.assign(d, {d:0, m:null, r:0, b:0}); this.ekle('kotu', `${m.ad} hırsızlıktan sonra AVM’yi terk etti`, {i:+i}); } else this.ekle('kotu', `${m.ad} mağazasına gece hırsız girdi${p.guv == null ? '. Güvenlik firman yok' : ''}`, {i:+i}); } } };
P.bitir = function (p) { eski.bitir.call(this, p); if (p.dk) { p.pop = Math.max(p.pop || 0, 40); this.ekle('iyi', `${K.TIP[p.tip].ad} açıldı, dükkânlar markalara hazır`, {i:p.i}); } };
P.sirketDeger = function () { let t = eski.sirketDeger.call(this); for (const p of Object.values(this.s.proje)) if (p.dk && bittiMi(this, p)) p.dk.forEach((d, j) => { if (d.d === 0 || d.d === 1) t += this.dukkanDeger(p, j)*.8; }); return t; };
P.tamamla = function () { eski.tamamla.call(this); for (const p of Object.values(this.s.proje)) if (p.dk) { p.tk ||= {}; p.pop ??= 35; if (p.guv === undefined) p.guv = null; } return this; };
P.avmlar = function () { return Object.values(this.s.proje).filter(p => p.dk); };

// ——— görevler (listenin sonuna eklenir, eski kayıtlar bozulmaz)
const bitAvm = o => o.avmlar().filter(p => bittiMi(o, p)), kirada = o => bitAvm(o).reduce((t, p) => t + p.dk.filter(d => d.d === 1).length, 0);
K.GOREV.push(
 {ad:'İlk AVM’ni aç',d:'AVM paketiyle gelir. 2.500 m² üstü arsada Mahalle AVM ile başla.',k:o=>bitAvm(o).length>0,o:60e6,x:200},
 {ad:'AVM’de 25 mağaza kirada',d:'Kroki üstünde boş dükkâna dokun, en iyi markayı seç.',k:o=>kirada(o)>=25,v:o=>[kirada(o),25],o:80e6,x:150},
 {ad:'Bir AVM’yi %90 doldur',d:'Kat karşılığı dükkânlar sayılmaz.',k:o=>bitAvm(o).some(p=>o.avmDoluluk(p)>=.9),o:120e6,x:200},
 {ad:'Malzeme ihalesiyle çalış',d:'15.000 m² üstü projede ya da AVM’de malzeme ihalesi açıp bir tedarikçi seç.',k:o=>Object.values(o.s.proje).some(p=>p.ted),o:40e6,x:100},
 {ad:'Rezidanslı AVM bitir',d:'Seviye 12 ile açılır, 3.500 m² arsa ister.',k:o=>bitAvm(o).some(p=>p.tip==='avm_r'),o:250e6,x:400},
 {ad:'AVM zinciri',d:'Üç AVM’n açık olsun.',k:o=>bitAvm(o).length>=3,v:o=>[bitAvm(o).length,3],o:400e6,x:500});

Object.assign(K, {AVM, MARKA, MK, KAT_AVM:KAT, GUV, TED, avmMi});
if (typeof module !== 'undefined') module.exports = K;
})(this);
