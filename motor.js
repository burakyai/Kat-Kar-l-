// KAT KARŞILIĞI — oyun motoru. Ekrandan bağımsızdır, Node ile test edilir.
(function (kok) {
'use strict';
const AY = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
// İlçe: [m² satış fiyatı (bin), açılma seviyesi, aranan daire 0 küçük 1 orta 2 geniş] — oyun içi değerlerdir
const ILCE = {
 'Esenyurt':[42,1,0],'Sultanbeyli':[40,1,1],'Gaziosmanpaşa':[46,1,1],'Sancaktepe':[45,1,1],
 'Sultangazi':[41,2,1],'Esenler':[43,2,1],'Arnavutköy':[38,2,2],'Bağcılar':[47,2,1],'Çatalca':[35,3,2],
 'Pendik':[52,3,1],'Avcılar':[50,3,0],'Büyükçekmece':[49,3,2],'Küçükçekmece':[54,4,1],'Güngören':[55,4,1],
 'Bayrampaşa':[56,4,1],'Çekmeköy':[58,5,2],'Tuzla':[55,5,2],'Beylikdüzü':[53,5,2],'Kartal':[64,6,1],
 'Ümraniye':[66,6,1],'Bahçelievler':[68,6,1],'Eyüpsultan':[67,7,1],'Başakşehir':[70,7,2],'Maltepe':[76,8,1],
 'Kağıthane':[80,8,0],'Zeytinburnu':[84,9,1],'Fatih':[78,9,0],'Ataşehir':[92,10,1],'Üsküdar':[98,11,1],
 'Beykoz':[104,12,2],'Beyoğlu':[108,13,0],'Bakırköy':[112,14,2],'Şişli':[118,15,0],'Kadıköy':[135,16,1],
 'Sarıyer':[150,18,2],'Beşiktaş':[165,20,0]};
const BASLANGIC = ['Esenyurt','Gaziosmanpaşa','Sancaktepe','Sultanbeyli'];
const ZEMIN = [{ad:'Sağlam kaya',k:'kaya'},{ad:'Orta sert zemin',k:'orta'},{ad:'Gevşek zemin',k:'gevsek'}];
const TEMEL = [{ad:'Tekil temel',m:.6,g:0,n:'Yalnızca sağlam kayada güvenli'},{ad:'Radye temel',m:1.3,g:1,n:'Kaya ve orta sert zeminde güvenli'},{ad:'Kazıklı temel',m:2.6,g:2,n:'Her zeminde güvenli'}];
const KALITE = [{ad:'Ekonomik',f:.88,m:.7,i:-1},{ad:'Standart',f:1,m:1,i:1},{ad:'Lüks',f:1.3,m:1.75,i:3}];
const KARMA = [{ad:'Küçük daire',t:'1+1',m:64,f:1.07},{ad:'Orta daire',t:'2+1',m:98,f:1},{ad:'Geniş daire',t:'3+1',m:140,f:.95}];
const TIP = {
 apartman:{ad:'Apartman',lv:1,kat:5,min:0,f:1,e:1,n:'Mahalle arası, hızlı biter'},
 butik:{ad:'Butik bina',lv:3,kat:7,min:0,f:1.1,e:1.05,n:'Az daire, yüksek fiyat'},
 site:{ad:'Site',lv:5,kat:11,min:1800,f:1.15,e:1.15,n:'Havuzlu, bahçeli bloklar'},
 ofis:{ad:'Ofis binası',lv:8,kat:15,min:1200,f:1.24,e:1.2,n:'Şirketlere satılır'},
 rezidans:{ad:'Rezidans',lv:11,kat:28,min:1500,f:1.42,e:1.35,n:'Gökdelen, manzara'},
 karma:{ad:'Karma proje',lv:15,kat:34,min:4200,f:1.5,e:1.5,n:'AVM, ofis ve konut kuleleri'}};
const MALZ = {cimento:{ad:'Çimento',b:'ton',p:3600},demir:{ad:'Demir',b:'ton',p:27000},tugla:{ad:'Tuğla',b:'palet',p:7500},ince:{ad:'İnce işler',b:'paket',p:13500}};
const EKIP = {kazi:{ad:'Hafriyat ekibi',c:2.4e6},kaba:{ad:'Kaba inşaat ekibi',c:3.6e6},ince:{ad:'İnce iş ekibi',c:3e6}};
// aşama: [ad, ekip, işçilik/m², malzeme/m²]
const ASAMA = {
 yikim:{ad:'Yıkım',e:'kazi',i:500,m:{}}, ruhsat:{ad:'Ruhsat',e:null,i:400,m:{}},
 hafriyat:{ad:'Hafriyat',e:'kazi',i:550,m:{}}, temel:{ad:'Temel',e:'kaba',i:700,m:{cimento:.12,demir:.018}},
 kaba:{ad:'Kaba inşaat',e:'kaba',i:1650,m:{cimento:.28,demir:.032,tugla:.1}}, ince:{ad:'İnce işler',e:'ince',i:2000,m:{ince:.3}},
 iskan:{ad:'İskân',e:null,i:200,m:{}}};
const ON_FIYAT = {yikim:0,ruhsat:0,hafriyat:0,temel:.78,kaba:.86,ince:.94,iskan:1,bitti:1};
const RAKIP = [{ad:'Karabey Yapı',r:'#8E2F5C'},{ad:'Tunçel İnşaat',r:'#2F7D5B'},{ad:'Akdoruk Konut',r:'#6A4FB3'}];
const SAHIP = ['Hacer Teyze','Emekli Rıza Bey','Bakkal Sefer','Nermin Hanım','Şoför Kâzım','Terzi Müzeyyen','Doktor Cevdet Bey','Kasap İdris','Öğretmen Belgin','Muhtar Yaşar'];
const ALICI = ['Yeni evli çift','Emekli albay','Yazılımcı Deniz','Gurbetçi aile','Diş hekimi Pelin','Esnaf kooperatifi','Öğretmen çift','Nakliyeci Cemal'];

const rnd = s => { let t = (s + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sik = (v,a,b) => Math.max(a, Math.min(b, v));
const toplam = o => Object.values(o).reduce((a,b)=>a+b,0);

class Oyun {
 constructor(harita, kayit) {
  this.H = harita; this.olaylar = []; this.rs = Math.random;
  this.ilce = harita.d.map(d => d.n);
  // arsaların değişmeyen özellikleri haritadan ve sıra numarasından türetilir
  this.arsa = harita.plots.map((p,i) => ({i,x:p[0],y:p[1],w:p[2],h:p[3],a:p[4],d:p[5],yon:p[8]||1,mah:harita.m[p[6]].n,cad:harita.names[p[7]],
   m2:Math.round(p[2]*p[3]/10)*10, zemin:rnd(i*7+1)<.34?0:rnd(i*7+2)<.6?1:2, emsal:Math.round((1.4+rnd(i*7+3)*.9)*20)/20, konum:.93+rnd(i*7+4)*.17}));
  this.s = kayit || null; if (kayit && this.tamamla) this.tamamla();
 }
 static yeni(harita, ad, renk, ilceAd) {
  const o = new Oyun(harita);
  const s = o.s = {v:1, ad, renk, gun:60, para:20e6, lv:1, xp:0, itibar:50, borc:0, hiz:1, depo:{cimento:0,demir:0,tugla:0,ince:0}, kap:1200, kapLv:0,
   ekip:{kazi:1,kaba:1,ince:1}, ekipLv:{kazi:0,kaba:0,ince:0}, oto:true, piyasa:{}, endeks:1, egim:0, acik:[], ilan:{}, proje:{}, rakip:{}, talep:[], gorev:0, sayac:0,
   ist:{bitti:0,satilan:0,ciro:0,donusum:0,m2:0,alinan:0}, log:[], sonOlay:60, olay:null, son:0, kasa:[]};
  for (const k in MALZ) { const h=[]; let p=1; for (let i=0;i<40;i++){p=sik(p+(Math.random()-.5)*.07+(1-p)*.06,.7,1.4);h.push(+p.toFixed(3));} s.piyasa[k]={o:p,h}; }
  const d = o.ilce.indexOf(ilceAd); s.acik.push(d);
  // ilk anlaşma: küçük, sağlam zeminli, kat karşılığı
  const ad0 = o.arsa.filter(a => a.d===d&&a.zemin===1).sort((a,b)=>Math.abs(a.m2-800)-Math.abs(b.m2-800))[0];
  s.ilk = ad0.i; s.ilan[ad0.i] = {t:'kat',istek:40,min:40,sahip:'Hacer Teyze',bit:99999,hak:3,ilk:1};
  if (o.tamamla) o.tamamla(); o.ilanDoldur(); return o;
 }
 ekle(tur, metin, ek) { this.olaylar.push({tur,metin,...ek}); this.s.log.unshift({g:Math.floor(this.s.gun),m:metin}); if (this.s.log.length>40) this.s.log.pop(); }
 // ——— zaman
 tarih() { const g=Math.floor(this.s.gun), yil=2027+Math.floor(g/360), ay=Math.floor(g%360/30); return {yil,ay,gun:g%30+1,ad:`${g%30+1} ${AY[ay]} ${yil}`,mevsim:ay<2||ay===11?'Kış':ay<5?'İlkbahar':ay<8?'Yaz':'Sonbahar'}; }
 xpGerek(l=this.s.lv) { return Math.round(100*Math.pow(1.33,l-1)); }
 xpVer(x) { const s=this.s; s.xp+=x; while (s.xp>=this.xpGerek()) { s.xp-=this.xpGerek(); s.lv++; const ac=[...Object.values(TIP).filter(t=>t.lv===s.lv).map(t=>t.ad),...this.ilce.filter(n=>ILCE[n]&&ILCE[n][1]===s.lv&&(!this.ilceGorunur||this.ilceGorunur(n)))]; this.ekle('seviye',`Seviye ${s.lv} oldun`,{ac}); } }
 itibar(x) { this.s.itibar=sik(this.s.itibar+x,0,100); }
 // ——— fiyatlar
 m2Fiyat(a) { return ILCE[this.ilce[a.d]][0]*1120*a.konum; }
 arsaDeger(a) { return Math.round(a.m2*a.emsal*this.m2Fiyat(a)*.27*(.6+.4*this.s.endeks)/1e4)*1e4; }
 malzFiyat(k) { return MALZ[k].p*this.s.piyasa[k].o; }
 ofisBedeli(d) { const f=ILCE[this.ilce[d]]; return Math.round(f[0]*f[0]*700/1e5*Math.max(1,f[1]*.5))*1e5; }
 limit() { return 10e6*this.s.lv+this.s.ist.ciro*.06; }
 sinif(a) { const f=ILCE[this.ilce[a.d]][0]; return f<60?0:f<100?1:2; }
 hesap(a, pl, ilan) { // proje hesabı: plan = {tip,temel,kalite,karma}
  const T=TIP[pl.tip], K=KARMA[pl.karma], Q=KALITE[pl.kalite];
  const alan=Math.round(a.m2*a.emsal*T.e/10)*10, n=Math.max(2,Math.floor(alan*.88/K.m)), kat=sik(Math.round(alan/(a.m2*(T.kat>12?.24:.38))),2,T.kat);
  const pay = ilan && ilan.t!=='sat' ? ilan.pay/100 : 0, sahipN=Math.round(n*pay), benim=n-sahipN;
  let iscilik=0, malz={};
  for (const k in ASAMA) { if (k==='yikim'&&!(ilan&&ilan.t==='don')) continue; const A=ASAMA[k]; iscilik+=A.i*alan*(k==='temel'?TEMEL[pl.temel].m:1);
   for (const m in A.m) malz[m]=(malz[m]||0)+A.m[m]*alan*(k==='temel'?TEMEL[pl.temel].m:m==='ince'?Q.m:1); }
  let mal=0; for (const m in malz) mal+=malz[m]*this.malzFiyat(m);
  const uyK=ILCE[this.ilce[a.d]][2], uyum=pl.tip==='ofis'?1:[1,.72,.5][Math.abs(uyK-pl.karma)], sf=[1,.62,.3][Math.abs(this.sinif(a)-pl.kalite)];
  const birim=K.m*this.m2Fiyat(a)*K.f*Q.f*T.f*(pl.kalite>this.sinif(a)?.95:1);
  const gun=Object.keys(ASAMA).filter(k=>k!=='yikim'||(ilan&&ilan.t==='don')).reduce((t,k)=>t+this.sure(k,alan,kat),0);
  return {alan,n,kat,sahipN,benim,iscilik:Math.round(iscilik),malz,malzTL:Math.round(mal),maliyet:Math.round(iscilik+mal),birim,ilgi:uyum*sf,ciro:birim*benim*this.s.endeks,gun,guvenli:TEMEL[pl.temel].g>=a.zemin};
 }
 sure(k,alan,kat) { return {yikim:8,ruhsat:8,hafriyat:8+alan/220,temel:10+alan/190,kaba:kat*6+alan/260,ince:14+alan/110,iskan:7}[k]; }
 // ——— ilanlar
 ilanDoldur() { const s=this.s;
  for (const d of s.acik) { const bos=this.arsa.filter(a=>a.d===d&&!s.ilan[a.i]&&!s.proje[a.i]&&!s.rakip[a.i]&&!(s.ofisA&&s.ofisA[a.i])); let var_=this.arsa.filter(a=>a.d===d&&s.ilan[a.i]&&s.ilan[a.i].t!=='benim').length;
   while (var_<5&&bos.length) { const a=bos.splice(Math.floor(Math.random()*bos.length),1)[0]; const bu=this.arsa.filter(q=>q.d===d&&s.ilan[q.i]).map(q=>s.ilan[q.i].t); let y=this.ilanUret(a); for (let z=0;z<12&&var_>2&&((!bu.includes('sat')&&y.t!=='sat')||(bu.includes('sat')&&!bu.includes('kat')&&y.t!=='kat'));z++) y=this.ilanUret(a); s.ilan[a.i]=y; var_++; } } }
 ilanUret(a) { const r=Math.random(), s=this.s, bit=Math.round(s.gun+90+Math.random()*170), sahip=SAHIP[Math.floor(Math.random()*SAHIP.length)];
  if (r<.42) return {t:'sat',fiyat:Math.round(this.arsaDeger(a)*(.88+Math.random()*.3)/1e4)*1e4,bit,sahip};
  const ist=Math.round(46+this.sinif(a)*5+Math.random()*9);
  if (r<.74||s.lv<2) return {t:'kat',istek:ist,min:Math.round(ist-4-Math.random()*8),bit,sahip,hak:3};
  const m=6+Math.floor(Math.random()*9); return {t:'don',istek:ist+3,bit:bit+60,sahip:'Apartman sakinleri',hak:4,sakin:Array.from({length:m},()=>({e:Math.round(ist-9+Math.random()*14),i:Math.round((.15+Math.random()*.75)*10)/10,ok:0}))};
 }
 arsaAl(i) { const s=this.s, l=s.ilan[i]; if (!l||l.t!=='sat') return 'Bu arsa artık satılık değil.'; if (s.para<l.fiyat) return 'Kasada yeterli para yok.'; s.para-=l.fiyat; s.ist.alinan++; s.ilan[i]={t:'benim',maliyet:l.fiyat,bit:1e9}; this.xpVer(10); this.ekle('iyi',`${this.arsa[i].mah} arsası senin`); return null; }
 arsaSat(i) { const s=this.s,l=s.ilan[i]; if (!l||l.t!=='benim') return 'Bu arsa senin değil.'; const f=Math.round(this.arsaDeger(this.arsa[i])*.9); s.para+=f; delete s.ilan[i]; this.ekle('bilgi',`Arsa satıldı: +${this.tl(f)}`); return null; }
 teklif(i,pay) { // kat karşılığı pazarlığı
  const s=this.s,l=s.ilan[i]; if (!l||l.t!=='kat') return {ok:0,m:'İlan kalkmış.'};
  const esik=l.min-(s.itibar-50)*.06; if (pay>=esik) { l.t='anlasma'; l.kok='kat'; l.pay=pay; l.bit=s.gun+400; s.ist.alinan++; this.xpVer(10); return {ok:1,m:pay>=l.istek?'Allah bereket versin, hemen imzalayalım.':'Tamam, sana güveniyorum. Anlaştık.'}; }
  l.hak--; if (l.hak<=0) { this.rakibeVer(i); return {ok:0,bitti:1,m:'Vakit kaybettirdin. Başka müteahhitle el sıkıştım.'}; }
  const f=esik-pay; return {ok:0,m:f>10?'Dalga mı geçiyorsun evladım?':f>4?'Bu rakama olmaz, komşu çok daha iyisini aldı.':'Az daha çıkarsan konuşuruz.'}; }
 toplanti(i,pay,yardim) { // kentsel dönüşüm: salt çoğunluk gerekir
  const s=this.s,l=s.ilan[i]; if (!l||l.t!=='don') return {ok:0,m:'İlan kalkmış.'};
  l.hak--; let ok=0; for (const k of l.sakin) { if (pay+yardim*9*k.i+(s.itibar-50)*.06>=k.e+2.5) k.ok=1; if (k.ok) ok++; }
  if (ok>l.sakin.length/2) { const b=this.yardimBedeli(l,yardim); if (s.para<b) { l.hak++; return {ok:0,imza:ok,m:'İmzalar tamam ama kasada taşınma yardımı için para yok.'}; } s.para-=b; l.t='anlasma'; l.kok='don'; l.pay=pay; l.bit=s.gun+400; s.ist.alinan++; s.ist.donusum++; this.xpVer(30); return {ok:1,imza:ok,m:'Çoğunluk sağlandı, bina boşaltılıyor.'}; }
  if (l.hak<=0) { this.rakibeVer(i); return {ok:0,bitti:1,imza:ok,m:'Sakinler toplantıdan kalktı, başka firmayla anlaştılar.'}; }
  return {ok:0,imza:ok,m:`${ok} imza var, ${Math.floor(l.sakin.length/2)+1} gerekiyor.`}; }
 yardimBedeli(l,y) { return Math.round(l.sakin.length*y*600000/1e4)*1e4; }
 rakibeVer(i) { const s=this.s; delete s.ilan[i]; const r=Math.floor(Math.random()*RAKIP.length), a=this.arsa[i]; s.rakip[i]={r,b:s.gun,s:100+Math.random()*140,kat:3+Math.floor(Math.random()*(5+this.sinif(a)*6))}; }
 ilceAc(d) { const s=this.s,n=this.ilce[d],f=ILCE[n]; if (!f) return 'Bu ilçede henüz arsa yok.'; if (s.acik.includes(d)) return null; if (s.lv<f[1]) return `Seviye ${f[1]} gerekiyor.`; const b=this.ofisBedeli(d); if (s.para<b) return 'Kasada yeterli para yok.'; s.para-=b; s.acik.push(d); this.ilanDoldur(); this.xpVer(20); this.ekle('iyi',`${n} ofisi açıldı`); return null; }
 // ——— proje
 basla(i,pl) { const s=this.s,l=s.ilan[i],a=this.arsa[i]; if (!l||(l.t!=='benim'&&l.t!=='anlasma')) return 'Önce arsa için anlaş.'; const T=TIP[pl.tip]; if (s.lv<T.lv) return `${T.ad} için seviye ${T.lv} gerekiyor.`; if (a.m2<T.min) return `${T.ad} için en az ${T.min} m² arsa gerekir.`;
  const kok=l.t==='benim'?'sat':l.kok, h=this.hesap(a,pl,{t:kok,pay:l.pay});
  s.proje[i]={...pl,i,kok,alan:h.alan,n:h.n,kat:h.kat,sahipN:h.sahipN,benim:h.benim,satilan:0,kira:0,birim:h.birim,ilgi:h.ilgi,guvenli:h.guvenli,as:Object.keys(ASAMA).filter(k=>k!=='yikim'||kok==='don'),ai:0,p:0,satis:false,fark:0,basla:s.gun,harcanan:l.maliyet||0,gelir:0,kusur:0,birikim:0};
  delete s.ilan[i]; this.ekle('iyi',`${a.mah} şantiyesi kuruldu`); return null; }
 asama(p) { return p.ai>=p.as.length?'bitti':p.as[p.ai]; }
 ekipBos(e) { return this.s.ekip[e]-Object.values(this.s.proje).filter(p=>p.ekip===e).length; }
 fiyat(p) { return p.birim*this.s.endeks*(1+p.fark)*ON_FIYAT[this.asama(p)]; }
 bosDaire(p) { return p.benim-p.satilan-p.kira; }
 satisHizi(p) { const on=ON_FIYAT[this.asama(p)]; if (!on) return 0; return Math.max(.018,p.benim*.011)*p.ilgi*(.55+this.s.itibar/110)*Math.exp(-5.5*p.fark)*(on<1?.75:1.25)*(.4+.6*this.s.endeks)*(p.kusur>1?.6:1); }
 sat(p,n,carpan=1) { const s=this.s; n=Math.min(n,this.bosDaire(p)); if (n<1) return 0; const f=Math.round(this.fiyat(p)*carpan*n); p.satilan+=n; p.gelir+=f; s.para+=f; s.ist.satilan+=n; s.ist.ciro+=f; this.xpVer(2*n); return f; }
 kirala(i,n) { const p=this.s.proje[i]; n=n>0?Math.min(n,this.bosDaire(p)):Math.max(n,-p.kira); p.kira+=n; }
 kiraGun() { return Object.values(this.s.proje).reduce((t,p)=>t+(p.kira?p.kira*p.birim*this.s.endeks*.0045/30:0),0); }
 maasGun() { return !this.s.ist.alinan?0:toplam(this.s.ekip)*9000; }
 bitir(p) { const s=this.s,a=this.arsa[p.i]; p.bitis=s.gun; s.ist.bitti++; s.ist.m2+=p.alan; this.itibar(KALITE[p.kalite].i+(p.guvenli?2:-5)-p.kusur*2); this.xpVer(Math.round(40+p.alan/14)); this.ekle('bitti',`${a.mah} projesi iskânını aldı`,{i:p.i}); }
 // ——— malzeme
 depoBos() { return Math.max(0,this.s.kap-toplam(this.s.depo)); }
 malzAl(k,n) { const s=this.s; n=Math.floor(Math.min(n,this.depoBos())); if (n<1) return 'Depoda yer yok.'; const b=n*this.malzFiyat(k); if (s.para<b) return 'Kasada yeterli para yok.'; s.para-=b; s.depo[k]+=n; s.alisti=1; return null; }
 depoBedel() { return Math.round(1.2e6*Math.pow(1.45,this.s.kapLv)/1e5)*1e5; }
 depoBuyut() { const s=this.s,b=this.depoBedel(); if (s.para<b) return 'Kasada yeterli para yok.'; s.para-=b; s.kapLv++; s.kap=Math.round(s.kap*1.4/50)*50; return null; }
 ekipBedel(e) { return Math.round(EKIP[e].c*Math.pow(1.55,this.s.ekip[e]-1)/1e5)*1e5; }
 ekipAl(e) { const s=this.s,b=this.ekipBedel(e); if (s.para<b) return 'Kasada yeterli para yok.'; s.para-=b; s.ekip[e]++; return null; }
 egitBedel(e) { return Math.round(2e6*Math.pow(1.7,this.s.ekipLv[e])/1e5)*1e5; }
 egit(e) { const s=this.s,b=this.egitBedel(e); if (s.ekipLv[e]>=8) return 'Bu ekip en üst seviyede.'; if (s.para<b) return 'Kasada yeterli para yok.'; s.para-=b; s.ekipLv[e]++; return null; }
 krediCek(x) { const s=this.s; x=Math.min(x,this.limit()-s.borc); if (x<1) return 'Kredi limitin dolu.'; s.para+=x; s.borc+=x; return null; }
 krediOde(x) { const s=this.s; x=Math.min(x,s.borc,Math.max(0,s.para)); if (x<1) return 'Ödenecek tutar yok.'; s.para-=x; s.borc-=x; return null; }
 konkordato() { const s=this.s; if (s.para>=0) return 'Buna gerek yok.'; s.para=8e6; s.borc=Math.round(s.borc*.6); this.itibar(-25); this.ekle('kotu','Borçlar yapılandırıldı, itibarın sarsıldı'); return null; }
 // ——— zaman akışı
 ilerle(dt) { while (dt>0) { const d=Math.min(dt,.5); this.adim(d); dt-=d; } }
 adim(dt) { const s=this.s, g0=Math.floor(s.gun); s.gun+=dt; const kis=this.tarih().mevsim==='Kış';
  for (const i in s.proje) { const p=s.proje[i], k=this.asama(p); p.bekle=null; if (k==='bitti') { if (p.ekip) p.ekip=null; continue; }
   const A=ASAMA[k];
   if (A.e!==(p.ekip||null)) { p.ekip=null; if (A.e) { if (this.ekipBos(A.e)>0) p.ekip=A.e; else { p.bekle='ekip'; continue; } } }
   if (p.dur&&p.dur>s.gun) { p.bekle='dur'; continue; }
   if (s.para<0) { p.bekle='para'; continue; }
   const gun=this.sure(k,p.alan,p.kat), hiz=(this.hizCarpan?this.hizCarpan():1)*(A.e?1+s.ekipLv[A.e]*.12:1)*(kis&&(k==='temel'||k==='kaba')?.75:1); let o=Math.min(dt*hiz/gun,1-p.p);
   const car=k==='temel'?TEMEL[p.temel].m:1; let eksik=null;
   if (!p.ted) for (const m in A.m) { const ger=A.m[m]*p.alan*(m==='ince'?KALITE[p.kalite].m:car)*o; if (s.depo[m]+1e-9<ger) { if (s.oto) { const al=ger-s.depo[m], b=al*this.malzFiyat(m)*1.12; s.para-=b; p.harcanan+=b; s.depo[m]+=al; } else eksik=m; } }
   if (eksik) { p.bekle='malzeme'; p.eksik=eksik; continue; }
   for (const m in A.m) { const ger=A.m[m]*p.alan*(m==='ince'?KALITE[p.kalite].m:car)*o; if (p.ted) { const b=ger*this.malzFiyat(m)*(1-p.ted.ind); s.para-=b; p.harcanan+=b; continue; } s.depo[m]=Math.max(0,s.depo[m]-ger); p.harcanan+=s.oto?0:ger*MALZ[m].p; }
   const is=A.i*p.alan*car*o*(this.giderCarpan?this.giderCarpan():1); s.para-=is; p.harcanan+=is; p.p+=o;
   if (p.p>=.99999) { p.p=0; p.ai++; p.ekip=null; const y=this.asama(p); if (y==='bitti') this.bitir(p); else if (y==='temel'&&!p.satis&&p.benim>0) this.ekle('bilgi',`${this.arsa[i].mah}: topraktan satış açılabilir`,{i:+i}); }
  }
  for (const i in s.proje) { const p=s.proje[i]; if (p.satis&&this.bosDaire(p)>0) { p.birikim+=this.satisHizi(p)*dt*(.5+Math.random()); if (p.birikim>=1) { const n=Math.floor(p.birikim); p.birikim-=n; const f=this.sat(p,n); if (f) this.olaylar.push({tur:'satis',i:+i,n,f}); if (!this.bosDaire(p)) this.ekle('iyi',`${this.arsa[i].mah}: bütün dairelerin satıldı`,{i:+i}); } } }
  const g1=Math.floor(s.gun); for (let g=g0+1;g<=g1;g++) this.gunluk(g);
 }
 gunluk(g) { const s=this.s;
  s.para+=this.kiraGun()-this.maasGun()-(s.banka?0:s.borc*.028/30);
  if (g%3===0) for (const k in s.piyasa) { const q=s.piyasa[k]; if (!q.s||q.s<g) { q.s=g+25+Math.random()*60; q.hd=.74+Math.random()*.62; } q.o=sik(q.o+(q.hd-q.o)*.06+(Math.random()-.5)*.045,.65,1.5); q.h.push(+q.o.toFixed(3)); if (q.h.length>60) q.h.shift(); }
  if (g%10===0) { s.egim=sik(s.egim+(Math.random()-.5)*.012+(1.02-s.endeks)*.015,-.02,.02); s.endeks=sik(s.endeks+s.egim,.8,1.3); s.kasa.push(Math.round(s.para/1e4)); if (s.kasa.length>60) s.kasa.shift(); }
  if (g%5===0) { for (const i in s.ilan) { const l=s.ilan[i]; if (l.t==='benim') continue; if (s.gun>l.bit) { if (l.t==='anlasma') { this.itibar(-4); this.ekle('kotu',`${this.arsa[i].mah}: başlamadığın için anlaşma düştü`); } if (Math.random()<.5) this.rakibeVer(i); else delete s.ilan[i]; } }
   for (const i in s.rakip) if (s.gun>s.rakip[i].b+s.rakip[i].s+700) delete s.rakip[i];
   const ad=Object.keys(s.ilan).filter(i=>!s.ilan[i].ilk&&['sat','kat'].includes(s.ilan[i].t)&&+i!==this.bakilan); if (s.ist.bitti>0&&ad.length>3&&Math.random()<.055) { const i=ad[Math.floor(Math.random()*ad.length)]; this.rakibeVer(i); if (s.rakip[i]) this.ekle('rakip',`${this.rakipAd?this.rakipAd(s.rakip[i].r):RAKIP[s.rakip[i].r].ad}, ${this.arsa[i].mah} arsasını kaptı`,{i:+i}); }
   this.ilanDoldur(); }
  s.talep=s.talep.filter(t=>t.bit>g&&s.proje[t.i]&&this.bosDaire(s.proje[t.i])>=t.n);
  if (g%9===0&&s.talep.length<4&&Math.random()<.6) { const ps=Object.values(s.proje).filter(p=>ON_FIYAT[this.asama(p)]&&this.bosDaire(p)>0&&!s.talep.some(t=>t.i===p.i)); if (ps.length) { const p=ps[Math.floor(Math.random()*ps.length)]; s.talep.push({id:++s.sayac,i:p.i,kim:ALICI[Math.floor(Math.random()*ALICI.length)],n:1+Math.floor(Math.random()*Math.min(5,this.bosDaire(p),1+p.benim*.2)),c:+(1.06+Math.random()*.16).toFixed(2),bit:g+35+Math.floor(Math.random()*30)}); } }
  if (!s.olay&&g-s.sonOlay>48&&Math.random()<.04) this.olaySec(g);
  if (s.para<0&&s.para>-1e5-this.maasGun()*2&&g%10===0) this.ekle('kotu','Kasa eksiye düştü, şantiyeler durdu');
 }
 talepVer(id) { const s=this.s,t=s.talep.find(x=>x.id===id); if (!t) return 'Talep geçmiş.'; const p=s.proje[t.i]; if (!p||this.bosDaire(p)<t.n) return 'Yeterli boş dairen yok.'; const f=this.sat(p,t.n,t.c/(1+p.fark)); s.talep=s.talep.filter(x=>x!==t); this.itibar(.5); s.talepT=(s.talepT||0)+1; this.ekle('iyi',`${t.kim}: ${t.n} daire, +${this.tl(f)}`); return null; }
 // ——— olaylar: seçimin sonucu önceden gösterilmez
 olaySec(g) { const s=this.s, ps=Object.values(s.proje).filter(p=>this.asama(p)!=='bitti'); const uy=OLAY.filter(o=>o.id!==s.sonId&&(!o.as||ps.some(p=>o.as.includes(this.asama(p))))&&(!o.kos||o.kos(this))); if (!uy.length) return; const o=uy[Math.floor(Math.random()*uy.length)]; const p=o.as?ps.filter(p=>o.as.includes(this.asama(p)))[0]:null; s.olay={id:o.id,i:p?p.i:null}; s.sonOlay=g; s.sonId=o.id; this.olaylar.push({tur:'olay'}); }
 olayBilgi() { const s=this.s; if (!s.olay) return null; const o=OLAY.find(x=>x.id===s.olay.id); return {...o,yer:s.olay.i!=null?`${this.arsa[s.olay.i].mah}, ${this.ilce[this.arsa[s.olay.i].d]}`:s.ad}; }
 // bekletilen kararı Nuri Usta verir: işin doğrusunu seçer, toplu indirime yanaşmaz
 olayVekil(gun) { const s=this.s; if (!s.olay||s.gun-s.sonOlay<gun) return null; const o=OLAY.find(x=>x.id===s.olay.id), r=this.olayCevap(o.v||0), m=`Nuri Usta karar verdi, ${o.ad.toLocaleLowerCase('tr')}: ${r}`; s.log.unshift({g:Math.floor(s.gun),m}); return m; }
 olayCevap(n) { const s=this.s,o=OLAY.find(x=>x.id===s.olay.id),p=s.olay.i!=null?s.proje[s.olay.i]:null; if (o.id==='toplu'&&!o.kos(this)) { s.olay=null; return 'Sen düşünürken daireler satıldı. Yatırımcı eli boş döndü.'; } const r=o.sec[n].f(this,p||{alan:1000}); s.olay=null; return r; }
 // ——— görevler
 gorevDurum() { const g=GOREV[this.s.gorev]; return g?{...g,tamam:g.k(this)}:null; }
 gorevAl() { const g=this.gorevDurum(); if (!g||!g.tamam) return 'Görev bitmedi.'; this.s.para+=g.o; this.s.gorev++; this.xpVer(g.x||15); return null; }
 tl(x) { const e=x<0?'-':''; x=Math.abs(x); const f=(v,d)=>v.toFixed(d).replace('.',','); return e+(x>=1e9?f(x/1e9,2)+' Mr':x>=1e8?f(x/1e6,0)+' Mn':x>=1e6?f(x/1e6,1)+' Mn':x>=1e3?Math.round(x/1e3)+' bin':Math.round(x)+''); }
 cevrimdisi(sn) { const g=Math.min(120,sn/20); if (g<3) return null; const s=this.s,p0=s.para,st=s.ist.satilan,b=s.ist.bitti; if (!s.olay) s.sonOlay=s.gun+g; this.ilerle(g); this.olaylar.length=0; return {gun:Math.round(g),para:s.para-p0,satilan:s.ist.satilan-st,bitti:s.ist.bitti-b}; }
}
const ode=(o,x)=>{o.s.para-=x;}, sans=x=>Math.random()<x;
const OLAY = [
 {id:'denetim',g:'denetci',ad:'Yapı denetim geldi',as:['temel','kaba'],m:'Denetçi demir aralıklarını ölçüyor. Birkaç kolonda etriye sıklaştırması eksik görünüyor.',sec:[
  {t:'Kolonları söktür, baştan yap',f:(o,p)=>{ode(o,p.alan*450);p.dur=o.s.gun+6;o.itibar(4);return 'Altı gün kaybettin ama denetçi raporuna "örnek şantiye" yazdı. Haber mahalleye yayıldı.';}},
  {t:'Eksiği beton dökülünce kapanır say',f:(o,p)=>{p.kusur++;p.guvenli=false;if(sans(.55)){ode(o,p.alan*900);p.dur=o.s.gun+14;o.itibar(-7);return 'Denetçi karot aldı. Şantiye on dört gün mühürlendi, ceza kesildi.';}return 'Bu sefer kimse fark etmedi. Ama o kolonlar orada duruyor.';}}]},
 {id:'komsu',g:'komsu',ad:'Komşu şikâyetçi',as:['hafriyat','temel','kaba'],m:'Yan apartmandan Süheyla Hanım kapında: "Evladım sabahın altısında kırıcı mı çalışır? Duvarım da çatladı."',sec:[
  {t:'Duvarını onar, saatleri değiştir',f:(o,p)=>{ode(o,350000);o.itibar(3);return 'Süheyla Hanım ertesi gün işçilere börek getirdi. İki tanıdığını da satış ofisine yolladı.';}},
  {t:'"Ruhsatımız var" de, devam et',f:(o,p)=>{if(sans(.6)){p.dur=o.s.gun+9;o.itibar(-4);return 'Belediyeye dilekçe verdi. Şantiye dokuz gün durdu.';}return 'Söylenerek gitti. Bu kez iş uzamadı.';}}]},
 {id:'tarihi',g:'usta',ad:'Kazıdan küp çıktı',as:['hafriyat'],m:'Kepçe operatörü durdu: toprağın altında kırık küpler ve taş bir duvar var.',sec:[
  {t:'Müzeye haber ver',f:(o,p)=>{p.dur=o.s.gun+12;o.itibar(6);return 'On iki gün bekledin. Küpler müzeye gitti, projen gazeteye "saygılı müteahhit" diye çıktı.';}},
  {t:'Gece kamyonla taşıt',f:(o,p)=>{if(sans(.7)){ode(o,3e6);o.itibar(-12);p.dur=o.s.gun+20;return 'Kamyon şoförü video çekmiş. Ağır ceza yedin, şantiye yirmi gün kapandı.';}return 'Kimse duymadı. İçine sinmedi.';}}]},
 {id:'iscilik',g:'usta',ad:'Usta zam istiyor',as:['kaba','ince'],m:'Kalfa baretini masaya koydu: "Patron, yan şantiye yevmiyeyi artırdı. Çocuklar gitmek istiyor."',sec:[
  {t:'Zammı ver',f:(o,p)=>{ode(o,p.alan*260);o.itibar(2);return 'Ekip kaldı. Kalfa o hafta mesaiye de ses etmedi.';}},
  {t:'Gidene kapıyı göster',f:(o,p)=>{if(sans(.6)){p.dur=o.s.gun+11;return 'Yarısı ertesi sabah gelmedi. Yeni ekip toplamak on bir gün sürdü.';}return 'Blöf yapıyorlarmış, herkes işinin başında.';}}]},
 {id:'isg',g:'denetci',ad:'İskelede korkuluk eksik',as:['kaba','ince'],m:'İş güvenliği uzmanı dördüncü katta korkuluk olmadığını yazmış. Tamamlanması iki gün sürer.',sec:[
  {t:'İşi durdur, tamamla',f:(o,p)=>{ode(o,220000);p.dur=o.s.gun+2;o.itibar(2);return 'İki gün sonra iskele eksiksizdi. Uzman imzasını attı.';}},
  {t:'Katı bitirsinler, sonra bakarız',f:(o,p)=>{if(sans(.5)){ode(o,1.8e6);p.dur=o.s.gun+15;o.itibar(-9);return 'Bir malzeme paleti aşağı düştü. Yaralanan yok ama şantiye on beş gün mühürlendi.';}return 'Kat bitti, korkuluk sonradan takıldı. Uzman bunu not etti.';}}]},
 {id:'demir',g:'satici',ad:'Demirci el altından satıyor',m:'Bir tüccar sertifikasız demiri yarı fiyatına teklif ediyor: "Aynı demir abi, kâğıdı yok sadece."',sec:[
  {t:'Geri çevir',f:(o)=>{o.itibar(2);return 'Adam başka kapıya gitti. Haftaya o demirin çürük çıktığı konuşuluyordu.';}},
  {t:'Kırk ton al',f:(o)=>{ode(o,640000);const al=Math.min(40,o.depoBos());o.s.depo.demir+=al;if(sans(.5)){o.itibar(-8);ode(o,1.5e6);return 'Laboratuvar raporu kötü geldi. Cezayı da itibarı da sen ödedin.';}return 'Demir depoda. Bakarken gözün hep paslı uçlarına takılıyor.';}}]},
 {id:'deprem',g:'komsu',ad:'Gece deprem oldu',kos:o=>o.s.ist.bitti>0,m:'Dört nokta altıyla sallandık. Herkes sokakta, telefonların susmuyor: "Bizim bina sağlam mı?"',sec:[
  {t:'Bütün binalarını ücretsiz kontrol ettir',f:(o)=>{const b=Object.values(o.s.proje).filter(p=>o.asama(p)==='bitti');ode(o,250000*b.length);const c=b.filter(p=>!p.guvenli);if(c.length){ode(o,4e6*c.length);c.forEach(p=>{p.guvenli=true;p.kusur=0;});o.itibar(-2);return `${c.length} binada çatlak bulundu ve güçlendirildi. Pahalı oldu ama insanlar içeride rahat uyuyor.`;}o.itibar(9);return 'Tek çatlak çıkmadı. "Onun binası sağlam" sözü kulaktan kulağa yayıldı.';}},
  {t:'"Merak etmeyin" mesajı at',f:(o)=>{const c=Object.values(o.s.proje).some(p=>o.asama(p)==='bitti'&&!p.guvenli);if(c){o.itibar(-15);ode(o,5e6);return 'Bir binanda kolon çatlamış. Haberi akşam bültenine çıktı, güçlendirme masrafı sana kaldı.';}return 'Mesajı okuyup uyudular. Bir iki kişi içerlemiş görünüyor.';}}]},
 {id:'futbol',g:'usta',ad:'Mahalle takımı forma istiyor',m:'Altı çocuk satış ofisine girdi: "Abi formamızda senin şirketin yazsın."',sec:[
  {t:'Formayı da topu da al',f:(o)=>{ode(o,90000);o.itibar(3);return 'Pazar günü sahada on bir çocuğun sırtında senin adın vardı. Maçı da aldılar.';}},
  {t:'Şimdi sırası değil',f:()=>'Çocuklar karşıdaki emlakçıya gitti.'}]},
 {id:'toplu',g:'satici',ad:'Toplu alım teklifi',kos:o=>Object.values(o.s.proje).some(p=>ON_FIYAT[o.asama(p)]&&o.bosDaire(p)>=4),m:'Bir yatırımcı kahvesini karıştırıyor: "Dört daire birden alırım. Ama nakit konuşuruz, pazarlıklı."',sec:[
  {t:'Yüzde on beş indir, sat',f:(o)=>{const p=Object.values(o.s.proje).find(p=>ON_FIYAT[o.asama(p)]&&o.bosDaire(p)>=4);const f=o.sat(p,4,.85);return `Dört tapu bir saatte devredildi. Kasaya ${o.tl(f)} girdi.`;}},
  {t:'Liste fiyatında kal',f:(o)=>{if(sans(.35)){const p=Object.values(o.s.proje).find(p=>ON_FIYAT[o.asama(p)]&&o.bosDaire(p)>=4);const f=o.sat(p,4);return `Blöfünü gördün. Dördünü de listeden aldı: ${o.tl(f)}.`;}return 'Fincanı bırakıp kalktı.';}}]},
 {id:'gazete',g:'satici',ad:'Televizyon programı',kos:o=>o.s.lv>=3,m:'Sabah programı seni canlı yayına istiyor. Konu: "İstanbul\'da güvenli bina."',sec:[
  {t:'Yayına çık, rakamlarla konuş',f:(o)=>{if(o.s.itibar>=55){o.itibar(6);return 'Temel raporlarını gösterdin. Satış ofisinin telefonu öğlene kadar susmadı.';}o.itibar(-3);return 'Bir izleyici eski bir şikâyeti yayında okudu. Terledin.';}},
  {t:'Teşekkür et, gitme',f:()=>'Yerine Karabey Yapı\'nın sahibi çıktı.'}]}
];
const GOREV = [
 {ad:'Hacer Teyze ile anlaş',d:'Haritadaki ilk arsana dokun, kat karşılığı teklifini yap.',k:o=>o.s.ist.alinan>0,o:5e5},
 {ad:'İlk şantiyeni kur',d:'Zemine uygun temeli seç ve inşaatı başlat.',k:o=>Object.keys(o.s.proje).length>0,o:1e6},
 {ad:'Topraktan satışı aç',d:'Temel aşaması başlayınca şantiye ekranından satışı aç.',k:o=>Object.values(o.s.proje).some(p=>p.satis)||o.s.ist.satilan>0,o:1e6},
 {ad:'Ucuzken stok yap',d:'Malzeme ekranında fiyat ortalamanın altındayken alım yap.',k:o=>!!o.s.alisti,o:8e5},
 {ad:'İlk iskânını al',d:'Binayı bitir, anahtarları teslim et.',k:o=>o.s.ist.bitti>=1,o:3e6,x:40},
 {ad:'Beş daire sat',d:'Satış hızını fiyat ayarıyla yönet.',k:o=>o.s.ist.satilan>=5,o:15e5},
 {ad:'İki şantiye birden yürüt',d:'İkinci bir arsa al ya da kat karşılığı anlaş.',k:o=>Object.values(o.s.proje).filter(p=>o.asama(p)!=='bitti').length>=2,o:2e6},
 {ad:'Ekibini büyüt',d:'Şirket ekranından yeni bir ekip al.',k:o=>toplam(o.s.ekip)>=4,o:2e6},
 {ad:'Bir müşteri talebini karşıla',d:'Talepler liste fiyatının üstünde öder.',k:o=>(o.s.talepT||0)>=1,o:2e6},
 {ad:'Yeni ilçede ofis aç',d:'Haritada başka bir ilçeye dokun.',k:o=>o.s.acik.length>=2,o:4e6,x:40},
 {ad:'Kentsel dönüşüm yap',d:'Eski binanın sakinlerinden çoğunluk imzası topla.',k:o=>o.s.ist.donusum>=1,o:6e6,x:60},
 {ad:'Bir butik bina ya da site bitir',d:'Seviye 3 ve 5 ile açılırlar.',k:o=>Object.values(o.s.proje).some(p=>p.tip!=='apartman'&&o.asama(p)==='bitti'),o:8e6,x:80},
 {ad:'Kira geliri kur',d:'Biten binada on daireyi kiraya ver.',k:o=>Object.values(o.s.proje).reduce((t,p)=>t+p.kira,0)>=10,o:8e6},
 {ad:'Yüz daire sat',d:'Artık küçük müteahhit değilsin.',k:o=>o.s.ist.satilan>=100,o:15e6,x:120},
 {ad:'Beş ilçede ol',d:'Ofis ağını genişlet.',k:o=>o.s.acik.length>=5,o:25e6,x:150},
 {ad:'Gökdelen dik',d:'Bir rezidans bitir.',k:o=>Object.values(o.s.proje).some(p=>p.tip==='rezidans'&&o.asama(p)==='bitti'),o:60e6,x:300},
 {ad:'Boğaz\'a karşı',d:'Beşiktaş ya da Sarıyer\'de bir proje bitir.',k:o=>Object.values(o.s.proje).some(p=>['Beşiktaş','Sarıyer'].includes(o.ilce[o.arsa[p.i].d])&&o.asama(p)==='bitti'),o:150e6,x:500},
 {ad:'Milyar kulübü',d:'Kasanda bir milyar biriktir.',k:o=>o.s.para>=1e9,o:200e6,x:800}
];
const D={Oyun,ILCE,BASLANGIC,ZEMIN,TEMEL,KALITE,KARMA,TIP,MALZ,EKIP,ASAMA,ON_FIYAT,RAKIP,OLAY,GOREV};
if (typeof module!=='undefined') module.exports=D; else kok.KK=D;
})(this);
