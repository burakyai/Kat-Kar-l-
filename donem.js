// DÖNEM — deprem, sigorta, günlük ödül, haftalık hedefler ve halka arz. Motorun üstüne eklenir.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./rakip.js') : kok.KK, P = K.Oyun.prototype;
const R = Math.random, sik = (v,a,b) => Math.max(a, Math.min(b, v)), yuv = (x,k=1e5) => Math.round(x/k)*k;
const eski = {tamamla:P.tamamla, gunluk:P.gunluk, satisHizi:P.satisHizi, sat:P.sat, talepVer:P.talepVer, limit:P.limit, kirala:P.kirala};
P.tamamla = function () { eski.tamamla.call(this); const s = this.s; s.sonDeprem ??= s.gun; s.deprem ||= null; s.sigorta ??= false; s.borsa ||= null; s.hafta ||= null; return this; };
// ——— deprem
P.zayif = function (p) { return (p.guvenli ? 0 : 1) + (p.kusur > 0 ? .7 : 0); };
P.guclendirBedel = p => yuv(p.alan*1600);
P.guclendir = function (i) { const s = this.s, p = s.proje[i]; if (!p || this.asama(p) !== 'bitti') return 'Önce bina bitmeli.'; if (p.hasar) return 'Önce hasarı onar.'; if (!this.zayif(p)) return 'Bu bina zaten sağlam.'; const b = this.guclendirBedel(p); if (s.para < b) return `Kasada ${this.tl(b)} yok.`; s.para -= b; p.harcanan += b; p.guvenli = true; p.kusur = 0; this.itibar(2); this.ekle('iyi', `${this.arsa[i].mah} binası güçlendirildi`); return null; };
P.onarBedel = function (p) { return yuv(p.alan*(p.hasar === 2 ? 5200 : 2200)*(p.sig ? .2 : 1)); };
P.onar = function (i) { const s = this.s, p = s.proje[i]; if (!p || !p.hasar) return 'Onarılacak hasar yok.'; const b = this.onarBedel(p); if (s.para < b) return `Kasada ${this.tl(b)} yok.`; s.para -= b; p.harcanan += b; p.hasar = 0; p.sig = 0; p.guvenli = true; p.kusur = 0; this.itibar(3); this.ekle('iyi', `${this.arsa[i].mah} binası onarıldı`); return null; };
P.primAy = function () { return yuv(Object.values(this.s.proje).filter(p => this.asama(p) === 'bitti').reduce((t,p) => t + p.alan*22, 0), 1e4); };
P.depremOl = function (g, sh, m) { const s = this.s; if (sh == null) { const l = s.sehir.map(k => [k, K.SEHIR[k].r]); let x = R()*l.reduce((t,q) => t + q[1], 0); sh = l[0][0]; for (const q of l) { x -= q[1]; if (x <= 0) { sh = q[0]; break; } } } m ??= 5.4 + R()*1.5; const mer = this.arsa.filter(a => s.acik.includes(a.d) && this.sh(a.d) === sh), c = mer[Math.floor(R()*mer.length)]; let saglam = 0; const has = [];
 for (const p of Object.values(s.proje)) { const a = this.arsa[p.i]; if (this.sh(a.d) !== sh) continue; const i = p.as.indexOf('kaba'); if (p.ai <= i) continue; const z = this.zayif(p), sd = m - 4.5 - Math.hypot(a.x - c.x, a.y - c.y)/12000; if (!z || sd*z < .55) { saglam++; continue; } p.hasar = sd*z > 1.7 ? 2 : 1; p.sig = s.sigorta && this.asama(p) === 'bitti' ? 1 : 0; p.hasarG = g; p.satis = false; if (p.kira) p.kira = 0; has.push([p.i, p.hasar]); }
 this.itibar(has.length ? -Math.min(22, has.reduce((t,h) => t + h[1]*3, 0)) : Math.min(10, 3 + saglam*.5)); for (const f of s.firma) if (!f.oldu) f.guc = sik(f.guc - R()*8, 12, 98); s.sonDeprem = g; s.deprem = {m:+m.toFixed(1), sh, yer:this.ilce[c.d], g, saglam, has, gor:0}; this.ekle(has.length ? 'kotu' : 'bilgi', `${this.ilce[c.d]} merkezli ${m.toFixed(1).replace('.', ',')} büyüklüğünde deprem`); this.olaylar.push({tur:'deprem'}); };
P.satisHizi = function (p) { return p.hasar ? 0 : eski.satisHizi.call(this, p); };
P.sat = function (p, n, c) { return p.hasar ? 0 : eski.sat.call(this, p, n, c); };
P.kirala = function (i, n) { if (this.s.proje[i].hasar && n > 0) return; return eski.kirala.call(this, i, n); };
P.talepVer = function (id) { const t = this.s.talep.find(x => x.id === id), p = t && this.s.proje[t.i]; return p && p.hasar ? 'Önce binanın hasarını onar.' : eski.talepVer.call(this, id); };
// ——— günlük ödül: cüzdanda tutulur, eski kayıt açmak yeniden ödül vermez
const GUNLUK = [{p:1}, {p:1.4}, {p:1.4, hiz:600}, {p:2}, {p:2, hiz:1200}, {p:3}, {p:5, bilet:1}];
const gunNo = (t = Date.now()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/864e5); };
P.gunlukPara = function (n) { return yuv(Math.max((.5 + this.s.lv*.25)*1e6, this.s.ist.ciro*.0002)*GUNLUK[n].p); }; // v0.14: yaklaşık üçte bir
P.gunlukDurum = function (c, t) { const b = gunNo(t), q = c.gunluk || {son:-1, seri:0}; return {alindi:q.son >= b, n:(q.son >= b ? q.seri - 1 : q.son === b - 1 ? q.seri : 0) % 7}; };
P.gunlukAl = function (c, t) { const d = this.gunlukDurum(c, t), b = gunNo(t); if (d.alindi) return {hata:'Bugünkü ödülünü aldın.'}; const q = c.gunluk || {son:-1, seri:0}, G = GUNLUK[d.n], para = this.gunlukPara(d.n); c.gunluk = {son:b, seri:(q.son === b - 1 ? q.seri : 0) + 1}; this.s.para += para; if (G.hiz) c.hiz2 += G.hiz; if (G.bilet) c.bilet += G.bilet; return {n:d.n, para, ...G}; };
// ——— haftalık hedefler
const HEDEF = {
 sat:{ad:n=>`${n} daire sat`,v:s=>s.ist.satilan,n:lv=>12+lv*5}, bitir:{ad:n=>`${n} bina bitir`,v:s=>s.ist.bitti,n:lv=>2+Math.floor(lv/5)}, arsa:{ad:n=>`${n} arsa bağla`,v:s=>s.ist.alinan,n:lv=>2+Math.floor(lv/5)},
 reklam:{ad:n=>`${n} reklam yayınla`,v:s=>s.reklamS,n:()=>3,lv:2}, talep:{ad:n=>`${n} müşteri talebini karşıla`,v:s=>s.talepT||0,n:lv=>3+Math.floor(lv/4)}, ihale:{ad:()=>'Bir kamu ihalesi kazan',v:s=>s.ist.ihale||0,n:()=>1,lv:7}};
const haftaNo = (t = Date.now()) => Math.floor((gunNo(t) + 3)/7);
P.haftaBak = function (t) { const s = this.s, no = haftaNo(t); if (s.hafta && s.hafta.no >= no) return s.hafta; const l = Object.keys(HEDEF).filter(k => s.lv >= (HEDEF[k].lv || 1)).sort(() => R() - .5).slice(0, 3); s.hafta = {no, h:l.map(k => ({k, n:HEDEF[k].n(s.lv), b:HEDEF[k].v(s)})), al:[0,0,0], paket:0}; return s.hafta; };
P.haftaIler = function (j) { const h = this.s.hafta.h[j]; return Math.max(0, Math.min(h.n, HEDEF[h.k].v(this.s) - h.b)); };
P.haftaPara = function () { return yuv(Math.max((1 + this.s.lv*.6)*1e6, this.s.ist.ciro*.0004)); };
P.haftaAl = function (j) { const w = this.s.hafta; if (!w || w.al[j]) return 'Bu ödülü aldın.'; if (this.haftaIler(j) < w.h[j].n) return 'Hedef henüz tamam değil.'; w.al[j] = 1; this.s.para += this.haftaPara(); this.xpVer(25); return null; };
P.haftaPaket = function (c) { const w = this.s.hafta; if (!w || w.al.some(x => !x)) return 'Önce üç hedefi de tamamla.'; if (w.paket || c.haftaB >= w.no) return 'Bu haftanın paketini aldın.'; w.paket = 1; c.haftaB = w.no; c.bilet++; return null; };
P.haftaKalan = (t = Date.now()) => 7 - (gunNo(t) + 3)%7;
P.odulVar = function (c) { const w = this.haftaBak(); return !this.gunlukDurum(c).alindi || w.h.some((h,j) => !w.al[j] && this.haftaIler(j) >= h.n) || (w.al.every(Boolean) && !w.paket && !(c.haftaB >= w.no)); };
// ——— halka arz
const LOT = 1e8, ARZ_LV = 15;
P.sirketDeger = function () { const s = this.s; let t = s.para - s.borc + (this.mevduatToplam ? this.mevduatToplam() : 0) + s.ist.ciro*.03 + K.MERKEZ[s.merkez].b*.6; for (const p of Object.values(s.proje)) t += this.asama(p) === 'bitti' ? (this.bosDaire(p)*.75 + p.kira*.85)*p.birim*s.endeks : Math.max(0, p.harcanan - p.gelir*.5); for (const l of Object.values(s.ilan)) if (l.t === 'benim') t += l.maliyet*.9; for (const e of s.eser) if (e.p < 1) t += e.tem + e.mal*e.p - e.f*.2*(1 + e.hak); return Math.max(0, t); };
P.arzEngel = function () { const s = this.s; if (s.borsa) return 'Şirketin zaten borsada.'; if (s.lv < ARZ_LV) return `Seviye ${ARZ_LV} gerekiyor.`; if (s.itibar < 55) return 'Yatırımcı güvenmiyor. İtibarın en az 55 olmalı.'; if (this.sirketDeger() < 1e9) return 'Şirketin en az 1 Mr etmeli.'; return null; };
P.halkaArz = function (oran) { const e = this.arzEngel(); if (e) return e; if (!(oran >= .1 && oran <= .49)) return 'Halka açıklık %10 ile %49 arasında olmalı.'; const s = this.s, d = this.sirketDeger(), g = Math.round(d*oran*.95); s.para += g; s.borsa = {oran, hava:1, h:[], tem:.3, g0:s.gun, c0:s.ist.ciro, onc:0, islem:s.gun, ode:0, not:null}; s.borsa.h.push(+this.hisse().toFixed(2)); this.itibar(6); this.xpVer(400); this.ekle('iyi', `${s.ad} borsada, kasaya ${this.tl(g)} girdi`); return null; };
P.hisse = function () { const b = this.s.borsa; return b ? this.sirketDeger()*b.hava/LOT : 0; };
P.piyasaDeger = function () { return this.hisse()*LOT; };
P.payIslem = function (yon) { const s = this.s, b = s.borsa; if (!b) return 'Şirketin borsada değil.'; if (s.gun - b.islem < 60) return `Sıradaki pay işlemi için ${Math.ceil(60 - (s.gun - b.islem))} gün var.`; const o = .05; if (yon > 0) { if (b.oran + o > .4901) return 'Şirketin çoğunluğu sende kalmalı.'; const x = Math.round(this.piyasaDeger()*o*.97); s.para += x; b.oran += o; this.ekle('bilgi', `Yüzde 5 pay satıldı, +${this.tl(x)}`); } else { const y = Math.min(o, b.oran), x = Math.round(this.piyasaDeger()*y*1.03); if (s.para < x) return `Kasada ${this.tl(x)} yok.`; s.para -= x; b.oran -= y; this.ekle('bilgi', 'Borsadan pay geri alındı'); if (b.oran < .001) { s.borsa = null; this.ekle('iyi', 'Şirketin bütün payları yeniden senin'); return null; } } b.islem = s.gun; return null; };
P.temettuSec = function (x) { if (!this.s.borsa) return 'Şirketin borsada değil.'; this.s.borsa.tem = x; return null; };
P.borsaGun = function (g) { const s = this.s, b = s.borsa; if (!b) return; b.hava = sik(b.hava + (1 - b.hava)*.012 + (R() - .5)*.026 + (s.itibar - 60)*.00005, .72, 1.35); if (g % 3 === 0) { b.h.push(+this.hisse().toFixed(2)); if (b.h.length > 80) b.h.shift(); }
 if (g - b.g0 >= 90) { const q = s.ist.ciro - b.c0, iyi = !b.onc || q >= b.onc*.95, t = Math.round(Math.min(q*.08*b.tem*b.oran, Math.max(0, s.para)*.25)); s.para -= t; b.ode += t; b.hava = sik(b.hava + (iyi ? .05 : -.08) + (b.tem - .3)*.1, .72, 1.35); b.not = {iyi, q, onc:b.onc, t}; b.onc = b.onc ? b.onc*.4 + q*.6 : q; b.c0 = s.ist.ciro; b.g0 = g; this.ekle(iyi ? 'iyi' : 'kotu', `Çeyrek bilançosu: ciro ${this.tl(q)}, ${iyi ? 'yatırımcı memnun' : 'beklentinin altında'}`); } };
P.limit = function () { return eski.limit.call(this)*(this.s.borsa ? 1.25 : 1); };
P.gunluk = function (g) { eski.gunluk.call(this, g); const s = this.s; if (s.sonDeprem == null) return; this.borsaGun(g); if (s.sigorta && g % 30 === 0) s.para -= this.primAy(); if (g % 15 === 0) for (const p of Object.values(s.proje)) if (p.hasar && g - p.hasarG > 45) this.itibar(-1); if (s.ist.bitti >= 3 && g - s.sonDeprem > 420 && R() < .0025) this.depremOl(g); };
K.GOREV.push({ad:'Şirketini borsaya aç',d:'Seviye 15 olunca Şirket ekranındaki Borsa bölümünden halka arz yap.',k:o=>!!o.s.borsa,o:250e6,x:600});
Object.assign(K, {GUNLUK, HEDEF, ARZ_LV, gunNo});
if (typeof module !== 'undefined') module.exports = K;
})(this);
