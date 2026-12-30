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

# Marget's Stories

`merget/` klasöründeki birinci şahıs 3D korku oyunu. Dil: İngilizce (varsayılan) ve Türkçe. `main` dalına alınınca adresi: https://tp65scm42m-cmyk.github.io/yonca-diyari/merget/

- `js/text.js`: bütün yazılar, `[İngilizce, Türkçe]` çiftleri
- `js/audio.js`: kodla üretilen sesler
- `js/world.js`: benzinlik, orman, ışıklar ve araçlar
- `js/people.js`: gerçekçi insan modellerini yükler, yürütür ve konuşturur
- `js/game.js`: kontroller, 1. gecenin görevleri, bütün korkutmalar (`SC`), avlanma (`hunt`) ve görüntü
- `js/props.js`: eşyalar: alışveriş sepetleri, tuvalet, depo, kasa, kahve köşesi, bina dışı ayrıntıları
- `js/market.js`: market: müşteriler, raflar, kasa, para üstü ve müşteri konuşmaları (hikâye ipuçları)
- `js/nights.js`: 2-5. geceler. Her gecenin korkusu başka: 2 hayalet (ışık tut), 3 mankenler (gözünü ayırma), 4 Arayan (ses çıkarma), 5 döngü (kendinden kaç)
- `assets/`: insan modelleri ve dokular; `tools/` içindeki betiklerle üretildi (`people.py` karakter tarifleri)

Three.js `kampus/vendor/` klasöründen gelir. Bir dosyayı değiştirince `merget/index.html` içindeki `?v=` sayısını artır.

Kaynaklar (hepsi CC0): insan modelleri, giysi ve saçlar MakeHuman topluluğundan (`ara3d-data` 1.4.0 paketi). Dokular Poly Haven'dan: [whitewashed_brick](https://polyhaven.com/a/whitewashed_brick) ve [interior_tiles](https://polyhaven.com/a/interior_tiles) (Charlotte Baglioni), [white_plaster_02](https://polyhaven.com/a/white_plaster_02) (Rob Tuytel), [concrete_slab_wall](https://polyhaven.com/a/concrete_slab_wall) (Dimitrios Savva), [white_oak_veneer](https://polyhaven.com/a/white_oak_veneer) (Jenelle van Heerden), [dark_wooden_planks](https://polyhaven.com/a/dark_wooden_planks) (Amal Kumar), [rough_linen](https://polyhaven.com/a/rough_linen) (colormass, Rico Cilliers).
