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
npm test                 # otomatik oyuncular binlerce gün oynar: denge, tutarlılık, eski kayıt uyumu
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

## Mağaza ve reklam

Şu an **deneme modunda**: para çekilmez, reklam yerine deneme ekranı çıkar. Gerçek satış için iOS kabuğu `window.KKYerel` nesnesini tanımlar. Beklenen işlevler `odeme.js` başında yazılı: `satinAl`, `geriYukle`, `fiyatlar`, `odulluReklam`, `araReklam`.

- Ürün kimlikleri `magaza.js` içindeki `URUN` anahtarlarıdır (`hizK`, `bilet5`, `elit` gibi). App Store Connect'te aynı adlarla açılmalı.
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

`.github/workflows/ios.yml` oyunu GitHub'ın Mac sunucusunda derler. Kod her gönderildiğinde yalnızca derlemenin sağlam olduğuna bakar. TestFlight için:

1. App Store Connect'te `com.burakyoruk.katkarsiligi` kimliğiyle yeni uygulama aç.
2. Depo ayarlarında Secrets bölümüne `APPSTORE_API_KEY`, `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID`, `APPLE_TEAM_ID` ekle.
3. Uygulama içi satın alımları `com.burakyoruk.katkarsiligi.` + küçük harfli ürün adıyla aç (`bilet5`, `hizk`, `elit_arsa` gibi). `tur: 'kalici'` olanlar Non-Consumable, `tuketim` olanlar Consumable.
4. Actions sekmesinden "iPhone uygulaması" işini elle başlat.

Reklamlar Google'ın deneme kimlikleriyle çalışır. AdMob hesabı açılınca `app/kabuk.js` içindeki `REKLAM` ve `app/ios-customize.py` içindeki `ADMOB_UYGULAMA` değişmeli, `deneme: false` yapılmalı.

## Yeni şehirlerin veri kaynakları

- Yollar: © OpenStreetMap katkıcıları, ODbL (rangehop-veri deposunun yol ağı yayını)
- İlçe sınırları: HDX/OCHA COD-AB Türkiye, CC BY-IGO
- Ankara mahalle sınırları: Şeffaf Ankara, CC BY 4.0
- İzmir, Antalya ve Trabzon'da mahalle sınırı yoktur, semt adları yaklaşık noktalardır. Kurulum: `arac/sehir_kur.py`

Yeni şehir `SEHIR` listesinin yalnızca sonuna eklenir. Araya eklenirse eski kayıtlardaki arsa numaraları kayar.
