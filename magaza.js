// MAĞAZA — hız, bitirme bileti, elit kadro, reklam. Motorun üstüne eklenir, ekrandan bağımsızdır.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./banka.js') : kok.KK, P = K.Oyun.prototype;
// 1× hızda bir oyun günü kaç gerçek saniye sürer
const GUN_SN = 5;
const SAAT = 3600;
// Ürünler. tur: 'kalici' bir kez alınır ve geri yüklenebilir, 'tuketim' tekrar tekrar alınır. Fiyatlar öneridir, mağazadan gelen fiyat bunların yerine geçer.
const URUN = {
 patron:{ad:'Patron Paketi',n:'Kalıcı 4×, bütün elit kadro, reklamsız oyun ve 15 bilet',tl:799.99,tur:'kalici',ik:'sandik',ver:{hiz4K:1,elit:'hepsi',reklamsiz:1,bilet:15}},
 baslangic:{ad:'Başlangıç Paketi',n:'5 bitirme bileti ve 3 saat 4× hız. Bir kez alınır.',tl:79.99,tur:'kalici',ik:'hediye',ver:{bilet:5,hiz4:3*SAAT}},
 hiz1:{ad:'4× hız, 1 saat',n:'Süre yalnızca 4× oynarken azalır',tl:29.99,tur:'tuketim',ik:'hiz',ver:{hiz4:SAAT}},
 hiz10:{ad:'4× hız, 10 saat',n:'Süre yalnızca 4× oynarken azalır',tl:99.99,tur:'tuketim',ik:'hiz',ver:{hiz4:10*SAAT}},
 hizK:{ad:'Kalıcı 4× hız',n:'Bir kez al, hep 4× oyna',tl:299.99,tur:'kalici',ik:'hiz',ver:{hiz4K:1}},
 bilet1:{ad:'1 bitirme bileti',n:'Bir inşaatı anında bitirir',tl:29.99,tur:'tuketim',ik:'bilet',ver:{bilet:1}},
 bilet5:{ad:'5 bitirme bileti',n:'Tanesi daha ucuza gelir',tl:99.99,tur:'tuketim',ik:'bilet',ver:{bilet:5}},
 bilet15:{ad:'15 bitirme bileti',n:'En uygun bilet',tl:249.99,tur:'tuketim',ik:'bilet',ver:{bilet:15}},
 elit:{ad:'Elit Kadro',n:'Altı efsane çalışanın tamamı',tl:499.99,tur:'kalici',ik:'elit',ver:{elit:'hepsi'}},
 elit_arsa:{ad:'Nihal Karaca',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'arsa'}}, elit_proje:{ad:'Mimar Selim Arıkan',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'proje'}}, elit_saha:{ad:'Demet Çelikkol',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'saha'}},
 elit_satis:{ad:'Kaan Altınay',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'satis'}}, elit_finans:{ad:'Sevgi Uluhan',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'finans'}}, elit_reklam:{ad:'Ozan Tümer',tl:129.99,tur:'kalici',ik:'elit',ver:{elit:'reklam'}},
 avmP:{ad:'AVM Paketi',n:'Dört AVM tipi, rezidanslı AVM, kat kat kroki, 40 markaya kiralama ve dükkân satışı, güvenlik firmaları',tl:199.99,tur:'kalici',ik:'avm',ver:{avm:1}},
 reklamsiz:{ad:'Reklamsız oyun',n:'Ara reklamlar kalkar. Ödüllü reklamlar isteğe bağlı kalır.',tl:149.99,tur:'kalici',ik:'reklamsiz',ver:{reklamsiz:1}}};
const ELIT = {arsa:'Nihal Karaca',proje:'Mimar Selim Arıkan',saha:'Demet Çelikkol',satis:'Kaan Altınay',finans:'Sevgi Uluhan',reklam:'Ozan Tümer'}, ELSIRA = Object.keys(ELIT);
const BILET = {apartman:1,butik:1,site:2,ofis:2,rezidans:3,karma:3};
// ödüllü reklamlar: günlük sınır gerçek takvim gününe göredir
const ODUL = {hiz2:{ad:'10 dakika 2× hız',g:6}, ileri:{ad:'İnşaatı 20 gün ilerlet',g:6}, donus:{ad:'60 gün daha ilerlet',g:3}, aday:{ad:'Yeni adaylar',g:3}};
K.OZ.elit = {ad:'Efsane',n:'Her konuda en iyisi. Maaş istemez, ofiste yer kaplamaz.'};
const yeniCuzdan = () => ({v:1, son:0, hiz4:30*60, hiz2:0, hiz4K:false, bilet:1, elit:{}, reklamsiz:false, alinan:{}, gun:'', izlenen:{}, araSon:0, gecmis:[]});
const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
// ——— satın alınanlar oyun kaydından ayrı tutulur: yeni oyun ya da eski kayıt açmak onları silmez, çoğaltmaz
const Cuzdan = {
 yeni: yeniCuzdan,
 tamamla: c => Object.assign(yeniCuzdan(), c || {}),
 ver(c, id) { const u = URUN[id]; if (!u) return 'Ürün bulunamadı.'; if (u.tur === 'kalici' && c.alinan[id]) return 'Bu ürün zaten senin.'; const v = u.ver; if (v.hiz4) c.hiz4 += v.hiz4; if (v.bilet) c.bilet += v.bilet; if (v.hiz4K) c.hiz4K = true; if (v.reklamsiz) c.reklamsiz = true; if (v.avm) c.avm = true; if (v.elit) for (const r of v.elit === 'hepsi' ? ELSIRA : [v.elit]) c.elit[r] = true; c.alinan[id] = (c.alinan[id] || 0) + 1; c.gecmis.unshift({id, t:Date.now()}); if (c.gecmis.length > 40) c.gecmis.pop(); return null; },
 // geri yükleme yalnızca kalıcı hakları açar, biletleri ve süreleri yeniden vermez
 geriYukle(c, idler) { let n = 0; for (const id of idler) { const u = URUN[id]; if (!u || u.tur !== 'kalici' || c.alinan[id]) continue; const v = u.ver; if (v.hiz4K) c.hiz4K = true; if (v.reklamsiz) c.reklamsiz = true; if (v.avm) c.avm = true; if (v.elit) for (const r of v.elit === 'hepsi' ? ELSIRA : [v.elit]) c.elit[r] = true; c.alinan[id] = 1; n++; } return n; },
 sahip(c, id) { const u = URUN[id]; if (u.tur !== 'kalici') return false; if (c.alinan[id]) return true; const v = u.ver; if (id === 'patron' || id === 'baslangic') return false; if (v.hiz4K) return c.hiz4K; if (v.reklamsiz) return c.reklamsiz; if (v.avm) return !!c.avm; if (v.elit) return (v.elit === 'hepsi' ? ELSIRA : [v.elit]).every(r => c.elit[r]); return false; },
 hizHakki(c, h) { return h <= 1 || (h === 2 && (c.hiz2 > 0 || c.hiz4 > 0 || c.hiz4K)) || (h === 4 && (c.hiz4 > 0 || c.hiz4K)); },
 // oynanan saniyeyi haktan düşer, hak bittiyse 1 döner
 harca(c, h, sn) { if (h <= 1 || c.hiz4K) return h; if (h === 2 && c.hiz2 > 0) c.hiz2 = Math.max(0, c.hiz2 - sn); else c.hiz4 = Math.max(0, c.hiz4 - sn); return Cuzdan.hizHakki(c, h) ? h : Cuzdan.hizHakki(c, 2) && h > 2 ? 2 : 1; },
 odulKalan(c, yer) { if (c.gun !== bugun()) { c.gun = bugun(); c.izlenen = {}; } return ODUL[yer].g - (c.izlenen[yer] || 0); },
 odulSay(c, yer) { Cuzdan.odulKalan(c, yer); c.izlenen[yer] = (c.izlenen[yer] || 0) + 1; },
 // ara reklam: ilk binadan önce çıkmaz, iki reklam arasında en az 6 dakika geçer
 araUygun(c, biten, simdi) { return !c.reklamsiz && biten >= 2 && simdi - c.araSon > 6*60e3; }};
// ——— inşaat süresi
P.kalanGun = function (p) { const k = this.asama(p); if (k === 'bitti') return 0; let t = 0; for (let i = p.ai; i < p.as.length; i++) { const a = p.as[i], e = K.ASAMA[a].e, h = (this.hizCarpan ? this.hizCarpan() : 1)*(e ? 1 + this.s.ekipLv[e]*.12 : 1); t += this.sure(a, p.alan, p.kat)*(i === p.ai ? 1 - p.p : 1)/h; } return t + (p.dur > this.s.gun ? p.dur - this.s.gun : 0); };
P.kalanSn = function (p, hiz = 1) { return this.kalanGun(p)*GUN_SN/Math.max(1, hiz); };
P.planGun = function (h, don) { let t = 0; for (const a in K.ASAMA) { if (a === 'yikim' && !don) continue; const e = K.ASAMA[a].e; t += this.sure(a, h.alan, h.kat)/((this.hizCarpan ? this.hizCarpan() : 1)*(e ? 1 + this.s.ekipLv[e]*.12 : 1)); } return t; };
// kalan işin oyun parasıyla masrafı
P.kalanMasraf = function (p) { let t = 0; for (let i = p.ai; i < p.as.length; i++) { const a = p.as[i], A = K.ASAMA[a], o = i === p.ai ? 1 - p.p : 1, car = a === 'temel' ? K.TEMEL[p.temel].m : 1; t += A.i*p.alan*car*o*(this.giderCarpan ? this.giderCarpan() : 1); for (const m in A.m) t += A.m[m]*p.alan*(m === 'ince' ? K.KALITE[p.kalite].m : car)*o*this.malzFiyat(m); } return Math.round(t); };
P.biletBedeli = p => BILET[p.tip];
P.biletKullan = function (c, i) { const s = this.s, p = s.proje[i]; if (!p || this.asama(p) === 'bitti') return 'Bu inşaat zaten bitti.'; const b = BILET[p.tip]; if (c.bilet < b) return 'Yeterli biletin yok.'; const m = this.kalanMasraf(p); if (s.para < m) return `Kalan iş için kasada ${this.tl(m)} olmalı.`; s.para -= m; p.harcanan += m; c.bilet -= b; p.ai = p.as.length; p.p = 0; p.ekip = null; p.bekle = null; p.dur = 0; this.bitir(p); return null; };
// yalnızca bu inşaatı ilerletir, şirketin geri kalanı beklemede kalır
P.insaatIleri = function (i, gun) { const s = this.s, p = s.proje[i]; if (!p || this.asama(p) === 'bitti') return 'Bu inşaat zaten bitti.'; let g = gun; const p0 = {ai:p.ai, p:p.p}; while (g > 1e-9 && this.asama(p) !== 'bitti') { const a = this.asama(p), A = K.ASAMA[a], h = (this.hizCarpan ? this.hizCarpan() : 1)*(A.e ? 1 + s.ekipLv[A.e]*.12 : 1), sur = this.sure(a, p.alan, p.kat)/h, o = Math.min(1 - p.p, g/sur), car = a === 'temel' ? K.TEMEL[p.temel].m : 1; let m = A.i*p.alan*car*o*(this.giderCarpan ? this.giderCarpan() : 1); for (const k in A.m) m += A.m[k]*p.alan*(k === 'ince' ? K.KALITE[p.kalite].m : car)*o*this.malzFiyat(k); if (s.para < m) { if (p.ai === p0.ai && p.p === p0.p) return 'İlerletmek için kasada yeterli para yok.'; break; } s.para -= m; p.harcanan += m; p.p += o; g -= o*sur; if (p.p >= .99999) { p.p = 0; p.ai++; p.ekip = null; if (this.asama(p) === 'bitti') this.bitir(p); } } return null; };
// ——— elit kadro: alınan efsane göreve çağrılır, eski çalışan yedeğe geçer
P.elitGorev = function (c, r) { const s = this.s; if (!c.elit[r]) return 'Önce mağazadan al.'; s.yedek ||= {}; const a = s.kadro[r]; if (a && a.elit) return null; if (a) s.yedek[r] = a; s.kadro[r] = {id:++s.sayac, rol:r, ad:ELIT[r], p:'e' + ELSIRA.indexOf(r), bec:99, hiz:99, dur:99, oz:'elit', maas:0, is:0, kar:0, tec:0, acik:true, gun:s.gun, elit:true}; this.ekle('iyi', `${ELIT[r]} göreve başladı`); return null; };
P.elitBirak = function (r) { const s = this.s, a = s.kadro[r]; if (!a || !a.elit) return 'Bu görevde elit çalışan yok.'; delete s.kadro[r]; const y = (s.yedek || {})[r]; if (y && this.kadroSay() < K.MERKEZ[s.merkez].k) { s.kadro[r] = y; delete s.yedek[r]; } return null; };
const eski = {kadroSay:P.kadroSay, guc:P.guc, kov:P.kov};
P.kadroSay = function () { return Object.values(this.s.kadro).filter(a => a && !a.elit).length; };
P.guc = function (r) { const k = this.s.kadro, a = k && k[r]; return a && a.elit && a.acik ? 110 : eski.guc.call(this, r); };
P.kov = function (r) { const a = this.s.kadro[r]; return a && a.elit ? this.elitBirak(r) : eski.kov.call(this, r); };
// yokken geçen süre: 1× hızda ilerler, en çok 200 gün
P.cevrimdisi = function (sn, ust = 200) { const g = Math.min(ust, sn/GUN_SN); if (g < 3) return null; const s = this.s, p0 = s.para, st = s.ist.satilan, b = s.ist.bitti; if (!s.olay) s.sonOlay = s.gun + g; this.ilerle(g); this.olaylar.length = 0; return {gun:Math.round(g), para:s.para - p0, satilan:s.ist.satilan - st, bitti:s.ist.bitti - b}; };
Object.assign(K, {URUN, ELIT, ELSIRA, BILET, ODUL, Cuzdan, GUN_SN});
if (typeof module !== 'undefined') module.exports = K;
})(this);
