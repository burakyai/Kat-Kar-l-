// OLAYLAR — geniş olay havuzu ve tekrarı önleyen seçici. Motorun en üstüne eklenir.
// Yeni olay: {id, g: yüz, ad, m: metin, as: [aşamalar] ya da kos: şart, sec: [{t, f}], v: Nuri Usta'nın seçeceği seçenek}. Sonucu önceden göstermeyiz.
(function (kok) {
'use strict';
const K = typeof module !== 'undefined' ? require('./gorev.js') : kok.KK, P = K.Oyun.prototype;
const R = Math.random, sans = x => R() < x, sec = l => l[Math.floor(R()*l.length)];
// yardımcılar: tutarlar şirketin büyüklüğüne göre ölçeklenir
const tut = (o, k) => Math.round(k*Math.max(3e5 + o.s.lv*1.1e5, o.s.ist.ciro*.0001)/1e4)*1e4;
const ver = (o, k) => { const x = tut(o, k); o.s.para -= x; return o.tl(x); }, al = (o, k) => { const x = tut(o, k); o.s.para += x; return o.tl(x); };
const satilik = o => Object.values(o.s.proje).filter(p => p.satis && !p.hasar && K.ON_FIYAT[o.asama(p)] && o.bosDaire(p) > 0), bitik = o => Object.values(o.s.proje).filter(p => o.asama(p) === 'bitti' && !p.hasar), suren = o => Object.values(o.s.proje).filter(p => o.asama(p) !== 'bitti');
const musteri = (o, n) => { for (const p of satilik(o).sort(() => R() - .5).slice(0, 3)) p.birikim += n; }, sat = (o, n, c = 1) => { const p = satilik(o).sort((a,b) => o.bosDaire(b) - o.bosDaire(a))[0]; if (!p) return 0; return o.sat(p, Math.min(n, o.bosDaire(p)), c); };
const dur = (o, p, g) => { p.dur = Math.max(p.dur || 0, o.s.gun + g); }, hizla = (p, x) => { p.p = Math.min(.97, (p.p || 0) + x); }, iz = (o, k, v = 1) => { (o.s.iz ||= {})[k] = {v, g:o.s.gun}; }, izli = (o, k, gun = 40, v) => { const q = o.s.iz && o.s.iz[k]; return !!q && o.s.gun - q.g > gun && (v == null || q.v === v); };
const mal = (o, k, n) => { const x = Math.min(n, Math.max(0, Math.floor(o.depoBos()))); o.s.depo[k] += x; return x; };
const mev = o => o.tarih().mevsim, HAF = ['hafriyat','temel'], KABA = ['kaba','ince'], HEP = ['hafriyat','temel','kaba','ince'];
const L = [
 // ——— belediye ve kurumlar
 {id:'b_agac',g:'memur',ad:'Çınar ağacı',as:HAF,m:'Belediyenin park bahçeler memuru arsanın köşesini gösteriyor: "Bu çınar yüz yaşında. Projeyi ona göre düşünün."',sec:[
  {t:'Girişi ağacın çevresine al',f:(o,p)=>{ver(o,1.5);dur(o,p,4);o.itibar(5);musteri(o,1);return 'Mimar söylendi ama çizdi. Şimdi herkes binayı "çınarlı apartman" diye tarif ediyor.';}},
  {t:'Ağacı taşıtmak için izin iste',f:(o,p)=>{if(sans(.5)){ver(o,2.5);dur(o,p,8);return 'Ağaç vinçle parka taşındı. Tuttu, yaprak bile verdi.';}o.itibar(-6);dur(o,p,10);return 'İzin çıkmadı. Mahalleli ağacın altına sandalye atıp nöbet tuttu.';}}]},
 {id:'b_tabela',g:'memur',ad:'Tabela izni',kos:o=>o.s.lv>=3,m:'"Satış ofisinizin tabelası kaldırıma otuz santim taşıyor" diyor memur. Elinde şerit metre var.',sec:[
  {t:'Yenisini yaptır',f:o=>{ver(o,.6);o.itibar(1);return 'Yeni tabela daha küçük ama ışıklı. Gece iki sokak öteden görünüyor.';}},
  {t:'Ölçüyü bir de sen al',f:o=>{if(sans(.4))return 'Memurun metresi bükükmüş. Özür diledi, çayını içip gitti.';ver(o,1.2);return 'Otuz beş çıktı. Ceza otuz beşe göre yazıldı.';}}]},
 {id:'b_yol',g:'memur',ad:'Sokağa asfalt',kos:o=>o.s.ist.bitti>=1,m:'Belediye sokağı yenileyecek. Sen kaldırım taşını üstlenirsen iş bu ay bitiyor, yoksa programda seneye var.',sec:[
  {t:'Kaldırımı üstlen',f:o=>{ver(o,2.5);o.itibar(4);musteri(o,1.5);return 'Yeni kaldırımda ilk yürüyenler bebek arabalı anneler oldu. Satış ofisine de uğradılar.';}},
  {t:'Seneyi bekle',f:()=>'Çukurlar yerinde. Servis şoförü hepsinin yerini ezberledi.'}]},
 {id:'b_kanal',g:'memur',ad:'Altyapı projesi bulunamadı',as:HAF,m:'İdareden bir mühendis geldi: "Bu sokağın su hattı haritada bir yerde, gerçekte başka bir yerde."',sec:[
  {t:'Elle kazdırıp hattı bul',f:(o,p)=>{ver(o,.8);dur(o,p,3);return 'Hat iki metre solda çıktı. Üç gün gitti ama mahalle susuz kalmadı.';}},
  {t:'Haritaya güven, kepçeyle gir',f:(o,p)=>{if(sans(.55)){ver(o,2.2);dur(o,p,9);o.itibar(-5);return 'Boru patladı. Sokak iki gün bidonla su taşıdı, faturası sana geldi.';}return 'Bu kez harita doğru söylüyormuş.';}}]},
 {id:'b_gurultu',g:'memur',ad:'Gürültü ölçümü',as:KABA,m:'Zabıta desibel cihazıyla geldi. Cihaz sınırın tam üstünde titriyor.',sec:[
  {t:'Beton pompasını öğlene kaydır',f:(o,p)=>{dur(o,p,2);o.itibar(2);return 'Sabahları artık kuş sesi var. İşçiler de uykusunu aldı.';}},
  {t:'"Kamyon geçti, ondandır" de',f:(o,p)=>{if(sans(.5)){ver(o,1);return 'Zabıta kamyonu bekledi. Geçmedi. Tutanak geldi.';}return 'Tam o an gerçekten kamyon geçti. Not alıp gittiler.';}}]},
 {id:'b_engelli',g:'memur',ad:'Rampa eğimi',as:['ince'],m:'Denetimde giriş rampasının eğimi fazla çıktı. Uygun ama zorlayan bir rampa.',sec:[
  {t:'Söküp doğrusunu yap',f:(o,p)=>{ver(o,.9);dur(o,p,2);o.itibar(4);return 'İlk kullanan tekerlekli sandalyeli bir öğretmen oldu. Daire de aldı.';}},
  {t:'Uygun ya, kalsın',f:o=>{o.itibar(-3);return 'Bir bebek arabası her sabah geri kayıyor. Apartman grubunda adın geçiyor.';}}]},
 {id:'b_park',g:'muhtar',ad:'Muhtarın isteği',kos:o=>o.s.lv>=2,m:'Muhtar kasketini düzeltiyor: "Parkın salıncakları kırık. Belediyeye yazdım, sıra var. Bir el atsan?"',sec:[
  {t:'Salıncakları yenile',f:o=>{ver(o,.7);o.itibar(3);iz(o,'park');return 'Muhtar parkın girişine teşekkür yazdırmış. Adında bir harf eksik ama olsun.';}},
  {t:'Sıraya bırak',f:()=>'Muhtar başını salladı: "Sıra gelir bir gün."'}]},
 {id:'b_park2',g:'muhtar',ad:'Park açılışı',kos:o=>izli(o,'park',60),m:'Muhtar telefonda: "Senin salıncakların yanına kaydırak da geldi. Pazar günü kurdele var, konuşma yaparsın."',sec:[
  {t:'Git, kısa konuş',f:o=>{delete o.s.iz.park;o.itibar(4);musteri(o,1);return 'Üç cümle söyledin, dört kişi daire sordu. Çocuklar konuşmayı beklemedi bile.';}},
  {t:'Çiçek gönder',f:o=>{delete o.s.iz.park;o.itibar(1);return 'Çiçek senden büyüktü. Yarısını muhtar eve götürdü.';}}]},
 // ——— mahalle
 {id:'m_borek',g:'teyze',ad:'Börek geldi',as:HEP,m:'Nebahat Teyze şantiyeye bir tepsi börek getirdi: "Çocuklar aç çalışmasın. Bir de şu kamyonlar sabah yediden önce gelmese..."',sec:[
  {t:'Kamyon saatini değiştir',f:(o,p)=>{o.itibar(3);dur(o,p,1);return 'Börek her cuma gelmeye başladı. Ispanaklısı efsane.';}},
  {t:'Böreği ye, saati sonra düşün',f:o=>{if(sans(.5)){o.itibar(-2);return 'Ertesi hafta tepsi boş geldi. İçinde bir not vardı.';}return 'Teyze unuttu, kamyonlar unutmadı.';}}]},
 {id:'m_kedi',g:'usta',ad:'Şantiye kedisi',as:HEP,m:'Nuri Usta fısıldıyor: "Patron, kalıpların arasında bir kedi yavrulamış. Dört tane. Oraya beton dökeceğiz."',sec:[
  {t:'Dökümü ertele, yuva yap',f:(o,p)=>{dur(o,p,3);o.itibar(4);iz(o,'kedi');return 'Kediye baret boyutunda kulübe yapıldı. Adını "Etriye" koydular.';}},
  {t:'Ustaya söyle, taşısın',f:o=>{o.itibar(1);return 'Dördü de konteynere taşındı. Anne kedi ustayı bir hafta affetmedi.';}}]},
 {id:'m_kedi2',g:'fenomen',ad:'Etriye meşhur oldu',kos:o=>izli(o,'kedi',35),m:'Şantiye kedin Etriye\'nin baretli fotoğrafı internette dolaşıyor. Bir içerik üreticisi kapıda: "Bununla video çekebilir miyim?"',sec:[
  {t:'Çeksin',f:o=>{delete o.s.iz.kedi;o.itibar(5);musteri(o,2);return 'Video milyonu geçti. Satış ofisine gelenlerin yarısı önce kediyi soruyor.';}},
  {t:'Kedi yorgun, olmaz',f:o=>{delete o.s.iz.kedi;return 'Etriye bu kararı uyuyarak onayladı.';}}]},
 {id:'m_dugun',g:'komsu',ad:'Sokakta düğün',as:HEP,m:'Karşı apartmanda cumartesi düğün var. Damat kapında: "Abi bir günlüğüne makineler sussa, vinci de ışıklandırsak?"',sec:[
  {t:'Vinci süsle, bir gün dur',f:(o,p)=>{dur(o,p,1);ver(o,.2);o.itibar(4);return 'Gelinle damat vincin altında dans etti. Takı merasiminde sana da alkış geldi.';}},
  {t:'Beton geliyor, duramayız',f:o=>{if(sans(.6)){o.itibar(-3);return 'Halay beton pompasının sesiyle çekildi. Videoda en net duyulan şey o.';}return 'Beton kamyonu gecikti, düğün sessiz geçti. Kimse farkı anlamadı.';}}]},
 {id:'m_kahve',g:'muhtar',ad:'Kahvede konuşuluyor',m:'Kahvede herkes yeni yapılan binaları tartışıyor. Biri seslendi: "Müteahhit bey, gel bir çay iç, sen anlat."',sec:[
  {t:'Otur, sorulara cevap ver',f:o=>{if(o.s.itibar>=45||sans(.5)){o.itibar(3);musteri(o,.8);return 'Yedi çay, kırk soru. Çıkarken biri kızının evlendiğini, ev baktığını söyledi.';}o.itibar(-2);return 'Eski bir gecikmeyi hatırladılar. Çaylar da soğudu.';}},
  {t:'Selam ver, geç',f:()=>'Arkandan okey taşlarının sesi geldi.'}]},
 {id:'m_bisiklet',g:'fenomen',ad:'Bisiklet turu',m:'Mahallenin bisiklet grubu haftalık turunun bitişini senin binanın önünde yapmak istiyor. Su ve muz sponsoru arıyorlar.',sec:[
  {t:'Su da muz da senden',f:o=>{ver(o,.25);o.itibar(2);musteri(o,.6);return 'Altmış bisiklet kapının önüne dizildi. Üçü katalog aldı, biri tekerini patlattı.';}},
  {t:'Bu hafta olmaz',f:()=>'Turu fırının önünde bitirdiler. Fırıncı memnun.'}]},
 {id:'m_iftar',g:'muhtar',ad:'Sokak sofrası',m:'Muhtar uzun bir sofra kurmak istiyor: "Bütün sokak aynı masada yesin. Masa sandalye bende, kazan sende."',sec:[
  {t:'Kazanı üstlen',f:o=>{ver(o,.8);o.itibar(4);return 'Üç yüz kişi yedi, pilav yetti. Sofrayı toplarken herkes birbirinin adını öğrenmişti.';}},
  {t:'Tatlıyı alayım',f:o=>{ver(o,.3);o.itibar(2);return 'Yirmi tepsi baklava on dakikada bitti.';}}]},
 {id:'m_satranc',g:'teyze',ad:'Emeklilerin köşesi',kos:o=>bitik(o).length>0,m:'Binanın önündeki duvarda emekliler oturuyor. Nebahat Teyze: "Evladım buraya iki bank koysan, belimiz kırılmasa."',sec:[
  {t:'İki bank, bir satranç masası',f:o=>{ver(o,.15);o.itibar(3);return 'Masada turnuva başladı. Şampiyon seksen bir yaşında ve acımasız.';}},
  {t:'Duvar sağlam, idare edin',f:o=>{o.itibar(-1);return 'Ertesi gün kendi minderleriyle geldiler.';}}]},
 {id:'m_kutuphane',g:'mimar',ad:'Boş dükkân',kos:o=>bitik(o).length>1,m:'Genç bir mimar, bitirdiğin binanın boş dükkânını gösteriyor: "Altı aylığına çocuk kütüphanesi yapalım. Raflar bende."',sec:[
  {t:'Anahtarı ver',f:o=>{ver(o,.5);o.itibar(5);musteri(o,.8);return 'Raflar ilk hafta doldu. Dükkânın kirasından çok konuşulan bir yer oldu.';}},
  {t:'Dükkânı kiraya ver',f:o=>`Yerine bir telefoncu geldi. Altı aylık kira peşin: ${al(o,1)}.`}]},
 {id:'m_kar',g:'komsu',ad:'Kar yolu kapattı',kos:o=>mev(o)==='Kış',m:'Gece yarım metre kar yağdı. Sokaktaki tek iş makinesi senin kepçen.',sec:[
  {t:'Kepçeyi sokağa çıkar',f:o=>{ver(o,.2);o.itibar(5);return 'Saat altıda yol açıktı. Balkonlardan çay sallandırdılar.';}},
  {t:'Şantiyenin önünü aç yeter',f:o=>{o.itibar(-1);return 'Sokağın sonunda bir servis iki saat mahsur kaldı. Kepçeyi herkes gördü.';}}]},
 {id:'m_sicak',g:'usta',ad:'Öğle sıcağı',kos:o=>mev(o)==='Yaz'&&suren(o).length>0,m:'Gölgede otuz sekiz derece. Nuri Usta: "Patron, öğlen üç saat ara verelim, akşam serinde telafi ederiz."',sec:[
  {t:'Saatleri kaydır, ayran gönder',f:o=>{ver(o,.2);o.itibar(2);suren(o).slice(0,2).forEach(p=>hizla(p,.04));return 'Akşam serininde iş iki kat hızlı yürüdü. Ayran da köpüklüydü.';}},
  {t:'Takvim sıkışık, devam',f:o=>{if(sans(.5)){suren(o).slice(0,1).forEach(p=>dur(o,p,4));o.itibar(-4);return 'İki işçi fenalaştı, revirde toparladılar. Şantiye dört gün durdu.';}return 'Gün bitti. Kimse akşam sana selam vermedi.';}}]},
 {id:'m_yagmur',g:'usta',ad:'Sağanak geliyor',as:HAF,m:'Gökyüzü simsiyah. Usta çukurun kenarında: "Pompa kiralayalım mı, yoksa geçer mi dersin?"',sec:[
  {t:'Pompaları kur',f:(o,p)=>{ver(o,.4);return 'Gece boyu yağdı. Sabah bütün sokakta kuru kalan tek çukur seninkiydi.';}},
  {t:'Geçer',f:(o,p)=>{if(sans(.55)){dur(o,p,7);return 'Geçmedi. Temel çukuru bir hafta havuz oldu, ördek bile kondu.';}return 'Bulut yan ilçeye boşaldı.';}}]},
 // ——— şantiye
 {id:'s_vinc',g:'usta',ad:'Vinç bakım istiyor',as:['kaba'],m:'Vinç operatörü halatı gösteriyor: "Bu hafta da idare eder ama ben olsam değiştiririm."',sec:[
  {t:'Halatı değiştir',f:(o,p)=>{ver(o,.6);dur(o,p,1);return 'Eski halatı kesince içi pas çıktı. Operatör sana uzun uzun baktı.';}},
  {t:'Bir hafta daha',f:(o,p)=>{if(sans(.4)){ver(o,1.8);dur(o,p,10);return 'Halat sardı, vinç kilitlendi. Servis on günde geldi.';}return 'Hafta bitti, halat dayandı. Operatör tırnaklarını yedi.';}}]},
 {id:'s_beton',g:'denetci',ad:'Beton numunesi',as:['temel','kaba'],m:'Laboratuvar aradı: yedi günlük numune düşük çıktı. Yirmi sekizinci günde düzelebilir de, düzelmeyebilir de.',sec:[
  {t:'Bekle, sonuca göre karar ver',f:(o,p)=>{dur(o,p,7);o.itibar(2);if(sans(.75))return 'Yirmi sekizinci gün sonucu yüksek geldi. İçin rahat.';ver(o,1.5);return 'Düşük çıktı. İki kolon mantolandı, iş temiz.';}},
  {t:'Üst katı dök',f:(o,p)=>{if(sans(.35)){p.kusur++;p.guvenli=false;return 'Kat döküldü. Son rapor gelince denetçi uzun süre konuşmadı.';}return 'Numune toparladı. Bu kez şansın yaver gitti.';}}]},
 {id:'s_mimar',g:'mimar',ad:'Cephe fikri',as:['kaba'],m:'Mimar eskizi masaya açtı: "Balkonları kaydırırsak bina nefes alır. Biraz pahalı, biraz uğraştırıcı."',sec:[
  {t:'Çizdiği gibi yap',f:(o,p)=>{ver(o,3);dur(o,p,4);p.birim*=1.04;o.itibar(2);return 'İskele inince yoldan geçenler durup fotoğraf çekti.';}},
  {t:'Düz kalsın',f:()=>'Mimar eskizi katladı. "Olsun, başka binada" dedi.'}]},
 {id:'s_renk',g:'mimar',ad:'Dış cephe rengi',as:['ince'],m:'Üç renk kaldı. Mimar kum rengi diyor, Nuri Usta kiremit, satış ofisi "ne olursa olsun pembe olmasın" diyor.',sec:[
  {t:'Kum rengi',f:(o,p)=>{p.birim*=1.01;return 'Sade, ağırbaşlı, akşam güneşinde altın gibi.';}},{t:'Kiremit',f:(o,p)=>{o.itibar(1);return 'Usta gururla seyretti. "Yüz yıl solmaz" dedi.';}},{t:'Pembe',f:(o,p)=>{if(sans(.5)){o.itibar(4);musteri(o,1.5);return 'Herkes konuştu. Taksiciler artık "pembe binanın orası" diye tarif ediyor.';}o.itibar(-2);return 'Apartman grubunda anket açıldı. Sonuç acımasızdı.';}}]},
 {id:'s_hirsiz',g:'usta',ad:'Kablolar çalındı',as:['ince'],m:'Sabah geldiklerinde üç katın bakır kablosu yerinde yoktu. Bekçi "uyumadım" diyor, gözleri şiş.',sec:[
  {t:'Kamera taktır, yenisini çek',f:(o,p)=>{ver(o,1.3);return 'Kamera ilk gece hırsızı değil, bekçiyi yakaladı. Horluyordu.';}},
  {t:'Mahalleliden göz kulak olmasını iste',f:(o,p)=>{if(o.s.itibar>=60){ver(o,.7);o.itibar(1);return 'Nebahat Teyze balkondan nöbet tutuyor. O günden sonra vida bile kaybolmadı.';}ver(o,1.6);dur(o,p,3);return 'Kimse bir şey görmemiş. Bir hafta sonra bir kat daha gitti.';}}]},
 {id:'s_usta',g:'usta',ad:'Çırak ustalaşıyor',as:KABA,m:'Nuri Usta genç bir çırağı öne itti: "Bu kız demiri benden iyi bağlıyor. Belge sınavına yollayalım mı?"',sec:[
  {t:'Masrafı senden',f:(o,p)=>{ver(o,.2);o.itibar(3);hizla(p,.06);iz(o,'cirak');return 'Sınavdan birincilikle döndü. Ekip o hafta bir başka çalıştı.';}},
  {t:'İş bitince bakarız',f:()=>'Çırak başını eğip işine döndü. Usta da sana bakmadan.'}]},
 {id:'s_usta2',g:'usta',ad:'Çırağın teşekkürü',kos:o=>izli(o,'cirak',90)&&suren(o).length>0,m:'Sınava yolladığın çırak artık kendi ekibini kurmuş. Kapında on kişi var: "Abla sözü verdim, bu hafta senin şantiyende çalışıyoruz."',sec:[
  {t:'Buyursunlar',f:o=>{delete o.s.iz.cirak;suren(o).slice(0,3).forEach(p=>hizla(p,.2));return 'Bir haftada bir aylık iş çıktı. Ücret konuşunca gülüp geçtiler.';}},
  {t:'Ücretlerini ver, öyle çalışsınlar',f:o=>{delete o.s.iz.cirak;ver(o,.6);o.itibar(5);suren(o).slice(0,3).forEach(p=>hizla(p,.2));return 'Hem iş çıktı hem hak yerini buldu. Haber bütün kalfalara yayıldı.';}}]},
 {id:'s_kamyon',g:'satici',ad:'Yanlış adres',m:'Kapıya bir kamyon tuğla yanaştı. İrsaliyede başka bir firmanın adı var. Şoför: "Ben indireyim, siz halledersiniz."',sec:[
  {t:'Firmayı ara, geri gönder',f:o=>{o.itibar(3);return 'Karşı firma teşekkür için aradı. Bir gün onlar da seni arar.';}},
  {t:'İndirsin bakalım',f:o=>{const n=mal(o,'tugla',120);if(sans(.5)){ver(o,1);o.itibar(-4);return 'İki gün sonra sahibi polisle geldi. Tuğlayı iki katına almış oldun.';}return n?`Kimse aramadı. Depoda ${n} birim tuğla, aklında küçük bir pürüz.`:'Depo doluydu, kamyon geldiği gibi gitti.';}}]},
 {id:'s_fazla',g:'satici',ad:'Depo boşaltan toptancı',kos:o=>o.depoBos()>60,m:'Dükkânını kapatan bir toptancı geldi: "Elimdeki çimentoyu yarı fiyatına al, ben de köyüme döneyim."',sec:[
  {t:'Hepsini al',f:o=>{const n=mal(o,'cimento',150);ver(o,.5);return `${n} birim çimento depoda. Adam giderken sana bir kavanoz bal bıraktı.`;}},
  {t:'Tam fiyatını ver',f:o=>{const n=mal(o,'cimento',150);ver(o,1);o.itibar(4);return `${n} birim çimento aldın. Adamın gözleri doldu: "Otuz yılda böyle müşteri görmedim."`;}}]},
 // ——— satış
 {id:'a_cift',g:'sahip',ad:'Yeni evli çift',kos:o=>satilik(o).length>0,m:'Genç bir çift aynı daireye dördüncü kez bakıyor. Peşinatları az eksik, gözleri mutfakta.',sec:[
  {t:'Eksiğini taksite böl',f:o=>{const f=sat(o,1,.95);o.itibar(3);return f?`Anahtarı alırken ağladılar. Kasaya ${o.tl(f)} girdi.`:'Daire o sabah başkasına satılmış. Çok üzüldüler.';}},
  {t:'Peşinat neyse o',f:o=>{if(sans(.3)){const f=sat(o,1);if(f)return `Babası arabasını satmış. Ertesi gün ${o.tl(f)} yattı.`;}return 'Son bir kez mutfağa bakıp çıktılar.';}}]},
 {id:'a_yabanci',g:'yatirimci',ad:'Yurt dışından aradılar',kos:o=>o.s.lv>=6&&satilik(o).some(p=>o.bosDaire(p)>=3),m:'Almanya\'da yaşayan bir yatırımcı görüntülü arıyor: "Üç daire alacağım ama önce terastan manzarayı göstermeniz lazım."',sec:[
  {t:'Telefonla terasa çık',f:o=>{if(sans(.65)){const f=sat(o,3,1.02);if(f)return `Martı kadraja girdi, adam duygulandı. Kasaya ${o.tl(f)} girdi.`;}return 'Tam manzarada internet koptu. Adam başka ilana bakıyormuş.';}},
  {t:'Katalog gönder',f:o=>{if(sans(.3)){const f=sat(o,1);if(f)return `Kataloğu beğendi, bir daire aldı: ${o.tl(f)}.`;}return 'Katalog "görüldü" olarak kaldı.';}}]},
 {id:'a_fenomen',g:'fenomen',ad:'Ev turu videosu',kos:o=>o.s.lv>=3&&satilik(o).length>0,m:'Ev turu çeken bir içerik üreticisi örnek daireni gezmek istiyor. Yorumları acımasız diye meşhur.',sec:[
  {t:'Kapıyı aç, gezsin',f:o=>{if(sans(.4+o.s.itibar*.005)){o.itibar(4);musteri(o,2.5);return '"Bu mutfakta yaşanır" dedi. Telefonlar üç gün susmadı.';}o.itibar(-4);return 'Banyodaki eğri fayansı buldu. Videonun kapağı o fayans.';}},
  {t:'Önce daireyi toparla, haftaya gelsin',f:o=>{ver(o,.7);if(sans(.8)){o.itibar(3);musteri(o,1.5);return 'Fayans düzeldi, çiçekler kondu. Video ılımlı geçti, izleyen çok.';}return 'Haftaya başka bir şehirdeymiş. En azından daire pırıl pırıl.';}}]},
 {id:'a_memnun',g:'teyze',ad:'Komşu tavsiyesi',kos:o=>bitik(o).length>0&&satilik(o).length>0,m:'Binanda oturan bir teyze satış ofisine geldi: "Gelinime de aynı binadan alacağım. Ama bana bir güzellik yaparsın."',sec:[
  {t:'Mutfak dolabı hediye',f:o=>{ver(o,.4);const f=sat(o,1);o.itibar(2);return f?`Dolabı kendi seçti, pazarlığı orada bitti. Kasaya ${o.tl(f)} girdi.`:'Gelin fikrini değiştirmiş, ama dolabı çok beğenmişti.';}},
  {t:'Fiyat belli teyzecim',f:o=>{if(sans(.5)){const f=sat(o,1);if(f)return `"Dürüst çocuk" dedi ve aldı: ${o.tl(f)}.`;}return 'Teyze çayını yarım bıraktı. Bu kötü işaret.';}}]},
 {id:'a_kiraci',g:'komsu',ad:'Kiracı tadilat istiyor',kos:o=>Object.values(o.s.proje).some(p=>p.kira>0),m:'Kiracın aradı: "Kombi ses yapıyor, bir de salonu yeşile boyamak istiyorum."',sec:[
  {t:'Kombiyi değiştir, boyaya izin ver',f:o=>{ver(o,.3);o.itibar(2);return 'Salon orman gibi olmuş. Kirayı iki gün erken yatırdı.';}},
  {t:'Kombiyi tamir ettir, boya olmaz',f:o=>{ver(o,.1);return 'Kombi sustu. Salon beyaz, kiracı sessiz.';}}]},
 {id:'a_ofis',g:'yatirimci',ad:'Şirket taşınıyor',kos:o=>o.s.lv>=8&&bitik(o).some(p=>o.bosDaire(p)>=5),m:'Bir yazılım şirketi beş daireyi birden kiralamak istiyor. Şartları: hızlı internet ve köpeklere izin.',sec:[
  {t:'İkisi de tamam',f:o=>{ver(o,.5);o.itibar(1);return `Bir yıllık peşin yattı: ${al(o,4)}. Asansörde artık üç köpek var, hepsi kibar.`;}},
  {t:'İnternet olur, köpek olmaz',f:o=>{if(sans(.35))return `Köpekler evden çalışacakmış. Peşin kira geldi: ${al(o,3)}.`;return 'Yan sokaktaki binayı tuttular. Köpekler önünden geçerken sana bakıyor.';}}]},
 {id:'a_kat',g:'sahip',ad:'En üst kat pazarlığı',kos:o=>satilik(o).length>0,m:'Emekli bir kaptan en üst kattaki daireyi istiyor: "Denizi görmese de olur, göğü göreyim. Ama fiyatı biraz kır."',sec:[
  {t:'Yüzde yedi kır',f:o=>{const f=sat(o,1,.93);return f?`Kaptan teleskobunu getirdi. Kasaya ${o.tl(f)} girdi.`:'Üst kat dün gitmiş. Kaptan ufka baktı.';}},
  {t:'Göğün fiyatı olmaz',f:o=>{if(sans(.5)){const f=sat(o,1,1.04);if(f)return `Güldü, "doğru söyledin" dedi ve listeden fazla verdi: ${o.tl(f)}.`;}return 'Şapkasını taktı, gitti.';}}]},
 // ——— şirket ve medya
 {id:'d_universite',g:'mimar',ad:'Üniversiteden davet',kos:o=>o.s.lv>=5,m:'Mimarlık öğrencileri kulübü seni konuşmacı istiyor: "Kitapta yazmayanları anlatır mısınız?"',sec:[
  {t:'Git, hatalarını da anlat',f:o=>{o.itibar(5);o.xpVer(30);return 'En çok alkışı batan ilk işini anlatırken aldın. Üç öğrenci staj istedi.';}},
  {t:'Yerine Nuri Usta gitsin',f:o=>{o.itibar(3);return 'Usta elli dakika zemin anlattı. Ayakta alkışladılar, o da ağladı.';}}]},
 {id:'d_odul',g:'yatirimci',ad:'Yılın projesi adaylığı',kos:o=>o.s.ist.bitti>=5,m:'Bir sektör dergisi seni ödüle aday gösterdi. Törene masa almak gerekiyor, kazanan zarftan çıkacak.',sec:[
  {t:'Masa al, ekibi götür',f:o=>{ver(o,1.2);if(sans(.25+o.s.itibar*.004)){o.itibar(7);musteri(o,1.5);return 'Zarftan senin adın çıktı. Usta kürsüde teşekkürü temelden başlattı.';}o.itibar(1);return 'Ödül başkasına gitti. Ekip yine de gece boyu dans etti.';}},
  {t:'Törene gerek yok',f:o=>{if(sans(.15)){o.itibar(4);return 'Kazanmışsın. Ödülü kargoyla yolladılar, sapı kırık geldi.';}return 'O akşam evde dizi izledin. Fena da değildi.';}}]},
 {id:'d_yazilim',g:'fenomen',ad:'Yeni takip programı',kos:o=>o.s.lv>=4,m:'Genç bir yazılımcı şantiyeleri telefondan izleyen bir program yapmış: "Üç ay deneyin, beğenmezseniz silerim."',sec:[
  {t:'Dene',f:o=>{ver(o,.5);if(sans(.7)){suren(o).slice(0,3).forEach(p=>hizla(p,.08));return 'Geciken işler haritada kırmızı yanıyor. Ustalar önce kızdı, sonra yarışa girdi.';}return 'Program her sabah bütün şantiyeleri denizin ortasında gösterdi.';}},
  {t:'Defterim var',f:()=>'Defterin kahve lekeli ama hiç şarjı bitmiyor.'}]},
 {id:'d_dedikodu',g:'rakip',ad:'Hakkında bir söylenti',kos:o=>o.s.lv>=5,m:'Piyasada "battı" diye adın dolaşıyor. Kaynağı belli değil ama iki tedarikçi peşin para istemeye başladı.',sec:[
  {t:'Tedarikçileri yemeğe çağır',f:o=>{ver(o,.5);o.itibar(3);return 'Kasayı değil, süren şantiyelerini gösterdin. Tatlıya gelmeden konu kapandı.';}},
  {t:'Duymazdan gel',f:o=>{if(sans(.5)){o.itibar(-4);o.notDegis&&o.notDegis(-15);return 'Söylenti bankaya kadar gitmiş. Müdür "bir çayınızı içelim" diye aradı.';}return 'Bir hafta sonra başkasının adı dolaşıyordu.';}}]},
 {id:'d_stajyer',g:'mimar',ad:'Stajyerin hatası',m:'Stajyer, fiyat listesindeki bir daireye bir sıfır eksik yazıp ilana koymuş. Ekran görüntüleri dolaşıyor.',sec:[
  {t:'Özür dile, düzelt',f:o=>{o.itibar(2);return '"Bir sıfırın değerini öğrendik" yazdın. En çok beğeni alan gönderin oldu.';}},
  {t:'İlk arayana o fiyata sat',f:o=>{if(satilik(o).length){const p=satilik(o)[0];const f=o.sat(p,1,.1);o.itibar(9);musteri(o,2);return `Anahtarı bir hemşire aldı. ${o.tl(f)} girdi ama bütün ülke seni konuştu.`;}o.itibar(4);return 'Arayan olmadı, herkes şaka sanmış. Jesti yine de duyuldu.';}}]},
 {id:'d_dizi',g:'yatirimci',ad:'Dizi ekibi geldi',kos:o=>suren(o).length>0,m:'Bir yapım şirketi şantiyende bir gece çekim yapmak istiyor. Senaryoda müteahhit kötü adam.',sec:[
  {t:'Çeksinler, kirasını öde',f:o=>{const x=al(o,1.2);if(sans(.5)){o.itibar(2);return `Bölüm yayınlandı, baretler yok sattı. Kira ${x}.`;}suren(o).slice(0,1).forEach(p=>dur(o,p,2));return `Kablolar yüzünden iki gün geç başlandı. Kira ${x}.`;}},
  {t:'Müteahhit iyi adam olsun, öyle gelin',f:o=>{if(sans(.4)){o.itibar(4);musteri(o,1);return 'Senaryo değişti. Artık kötü adam emlakçı, o da alındı.';}return 'Yan şantiyeye gittiler. Oradaki müteahhit fragmanda kötü kötü gülüyor.';}}]},
 {id:'d_saat',g:'usta',ad:'Nuri Usta\'nın doğum günü',m:'Ekip fısıldaşıyor: yarın Nuri Usta altmış üç yaşına giriyor. Kendisi "kimse hatırlamaz" demiş.',sec:[
  {t:'Şantiyede sürpriz yap',f:o=>{ver(o,.2);o.itibar(2);suren(o).slice(0,2).forEach(p=>hizla(p,.05));return 'Pasta baret şeklindeydi. Usta gözüne toz kaçtığını söyledi.';}},
  {t:'İki gün izin ver',f:o=>{o.itibar(1);return 'Torunlarıyla balığa gitti. Dönüşte sana bir kova istavrit getirdi.';}}]},
 {id:'d_burs',g:'teyze',ad:'Bir burs meselesi',kos:o=>o.s.lv>=4,m:'Nebahat Teyze çekinerek anlatıyor: "Torun tıbbı kazandı. Yurt çıkmadı. Sen bilirsin koca şehri..."',sec:[
  {t:'Bir dairede kalsın',f:o=>{o.itibar(5);iz(o,'burs');return 'Kız odasına önce kitaplarını taşıdı. Teyze kapıda uzun süre durdu.';}},
  {t:'Yurda bir telefon aç',f:o=>{o.itibar(1);return sans(.5)?'Yedek listeden çıktı. İyi ki aramışsın.':'Sıra gelmedi ama teyze uğraştığını gördü.';}}]},
 {id:'d_burs2',g:'teyze',ad:'Doktor torun',kos:o=>izli(o,'burs',300),m:'Kapıda beyaz önlüklü genç bir kadın: "Bana oda vermiştiniz. İlk maaşımla daire bakmaya geldim."',sec:[
  {t:'En güzel daireyi göster',f:o=>{delete o.s.iz.burs;const f=sat(o,1);o.itibar(6);return f?`İndirim istemedi, sen de söylemedin. Kasaya ${o.tl(f)} girdi. Teyze böreği çoktan açmış.`:'Boş dairen yokmuş. "Beklerim" dedi, "ben beklemeyi bilirim."';}},
  {t:'Yarısı düğün hediyen olsun',f:o=>{delete o.s.iz.burs;const f=sat(o,1,.5);o.itibar(12);musteri(o,1.5);return f?`Mahalle bunu yıllarca anlatacak. ${o.tl(f)} girdi, gerisi gönülden.`:'Boş dairen yokmuş ama sözün yeter dedi.';}}]},
 {id:'d_grup',g:'komsu',ad:'Apartman grubu kaynıyor',kos:o=>bitik(o).length>0,m:'Apartman yöneticisi ekran görüntüsü attı: asansör düğmesi yanmıyor diye iki yüz mesaj yazılmış.',sec:[
  {t:'Bugün usta gönder',f:o=>{ver(o,.1);o.itibar(3);return 'Ampul değişti, iki yüz mesajın yerini otuz kalp aldı.';}},
  {t:'Garanti bitti, yönetim halletsin',f:o=>{o.itibar(-3);return 'Grubun adı değişmiş. Yeni adında sen varsın.';}}]},
 {id:'d_konser',g:'fenomen',ad:'Çatıda konser',kos:o=>bitik(o).some(p=>p.kat>=7),m:'Genç bir grup, yeni bitirdiğin binanın çatısında küçük bir akustik konser çekmek istiyor.',sec:[
  {t:'Çatıyı aç, korkulukları kontrol et',f:o=>{ver(o,.3);o.itibar(3);musteri(o,1);return 'Güneş batarken çaldılar. Arkadaki manzarayı herkes sordu.';}},
  {t:'Bahçede çalsınlar',f:o=>{o.itibar(1);return 'Bahçede de güzeldi. Solist bir kirpiyle düet yaptı.';}}]},
 {id:'d_sahte',g:'satici',ad:'Adınla dolandırıcılık',kos:o=>o.s.lv>=5,m:'Biri internette senin adınla sahte ilan açmış, kapora topluyor. Bir aile kapında, parasını kaptırmış.',sec:[
  {t:'Suç duyurusu yap, ailenin kaporasını karşıla',f:o=>{ver(o,.4);o.itibar(7);return 'Sahte ilan kapandı. Aile gerçek bir daire için sıraya yazıldı.';}},
  {t:'Suç duyurusu yap, yeter',f:o=>{o.itibar(1);return 'İlan kapandı. Aile teşekkür etti ama sesi kırıktı.';}}]},
 {id:'d_banka',g:'yatirimci',ad:'Müdürün çay daveti',kos:o=>!!o.s.banka&&o.s.lv>=4,m:'Banka müdürü aradı: "Dosyanıza bakıyordum, gelin yüz yüze konuşalım. Bilançoyu da getirin."',sec:[
  {t:'Bilançoyla git',f:o=>{const iyi=o.s.para>0&&!o.s.banka.gec;o.notDegis(iyi?35:5);return iyi?'Müdür iki kez "maşallah" dedi. Dosyana bir not düşüldü.':'Gecikmeleri tek tek açıkladın. Anlayışla dinledi.';}},
  {t:'Yoğunum, sonra',f:()=>'Müdür anlayışla karşıladı. Çayı başkasıyla içmiş.'}]},
 {id:'d_hurda',g:'satici',ad:'Hurdacı kapıda',m:'Hurdacı eski iskele borularına bakıyor: "Abi bunlar yer kaplıyor. Hepsini alırım, nakit."',sec:[
  {t:'Sat gitsin',f:o=>`Kamyonet iki sefer yaptı. Kasaya ${al(o,.6)} girdi.`},
  {t:'Meslek lisesine bağışla',f:o=>{o.itibar(4);return 'Öğrenciler borulardan pergola yapmış. Üstünde küçücük adın yazıyor.';}}]},
 // ——— şehir dışı
 {id:'c_trabzon',g:'muhtar',ad:'Trabzon\'dan hamsi',kos:o=>o.s.sehir.includes(1),m:'Trabzon bürosundan kasa kasa hamsi geldi. Yanında not: "Uşaklar yesun, temel sağlam olsun."',sec:[
  {t:'Bütün ekiplere dağıt',f:o=>{o.itibar(2);suren(o).slice(0,3).forEach(p=>hizla(p,.05));return 'Şantiye üç gün hamsi koktu. Kimse şikâyet etmedi.';}},
  {t:'Komşularla mangal yap',f:o=>{ver(o,.1);o.itibar(3);return 'Duman üç sokağa yayıldı, kalabalık da öyle.';}}]},
 {id:'c_antalya',g:'yatirimci',ad:'Antalya\'da kış kiracısı',kos:o=>o.s.sehir.includes(2)&&bitik(o).some(p=>o.sh(o.arsa[p.i].d)===2&&o.bosDaire(p)>1),m:'Bir tur şirketi Antalya\'daki boş dairelerini kış için istiyor. Emekli turistler gelecekmiş.',sec:[
  {t:'Sezonluk ver',f:o=>{const x=al(o,2.5);return `Kış geliri ${x}. Misafirler giderken balkonlara portakal fidesi dikmiş.`;}},
  {t:'Satılık kalsın',f:o=>{musteri(o,.8);return 'Daireler boş ve bakımlı. Bahar erken gelirse satılır.';}}]},
 {id:'c_ankara',g:'memur',ad:'Ankara\'dan resmi yazı',kos:o=>o.s.sehir.includes(3),m:'Ankara bürosuna on iki sayfalık bir yazı gelmiş. Son sayfada tek soru var: "Binanın rengi gri mi?"',sec:[
  {t:'"Evet" yaz, gönder',f:o=>{o.itibar(1);return 'Üç hafta sonra cevap geldi: "Uygundur."';}},
  {t:'Yerinde anlatmaya git',f:o=>{ver(o,.3);o.itibar(3);return 'Koridorda on dört kişiyle tanıştın. Artık yazılar bir sayfa geliyor.';}}]},
 {id:'c_izmir',g:'fenomen',ad:'İzmir\'de boyoz krizi',kos:o=>o.s.sehir.includes(4),m:'İzmir satış ofisi müşteriye simit ikram etmiş. Mahalle ayakta: "Burada boyoz verilir."',sec:[
  {t:'Boyoz ve özür',f:o=>{ver(o,.1);o.itibar(3);musteri(o,1);return 'Ofisin önünde kuyruk oldu. Çoğu boyoz için geldi ama üçü daire sordu.';}},
  {t:'İkisini de koy',f:o=>{if(sans(.5)){o.itibar(2);return 'Simit tarafı ve boyoz tarafı barış imzaladı.';}o.itibar(-1);return 'Orta yol kimseyi memnun etmedi. Çay yine de içildi.';}}]},
 // ——— zincir: mahalle takımı
 {id:'t_final',g:'usta',ad:'Mahalle takımı finalde',kos:o=>izli(o,'takim',50),m:'Formalarında adın yazan çocuklar finale kalmış. Maç öbür ilçede, otobüsleri yok.',sec:[
  {t:'Otobüsü tut, tribüne geç',f:o=>{delete o.s.iz.takim;ver(o,.3);if(sans(.6)){o.itibar(6);musteri(o,1);return 'Son dakikada attılar. Kupayı kaldırırken seni de havaya kaldırdılar.';}o.itibar(4);return 'Penaltılarda kaybettiler. Dönüşte otobüste en çok sen sustun, en çok onlar güldü.';}},
  {t:'Başarılar dile',f:o=>{delete o.s.iz.takim;return 'Velilerin arabalarıyla gittiler. Sonucu bir hafta sonra duydun.';}}]}];
K.OLAY.push(...L);
// forma alan oyuncu ileride finali görür
{ const f = K.OLAY.find(o => o.id === 'futbol'), e = f.sec[0].f; f.sec[0].f = (o, p) => { const r = e(o, p); iz(o, 'takim'); return r; }; K.OLAY.find(o => o.id === 'toplu').v = 1; }
// ——— seçici: son görülenler havuzun çoğu tükenmeden geri gelmez
const eskiT = P.tamamla; P.tamamla = function () { eskiT.call(this); const s = this.s; s.iz ||= {}; s.olayS ||= s.gun > 100 ? ['denetim','komsu','tarihi','iscilik','isg','demir','deprem','toplu','gazete','transfer','savas','futbol'] : []; return this; };
P.olayUygun = function () { const ps = suren(this); return K.OLAY.filter(o => (!o.as || ps.some(p => o.as.includes(this.asama(p)))) && (!o.kos || o.kos(this))); };
P.olaySec = function (g) { const s = this.s, uy = this.olayUygun(); if (!uy.length) return; const son = s.olayS.slice(-Math.max(1, Math.floor(uy.length*.75))).concat(s.olayS.slice(-25)), l = uy.filter(o => !son.includes(o.id)), en = l.length ? l : [...uy].sort((a,b) => s.olayS.lastIndexOf(a.id) - s.olayS.lastIndexOf(b.id)).slice(0, 2), z = en.filter(o => /2$|^t_/.test(o.id)), o = z.length ? z[0] : sec(en), p = o.as ? sec(suren(this).filter(p => o.as.includes(this.asama(p)))) : null; s.olay = {id:o.id, i:p ? p.i : null}; s.sonOlay = g; s.sonId = o.id; s.olayS.push(o.id); if (s.olayS.length > 120) s.olayS.splice(0, 40); this.olaylar.push({tur:'olay'}); };
if (typeof module !== 'undefined') module.exports = K;
})(this);
