# Yonca Diyarı: Paralel Evren

Tarayıcıda oynanan izometrik çiftlik oyunu. Kurulum gerekmez.

- **Hemen oyna:** https://tp65scm42m-cmyk.github.io/yonca-diyari/
- **İndir:** [YoncaDiyari.html](https://tp65scm42m-cmyk.github.io/yonca-diyari/YoncaDiyari.html) dosyasını indir, çift tıkla, tarayıcıda açılır.

## Telefona uygulama gibi kur

**iPhone / iPad (Safari):** Oyun linkini Safari'de aç → alttaki **Paylaş** düğmesi → **Ana Ekrana Ekle** → **Ekle**.

**Android (Chrome):** Oyun linkini Chrome'da aç → sağ üstteki **⋮** menüsü → **Uygulamayı yükle** (ya da **Ana ekrana ekle**).

Ana ekrandaki Yonca Diyarı ikonuna dokununca oyun tam ekran açılır. Bir kez açıldıktan sonra internet olmadan da oynanabilir. Ekranı yan çevir.

# Kampüs Hayatı

`kampus/` klasöründeki 3D üniversite yaşam oyunu. Yatay oynanır, kurulum gerekmez. `main` dalına alınınca adresi: https://tp65scm42m-cmyk.github.io/yonca-diyari/kampus/

- `js/veri.js`: sorular, arkadaşlar, konuşmalar, görevler ve fiyatlar
- `js/dunya.js`: 3D kampüs, ışık, karakter modelleri
- `js/icmekan.js`: yurt odası, sınıf ve kafenin içi
- `js/arayuz.js`: pencereler, sınav, kafe vardiyası, karakter tasarımı
- `js/oyun.js`: oyun kuralları, kontroller, kamera, kayıt

Bir dosyayı değiştirince `kampus/index.html` içindeki `?v=` sayısını artır; yoksa telefonlar eski sürümü önbellekten açar.

## Kampüs Hayatı 2

`kampus2/` şifreyle açılan özel sürümdür. Depo herkese açık olduğu için kaynağı şifrelenmiş olarak `kutu.js` içinde durur; şifre depoda yoktur.

- Kaynağı açmak: `SIFRE='…' node kampus2/paket.mjs ac` (dosyalar `kampus2/kaynak/` içine çıkar, git'e girmez)
- Değişiklikten sonra kilitlemek: `SIFRE='…' node kampus2/paket.mjs kilitle` (`?v=` sürümü kendiliğinden değişir)

# Merget

`merget/` klasöründeki birinci şahıs 3D korku oyunu. Dil: İngilizce (varsayılan) ve Türkçe. `main` dalına alınınca adresi: https://tp65scm42m-cmyk.github.io/yonca-diyari/merget/

- `js/text.js`: bütün yazılar, `[İngilizce, Türkçe]` çiftleri
- `js/audio.js`: kodla üretilen sesler
- `js/world.js`: benzinlik, orman, ışıklar, insanlar ve araçlar
- `js/game.js`: kontroller, görevler (`steps`), korkutmalar (`SC`), kovalamaca ve görüntü

Three.js `kampus/vendor/` klasöründen gelir. Bir dosyayı değiştirince `merget/index.html` içindeki `?v=` sayısını artır.
