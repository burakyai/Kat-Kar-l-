// yalnızca kadro çalışır: oyuncu sadece işe alır, merkezi büyütür, ilçe açar
const K=require('../donem.js'),H=require('./harita.js');
function oyna(gun,il,kadrolu=true){const o=K.Oyun.yeni(H,'T','#f60',il),s=o.s;let eksi=0,kon=0,iz=[];
 o.teklif(s.ilk,40);o.basla(s.ilk,{tip:'apartman',temel:1,kalite:0,karma:K.ILCE[il][2]});s.proje[s.ilk].satis=true;s.pol.mod='kendi';
 for(let g=0;g<gun;g++){o.ilerle(1);o.olaylar.length=0;if(s.olay)o.olayCevap(0);while(o.gorevDurum()&&o.gorevDurum().tamam)o.gorevAl();
  if(![s.para,s.borc,s.itibar,s.yorgun].every(Number.isFinite))throw Error('NaN '+g);if(s.itibar<0||s.itibar>100)throw Error('itibar '+s.itibar);
  for(const p of Object.values(s.proje))if(p.satilan+p.kira>p.benim)throw Error('daire');
  if(s.para<0){eksi++;if(o.krediCek(5e6)&&s.para<-2e6){o.konkordato();kon++}}
  if(g%5===0){for(const p of Object.values(s.proje))if(p.hasar)o.onar(p.i);for(const i in s.ilan)if(s.ilan[i].t==='mezat'&&s.para>s.ilan[i].f*2.2){const ust=o.arsaDeger(o.arsa[i])*1.02;for(let k=0;k<40&&s.ilan[i]&&s.ilan[i].t==='mezat';k++){if(s.ilan[i].f*1.03>ust||o.mezatTeklif(+i,.03).hata){o.mezatCekil(+i);break}}}
   for(const h of [...s.ihale])if(s.para>h.b*.5)o.ihaleVer(h.id,.84);for(const e of o.eserSuren())if(o.eserTahmin(e)>o.eserKalan(e)&&!e.gece)o.eserGece(e.id);
   for(let k=1;k<K.SEHIR.length;k++)if(!s.sehir.includes(k)&&s.para>3*K.SEHIR[k].b)o.sehirAc(k);if(!s.borsa&&s.para>0&&!o.arzEngel())o.halkaArz(.25);if(s.lv>=9)for(const f of o.rakipler())if(f.dar&&s.para>o.rakipFiyat(f.r)*2)o.rakipAl(f.r)}
  if(g%5==0){for(const p of Object.values(s.proje))if(o.asama(p)==='temel'||!s.kadro.satis)if(K.ON_FIYAT[o.asama(p)])p.satis=true;
   for(const r of ['arsa','proje','satis','finans','saha','reklam']){if(s.kadro[r])continue;const a=s.aday.filter(a=>a.rol===r&&a.dur>45).sort((a,b)=>b.bec-a.bec)[0];if(a&&s.para>a.maas*14&&(r!=='saha'||s.lv>4)&&(r!=='reklam'||s.lv>4))o.iseAl(a.id)}
   const m=K.MERKEZ[s.merkez+1];if(m&&s.para>m.b*2.2)o.merkezBuyut();s.pol.max=Math.min(8,2+Math.floor(s.lv/3));s.pol.kasa=Math.max(5e6,s.ist.ciro*.02);
   for(const e in s.ekip)if(Object.values(s.proje).some(p=>p.bekle==='ekip'&&K.ASAMA[o.asama(p)].e===e)&&s.para>3*o.ekipBedel(e))o.ekipAl(e);
   const d=o.ilce.map((n,i)=>i).filter(i=>K.ILCE[o.ilce[i]]&&!s.acik.includes(i)&&s.sehir.includes(o.sh(i))&&K.ILCE[o.ilce[i]][1]<=s.lv).pop();if(d!=null&&s.para>3*o.ofisBedeli(d))o.ilceAc(d);
   for(const d of s.acik)if(s.para>6*o.sofisBedel(d)&&(s.sofis[d]||0)<3)o.sofisAc(d)}
  if([200,400,800,1500,2500].includes(g))iz.push(`${g}g L${s.lv} ${o.tl(s.para)} bit${s.ist.bitti} sat${s.ist.satilan} kad${o.kadroSay()} mrk${s.merkez} rek${s.reklamS} gr${s.gorev} şehir${s.sehir.length} ihale${s.ist.ihale||0} eser${s.eser.filter(e=>e.p>=1).length} devral${s.devral||0} borsa${s.borsa?s.borsa.oran:0}`)}
 return{iz,eksi,kon,o}}
for(const il of K.BASLANGIC){const r=oyna(2501,il);console.log(il,'eksi',r.eksi,'konk',r.kon);console.log('  '+r.iz.join('\n  '));console.log('  '+Object.entries(r.o.s.kadro).map(([k,a])=>`${k}:${a.bec}/${a.is}iş`).join(' '))}
let n=0;for(let i=0;i<24;i++)if(oyna(900,K.BASLANGIC[i%4]).kon)n++;console.log('24 oyunda konkordato',n);
const o=oyna(60,'Esenyurt').o,k=JSON.parse(JSON.stringify(o.s));for(const x of['kadro','aday','merkez','sofis','kmp','yorgun','oneri','ofisA','pol','adayGun','merkezA','reklamS'])delete k[x];k.v=1;k.gorev=9;const y=new K.Oyun(H,k);y.ilerle(100);console.log('eski kayıt açıldı, görev',y.s.gorev,'v',y.s.v,'bayt',JSON.stringify(y.s).length);
const z=K.Oyun.yeni(H,'T','#f60','Esenyurt');z.teklif(z.s.ilk,40);z.s.lv=3;z.s.para=1e8;z.iseAl(z.s.aday.find(a=>a.rol==='arsa').id);z.ilerle(60);console.log('öneri modu',z.s.oneri.length,'onay:',z.oneriOnay(z.s.oneri[0].id));
