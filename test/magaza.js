// Satın alınanların ve hızlandırmanın hesabı doğru mu
const K=require('../magaza.js'),H=require('../harita.json'),A=require('assert'),C=K.Cuzdan;
const yeni=()=>{const o=K.Oyun.yeni(H,'T','#f60','Esenyurt');o.teklif(o.s.ilk,40);o.basla(o.s.ilk,{tip:'apartman',temel:1,kalite:1,karma:1});o.s.sonOlay=1e9;return o};
let c=C.yeni();
// hız hakkı yalnızca kullanırken azalır
A(C.hizHakki(c,1)&&C.hizHakki(c,4)&&C.hizHakki(c,2));A.equal(C.harca(c,1,999),1);A.equal(c.hiz4,1800);A.equal(C.harca(c,4,1799),4);A.equal(C.harca(c,4,5),1);A.equal(c.hiz4,0);A(!C.hizHakki(c,2));
c.hiz2=10;A.equal(C.harca(c,2,4),2);A.equal(c.hiz2,6);A(!C.hizHakki(c,4));
// tüketim ürünü tekrar alınır, kalıcı ürün bir kez
A.equal(C.ver(c,'bilet5'),null);A.equal(C.ver(c,'bilet5'),null);A.equal(c.bilet,11);A.equal(C.ver(c,'hizK'),null);A(C.ver(c,'hizK'));A(C.hizHakki(c,4));const h4=c.hiz4;C.harca(c,4,100);A.equal(c.hiz4,h4);
// paket: hepsi gelir, geri yükleme bilet çoğaltmaz
let d=C.yeni();C.ver(d,'patron');A(d.hiz4K&&d.reklamsiz&&d.bilet===16&&K.ELSIRA.every(r=>d.elit[r]));A(C.sahip(d,'elit')&&C.sahip(d,'elit_arsa')&&C.sahip(d,'hizK')&&C.sahip(d,'reklamsiz'));
let e=C.yeni();A.equal(C.geriYukle(e,['patron','bilet5','yok']),1);A(e.hiz4K&&e.bilet===1);A.equal(C.geriYukle(e,['patron']),0);
// bilet: masrafı öder, bitirir, bileti düşer
let o=yeni(),p=o.s.proje[o.s.ilk];o.ilerle(30);const t0=o.kalanGun(p);o.s.para=1e6;A(o.biletKullan(d,p.i));A.equal(d.bilet,16);o.s.para=1e8;const m=o.kalanMasraf(p);A.equal(o.biletKullan(d,p.i),null);A.equal(d.bilet,15);A(Math.abs(o.s.para-(1e8-m))<1);A.equal(o.asama(p),'bitti');A.equal(o.s.ist.bitti,1);A(o.biletKullan(d,p.i));o.ilerle(50);A.equal(o.s.ist.bitti,1);
// kalan süre gerçekten tutuyor mu (para ve ekip sorunu yokken, yazın)
o=yeni();o.s.para=1e9;o.s.gun=95;p=o.s.proje[o.s.ilk];const k=o.kalanGun(p);let g=0;while(o.asama(p)!=='bitti'&&g<2000){o.ilerle(.5);g+=.5}A(Math.abs(g-k)/k<.12,`tahmin ${k.toFixed(0)} gerçek ${g}`);
// 20 gün ilerletme: yalnızca o inşaat ilerler
o=yeni();o.s.para=1e9;p=o.s.proje[o.s.ilk];const k1=o.kalanGun(p),gn=o.s.gun;A.equal(o.insaatIleri(p.i,20),null);A(Math.abs(k1-20-o.kalanGun(p))<.01);A.equal(o.s.gun,gn);A.equal(o.insaatIleri(p.i,9999),null);A.equal(o.asama(p),'bitti');
o=yeni();o.s.para=0;A(o.insaatIleri(o.s.ilk,20));
// elit kadro: ofis sınırına takılmaz, maaş almaz, eski çalışan geri gelir
o=yeni();const w=o.s.aday.find(a=>a.rol==='arsa');o.iseAl(w.id);A.equal(o.kadroSay(),1);A(o.elitGorev(C.yeni(),'arsa'));for(const r of K.ELSIRA)A.equal(o.elitGorev(d,r),null);A.equal(o.kadroSay(),0);A.equal(o.kadroMaas(),0);A.equal(o.guc('satis'),110);o.kov('arsa');A.equal(o.s.kadro.arsa.ad,w.ad);
o.ilerle(400);A(Number.isFinite(o.s.para));
// reklam sınırları
let f=C.yeni();for(let i=0;i<6;i++)C.odulSay(f,'hiz2');A.equal(C.odulKalan(f,'hiz2'),0);f.gun='2020-1-1';A.equal(C.odulKalan(f,'hiz2'),6);A(!C.araUygun(f,1,Date.now())&&C.araUygun(f,2,Date.now()));f.araSon=Date.now();A(!C.araUygun(f,5,Date.now()));A(!C.araUygun(d,5,Date.now()));
for(const id in K.URUN)A(K.URUN[id].tl>0&&K.URUN[id].ver,id);
const s=x=>`${Math.floor(x/60)} dk ${Math.round(x%60)} sn`;for(const[tip,m2]of[['apartman',800],['butik',1000],['site',3000],['ofis',2500],['rezidans',3000],['karma',6000]]){const a={...o.arsa[0],m2,emsal:1.8},h=o.hesap(a,{tip,temel:1,kalite:1,karma:1},{t:'sat'}),g=yeni().planGun(h);console.log(tip.padEnd(9),Math.round(g)+' gün','1×',s(g*K.GUN_SN),' 4×',s(g*K.GUN_SN/4))}
console.log('mağaza testi geçti');
