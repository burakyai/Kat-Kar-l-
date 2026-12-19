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
