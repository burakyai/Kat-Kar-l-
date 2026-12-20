// GÖREVLER — her gün yenilenen beş günlük iş ve uzun soluklu şirket görevleri. Motorun en üstüne eklenir.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./donem.js') : kok.KK, P = K.Oyun.prototype;
const R = Math.random, yuv = (x,k=1e5) => Math.round(x/k)*k, bitti = (o,f) => Object.values(o.s.proje).filter(p => o.asama(p) === 'bitti' && (!f || f(p)));
// ——— sayaçlar: yapılan her iş burada birikir, kadronun yaptıkları da sayılır
const say = (o, k, n = 1) => { const s = o.s.say; if (s) s[k] = (s[k] || 0) + n; };
const sar = (ad, fn) => { const e = P[ad]; P[ad] = function (...a) { const on = fn.on ? fn.on(this, a) : null, r = e.apply(this, a); fn.son(this, r, a, on); return r; }; };
const tamam = (ad, k) => sar(ad, {son:(o, r) => { if (r === null) say(o, k); }});
const eskiT = P.tamamla; P.tamamla = function () { eskiT.call(this); const s = this.s; s.say ||= {}; s.gorevE ||= {}; s.gun5 ||= null; s.gun5T ??= 0; return this; };
for (const [ad, k] of [['egit','egit'],['ekipAl','ekip'],['egitimVer','kurs'],['iseAl','ise'],['sofisAc','sofis'],['merkezBuyut','merkez'],['mevduatAc','vadeli'],['konutAc','konut'],['guclendir','guclu'],['onar','onar'],['halkaArz','arz'],['rakipAl','rakip'],['depoBuyut','depo'],['krediAl','kredi']]) tamam(ad, k);
sar('basla', {on:(o, [i]) => ({d:o.arsa[i].d}), son:(o, r, [i, pl], q) => { if (r !== null) return; say(o, 'basla'); if (pl.kalite === 2) say(o, 'luksBasla'); if (o.arsa[i].m2 >= 2000) say(o, 'buyukBasla'); if (o.sh(q.d)) say(o, 'disBasla'); }});
sar('sat', {on:(o, [p]) => p.satilan, son:(o, r, [p], once) => { const n = p.satilan - once; if (n < 1) return; if (p.kalite === 2) say(o, 'luksSat', n); if (p.fark >= .05) say(o, 'pahali', n); if (o.sh(o.arsa[p.i].d)) say(o, 'disSat', n); }});
sar('kirala', {on:(o, [i]) => o.s.proje[i].kira, son:(o, r, [i], once) => { const n = o.s.proje[i].kira - once; if (n > 0) say(o, 'kira', n); }});
sar('malzAl', {on:(o, [k]) => ({u:o.s.piyasa[k].o < .95, n:o.s.depo[k]}), son:(o, r, [k], q) => { if (r === null && q.u) say(o, 'ucuz', Math.round(o.s.depo[k] - q.n)); }});
sar('teklif', {son:(o, r) => { if (r.ok) say(o, 'kat'); }});
sar('mezatTeklif', {son:(o, r) => { if (r.hata) return; say(o, 'mezatT'); if (r.kazandi) say(o, 'mezat'); }});
sar('ihaleVer', {son:(o, r) => { if (!r.hata) say(o, 'zarf'); }});
sar('kalanDus', {son:(o, r, [k]) => { if (k.kalan === 0) say(o, 'borcKapat'); }});
sar('reklamVer', {son:(o, r, [t]) => { if (r === null && (t === 'tv' || t === 'gala')) say(o, 'buyukReklam'); }});
// ——— günlük görev havuzu. v: ilerleyen sayı, n: hedef, kos: bugün yapılabilir mi, z: ödül katsayısı, e: gideceği ekran
const S = k => s => s.say[k] || 0, acikSayi = o => Object.values(o.s.ilan).filter(l => ['sat','kat','don'].includes(l.t)).length, bosSayi = (o, f) => Object.values(o.s.proje).reduce((t,p) => t + (K.ON_FIYAT[o.asama(p)] && !p.hasar && (!f || f(p)) ? Math.max(0, o.bosDaire(p)) : 0), 0);
const suren = o => Object.values(o.s.proje).filter(p => o.asama(p) !== 'bitti').length;
const GUN5 = {
 sat:{ad:n=>`${n} daire sat`,v:s=>s.ist.satilan,n:o=>Math.max(3,Math.min(Math.round(4+o.s.lv*1.5),Math.floor(bosSayi(o)*.6))),kos:o=>bosSayi(o)>=5,z:1,e:'santiyeler'},
 ciro:{ad:(n,o)=>`${o.tl(n)} ciro yap`,v:s=>s.ist.ciro,n:o=>yuv(Math.max(1e7,o.s.ist.ciro*.02),1e6),kos:o=>bosSayi(o)>=6,z:1.2,e:'santiyeler',para:1},
 basla:{ad:n=>`${n} şantiye kur`,v:S('basla'),n:o=>o.s.lv<6?1:2,kos:o=>acikSayi(o)>=2,z:1.2,e:'ilanlar'},
 bitir:{ad:n=>`${n} bina bitir`,v:s=>s.ist.bitti,n:o=>Math.max(1,Math.min(3,Math.ceil(suren(o)/2))),kos:o=>suren(o)>=1,z:1.5,e:'santiyeler'},
 arsa:{ad:n=>`${n} arsa bağla`,v:s=>s.ist.alinan,n:o=>o.s.lv<6?1:2,kos:o=>acikSayi(o)>=3,z:1,e:'ilanlar'},
 kat:{ad:()=>'Bir arsa sahibiyle kat karşılığı anlaş',v:S('kat'),n:()=>1,kos:o=>Object.values(o.s.ilan).some(l=>l.t==='kat'),z:1,e:'ilanlar'},
 donusum:{ad:()=>'Bir binada dönüşüm çoğunluğu sağla',v:s=>s.ist.donusum,n:()=>1,kos:o=>Object.values(o.s.ilan).some(l=>l.t==='don'),z:1.5,e:'ilanlar'},
 talep:{ad:n=>`${n} müşteri talebini karşıla`,v:s=>s.talepT||0,n:()=>2,kos:o=>bosSayi(o)>=8,z:1,e:'santiyeler'},
 reklam:{ad:n=>`${n} reklam yayınla`,v:s=>s.reklamS,n:()=>2,kos:o=>o.s.lv>=2,z:.9,e:'reklam'},
 buyukReklam:{ad:()=>'Televizyona çık ya da lansman yap',v:S('buyukReklam'),n:()=>1,kos:o=>o.s.lv>=6,z:1.2,e:'reklam'},
 ucuz:{ad:n=>`Malzemeyi ucuzken al: ${n} birim`,v:S('ucuz'),n:o=>Math.max(100,Math.round(o.s.kap*.2/50)*50),kos:o=>Object.values(o.s.piyasa).some(q=>q.o<.95)&&o.depoBos()>o.s.kap*.3,z:.9,e:'malzeme'},
 depo:{ad:()=>'Depoyu büyüt',v:S('depo'),n:()=>1,kos:o=>o.s.para>o.depoBedel()*4,z:1,e:'malzeme'},
 egit:{ad:()=>'Bir ekibi eğit',v:S('egit'),n:()=>1,kos:o=>Object.keys(o.s.ekip).some(e=>o.s.ekipLv[e]<8&&o.s.para>o.egitBedel(e)*3),z:1,e:'genel'},
 ekip:{ad:()=>'Yeni bir ekip al',v:S('ekip'),n:()=>1,kos:o=>Object.keys(o.s.ekip).some(e=>o.s.para>o.ekipBedel(e)*5),z:1,e:'genel'},
 kurs:{ad:()=>'Bir çalışanını eğitime gönder',v:S('kurs'),n:()=>1,kos:o=>Object.values(o.s.kadro).some(a=>a&&a.bec<96&&o.s.para>o.egitimBedel(a)*2),z:1,e:'kadro'},
 kira:{ad:n=>`${n} daireyi kiraya ver`,v:S('kira'),n:()=>4,kos:o=>bitti(o,p=>!p.hasar&&o.bosDaire(p)>0).reduce((t,p)=>t+o.bosDaire(p),0)>=6,z:.9,e:'santiyeler'},
 mezat:{ad:()=>'Açık artırmada teklif ver',v:S('mezatT'),n:()=>1,kos:o=>Object.values(o.s.ilan).some(l=>l.t==='mezat'&&o.s.para>l.f),z:1.1,e:'ilanlar'},
 zarf:{ad:()=>'Bir ihaleye zarf ver',v:S('zarf'),n:()=>1,kos:o=>o.s.ihale.length>0&&o.eserSuren().length<2,z:1.2,e:'ihaleler'},
 vadeli:{ad:()=>'Vadeli hesap aç',v:S('vadeli'),n:()=>1,kos:o=>o.s.banka.mevduat.length<4&&o.s.para>2e7,z:.8,e:'mevduat'},
 borc:{ad:()=>'Bir kredini kapat',v:S('borcKapat'),n:()=>1,kos:o=>o.s.banka.kredi.some(k=>k.kalan<o.s.para*.7),z:1,e:'banka'},
 konut:{ad:()=>'Alıcılarına konut kredisi anlaşması yap',v:S('konut'),n:()=>1,kos:o=>!o.s.banka.konut&&o.s.banka.not>=700&&o.s.para>o.konutBedel()*3,z:1,e:'konutk'},
 guclu:{ad:()=>'Riskli bir binayı güçlendir',v:S('guclu'),n:()=>1,kos:o=>bitti(o,p=>!p.hasar&&o.zayif(p)&&o.s.para>o.guclendirBedel(p)).length>0,z:1.2,e:'deprem'},
 onar:{ad:()=>'Hasarlı bir binayı onar',v:S('onar'),n:()=>1,kos:o=>Object.values(o.s.proje).some(p=>p.hasar&&o.s.para>o.onarBedel(p)),z:1.3,e:'deprem'},
 luksSat:{ad:n=>`${n} lüks daire sat`,v:S('luksSat'),n:()=>4,kos:o=>bosSayi(o,p=>p.kalite===2)>=8,z:1.2,e:'santiyeler'},
 pahali:{ad:n=>`${n} daireyi liste fiyatının en az %5 üstünde sat`,v:S('pahali'),n:()=>3,kos:o=>bosSayi(o)>=10,z:1.2,e:'santiyeler'},
 buyukBasla:{ad:()=>'2.000 m² üstü bir arsada şantiye kur',v:S('buyukBasla'),n:()=>1,kos:o=>Object.keys(o.s.ilan).some(i=>o.arsa[i].m2>=2000),z:1.4,e:'ilanlar'},
 disSat:{ad:n=>`İstanbul dışında ${n} daire sat`,v:S('disSat'),n:()=>5,kos:o=>bosSayi(o,p=>o.sh(o.arsa[p.i].d)>0)>=8,z:1.2,e:'santiyeler'},
 disBasla:{ad:()=>'İstanbul dışında şantiye kur',v:S('disBasla'),n:()=>1,kos:o=>Object.keys(o.s.ilan).some(i=>o.sh(o.arsa[i].d)>0),z:1.2,e:'sehirler'},
 sofis:{ad:()=>'Satış ofisi aç ya da büyüt',v:S('sofis'),n:()=>1,kos:o=>o.s.acik.some(d=>(o.s.sofis[d]||0)<3&&o.s.para>o.sofisBedel(d)*3),z:1.1,e:'ofisler'},
 ilce:{ad:()=>'Yeni bir ilçede ofis aç',v:s=>s.acik.length,n:()=>1,kos:o=>o.ilce.some((n,d)=>K.ILCE[n]&&K.ILCE[n][1]<=o.s.lv&&!o.s.acik.includes(d)&&o.s.sehir.includes(o.sh(d))&&o.s.para>o.ofisBedeli(d)*3),z:1.5,e:'ilanlar'},
 donustur:{ad:n=>`${n} m² inşaat tamamla`,v:s=>s.ist.m2,n:o=>1500+Math.round(o.s.lv*350/500)*500,kos:o=>suren(o)>=2,z:1.4,e:'santiyeler',m2:1}};
const gunSonu = (t = Date.now()) => { const d = new Date(t); d.setHours(24, 0, 0, 0); return d.getTime(); };
P.gun5Kalan = (t = Date.now()) => Math.max(0, Math.round((gunSonu(t) - t)/1000));
P.gun5Para = function (j) { const h = this.s.gun5.h[j]; return yuv(Math.max((1.2 + this.s.lv*.9)*1e6, this.s.ist.ciro*.0006)*GUN5[h.k].z); };
P.gun5Iler = function (j) { const h = this.s.gun5.h[j]; return Math.max(0, Math.min(h.n, GUN5[h.k].v(this.s) - h.b)); };
// gün değişince yeni beş iş gelir. Bitirilip ödülü unutulan işlerin parası kasaya yatar.
P.gun5Bak = function (t) { const s = this.s, no = K.gunNo(t); if (s.gun5 && s.gun5.no >= no) return s.gun5; let unut = 0; const dun = s.gun5 ? s.gun5.h.map(h => h.k) : []; if (s.gun5) s.gun5.h.forEach((h,j) => { if (!s.gun5.al[j] && this.gun5Iler(j) >= h.n) { unut += this.gun5Para(j); s.gun5T++; } }); if (unut) { s.para += unut; this.ekle('iyi', `Dünkü görevlerin ödülü kasana yattı: +${this.tl(unut)}`); }
 const uy = Object.keys(GUN5).filter(k => GUN5[k].kos(this)).sort(() => R() - .5), l = [...uy.filter(k => !dun.includes(k)), ...uy.filter(k => dun.includes(k)), ...['vadeli','reklam','talep','sat','arsa','basla'].filter(k => !uy.includes(k))].slice(0, 5); s.gun5 = {no, h:l.map(k => ({k, n:GUN5[k].n(this), b:GUN5[k].v(s)})), al:[0,0,0,0,0], hep:0}; return s.gun5; };
P.gun5Ad = function (j) { const h = this.s.gun5.h[j]; return GUN5[h.k].ad(h.n, this); };
P.gun5Yaz = function (j) { const h = this.s.gun5.h[j], f = GUN5[h.k].para ? x => this.tl(x) : x => Math.floor(x).toLocaleString('tr'); return `${f(this.gun5Iler(j))} / ${f(h.n)}`; };
P.gun5Al = function (j) { const w = this.s.gun5; if (!w || w.al[j]) return 'Bu ödülü aldın.'; if (this.gun5Iler(j) < w.h[j].n) return 'Görev henüz bitmedi.'; this.s.para += this.gun5Para(j); w.al[j] = 1; this.s.gun5T++; this.xpVer(20 + this.s.lv*2); return null; };
P.gun5Hep = function (c) { const w = this.s.gun5; if (!w || w.al.some(x => !x)) return 'Önce beş görevi de bitir.'; if (w.hep || c.gun5 >= w.no) return 'Bugünkü hediyeni aldın.'; w.hep = 1; c.gun5 = w.no; c.hiz4 += 600; this.s.gun5H = (this.s.gun5H || 0) + 1; return null; };
// ——— şirket görevleri: sıradakini beklemeden biten her görevin ödülü alınır
P.gorevDurumJ = function (j) { const g = K.GOREV[j], s = this.s, al = j < s.gorev || !!s.gorevE[j]; return {...g, j, al, tamam:!al && !!g.k(this)}; };
P.gorevHazir = function () { const l = []; for (let j = this.s.gorev; j < K.GOREV.length; j++) if (!this.s.gorevE[j] && K.GOREV[j].k(this)) l.push(j); return l; };
P.gorevSayi = function () { return this.s.gorev + Object.keys(this.s.gorevE).filter(j => +j >= this.s.gorev).length; };
P.gorevDurum = function () { const s = this.s; if (s.gorev >= K.GOREV.length) return null; const h = this.gorevHazir(); return this.gorevDurumJ(h.length ? h[0] : s.gorev); };
P.gorevAl = function (j) { const s = this.s, g = j == null ? this.gorevDurum() : j < K.GOREV.length && j >= 0 ? this.gorevDurumJ(j) : null; if (!g || !g.tamam) return 'Görev bitmedi.'; s.gorevE[g.j] = 1; while (s.gorevE[s.gorev]) { delete s.gorevE[s.gorev]; s.gorev++; } s.para += g.o; this.xpVer(g.x || 15); return null; };
// yeni görevler yalnızca sona eklenir: kayıtlar sıra numarasını tutar
let seriNo = 0; const kat = (l, f) => { seriNo++; l.forEach((x, i) => K.GOREV.push({...f(x, i), seri:seriNo})); }, Mn = 1e6, bin = n => n.toLocaleString('tr');
kat([[250,20],[500,35],[1000,70],[2000,120],[3500,200],[6000,350],[10000,600]], ([n,o]) => ({ad:`${bin(n)} daire sat`,d:'Şirketin kurulduğundan beri satılan bütün daireler sayılır.',k:q=>q.s.ist.satilan>=n,v:q=>[q.s.ist.satilan,n],o:o*Mn,x:n/4}));
kat([[5,8],[15,20],[30,45],[50,80],[80,140],[120,240],[200,450]], ([n,o]) => ({ad:`${n} bina bitir`,d:'Anahtar teslim ettiğin her bina sayılır.',k:q=>q.s.ist.bitti>=n,v:q=>[q.s.ist.bitti,n],o:o*Mn,x:n*4}));
kat([[10,50],[20,110],[35,220],[50,400]], ([n,o]) => ({ad:`${n} ilçede ofisin olsun`,d:'Bütün şehirlerdeki ilçeler sayılır.',k:q=>q.s.acik.length>=n,v:q=>[q.s.acik.length,n],o:o*Mn,x:n*8}));
kat([[3,180],[5,500]], ([n,o]) => ({ad:`${n} şehirde ol`,d:'Şehirler bölümünden bölge müdürlüğü aç.',k:q=>q.s.sehir.length>=n,v:q=>[q.s.sehir.length,n],o:o*Mn,x:300}));
kat([[50,20],[150,60],[400,150]], ([n,o]) => ({ad:`${n} dairen kirada olsun`,d:'Biten binalardaki boş daireleri kiraya ver.',k:q=>Object.values(q.s.proje).reduce((t,p)=>t+p.kira,0)>=n,v:q=>[Object.values(q.s.proje).reduce((t,p)=>t+p.kira,0),n],o:o*Mn,x:n}));
kat([[5,25],[15,70],[30,160]], ([n,o]) => ({ad:`${n} kentsel dönüşüm tamamla`,d:'Çoğunluk imzasını topladığın her bina sayılır.',k:q=>q.s.ist.donusum>=n,v:q=>[q.s.ist.donusum,n],o:o*Mn,x:n*15}));
kat([[3,120],[8,280],[20,650]], ([n,o]) => ({ad:`${n} kamu ihalesi kazan`,d:'Okuldan stadyuma bütün kamu işleri sayılır.',k:q=>(q.s.ist.ihale||0)>=n,v:q=>[q.s.ist.ihale||0,n],o:o*Mn,x:n*30}));
kat([[1,15],[5,60],[15,180]], ([n,o]) => ({ad:n>1?`${n} açık artırma kazan`:'Bir açık artırma kazan',d:'Belediye arsaları haritada mor etiketle çıkar.',k:q=>(q.s.say.mezat||0)>=n,v:q=>[q.s.say.mezat||0,n],o:o*Mn,x:n*20}));
kat([[3,300],[5,700]], ([n,o]) => ({ad:`${n} rakibi satın al`,d:'Nakit sıkıntısındayken fiyatları düşer.',k:q=>(q.s.devral||0)>=n,v:q=>[q.s.devral||0,n],o:o*Mn,x:n*120}));
kat([[10,20],[40,80],[100,200]], ([n,o]) => ({ad:`${n} reklam yayınla`,d:'El ilanından lansman gecesine hepsi sayılır.',k:q=>q.s.reklamS>=n,v:q=>[q.s.reklamS,n],o:o*Mn,x:n*3}));
kat([[5,300],[10,600],[50,2000],[100,4000]], ([n,o]) => ({ad:`Kasanda ${n} milyar biriktir`,d:'Aynı anda kasada duran para sayılır.',k:q=>q.s.para>=n*1e9,v:q=>[Math.max(0,q.s.para)/1e9,n],o:o*Mn,x:n*20}));
kat([[10,15],[15,60],[20,180],[25,500],[30,1200]], ([n,o]) => ({ad:`Seviye ${n} ol`,d:'Daire sattıkça ve bina bitirdikçe yükselirsin.',k:q=>q.s.lv>=n,v:q=>[q.s.lv,n],o:o*Mn,x:0}));
kat([[7,10],[30,60],[100,250],[250,700]], ([n,o]) => ({ad:`${n} günlük görev bitir`,d:'Her gün beş yeni görev gelir.',k:q=>q.s.gun5T>=n,v:q=>[q.s.gun5T,n],o:o*Mn,x:n*2}));
K.GOREV.push(
 {ad:'Kadroyu tamamla',d:'Altı görevin altısında da çalışanın olsun.',k:o=>Object.keys(K.ROL).every(r=>o.s.kadro[r]),o:30e6,x:100}, {ad:'Genel merkez kulesi',d:'Merkez ofisini en üst kademeye çıkar.',k:o=>o.s.merkez>=K.MERKEZ.length-1,o:150e6,x:300},
 {ad:'Bankaların gözdesi',d:'Kredi notunu 1700 yap.',k:o=>o.s.banka.not>=1700,v:o=>[o.s.banka.not,1700],o:60e6,x:120}, {ad:'Borçsuz şirket',d:'En az bir kredi kapat ve hiç borcun kalmasın.',k:o=>(o.s.say.borcKapat||0)>0&&!o.s.borc,o:20e6,x:60},
 {ad:'Boş para kalmasın',d:'Vadeli hesaplarında toplam 100 milyon dursun.',k:o=>o.mevduatToplam()>=1e8,v:o=>[o.mevduatToplam()/1e6,100],o:30e6,x:60}, {ad:'Sağlam müteahhit',d:'En az 10 biten binan olsun ve hepsi zeminine uysun.',k:o=>{const l=bitti(o);return l.length>=10&&l.every(p=>!p.hasar&&!o.zayif(p))},o:60e6,x:150},
 {ad:'Adın yeter',d:'İtibarını 100 yap.',k:o=>o.s.itibar>=99.5,v:o=>[o.s.itibar,100],o:25e6,x:100}, {ad:'Stadyum yap',d:'Seviye 16 olunca çıkan stadyum ihalesini kazan ve bitir.',k:o=>o.s.eser.some(e=>e.t==='stadyum'&&e.p>=1),o:350e6,x:500},
 {ad:'Altı eser',d:'Altı farklı kamu yapısının hepsinden birer tane bitir.',k:o=>new Set(o.s.eser.filter(e=>e.p>=1).map(e=>e.t)).size>=6,v:o=>[new Set(o.s.eser.filter(e=>e.p>=1).map(e=>e.t)).size,6],o:800e6,x:900}, {ad:'Karma proje bitir',d:'Seviye 15 ile açılır, 4.200 m² arsa ister.',k:o=>bitti(o,p=>p.tip==='karma').length>0,o:200e6,x:400},
 {ad:'Ofis patronu',d:'Beş ofis binası bitir.',k:o=>bitti(o,p=>p.tip==='ofis').length>=5,v:o=>[bitti(o,p=>p.tip==='ofis').length,5],o:120e6,x:250}, {ad:'Gökyüzü koleksiyonu',d:'On rezidans bitir.',k:o=>bitti(o,p=>p.tip==='rezidans').length>=10,v:o=>[bitti(o,p=>p.tip==='rezidans').length,10],o:400e6,x:600},
 {ad:'Usta ekipler',d:'Üç ekip türünü de en üst seviyeye eğit.',k:o=>Object.values(o.s.ekipLv).every(x=>x>=8),v:o=>[Object.values(o.s.ekipLv).reduce((a,b)=>a+b,0),24],o:150e6,x:300}, {ad:'Şehrin bir numarası',d:'Şirket değerin bütün rakiplerini geçsin ve en az 5 milyar olsun.',k:o=>{const d=o.sirketDeger();return d>=5e9&&o.rakipler().every(f=>o.rakipDeger(f.r)<d)},o:300e6,x:400});
Object.assign(K, {GUN5});
if (typeof module !== 'undefined') module.exports = K;
})(this);
