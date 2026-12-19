// Banka hesapları doğru mu: taksit, erken ödeme, proje kredisi, ipotek, haciz, vadeli hesap, eski kayıt
const K=require('../magaza.js'),H=require('../harita.json'),A=require('assert');
const yeni=()=>{const o=K.Oyun.yeni(H,'T','#f60','Esenyurt');o.s.sonOlay=1e9;return o},yak=(a,b,e=2)=>A(Math.abs(a-b)<=e,`${a} != ${b}`);
const gun=(o,n)=>{for(let i=0;i<n;i++)o.bankaGun(Math.floor(o.s.gun=Math.floor(o.s.gun)+1))};
const biten=o=>{o.teklif(o.s.ilk,40);o.basla(o.s.ilk,{tip:'apartman',temel:1,kalite:1,karma:1});const p=o.s.proje[o.s.ilk];p.satis=false;return p};
const bitir=(o,p)=>{o.s.para=1e9;const c=K.Cuzdan.yeni();c.bilet=9;A.equal(o.biletKullan(c,p.i),null);A.equal(o.asama(p),'bitti')};
// işletme kredisi: para gelir, 12 taksit sonunda borç tam sıfırlanır, ödenen = taksit x 12
let o=yeni();let p0=o.s.para;A.equal(o.krediAl('cinar','isletme',4e6,12),null);yak(o.s.para,p0+4e6);A.equal(o.s.borc,4e6);const t=o.s.banka.kredi[0].taksit,not0=o.s.banka.not;p0=o.s.para;gun(o,359);A.equal(o.s.banka.kredi.length,1);gun(o,1);A.equal(o.s.banka.kredi.length,0);A.equal(o.s.borc,0);yak(p0-o.s.para,t*12,20);A(o.s.banka.not>not0+60);A(t*12>4e6);
// sınırlar
o=yeni();A(o.krediAl('kule','isletme',2e6,12).includes('seviye'));A(o.krediAl('cinar','isletme',1e9,12));A(o.krediAl('cinar','isletme',2e6,7));A(o.krediAl('cinar','proje',2e6,0,null));o.s.banka.not=650;A(o.krediAl('marti','isletme',1e6,6).includes('not'));A.equal(o.krediAl('hizir','isletme',1e6,6),null);
for(let i=0;i<50;i++){o.krediCek(5e6)}A(o.s.borc<=o.limit()+1);
// al-öde yaparak not yükselmez
o=yeni();const n1=o.s.banka.not;for(let i=0;i<20;i++){o.s.banka.not=Math.min(n1,Math.max(1100,o.s.banka.not));A.equal(o.krediAl('cinar','isletme',2e6,6),null);const x=o.s.banka.not;o.krediKapat(o.s.banka.kredi[0].id);A.equal(o.s.banka.not,x)};A.equal(o.s.borc,0);
// krediyle vadeli hesap açıp bedava para kazanılamaz
for(const f of[1.5,2,2.4,3,3.8])for(const n of[300,1100,1900])for(const car of[1,.7]){o=yeni();o.s.banka.faiz=f;o.s.banka.not=n;o.faizCarpan=()=>car;for(const t in K.KREDI)for(const b in K.BANKA)for(const ay in K.VADE)A(o.faizOran(b,t)>o.mevduatOran(ay),`${f} ${n} ${t} ${b}`)}
// proje kredisi: satışın yarısı borçtan düşer, taksit yok
o=yeni();o.s.lv=6;let p=biten(o);A.deepEqual(o.teminatlar('proje'),[p.i]);let tv=o.krediTavan('cinar','proje',p.i);A(tv>=1e6&&tv<=o.kalanMasraf(p)*.75);A.equal(o.krediAl('cinar','proje',tv,0,p.i),null);A.equal(o.teminatlar('proje').length,0);A.equal(o.taksitToplam(),0);
bitir(o,p);let b0=o.s.borc,q0=o.s.para;const f=o.sat(p,1);const dus=Math.min(b0,f*.5);yak(b0-o.s.borc,dus);yak(o.s.para-q0,f-dus);
if(o.s.banka.kredi.length){gun(o,240);A(!o.s.banka.kredi.some(k=>k.t==='proje'))}
// ipotek ve haciz: ödenmeyince üçüncü ayda daireye el konur, oyun kilitlenmez
o=yeni();o.s.lv=6;p=biten(o);bitir(o,p);const bos=o.bosDaire(p);tv=o.krediTavan('marti','ipotek',p.i);A(tv<=bos*p.birim*o.s.endeks*.5);A.equal(o.krediAl('marti','ipotek',tv,24,p.i),null);o.s.para=0;gun(o,31);A.equal(o.s.banka.gec,1);A.equal(o.bankaBos('cinar'),0);gun(o,62);A(o.bosDaire(p)<bos);A(o.s.banka.gec===0);A(o.s.borc>=0&&o.s.para>=0);
// teminatsız batık: uzatılır, sonra konkordato çalışır
o=yeni();o.krediAl('cinar','isletme',4e6,12);o.s.para=0;gun(o,400);A(o.s.borc>0&&Number.isFinite(o.s.borc));o.s.para=-5e6;const bb=o.s.borc;A.equal(o.konkordato(),null);yak(o.s.borc,bb*.6);A.equal(o.s.para,8e6);
// vadeli hesap: vadede faiz, erken bozunca yalnız ana para
o=yeni();p0=o.s.para;const r=o.mevduatOran(3);A.equal(o.mevduatAc(10e6,3),null);yak(o.s.para,p0-10e6);gun(o,91);yak(o.s.para,p0+10e6*r/100*3);p0=o.s.para;o.mevduatAc(5e6,6);gun(o,50);o.mevduatBoz(o.s.banka.mevduat[0].id);yak(o.s.para,p0);
// konut kredisi anlaşması: satış hızlanır, komisyon kesilir, süresi dolar
o=yeni();p=biten(o);bitir(o,p);const h=o.satisHizi(p);A.equal(o.konutAc('cinar'),null);yak(o.satisHizi(p)/h,1.35,.001);A(o.konutAc('marti'));q0=o.s.para;const g=Math.round(o.fiyat(p));yak(o.sat(p,1),g*.975,3);gun(o,181);A.equal(o.s.banka.konut,null);
// eski kayıt: borç aynı tutarla taksitli krediye döner, görev sırası kaymaz
o=yeni();const s=JSON.parse(JSON.stringify(o.s));delete s.banka;s.borc=10e6;s.gorev=9;const e=new K.Oyun(H,s);A.equal(e.s.borc,10e6);A.equal(e.s.banka.kredi.length,1);A.equal(e.s.gorev,10);const j=JSON.parse(JSON.stringify(e.s)),e2=new K.Oyun(H,j);A.equal(e2.s.gorev,10);A.equal(e2.s.banka.kredi.length,1);
// toplu alım teklifi gelip daireler bu arada satılmışsa oyun hata vermez
o=yeni();o.s.olay={id:'toplu',i:null};A(o.olayCevap(0).includes('eli boş'));A.equal(o.s.olay,null);
console.log('banka testi geçti');
