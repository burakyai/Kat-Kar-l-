# Kat Karşılığı

Gerçek İstanbul haritasında geçen, telefonda dik oynanan Türkçe müteahhitlik oyunu. Arsa bul, sahibiyle ya da apartman sakinleriyle anlaş, zemine uygun projeyi çiz, binayı dik, daireleri sat ya da kirala. Sonra ekibini kur, işi onlar yürütsün.

![Kapak](img/kapak.jpg)

## Çalıştırma

Derleme adımı yok. Harita dosyası `fetch` ile okunduğu için bir sunucu gerekir:

```
npm start
```

Ardından `http://localhost:8123` adresini aç.

Telefonda oynamak için GitHub Pages yeterli: **Settings > Pages > Deploy from a branch > main / (root)**. Sayfayı Safari'de açıp "Ana Ekrana Ekle" dersen tam ekran çalışır.

## Dosyalar

| Dosya | Görevi |
|---|---|
| `motor.js` | Oyunun kuralları: arsa, pazarlık, inşaat aşamaları, satış, malzeme borsası, olaylar, görevler. Ekrandan bağımsız. |
| `kadro.js` | Çalışanlar, merkez ve satış ofisleri, reklam. Motorun üstüne eklenir. |
| `banka.js` | Bankalar, kredi notu, taksitli kredi, proje kredisi, ipotek, haciz, vadeli hesap, konut kredisi anlaşması. |
| `banka-ekran.js` | Banka ekranları ve düğmeleri. |
| `sehir.js` | Trabzon, Antalya, Ankara, İzmir: açılma şartı, kuralı, ilçe fiyatları. Haritalar `sehir/` klasöründe. |
| `rakip.js` | Rakip firmalar, satın alma, açık artırma, kamu ihaleleri. |
| `donem.js` | Deprem, sigorta, günlük ödül, haftalık hedef, halka arz. |
| `olay.js` | Olay havuzu ve aynı olayın hemen tekrar gelmesini önleyen seçici. |
| `avm.js`, `avm-ekran.js` | AVM paketi: dört AVM tipi (rezidanslısı dahil), kat kat kroki, 40 uydurma marka ve 8 esnaf kiracısı, dükkân kiralama ve satışı, güvenlik firmaları, büyük projelerde malzeme ihalesi. |
| `santiye.js`, `santiye-ekran.js` | Şantiye işleri: dünya yavaşlar, her binada aşama aşama 13 karar (mimar, imar, zemin etüdü, döküm, beton, yalıtım, kalıp, numune, cephe, doğrama, mutfak, banyo, son denetim). |
| `iflas.js`, `iflas-ekran.js` | İflas: kasa ekside kalırsa 15. gün el koyma, 30. gün icra, 45. gün konkordato (ömürde bir) ya da iflas. Kriz masası, iflas penceresi, batan şirketler. |
| `bildirim.js` | Bildirim ayarı, haber listesi, bekleyen karar kartı. |
| `gorev.js`, `gorev-ekran.js` | Her gün yenilenen beş günlük iş (`GUN5`) ve şirket görevleri (`K.GOREV`, yenisi yalnızca sona eklenir). |
| `donem-ekran.js`, `rehber.js` | Bu bölümlerin ekranları ve Nuri Usta'nın başlangıç anlatımı. |
| `app/` | iPhone uygulaması: Capacitor kabuğu, App Store ödemesi, AdMob. |
| `magaza.js` | Hız, bitirme bileti, elit kadro ve reklam kuralları. Ürünler ve önerilen fiyatlar `URUN` listesinde. |
| `odeme.js` | Ödeme ve reklam köprüsü. App Store kabuğu bağlanana kadar deneme modunda çalışır. |
| `harita.js` | Harita çizimi, dokunma, mahalle ve ara sokak düzeni. |
| `cizim.js` | Simgeler, portreler, şantiye sahneleri. Görsel yüklenmezse yedek çizim devreye girer. |
| `arayuz.js` | Ekranlar, kayıt sistemi, oyun döngüsü. |
| `harita.json` | 38 ilçe, 843 mahalle, ana yollar ve 559 arsa. |
| `img/` | Oyunda kullanılan görseller. `liste.json` yüklenecekleri sayar, `sh_*` sahneleri gerektiğinde yüklenir. |
| `gorsel-kaynak/` | ChatGPT'den çıkan sayfaların aslı. |
| `arac/` | Haritayı kuran ve görsel sayfalarını kesen betikler. |
| `test/` | Otomatik oyuncular ve ekran testi. |

## Testler

```
npm test                 # otomatik oyuncular ve AVM testi binlerce gün oynar: denge, tutarlılık, eski kayıt uyumu
python3 test/kabuk.py    # iPhone kabuğu: sahte App Store ve reklamla (önce app içinde npm install, npm run build)
python3 test/ekran.py    # gerçek tarayıcıda oynar, bütün ekranları ve kaydı dener (Playwright gerekir)
```

`konk` iflas sayısıdır. Rastgelelik olduğu için arada bir çıkabilir, sık çıkıyorsa denge bozulmuş demektir.

## Sık değişen ayarlar

- İlçe fiyatı, açılma seviyesi, aranan daire: `motor.js` içinde `ILCE`
- Bina türleri: `TIP`, aşamaların süresi: `sure()`, gider ve malzeme: `ASAMA` ve `MALZ`
- Olaylar ve görevler: `OLAY` ve `GOREV`. Seçimlerin sonucu oyuncuya önceden gösterilmez.
- Banka şartları, kredi türleri ve vadeli hesap oranları: `banka.js` başındaki `BANKA`, `KREDI`, `VADE`
- Çalışan, ofis ve reklam: `kadro.js` başındaki `ROL`, `OZ`, `MERKEZ`, `REKLAM`
- AVM tipleri, markalar, güvenlik firmaları, tedarikçiler: `avm.js` başındaki `AVM`, `MARKA`, `GUV`, `TED`. Logo dosyaları `img/logo_<anahtar>.webp`; logosu olmayan marka renkli baş harfle çizilir.

## Mağaza ve reklam

Şu an **deneme modunda**: para çekilmez, reklam yerine deneme ekranı çıkar. Gerçek satış için iOS kabuğu `window.KKYerel` nesnesini tanımlar. Beklenen işlevler `odeme.js` başında yazılı: `satinAl`, `geriYukle`, `fiyatlar`, `odulluReklam`, `araReklam`.

- Ürün kimlikleri `magaza.js` içindeki `URUN` anahtarlarıdır (`hizK`, `bilet5`, `elit`, `avmP` gibi). App Store Connect'te aynı adlarla açılmalı.
- `kalici` olanlar tüketilmeyen, `tuketim` olanlar tüketilen ürün olarak tanımlanır.
- Satın alınanlar oyun kaydından ayrı, cüzdanda durur. Yeni oyun ya da eski kayıt açmak onları silmez ve çoğaltmaz.
- Oyun hızı: 1× hızda bir gün `GUN_SN` (3) saniye.
- Yayından önce deneme modu kapatılmalı, yoksa herkes ürünleri bedava alır.

## Kayıt

Oyun 8 saniyede bir tarayıcıya kaydeder. Üç kayıt yuvası ve yedek kodu vardır. Claude içinde açıldığında kayıt ayrıca hesaba yazılır. GitHub Pages'te kayıt yalnızca o cihazda durur, başka cihaza yedek koduyla taşınır.

Kaydın biçimi değişirse `kadro.js` içindeki `tamamla()` eski kayıtları yükseltmelidir.

## Yeni görsel ekleme

1. Sayfayı ChatGPT'de saydam zeminli, eşit aralıklı ızgara olarak üret.
2. `arac/kes.py` içindeki `SAYFA` listesine sütun, satır ve adları yaz.
3. `python3 arac/kes.py gorsel-kaynak/dosya.webp sayfaadi`

## Kaynaklar ve haklar

Harita verisi © OpenStreetMap katkıcıları, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). `harita.json` bu veriden türetilmiştir ve aynı lisansla sunulur. Veriler şu derlemelerden alındı: [istanbul-districts-geojson](https://github.com/ozanyerli/istanbul-districts-geojson), [istanbul-geojson](https://github.com/sahircansurmeli/istanbul-geojson), [istanbul-major-roads-geojson](https://github.com/FTKomiro/istanbul-major-roads-geojson).

Arsalar gerçek parselleri göstermez. Haritadaki evler, fiyatlar, kişiler ve firmalar kurgudur.

## iPhone uygulaması

`.github/workflows/ios.yml` oyunu GitHub'ın Mac sunucusunda derler. Kod her gönderildiğinde yalnızca derlemenin sağlam olduğuna bakar. Dört anahtar Secrets'ta varsa ve iş "TestFlight'a yükle" seçilerek elle başlatılırsa imzalayıp TestFlight'a yükler.

| Secret | Değer |
|---|---|
| `APPSTORE_API_KEY` | App Store Connect API anahtarının `.p8` dosyasının içeriği (`AuthKey_3FNST4XDVL.p8`) |
| `APPSTORE_KEY_ID` | `3FNST4XDVL` ("Kat Karsiligi Admin", Admin yetkili; bulut imzalama Admin ister) |
| `APPSTORE_ISSUER_ID` | `c69ca440-ea1b-4d55-b55d-2b0a6779b06b` |
| `APPLE_TEAM_ID` | `Z9MT43LY63` |

### App Store Connect durumu
- Uygulama: **Kat Karşılığı**, Apple ID `6850903164`, SKU `katkarsiligi`, Oyunlar › Simülasyon + Strateji, 4+.
- Ücretsiz, yalnızca Türkiye. Gizlilik etiketi yayımlandı (AdMob: cihaz kimliği, ürün etkileşimi, reklam verisi, yaklaşık konum izleme amaçlı; tanılama verisi analiz amaçlı; hiçbiri kimliğe bağlı değil).
- Sürüm 1.0 metinleri, destek adresi, telif, 6 ekran görüntüsü (1206×2622) ve inceleme notu girildi.
- 17 uygulama içi satın alma oluşturuldu: Türkçe ad ve açıklama, TL fiyat, yalnızca Türkiye, inceleme görüntüsü (`magaza/iap/`). İlk gönderimde sürümle birlikte seçilmeleri gerekir.
- AdMob: yayıncı `pub-2406313900920419`, uygulama `ca-app-pub-2406313900920419~4547841287`, ödüllü ve ara reklam birimleri `app/kabuk.js` içinde.

**23 Aralık 2026:** Yapı 123 (sürüm 1.0) ve 17 satın alma Apple incelemesine gönderildi. Onaylanınca Türkiye'de otomatik yayına girer.

İncelemeye gönderme sırası: build TestFlight'a düşer → sürüm 1.0 sayfasında build seçilir → aynı sayfada 17 ürün işaretlenir → "Add for Review" → "Submit to App Review".

## Yeni şehirlerin veri kaynakları

- Yollar: © OpenStreetMap katkıcıları, ODbL (rangehop-veri deposunun yol ağı yayını)
- İlçe sınırları: HDX/OCHA COD-AB Türkiye, CC BY-IGO
- Ankara mahalle sınırları: Şeffaf Ankara, CC BY 4.0
- İzmir, Antalya ve Trabzon'da mahalle sınırı yoktur, semt adları yaklaşık noktalardır. Kurulum: `arac/sehir_kur.py`

Yeni şehir `SEHIR` listesinin yalnızca sonuna eklenir. Araya eklenirse eski kayıtlardaki arsa numaraları kayar.

## AVM paketi

`avmP` kalıcı ürünüdür (önerilen fiyat 199,99 TL, App Store kimliği `com.burakyoruk.katkarsiligi.avmp`). Paket olmadan AVM tipleri plan ekranında görünür ama inşaat başlamaz, ekranda paket kartı çıkar.

- **Tipler:** Mahalle AVM (seviye 7, 2.500 m²), Şehir AVM (10, 4.500 m²), AVM + Rezidans (12, 3.500 m², daireleri de satılır), Dev AVM (14, 8.000 m²). AVM arsanın en fazla belli bir kısmına oturur, gerisi otopark ve meydandır.
- **Kroki:** Biten AVM'ye dokununca kat kat üstten plan açılır. Çapa mağazalar iki uçta, yemek katı en üstte. Boş dükkâna dokununca 2-4 marka teklifi gelir, kirala ya da dükkânı sat. Kat karşılığında arsa sahibinin payı kadar dükkân onun olur.
- **Gelir:** Kira her gün kasaya girer, işletme gideri ve boş dükkân aidatı düşer. Popülerlik doluluk, çeşit, çapa mağaza ve güvenliğe göre yükselir. Sözleşme bitince marka popülerliğe göre yeniler ya da ayrılır.
- **Güvenlik:** Dört firma, m² başına aylık ücret. Firma yoksa hırsızlık olur, markalar kaçabilir.
- **Malzeme ihalesi:** 15.000 m² üstü projelerde ve AVM'lerde kaba inşaat bitmeden açılır. 5 gün sonra 3-4 tedarikçi teklif verir; seçilen tedarikçinin malzemesi indirimli ve depoya uğramadan şantiyeye gelir, ucuz olan gecikebilir ya da kusur bırakabilir. Oyundaki en büyük konut projesi 358 daire civarı olduğu için eşik daire sayısıyla değil inşaat alanıyla konuldu.

## Şantiye işleri ve oyun temposu

1× hızda bir oyun günü 5 saniye sürer (`magaza.js` → `GUN_SN`), inşaat aşamaları eskisinden %40 uzundur (`santiye.js` → `SURE_K`). İlk apartman 1× hızda yaklaşık 12 dakikada biter.

Her aşamanın belli bir ilerlemesinde bir iş kalemi açılır, karar verilene kadar o şantiye durur ve haritada “Karar bekliyor” yazar. Seçenekler maliyeti (m² başına, endeksle), daire fiyatını, alıcı ilgisini, deprem dayanımını, süreyi ve riski değiştirir. Lüks seçenekler pahalı semtte ve kendi dairelerini sattığın projede kazandırır, ucuz semtte ve kat karşılığında çoğu zaman kazandırmaz; ekranda her seçeneğin tahmini net etkisi yazar. AVM'de fiyat etkisi dükkân değerine ve kiraya geçer.

Oyuncu karar vermezse proje müdürü varsa 4 gün, yoksa Nuri Usta 12 gün sonra ortadaki seçeneği seçer. Biletle ya da hızlandırmayla atlanan aşamaların kararları ortadaki seçenekle kapanır. Kalemler `santiye.js` başındaki `IS` listesindedir.

### Bitirme bileti ve kararlar
Bilet kullanılınca şantiyenin kalan bütün kararları (o an bekleyen dahil) tek tek o bina için en doğru seçenekle verilir: fiyat etkisinin satılmamış dairelere yansıması, alıcı ilgisi, deprem dayanımı ve kusur giderme değeri artı, bedel ve riskin beklenen zararı eksi. Riskli seçenekler seçilmez, pahalı semtte lüks, ucuz semtte sade seçenekler gelir. Kararların bedeli onay düğmesindeki tutara eklenir. Otomatik kararlar "Şantiyede söz sahibi ol" görevine sayılmaz. Bitmiş binada verilmemiş karar kalmaz.

## Şirketlerim (birden çok kayıt)
Her şirket ayrı kaydedilir. Ayarlar > "Şirketlerim · yeni şirket kur" ile yeni şirket kurulur; oynanan şirket silinmez, listede bekler. Açılış ekranında bütün şirketler "Devam et" düğmesiyle listelenir. Bir şirkete geçince diğeri kaldığı yerde bekler, dönünce sen yokken geçen günler işlenir (en fazla 120 gün). En fazla 10 şirket. "Bu şirketi sil" yalnızca oynananı siler. Kayıtlar bu cihaza, iPhone'da uygulamanın kalıcı alanına ve bağlıysa Claude hesabına yazılır (`sirketler-ekran.js`, test: `python3 test/sirketler.py`).

## Ödül dengesi (v0.14)
Ölçüm: eskiden ilk 180 oyun gününde görev ödülleri (ort. 264 Mn) işten kazanılandan fazlaydı, batmak imkânsızdı.
- Şirket görevleri: 2 Mn'ye kadar olan öğretici ödüller aynı, üstündeki kısmın %45'i (`K.ODUL_ORAN`). Toplam 21,7 Mrd → yaklaşık 10 Mrd.
- Günlük ödül, günlük 5 iş, haftalık hedefler yaklaşık üçte birine indi (seviye 1'de gerçek gün başına 18 Mn → 6 Mn).
- Sonuç (otomatik oyuncu, 1500 gün): dikkatli oyuncu 40 oyunda 1 kez, pervasız oyuncu 20 oyunda 9 kez batıyor.

## İflas

Kasa eksiye düştüğü gün sayaç başlar, üst çubukta kasanın altında “İflasa N gün” yazar ve kasaya dokununca kriz masası açılır.

- **1. gün:** uyarı. **15. gün:** alacaklılar vadeli hesaplara el koyar. **30. gün:** icra; depodaki malzeme %55'e, bitmiş binalardaki boş daireler %70'e satılır.
- **45. gün:** kasa hâlâ eksideyse ve konkordato hakkı duruyorsa mahkeme konkordato verir; hak kullanılmışsa şirket iflas eder.
- **Konkordato** ömürde bir kez: bedava para yok, eksi kasa 36 ay vadeli borca döner, bütün krediler %25 iner, taksitler 90 gün ertelenir; kredi notu 420'ye, itibar 25 puan düşer, 90 gün kredi verilmez.
- **Kurtarma yolları:** acil satış (satıştaki boş dairelerin hepsi %20 indirimle), kredi, vadeli hesapları bozmak, AVM'den dükkân satmak.
- **İflas** olunca dünya durur, şirketin hikâyesi gösterilir; “Yeni şirket kur” kaydı siler, satın alınan paketler cüzdanda kalır, batan şirket başlangıç ekranındaki listeye yazılır.
- Çevrimdışı geçen günler sayaca yazılmaz; oyuncu yokken şirket batmaz.

Denge testi (`test/oyuncu.js`): dikkatli oyuncu 40 oyunda en çok 2 kez, pervasız oyuncu (kredinin tamamını arsaya basan, satışı geciktiren) 20 oyunda en az 3 kez batmalı.
