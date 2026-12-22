// otomatik oyuncu: dengeyi ve kilitlenmeyi ölçer
const K=require('../iflas.js'),H=require('./harita.js');
// pervasız oyuncu: kasasının yarısını değil tamamını ve krediyi arsaya basar, acil satış yapmaz
function oyna(gun,ilce,pervasiz){const o=K.Oyun.yeni(H,'Test','#f60',ilce),s=o.s;let iz=[],eksi=0,kon=0;
 for(let g=0;g<gun;g++){o.adim(.5);o.adim(.5);o.olaylar.length=0;
  if(![s.para,s.borc,s.endeks,s.itibar,s.xp].every(Number.isFinite))throw Error('NaN '+g);
  for(const k in s.depo)if(s.depo[k]<-1e-6)throw Error('depo eksi');
  for(const p of Object.values(s.proje))if(p.satilan+p.kira>p.benim||p.sahipN+p.benim!==p.n)throw Error('daire');
  for(const e in s.ekip)if(o.ekipBos(e)<0)throw Error('ekip');
  for(const p of Object.values(s.proje)){const x=o.isBekleyen(p);if(x)o.isSec(p.i,x.k,Math.floor(Math.random()*x.s.length))}
  if(s.olay)o.olayCevap(Math.random()<.7?0:1);while(o.gorevDurum()&&o.gorevDurum().tamam)o.gorevAl();
  if(s.para<0){eksi++;o.krediCek(5e6);if(!pervasiz&&s.ifl.g>=10&&s.para<0)o.acilSatis()}
  if(s.iflas)break;
  for(const t of [...s.talep])o.talepVer(t.id);
  const ac=Object.values(s.proje).filter(p=>o.asama(p)!=='bitti');for(const p of ac)if(o.asama(p)==='temel')p.satis=!pervasiz||o.asama(p)==='bitti';
  if(g%5===0){for(const p of Object.values(s.proje))if(p.hasar)o.onar(p.i);for(const i in s.ilan)if(s.ilan[i].t==='mezat'&&s.para>s.ilan[i].f*2.2){const ust=o.arsaDeger(o.arsa[i])*1.02;for(let k=0;k<40&&s.ilan[i]&&s.ilan[i].t==='mezat';k++){if(s.ilan[i].f*1.03>ust||o.mezatTeklif(+i,.03).hata){o.mezatCekil(+i);break}}}
   for(const h of [...s.ihale])if(s.para>h.b*.5)o.ihaleVer(h.id,.84);for(const e of o.eserSuren())if(o.eserTahmin(e)>o.eserKalan(e)&&!e.gece)o.eserGece(e.id);
   for(let k=1;k<K.SEHIR.length;k++)if(!s.sehir.includes(k)&&s.para>3*K.SEHIR[k].b)o.sehirAc(k);if(!s.borsa&&s.para>0&&!o.arzEngel())o.halkaArz(.25);if(s.lv>=9)for(const f of o.rakipler())if(f.dar&&s.para>o.rakipFiyat(f.r)*2)o.rakipAl(f.r)}
  if(g%5==0){if(!s.alisti)o.malzAl('tugla',5);const sik=ac.length<1;if(sik&&s.para<15e6)o.krediCek(20e6);
   if(ac.length<(pervasiz?12:Math.min(6,1+s.lv/3)))for(const i in s.ilan){const l=s.ilan[i],a=o.arsa[i];if(l.t==='mezat')continue;
    const plan=()=>{const t=Object.keys(K.TIP).filter(t=>!K.TIP[t].avm&&K.TIP[t].lv<=s.lv&&a.m2>=K.TIP[t].min).pop();return{tip:t,temel:a.zemin,kalite:o.sinif(a),karma:K.ILCE[o.ilce[a.d]][2]}};
    const h=o.hesap(a,plan(),{t:l.t==='benim'?'sat':l.t,pay:l.pay||l.istek});
    if(!pervasiz&&s.para<h.maliyet*.55+(l.fiyat||0))continue;if(pervasiz){o.krediCek(o.krediBos());if(s.para<(l.fiyat||0))continue}
    if(l.t==='sat'){if(o.arsaAl(i))continue}else if(l.t==='kat'){if(!o.teklif(+i,l.istek).ok)continue}else if(l.t==='don'){if(!o.toplanti(+i,l.istek,.5).ok)continue}
    const e=o.basla(i,plan());if(e)throw Error(e);break}
   if(s.para>25e6){for(const e in s.ekip)if(ac.some(p=>p.bekle==='ekip'&&K.ASAMA[o.asama(p)].e===e)&&s.para>3*o.ekipBedel(e))o.ekipAl(e);
    const d=o.ilce.map((n,i)=>i).filter(i=>K.ILCE[o.ilce[i]]&&!s.acik.includes(i)&&s.sehir.includes(o.sh(i))&&K.ILCE[o.ilce[i]][1]<=s.lv).pop();if(d!=null&&s.para>3*o.ofisBedeli(d))o.ilceAc(d)}
   if(s.borc&&s.para>2*s.borc)o.krediOde(1e12)}
  if([100,200,300,400,600,1000,1500,2500,4000].includes(g))iz.push(`${g}g L${s.lv} ${o.tl(s.para)} b${s.ist.bitti} sat${s.ist.satilan} gr${s.gorev} şehir${s.sehir.length} ihale${s.ist.ihale||0} eser${s.eser.filter(e=>e.p>=1).length} devral${s.devral||0} borsa${s.borsa?s.borsa.oran:0} it${Math.round(s.itibar)}`)}
 return{iz,eksi,kon:s.ifl.k,iflas:s.iflas,lv:s.lv,o}}
module.exports=oyna;
if(require.main===module){for(const d of K.BASLANGIC){const r=oyna(4001,d);console.log(d,'eksi',r.eksi,'konk',r.kon,'iflas',r.iflas?r.iflas.gun+'. gün':'yok');console.log('  '+r.iz.join('\n  '));const a=r.o.arsa[r.o.s.ilk];console.log('  ilk arsa',a.m2,a.emsal,a.zemin)}
 let n=0,f=0,pn=0,pf=0;for(let i=0;i<40;i++){const r=oyna(1500,K.BASLANGIC[i%4]);if(r.kon)n++;if(r.iflas)f++}console.log('dikkatli oyuncu, 40 oyunda konkordato',n,'iflas',f);
 for(let i=0;i<20;i++){const r=oyna(1500,K.BASLANGIC[i%4],true);if(r.kon)pn++;if(r.iflas)pf++}console.log('pervasız oyuncu, 20 oyunda konkordato',pn,'iflas',pf);
 if(f>2)throw Error('dikkatli oyuncu iflas etmemeli: '+f);if(pf<3)throw Error('pervasız oyuncu batabilmeli: '+pf);
 const o=oyna(300,'Esenyurt').o;const k=JSON.stringify(o.s);const y=new K.Oyun(H,JSON.parse(k));y.ilerle(50);console.log('kayıt',k.length,'bayt, yüklendi; çevrimdışı',y.cevrimdisi(36000))}
