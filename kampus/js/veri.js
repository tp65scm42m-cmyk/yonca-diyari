/* Kampüs Hayatı — oyunun bütün içeriği ve sayıları burada */
const GUN_ADI = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
const DONEM_GUN = 14, VIZE_GUN = 5, FINAL_GUN = 12, SON_DONEM = 8;
const UYANIS = 450, SIZMA = 1560;           // dakika: 07.30 ve gece 02.00
const DK_HIZ = 1.4;                          // gerçek 1 saniye = 1,4 oyun dakikası
const DERS_SAAT = [[540, 690], [810, 960]];  // derse giriş aralıkları
const SINAV_SAAT = [540, 960];

const DERSLER = {
  mat: { ad: 'Matematik', renk: '#2f6fde' },
  tar: { ad: 'Tarih', renk: '#c4572b' },
  bil: { ad: 'Bilgisayar', renk: '#0f8f7e' },
  psi: { ad: 'Psikoloji', renk: '#a1408f' }
};
const PROGRAM = [['mat', 'tar'], ['bil', 'psi'], ['tar', 'mat'], ['psi', 'bil']]; // Pzt–Per; cumalar sınav ya da boş

// [soru, doğru, yanlış, yanlış, yanlış]
const SORULAR = {
  tar: [
    ['Cumhuriyet hangi yıl ilan edildi?', '1923', '1920', '1919', '1938'],
    ['İstanbul hangi yıl fethedildi?', '1453', '1071', '1299', '1517'],
    ['Malazgirt Savaşı hangi yıl yapıldı?', '1071', '1176', '1243', '1402'],
    ['TBMM ne zaman açıldı?', '23 Nisan 1920', '19 Mayıs 1919', '30 Ağustos 1922', '29 Ekim 1923'],
    ['Fransız İhtilali hangi yıl başladı?', '1789', '1689', '1815', '1848'],
    ['Birinci Dünya Savaşı hangi yıl başladı?', '1914', '1905', '1918', '1939'],
    ['İkinci Dünya Savaşı hangi yıl bitti?', '1945', '1939', '1950', '1918'],
    ['Çivi yazısını geliştiren uygarlık hangisi?', 'Sümerler', 'Romalılar', 'Persler', 'Vikingler'],
    ['Harf Devrimi hangi yıl yapıldı?', '1928', '1923', '1934', '1945'],
    ['Ay\'a ilk ayak basan insan kim?', 'Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'John Glenn'],
    ['Lozan Antlaşması hangi yıl imzalandı?', '1923', '1918', '1920', '1936'],
    ['Atatürk Samsun\'a ne zaman çıktı?', '19 Mayıs 1919', '23 Nisan 1920', '9 Eylül 1922', '10 Kasım 1938']
  ],
  bil: [
    ['1 bayt kaç bittir?', '8', '2', '10', '16'],
    ['İkilik sistemde 101 kaçtır?', '5', '3', '6', '101'],
    ['İkilik sistemde 1000 kaçtır?', '8', '4', '10', '16'],
    ['HTML ne için kullanılır?', 'Web sayfasının yapısını kurmak', 'Fotoğraf sıkıştırmak', 'Virüs taramak', 'İşlemciyi soğutmak'],
    ['RAM nedir?', 'Geçici bellek', 'Kalıcı disk', 'Ekran kartı', 'Güç kaynağı'],
    ['"Son giren ilk çıkar" kuralıyla çalışan yapı hangisi?', 'Yığın', 'Kuyruk', 'Ağaç', 'Dizi'],
    ['"İlk giren ilk çıkar" kuralıyla çalışan yapı hangisi?', 'Kuyruk', 'Yığın', 'Küme', 'Graf'],
    ['İlk programcı kabul edilen kişi kim?', 'Ada Lovelace', 'Bill Gates', 'Steve Jobs', 'Nikola Tesla'],
    ['Sıralı bir dizide en hızlı arama hangisi?', 'İkili arama', 'Doğrusal arama', 'Rastgele arama', 'Tersten arama'],
    ['SQL ne için kullanılır?', 'Veritabanı sorgulamak', 'Ses düzenlemek', '3D model çizmek', 'E-posta tasarlamak'],
    ['Onaltılık sistemde F kaçtır?', '15', '6', '16', '10'],
    ['Döngü ne işe yarar?', 'Aynı kodu tekrar çalıştırır', 'Dosyayı siler', 'Ekranı büyütür', 'Şifre üretir']
  ],
  psi: [
    ['Köpeklerle klasik koşullanmayı inceleyen kim?', 'Pavlov', 'Freud', 'Maslow', 'Piaget'],
    ['Psikanalizin kurucusu kim?', 'Sigmund Freud', 'B. F. Skinner', 'Wilhelm Wundt', 'Jean Piaget'],
    ['İhtiyaçlar hiyerarşisi kime aittir?', 'Maslow', 'Pavlov', 'Milgram', 'Bandura'],
    ['Edimsel koşullanma denince akla kim gelir?', 'Skinner', 'Jung', 'Bowlby', 'Wundt'],
    ['Bilişsel gelişim evrelerini kim tanımladı?', 'Piaget', 'Skinner', 'Adler', 'Pavlov'],
    ['İlk psikoloji laboratuvarını kim kurdu?', 'Wilhelm Wundt', 'Carl Jung', 'Abraham Maslow', 'Albert Bandura'],
    ['Bobo bebek deneyi kime aittir?', 'Bandura', 'Milgram', 'Seligman', 'Freud'],
    ['Otoriteye itaat deneyini kim yaptı?', 'Milgram', 'Piaget', 'Rogers', 'Maslow'],
    ['Öğrenilmiş çaresizlik kavramı kiminle anılır?', 'Seligman', 'Wundt', 'Adler', 'Bowlby'],
    ['Korku tepkisinde öne çıkan beyin bölgesi hangisi?', 'Amigdala', 'Beyincik', 'Omurilik', 'Hipofiz'],
    ['Yeni anıların oluşmasında kilit bölge hangisi?', 'Hipokampüs', 'Beyincik', 'Beyin sapı', 'Retina'],
    ['Bağlanma kuramının öncüsü kim?', 'John Bowlby', 'Ivan Pavlov', 'Stanley Milgram', 'Alfred Adler']
  ]
};
const rast = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sec = d => d[Math.floor(Math.random() * d.length)];
const karistir = d => { d = d.slice(); for (let i = d.length - 1; i > 0; i--) { const j = rast(0, i); [d[i], d[j]] = [d[j], d[i]]; } return d; };
const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

function matSoru(zorluk) {
  let s, c;
  const t = rast(0, 5);
  if (t === 0) { const a = rast(6, 9 + zorluk * 2), b = rast(3, 9); s = `${a} × ${b} kaç eder?`; c = a * b; }
  else if (t === 1) { const x = rast(2, 9), a = rast(2, 5), b = rast(1, 12); s = `${a}x + ${b} = ${a * x + b} ise x kaçtır?`; c = x; }
  else if (t === 2) { const y = sec([10, 20, 25, 50]), n = rast(2, 12) * 20; s = `${n} sayısının %${y} kadarı kaçtır?`; c = n * y / 100; }
  else if (t === 3) { const a = rast(4, 12); s = `${a * a} sayısının karekökü kaçtır?`; c = a; }
  else if (t === 4) { const n = rast(2, 5), k = rast(2, 6); s = `f(x) = x² + ${k}x ise f(${n}) kaçtır?`; c = n * n + k * n; }
  else { const n = rast(2, 9); s = `f(x) = ${n}x² ise türevi f′(1) kaçtır?`; c = 2 * n; }
  const y = new Set();
  while (y.size < 3) { const v = c + sec([-10, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 10]); if (v > 0 && v !== c) y.add(v); }
  return [s, String(c), ...[...y].map(String)];
}
function soruSec(ders, adet, zorluk = 1) {
  if (ders === 'mat') {
    const d = new Map(); while (d.size < adet) { const q = matSoru(zorluk); d.set(q[0], q); }
    return [...d.values()].map(q => ({ ders, q }));
  }
  return karistir(SORULAR[ders]).slice(0, adet).map(q => ({ ders, q }));
}

const KONULAR = { film: 'Filmlerden', spor: 'Spordan', muzik: 'Müzikten', yemek: 'Yemekten', oyun: 'Oyunlardan', ders: 'Derslerden', gezi: 'Gezilerden' };
const DOSTLAR = {
  elif: {
    ad: 'Elif', bolum: 'Tarih, sahaf avcısı', sever: ['ders', 'gezi', 'film'], sevmez: 'spor', yer: 'park',
    gorunum: { ten: '#f0c3a0', sac: '#5a2f1c', stil: 'uzun', ust: '#e8543f', alt: '#2f3a5f' },
    selam: ['Selam {ad}! Kahvemi alıp geldim, sen nasılsın?', 'Bugün sahafta harika bir kitap buldum.', '{ad}! Ben de tam seni düşünüyordum.']
  },
  mert: {
    ad: 'Mert', bolum: 'Spor bilimleri, hep hareketli', sever: ['spor', 'yemek', 'oyun'], sevmez: 'ders', yer: 'saha',
    gorunum: { ten: '#d9a37b', sac: '#1d1a1c', stil: 'kisa', ust: '#2f6fde', alt: '#22252e' },
    selam: ['{ad}! Bir maç atar mıyız?', 'Sabah koşusunu bitirdim, enerji tavan.', 'Naber {ad}? Karnım zil çalıyor.']
  },
  zeynep: {
    ad: 'Zeynep', bolum: 'Mimarlık, uykusuz ama neşeli', sever: ['muzik', 'gezi', 'yemek'], sevmez: 'oyun', yer: 'kafe',
    gorunum: { ten: '#f5d0b2', sac: '#c77b30', stil: 'topuz', ust: '#f2b632', alt: '#5b4a8a' },
    selam: ['{ad}, maket yetişmeyecek diye korkuyorum ama olsun!', 'Kulaklığımda yeni bir liste var {ad}, dinlemelisin.', 'Oh, biraz mola iyi geldi.']
  },
  can: {
    ad: 'Can', bolum: 'Bilgisayar, gece kuşu', sever: ['oyun', 'film', 'muzik'], sevmez: 'gezi', yer: 'kutuphane',
    gorunum: { ten: '#e6b48e', sac: '#3a2a22', stil: 'kabarik', ust: '#0f8f7e', alt: '#394150' },
    selam: ['Kodum çalışıyor ama neden çalıştığını bilmiyorum.', 'Dün gece üçe kadar oyun yazdım.', 'Selam {ad}, sende şarj aleti var mı?']
  },
  deniz: {
    ad: 'Deniz', bolum: 'Müzik, kampüs grubunun solisti', sever: ['muzik', 'film', 'spor'], sevmez: 'yemek', yer: 'meydan',
    gorunum: { ten: '#a9714b', sac: '#241a1a', stil: 'orgu', ust: '#8c3fa8', alt: '#d8d3c4' },
    selam: ['Yeni şarkının nakaratı kafamdan çıkmıyor.', 'Akşam meydanda çalacağız {ad}, gelirsin değil mi?', 'Heyy {ad}, sesini duyunca döndüm.']
  }
};
/* {ad} oyuncunun kendi yazdığı isimdir */
const CEVAP = {
  iyi: ['Bayılırım {ad}! Saatlerce konuşabilirim bunu.', 'İşte bu {ad}! Kafamız ne kadar uyuyor.', 'Sen anlat {ad}, ben dinlerim. Çok iyi konu.'],
  orta: ['Hmm, fena değil. Anlat bakalım {ad}.', 'Çok bilmem ama ilginçmiş.', 'Olur {ad}, senden bir şeyler öğrenirim.'],
  kotu: ['Of {ad}, o konu bana göre değil.', 'Başka bir şey konuşsak mı {ad}?', 'Yaa, sıkıldım galiba.']
};
const TANISMA = {
  elif: 'Merhaba! Yeni gelen sensin, değil mi? Adın {ad} demek, ne güzel. Ben Elif. Kampüsü sana ben gezdireceğim!',
  mert: 'Selam! {ad}, doğru mu duydum? Ben Mert. Bundan sonra takımdasın.',
  zeynep: 'Aa, merhaba {ad}! Ben Zeynep. Elimdeki maketi tutar mısın, şaka şaka.',
  can: 'Şey, selam. {ad} sendin galiba. Ben Can, bilgisayarın bozulursa bana gel.',
  deniz: '{ad} mı? Bu isimden şarkı çıkar! Ben Deniz, memnun oldum.'
};
/* duruma göre selamlar: ilk uyan kullanılır */
const DURUM_SOZ = [
  [s => s.enerji < 20, ['{ad}, gözlerin kapanıyor. Git biraz uyu!', 'İyi misin {ad}? Çok yorgun görünüyorsun.']],
  [s => s.tokluk < 20, ['{ad}, karnının sesi buradan duyuluyor. Kafeye gidelim mi?']],
  [s => s.gun === VIZE_GUN || s.gun === FINAL_GUN, ['Bugün sınav var {ad}! Çalıştın mı?', 'Heyecandan uyuyamadım {ad}. Sana bol şans!']],
  [s => s.gun === VIZE_GUN - 1 || s.gun === FINAL_GUN - 1, ['Yarın sınav var {ad}, kütüphaneye uğramayı unutma.']],
  [s => s.dk > 1260, ['Bu saatte ayakta mısın {ad}? Ben de.', 'Gece kampüs çok güzel, değil mi {ad}?']],
  [s => s.nese < 25, ['{ad}, yüzün düşmüş. Gel biraz gezelim.']]
];
const KANKA_SOZ = ['Kankam gelmiş! Nerelerdeydin {ad}?', '{ad}! Sensiz kampüsün tadı yok.', 'İşte en sevdiğim insan. Naber {ad}?'];
/* kampüste yürüyen öğrencilerin yanından geçerken */
const YOLDA_SOZ = ['Selam {ad}!', 'Naber {ad}?', 'Kolay gelsin {ad}!', '{ad}, tarzına bayıldım!', 'Derste görüşürüz {ad}!', 'Günaydın {ad}!', '{ad}, notları atar mısın?', 'Hey {ad}, iyi dersler!'];
const DOST_SEVIYE = [[0, 'Tanışma'], [20, 'Arkadaş'], [50, 'Yakın arkadaş'], [80, 'Kanka']];
const dostUnvan = p => DOST_SEVIYE.filter(s => p >= s[0]).pop()[1];

const SAC_STIL = [['kisa', 'Kısa'], ['kabarik', 'Kabarık'], ['uzun', 'Uzun'], ['topuz', 'Topuz'], ['orgu', 'Örgü'], ['atkuyrugu', 'At kuyruğu'], ['dik', 'Dik'], ['kel', 'Saçsız'], ['basortu', 'Başörtüsü']];
const SAKALLAR = [['yok', 'Yok'], ['biyik', 'Bıyık'], ['sakal', 'Sakal'], ['kirli', 'Kirli sakal']];
const YUZLER = [['sade', 'Sade'], ['cilli', 'Çilli'], ['kirpik', 'Kirpikli']];
const BOYLAR = [['kisa', 'Kısa'], ['orta', 'Orta'], ['uzun', 'Uzun']];
const UST_STIL = [['tisort', 'Tişört'], ['kapson', 'Kapüşonlu'], ['ceket', 'Ceket'], ['cizgili', 'Çizgili']];
const ALT_STIL = [['pantolon', 'Pantolon'], ['sort', 'Şort'], ['etek', 'Etek']];
const GOZLER = ['#241c22', '#6b3f1d', '#2f7d4f', '#2f6fb0', '#7a7f8c'];
const AYAKKABI = ['#fbfbf7', '#262b38', '#e8543f', '#f2b632', '#2f6fde'];
const CANTALAR = ['#3a4a78', '#7a3b26', '#1f9e6d', '#c4572b', '#8c3fa8', '#262b38'];
const TENLER = ['#f7d7bd', '#eec09c', '#d9a37b', '#a9714b', '#74482f'];
const SACLAR = ['#1d1a1c', '#5a2f1c', '#a8622a', '#e0b45c', '#c23b2e', '#4966d6', '#ef7fa8', '#1f9e6d', '#c9ccd6'];
const USTLER = ['#e8543f', '#f2b632', '#1f9e6d', '#2f6fde', '#8c3fa8', '#f3efe6', '#262b38', '#ef7fa8'];
const ALTLAR = ['#2f3a5f', '#22252e', '#8a6a48', '#d8d3c4', '#5b4a8a'];
const AKSESUAR = { yok: ['Yok', 0], kep: ['Kep', 350], bere: ['Bere', 400], gozluk: ['Gözlük', 300], kulaklik: ['Kulaklık', 900] };

// Ana hikâye: sırayla açılır
const ANA_GOREV = [
  { id: 'a1', ad: 'Kampüse hoş geldin', acik: 'Meydanda Elif seni bekliyor. Yanına git ve konuş.', tip: 'konus', kosul: d => d === 'elif', hedef: 1, yer: '@elif', para: 100, xp: 20 },
  { id: 'a2', ad: 'Karnını doyur', acik: 'Kampüs Kafe\'de bir şeyler ye. Tokluk biterse enerjin de düşer.', tip: 'yemek', hedef: 1, yer: 'kafe', para: 150, xp: 20 },
  { id: 'a3', ad: 'İlk ders', acik: 'Fakültede bir derse gir. Saatler telefonundaki programda.', tip: 'ders', hedef: 1, yer: 'fakulte', para: 200, xp: 30 },
  { id: 'a4', ad: 'Harçlık lazım', acik: 'Kafede bir vardiya çalış ve ilk maaşını al.', tip: 'is', hedef: 1, yer: 'kafe', enerji: 20, xp: 30 },
  { id: 'a5', ad: 'Birlikte güzel', acik: 'Bir arkadaşına "Birlikte takılalım" de; kafede, parkta, sahada ya da sinemada bir şey yapın.', tip: 'gezme', hedef: 1, yer: '@elif', para: 250, xp: 40 },
  { id: 'a6', ad: 'İyi geceler', acik: 'Yurda dön ve uyu. Gece ikide nerede olursan ol sızarsın.', tip: 'uyku', hedef: 1, yer: 'yurt', para: 150, xp: 30 },
  { id: 'a7', ad: 'Kütüphane kurdu', acik: 'Kütüphanede iki kez çalış. Bilgi, sınavda joker verir.', tip: 'calis', hedef: 2, yer: 'kutuphane', enerji: 30, xp: 50 },
  { id: 'a8', ad: 'Potaya!', acik: 'Sahada toplam 5 basket at.', tip: 'basket', hedef: 5, yer: 'saha', para: 250, xp: 50 },
  { id: 'a9', ad: 'Vize günü', acik: 'Dönemin 5. günü fakültede vizeye gir.', tip: 'vize', hedef: 1, yer: 'fakulte', para: 500, xp: 80 },
  { id: 'a10', ad: 'Gerçek dost', acik: 'Bir arkadaşınla "Yakın arkadaş" ol (50 puan).', tip: 'dost', kosul: d => d >= 50, hedef: 1, yer: '@elif', para: 400, xp: 80 },
  { id: 'a11', ad: 'Tekerlek sesi', acik: 'Marketten kaykay al, kampüste uç.', tip: 'kaykay', hedef: 1, yer: 'market', enerji: 50, xp: 80 },
  { id: 'a12', ad: 'Final haftası', acik: 'Dönemin 12. günü finale gir.', tip: 'final', hedef: 1, yer: 'fakulte', para: 800, xp: 120 },
  { id: 'a13', ad: 'Bir dönem bitti', acik: 'Dönemi geç: ortalaman en az 1,50 olsun.', tip: 'donem', hedef: 1, yer: 'yurt', para: 1000, xp: 150 },
  { id: 'a14', ad: 'Mezuniyet', acik: 'Sekiz dönemi tamamla ve kepini havaya at.', tip: 'mezun', hedef: 1, yer: 'fakulte', para: 5000, xp: 500 }
];
// Günlük görev havuzu: her gün üç tanesi
const GUNLUK = [
  { id: 'g1', ad: 'Derse katıl', tip: 'ders', hedef: 1, yer: 'fakulte', para: 180, xp: 20, haftaici: 1 },
  { id: 'g2', ad: 'Üç doğru cevap ver', tip: 'dogru', hedef: 3, yer: 'fakulte', para: 200, xp: 25, haftaici: 1 },
  { id: 'g3', ad: 'Üç arkadaşınla konuş', tip: 'konus', hedef: 3, para: 150, xp: 20 },
  { id: 'g4', ad: 'Beş altın para bul', tip: 'altin', hedef: 5, para: 120, xp: 20 },
  { id: 'g5', ad: 'Kütüphanede çalış', tip: 'calis', hedef: 1, yer: 'kutuphane', enerji: 20, xp: 20 },
  { id: 'g6', ad: 'Bir vardiya çalış', tip: 'is', hedef: 1, yer: 'kafe', enerji: 25, xp: 20 },
  { id: 'g7', ad: 'Bir arkadaşınla gez', tip: 'gezme', hedef: 1, para: 220, xp: 30 },
  { id: 'g8', ad: 'Üç basket at', tip: 'basket', hedef: 3, yer: 'saha', para: 160, xp: 20 },
  { id: 'g9', ad: 'Filme git', tip: 'film', hedef: 1, yer: 'sinema', enerji: 30, xp: 20 },
  { id: 'g10', ad: 'Ördekleri besle', tip: 'ordek', hedef: 1, yer: 'park', para: 90, xp: 15 },
  { id: 'g11', ad: 'Altı siparişi doğru hazırla', tip: 'siparis', hedef: 6, yer: 'kafe', para: 200, xp: 25 }
];
