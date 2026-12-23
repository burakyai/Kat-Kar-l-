// Günlük ve şirket görevleri doğru sayılıyor, yenileniyor ve bir kez ödeniyor mu
const K=require('../olay.js'),H=require('./harita.js'),A=require('assert'),oyna=require('./oyuncu.js'),gn=864e5,g0=new Date(2026,11,20,12).getTime();
A(K.GOREV.length>=70);A.equal(new Set(K.GOREV.map(g=>g.ad)).size,K.GOREV.length);A(Object.keys(K.GUN5).length>=30);
const say={};for(const gun of[0,60,300,900,2200]){for(let n=0;n<6;n++){const o=gun?oyna(gun,K.BASLANGIC[n%4]).o:K.Oyun.yeni(H,'T','#f60',K.BASLANGIC[n%4]),s=o.s,c=K.Cuzdan.yeni();
 for(let t=0;t<12;t++){const w=o.gun5Bak(g0+t*gn);A.equal(w.h.length,5);A.equal(new Set(w.h.map(h=>h.k)).size,5);w.h.forEach((h,j)=>{say[h.k]=1;A(h.n>0&&Number.isFinite(h.n)&&Number.isFinite(h.b),h.k);A.equal(o.gun5Iler(j),0);A(o.gun5Para(j)>=5e5);A(typeof o.gun5Ad(j)==='string'&&!/undefined|NaN/.test(o.gun5Ad(j)+o.gun5Yaz(j)));A(o.gun5Al(j))});A.equal(o.gun5Bak(g0+t*gn+36e5),w);A(o.gun5Hep(c))}
 // beşini bitir: her ödül bir kez, hediye günde bir kez
 const w=s.gun5,h4=c.hiz4;w.h.forEach(h=>h.b-=h.n);for(let j=0;j<5;j++){const p=s.para,x=o.gun5Para(j);A.equal(o.gun5Al(j),null);A(Math.abs(s.para-p-x)<1);A(o.gun5Al(j))}A.equal(o.gun5Hep(c),null);A.equal(c.hiz4,h4+600);A(o.gun5Hep(c));w.hep=0;A(o.gun5Hep(c));
 // ödülü alınmadan gün değişirse para kaybolmaz
 const y=o.gun5Bak(g0+20*gn);y.h[0].b-=y.h[0].n;const p=s.para,x=o.gun5Para(0);o.gun5Bak(g0+21*gn);A(Math.abs(s.para-p-x)<1)}}
A(Object.keys(say).length>=22,'görülen '+Object.keys(say).length);
const o=K.Oyun.yeni(H,'T','#f60','Esenyurt');A.equal(o.gun5Kalan(new Date(2026,11,20,23,0).getTime()),3600);A(o.gun5Kalan(new Date(2026,11,20,0,1).getTime())>86000);
// şirket görevi sırası gelmeden de alınır, iki kez ödenmez, sayaç doğru ilerler
o.s.ist.satilan=600;o.s.ist.bitti=6;const j=K.GOREV.findIndex(g=>g.ad==='250 daire sat');A(o.gorevHazir().includes(j));const p0=o.s.para;A.equal(o.gorevAl(j),null);A.equal(o.s.para-p0,K.odulKis(20e6));A(o.gorevAl(j));A.equal(o.s.gorev,0);while(o.gorevDurum().tamam)o.gorevAl();A.equal(o.gorevHazir().length,0);const n=o.gorevSayi();A(n>=5);
// kayıt: eski kayıtta sıra korunur
const s=JSON.parse(JSON.stringify(o.s));delete s.gorevE;delete s.say;delete s.gun5;delete s.gun5T;s.gorev=19;const e=new K.Oyun(H,s);A.equal(e.s.gorev,19);A(e.gorevDurum().tamam);e.gun5Bak(g0);
// gerçek işler gerçekten sayılıyor
const q=K.Oyun.yeni(H,'T','#f60','Esenyurt');q.teklif(q.s.ilk,40);q.basla(q.s.ilk,{tip:'apartman',temel:1,kalite:2,karma:1});q.s.para=1e9;q.egit('kaba');q.ekipAl('kaba');q.mevduatAc(5e6,1);q.krediAl('cinar','isletme',2e6,6);q.krediKapat(q.s.banka.kredi[0].id);A.equal(JSON.stringify(['kat','basla','luksBasla','egit','ekip','vadeli','kredi','borcKapat'].map(k=>q.s.say[k])),'[1,1,1,1,1,1,1,1]');
console.log('görev testi geçti,',K.GOREV.length,'şirket görevi,',Object.keys(K.GUN5).length,'günlük iş,',Object.keys(say).length,'tanesi görüldü');
