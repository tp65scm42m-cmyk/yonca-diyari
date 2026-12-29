/* Kampüs Hayatı — oyun durumu, görevler, mekânlar, kontroller, ana döngü */
const ANAHTAR = 'kampus-hayati-1';
const bosNot = () => Object.fromEntries(Object.keys(DERSLER).map(k => [k, { kat: 0, ders: 0, bilgi: 0, vize: null, final: null }]));
const bosBugun = () => ({ ders: [0, 0], konus: {}, etk: {}, kahve: 0, hediye: {}, davetSaat: rast(870, 1080), davetOldu: false, sinav: false });
function yeniDurum() {
  return { v: 1, ad: 'Öğrenci', g: { ten: TENLER[1], sac: SACLAR[1], stil: 'kisa', ust: USTLER[2], alt: ALTLAR[0], canta: CANTALAR[0], goz: GOZLER[0], sakal: 'yok', yuz: 'sade', boy: 'orta', ustStil: 'kapson', altStil: 'pantolon', ayak: AYAKKABI[0], aksesuar: 'yok' }, sahip: ['yok', 'gozluk'], kaykay: false, cikolata: 0,
    donem: 1, gun: 1, dk: UYANIS + 30, para: 750, enerji: 90, tokluk: 70, nese: 70, xp: 0, sev: 1, tanisti: {}, notlar: bosNot(), karne: [], dost: { elif: 0, mert: 0, zeynep: 0, can: 0, deniz: 0 },
    ana: 0, anaIl: 0, gunluk: [], izle: 'ana', davet: null, bugun: bosBugun(), yapilan: {}, mezun: false, toplanan: [], x: 0, z: 17, son: Date.now(), ses: true, goz: false, ic: null };
}
const _v = new THREE.Vector3();
let S = yeniDurum(), oyunda = false, mesgul = false, eslik = null;
function oku() { try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k && k.v === 1) return Object.assign(yeniDurum(), k); } catch { /* kayıt yok ya da kapalı */ } return null; }
function kaydet() { if (!oyunda) return; const kp = ic && YERLER[KAPISI[ic.ad]]; S.ic = ic ? ic.ad : null; S.x = kp ? kp.x : ben.x; S.z = kp ? kp.z : ben.z; S.son = Date.now(); try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch { /* gizli sekme */ } }

/* ---- değerler ---- */
const haftaGun = () => (S.gun - 1) % 7;
const sinavGunu = () => S.gun === VIZE_GUN ? 'vize' : S.gun === FINAL_GUN ? 'final' : null;
const bugunDersler = () => haftaGun() < 4 ? PROGRAM[haftaGun()] : null;
const xpGerek = () => 60 + S.sev * 40;
function ver(o, sessiz) {
  if (o.para) { S.para = Math.max(0, S.para + o.para); $('para').classList.remove('zipla'); void $('para').offsetWidth; $('para').classList.add('zipla'); }
  for (const k of ['enerji', 'tokluk', 'nese']) if (o[k]) S[k] = sinirla(S[k] + o[k], 0, 100);
  if (o.xp) {
    S.xp += Math.round(o.xp * (S.nese < 25 ? 0.5 : 1));
    while (S.xp >= xpGerek()) { S.xp -= xpGerek(); S.sev++; S.para += 200; S.enerji = Math.min(100, S.enerji + 25); bildir(`Seviye ${S.sev}! 200 ₺ ve 25 enerji kazandın`, 'altin'); SES.seviye(); konfeti(); }
  }
  if (!sessiz) { const y = []; if (o.para) y.push((o.para > 0 ? '+' : '−') + lira(Math.abs(o.para))); if (o.enerji > 0) y.push(`+${o.enerji} enerji`); if (o.nese > 0) y.push(`+${o.nese} neşe`); if (o.xp) y.push(`+${o.xp} deneyim`); if (y.length) bildir(y.join(' · ')); }
  hudCiz();
}
function zamanGec(dk, hizli = 1) {
  S.dk += dk; S.tokluk = Math.max(0, S.tokluk - dk / 13 * hizli); S.nese = Math.max(0, S.nese - dk / 24 * hizli);
  if (S.tokluk <= 0) S.enerji = Math.max(0, S.enerji - dk / 10);
}
const yeter = (o, ek) => ek || (o.para < 0 && S.para < -o.para ? `${lira(-o.para - S.para)} eksik` : o.enerji < 0 && S.enerji < -o.enerji ? 'Enerjin yetmiyor: uyu, ye ya da dinlen' : '');
/* Zaman alan her etkinlik buradan geçer */
async function yap(yazi, o, sonra) {
  mesgul = true;
  await gecis(yazi, () => { zamanGec(o.dk || 0, 0.5); ver({ ...o, dk: 0 }, true); isikAyarla(S.dk); sonra && sonra(); if (ic && ic.ad === 'sinif') tahtaGuncelle(); });
  mesgul = false;
  const y = []; for (const [k, a] of [['para', '₺'], ['enerji', 'enerji'], ['tokluk', 'tokluk'], ['nese', 'neşe']]) if (o[k]) y.push(`${o[k] > 0 ? '+' : '−'}${Math.abs(o[k])} ${a}`);
  if (y.length) bildir(y.join(' · ')); kaydet();
}

/* ---- görevler ---- */
const anaG = () => ANA_GOREV[S.ana];
const gunlukTanim = id => GUNLUK.find(g => g.id === id);
function gunlukSec() { const hi = !!bugunDersler(); S.gunluk = karistir(GUNLUK.filter(g => hi || !g.haftaici)).slice(0, 3).map(g => ({ id: g.id, il: 0, bitti: false })); if (S.izle !== 'ana') S.izle = 'ana'; }
function odulVer(g) { bildir(`Görev tamam: ${g.ad}`, 'iyi'); SES.iyi(); ver({ para: g.para, enerji: g.enerji, xp: g.xp }); $('telDugme').classList.add('yeni'); }
function olay(tip, veri, adet = 1) {
  S.yapilan[tip] = (S.yapilan[tip] || 0) + adet;
  const a = anaG();
  if (a && a.tip === tip && (!a.kosul || a.kosul(veri))) { S.anaIl += adet; if (S.anaIl >= a.hedef) anaBitir(); }
  for (const q of S.gunluk) { const g = gunlukTanim(q.id); if (!q.bitti && g.tip === tip) { q.il += adet; if (q.il >= g.hedef) { q.bitti = true; if (S.izle === q.id) S.izle = 'ana'; odulVer(g); } } }
  hudCiz();
}
function anaBitir() {
  odulVer(anaG()); S.ana++; S.anaIl = 0; const y = anaG();
  if (!y) return; setTimeout(() => bildir('Yeni görev: ' + y.ad), 1400);
  // önceden yapılmış işler sayılır, aynı şey iki kez istenmez
  const enDost = Math.max(...Object.values(S.dost));
  if ((!y.kosul && S.yapilan[y.tip] >= y.hedef) || (y.tip === 'dost' && enDost >= 50)) setTimeout(() => { if (anaG() === y) { S.anaIl = y.hedef; anaBitir(); hudCiz(); } }, 1800);
}
function izlenen() {
  if (S.izle === 'davet' && S.davet) { const d = S.davet; return { ad: `${DOSTLAR[d.kim].ad} seni bekliyor`, alt: `${YERLER[d.yer].ad}, ${saatYaz(d.bit)} olmadan`, yer: d.yer }; }
  const q = S.gunluk.find(q => q.id === S.izle && !q.bitti), g = q ? gunlukTanim(q.id) : anaG();
  if (!g) return null; return { ad: g.ad, il: q ? q.il : S.anaIl, hedef: g.hedef, yer: g.yer, tip: g.tip };
}
const GOREV_NOKTA = { yemek: ['tezgah', 'mutfak'], is: ['vardiya'], siparis: ['vardiya'], gezme: ['masa'], ders: ['sira'], dogru: ['sira'], vize: ['sira'], final: ['sira'], uyku: ['yatak'] };
function icHedef(g) {
  const nk = id => { const n = ic.noktalar.find(n => n.id === id); return n && { x: n.x, z: n.z, ad: n.ad }; };
  if (g.tip === 'gezme' && eslik) return nk(ic.ad === 'kafe' ? 'masa' : 'cik');
  if (g.yer[0] === '@') { const d = dostlar[g.yer.slice(1)]; if (d.o.kok.visible) return { x: d.o.x, z: d.o.z, ad: DOSTLAR[g.yer.slice(1)].ad, kisi: true }; }
  if (g.yer === KAPISI[ic.ad]) for (const id of GOREV_NOKTA[g.tip] || ['masa']) { const n = nk(id); if (n) return n; }
  return nk('cik');
}
function hedefYer() {
  const g = izlenen(); if (!g || !g.yer) return null; if (ic) return icHedef(g);
  if (g.tip === 'gezme' && eslik) return YERLER.kafe; // yanında biri varsa sıradaki iş bir mekâna gitmek
  if (g.yer[0] === '@') { const d = dostlar[g.yer.slice(1)]; return { x: d.o.x, z: d.o.z, ad: DOSTLAR[g.yer.slice(1)].ad, kisi: true }; }
  return YERLER[g.yer];
}

/* ---- arkadaşlar ---- */
const DID = Object.keys(DOSTLAR), dostlar = {};
const IKINCI = { elif: 'kutuphane', mert: 'kafe', zeynep: 'park', can: 'market', deniz: 'sinema' };
function dostYeri(id) {
  if (S.davet && S.davet.kim === id) return S.davet.yer;
  if (id === 'elif' && S.ana === 0) return 'meydan';
  const d = S.dk; if (d < 555 || d > 1380) return 'yurt'; if (d < 700) return bugunDersler() ? 'fakulte' : 'kafe'; if (d < 900) return DOSTLAR[id].yer; if (d < 1140) return IKINCI[id]; return id === 'mert' || id === 'can' ? 'kafe' : 'meydan';
}
function yerNokta(yer, i) {
  const y = YERLER[yer], u = Math.hypot(y.x, y.z), nx = y.x / u, nz = y.z / u, yan = [-2.4, 2.4, -1.2, 1.2, 0][i % 5], geri = [0.4, 0.4, 2.4, 2.4, 3.4][i % 5];
  if (yer === 'meydan' && i === 0 && S.ana === 0) return { x: 1.6, z: 10.6 };
  if (yer === 'meydan') return { x: (i - 2) * 2.1, z: 9.6 + (i % 2) };
  return { x: y.x - nx * geri + nz * yan, z: y.z - nz * geri - nx * yan };
}
function rotaKur(o, h) {
  const r = [], u0 = Math.hypot(o.x, o.z); let a = Math.atan2(o.x, o.z); const b = Math.atan2(h.x, h.z);
  if (Math.hypot(o.x - h.x, o.z - h.z) > 9) {
    if (u0 > 12) r.push({ x: Math.sin(a) * 9, z: Math.cos(a) * 9 });
    let d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); const n = Math.ceil(Math.abs(d) / 0.6); for (let i = 1; i <= n; i++) r.push({ x: Math.sin(a + d * i / n) * 9, z: Math.cos(a + d * i / n) * 9 });
  }
  r.push(h); return r;
}
function rotaYuru(n, dt, hiz) {
  const h = n.rota[0]; if (!h) { n.o.hiz = 0; return false; }
  const dx = h.x - n.o.x, dz = h.z - n.o.z, u = Math.hypot(dx, dz); if (u < 0.25) { n.rota.shift(); return true; }
  const a = Math.min(u, hiz * dt); n.o.x += dx / u * a; n.o.z += dz / u * a; n.o.yon = Math.atan2(dx, dz); n.o.hiz = hiz; return true;
}
let masada = false;
function dostlariKoy() { if (ic) return; DID.forEach((id, i) => { const p = yerNokta(dostYeri(id), i); Object.assign(dostlar[id].o, p); dostlar[id].rota = []; dostlar[id].yer = dostYeri(id); }); }
function dostGuncelle(dt) {
  DID.forEach((id, i) => {
    const d = dostlar[id], o = d.o;
    if (ic && eslik !== id) { // içerideyken: saati burada olanlar koltukta, diğerleri görünmez
      const k = DOST_KOLTUK[ic.ad]; o.gor = !!k && dostYeri(id) === KAPISI[ic.ad]; o.otur = true; o.sallan = false; o.hiz = 0;
      if (o.gor) { const s = ic.koltuk[k[i]]; o.x = s.x; o.z = s.z; o.yon = s.yon; canlandir(o, dt); } else o.x = o.z = 9999; return;
    }
    o.gor = true; if (eslik !== id || !masada) o.otur = false; if (masada && eslik === id) { canlandir(o, dt); return; }
    if (eslik === id) {
      const yn = S.goz ? kam.yaw + Math.PI : ben.yon, on = S.goz ? 3.6 : -1.5, yan = S.goz ? -2.2 : 0.9, hx = ben.x + Math.sin(yn) * on + Math.cos(yn) * yan, hz = ben.z + Math.cos(yn) * on - Math.sin(yn) * yan, dx = hx - o.x, dz = hz - o.z, u = Math.hypot(dx, dz);
      if (u > 22) { o.x = hx; o.z = hz; } o.hiz = u > 0.7 ? Math.min(13, u * 3.2) : 0; if (o.hiz) { o.x += dx / u * o.hiz * dt; o.z += dz / u * o.hiz * dt; o.yon = Math.atan2(dx, dz); } else o.yon = Math.atan2(ben.x - o.x, ben.z - o.z); carpis(o, 0.4);
    } else {
      const y = dostYeri(id); if (y !== d.yer) { d.yer = y; d.rota = rotaKur(o, yerNokta(y, i)); }
      if (!rotaYuru(d, dt, 3.2)) { const u = Math.hypot(ben.x - o.x, ben.z - o.z); o.sallan = u < 9 && u > 3.6 && !S.bugun.konus[id]; if (u < 9) o.yon = Math.atan2(ben.x - o.x, ben.z - o.z); } else o.sallan = false;
    }
    canlandir(o, dt);
  });
}
function dostArtir(id, n) {
  const e = S.dost[id]; S.dost[id] = sinirla(e + n, 0, 100); if (n > 0 && dostUnvan(e) !== dostUnvan(S.dost[id])) { bildir(`${DOSTLAR[id].ad} artık ${dostUnvan(S.dost[id]).toLocaleLowerCase('tr')}`, 'altin'); SES.seviye(); }
  olay('dost', S.dost[id], 0); if (anaG() && anaG().tip === 'dost' && S.dost[id] >= 50) { S.anaIl = 1; anaBitir(); }
}
const hitap = s => s.replaceAll('{ad}', S.ad);
function selamSec(id) {
  if (!S.tanisti[id]) { S.tanisti[id] = 1; return TANISMA[id]; }
  const u = DURUM_SOZ.find(x => x[0](S)); if (u && Math.random() < 0.6) return sec(u[1]);
  return S.dost[id] >= 80 && Math.random() < 0.6 ? sec(KANKA_SOZ) : sec(DOSTLAR[id].selam);
}
function konus(id, soz) {
  const d = DOSTLAR[id], b = S.bugun.konus; if (!(id in b)) { b[id] = 0; dostArtir(id, 3); olay('konus', id); }
  soz = hitap(soz || selamSec(id)); const konular = karistir(Object.keys(KONULAR)).slice(0, 3); if (!konular.some(k => d.sever.includes(k))) konular[0] = sec(d.sever);
  const doy = b[id] >= 3;
  const p = pencere(`<div class="pen">${baslik(d.ad, `${dostUnvan(S.dost[id])} · ${d.bolum}`, yuz(d.gorunum))}<div class="govde"><div class="kalpbar"><i style="width:${S.dost[id]}%"></i></div><div class="balon">${kacis(soz)}</div>${doy ? '' : `<h3>Neden konuşalım?</h3><div class="uclu">${konular.map(k => `<button class="sec" data-t="${k}"><b>${KONULAR[k]}</b></button>`).join('')}</div>`}
    ${eslik === id ? '<button class="sec" data-s="ayril"><b>Sonra görüşürüz</b><small>Kendi yoluna gider</small></button>' : '<button class="sec vurgu" data-s="takil"><b>Birlikte takılalım</b><small>Seninle gelir; kafe, park, saha, sinema ya da kütüphane daha keyifli olur</small></button>'}
    ${S.cikolata && !S.bugun.hediye[id] ? `<button class="sec" data-s="hediye"><b>Çikolata ver</b><small>Çantanda ${S.cikolata} tane var</small></button>` : ''}</div></div>`);
  p.onclick = e => {
    const t = e.target.closest('[data-t]'), s = e.target.closest('[data-s]');
    if (t) { const k = t.dataset.t; b[id]++; let c; if (d.sever.includes(k)) { dostArtir(id, 6); ver({ nese: 4, xp: 5 }, true); c = sec(CEVAP.iyi); SES.iyi(); } else if (k === d.sevmez) { dostArtir(id, -2); c = sec(CEVAP.kotu); SES.kotu(); } else { dostArtir(id, 2); ver({ nese: 2, xp: 3 }, true); c = sec(CEVAP.orta); SES.tik(); } konus(id, c); }
    if (s && s.dataset.s === 'takil') { eslik = id; SES.iyi(); kapatPencere(); bildir(`${d.ad} seninle geliyor. Bir mekâna gidin!`, 'iyi'); hudCiz(); }
    if (s && s.dataset.s === 'ayril') { eslik = null; dostlar[id].yer = ''; kapatPencere(); hudCiz(); }
    if (s && s.dataset.s === 'hediye') { S.cikolata--; S.bugun.hediye[id] = 1; dostArtir(id, 10); SES.iyi(); konus(id, 'Benim için mi {ad}? Çok incesin, en sevdiğimden!'); }
  };
}
/* Arkadaşla yapılan etkinlik: dostluk, neşe, davet ve görev işler */
function birlikte(yer, tur, puan) {
  if (!eslik) return; const id = eslik, a = id + tur, tekrar = S.bugun.etk[a]; S.bugun.etk[a] = 1;
  dostArtir(id, Math.round(tekrar ? puan / 3 : puan)); ver({ xp: tekrar ? 6 : 18 }, true); olay('gezme', id);
  if (S.davet && S.davet.kim === id && S.davet.yer === yer) { S.davet = null; if (S.izle === 'davet') S.izle = 'ana'; dostArtir(id, 10); bildir(`${DOSTLAR[id].ad} davetine geldiğin için çok mutlu`, 'iyi'); ver({ enerji: 20, xp: 25 }); }
}
const esAd = () => eslik && DOSTLAR[eslik].ad;

/* ---- mekânlar ---- */
const MEKAN = {
  kafe(tur) {
    if (tur && S.davet && S.davet.yer === 'kafe' && !eslik) eslik = S.davet.kim;
    const acik = S.dk >= 480 && S.dk < 1380 ? '' : 'Kafe 08.00 ile 23.00 arası açık', y = { para: -120, tokluk: 55, enerji: 8, dk: 30 }, k = { para: -50, enerji: S.bugun.kahve < 3 ? 18 : 4, dk: 10 }, b = { para: -160, tokluk: 30, nese: 22, dk: 60 }, v = { enerji: -20, dk: 150 };
    menu(tur === 'masa' ? 'Masa' : 'Kampüs Kafe', tur === 'tezgah' ? `Kerem: "Hoş geldin ${kacis(S.ad)}, ne alırsın?"` : eslik ? `${esAd()} yanında` : 'Taze kahve kokuyor', [
      eslik && { ad: `${esAd()} ile otur`, acik: 'İki limonata, bir tabak patates, bolca sohbet', cip: b, t: 'masa', vurgu: 1, kilit: yeter(b, acik), fn: () => otur('Sohbet uzadıkça uzuyor…', b, () => { birlikte('kafe', 'otur', 14); olay('yemek'); }) },
      tur === 'masa' && !eslik && { t: 'masa', ad: 'Arkadaşın yok yanında', acik: 'Birine "Birlikte takılalım" de, sonra burada oturun', kilit: ' ', fn() {} },
      { ad: 'Yemek ye', t: 'tezgah masa', acik: 'Günün menüsü: mercimek, pilav, salata', cip: y, kilit: yeter(y, acik), fn: () => otur('Afiyet olsun…', y, () => { ver({ xp: 5 }, true); olay('yemek'); }) },
      { ad: 'Kahve iç', t: 'tezgah masa', acik: S.bugun.kahve >= 3 ? 'Bugün çok kahve içtin, etkisi azaldı' : 'Enerjiyi hemen toparlar', cip: k, kilit: yeter(k, acik), fn: () => otur('Sıcacık bir yudum…', k, () => S.bugun.kahve++) },
      { ad: 'Vardiya çalış', t: 'vardiya', acik: 'Siparişleri hazırla: 100 ₺ sabit, sipariş başına 45 ₺', cip: v, kilit: yeter(v, acik || (S.dk > 1290 ? 'Son vardiya 21.30\'da başlar' : '')), fn: vardiya }
    ].filter(s => s && (!tur || s.t.includes(tur))));
  },
  fakulte() {
    const s = sinavGunu(), d = bugunDersler(), satir = [];
    if (s) { const c = { enerji: -20, dk: 120 }; satir.push({ ad: s === 'vize' ? 'Vizeye gir' : 'Finale gir', acik: '12 soru, dört ders. Çalıştığın derste joker hakkın var.', cip: c, vurgu: 1, kilit: S.bugun.sinav ? 'Sınavını verdin' : S.dk < SINAV_SAAT[0] || S.dk > SINAV_SAAT[1] ? 'Sınav salonu 09.00 ile 16.00 arası açık' : yeter(c), fn: () => sinav(s) }); }
    if (d) d.forEach((k, i) => { const c = { enerji: -14, dk: 90 }, [a, b] = DERS_SAAT[i]; satir.push({ ad: DERSLER[k].ad, acik: `Derse giriş ${saatYaz(a)} ile ${saatYaz(b)} arası`, cip: c, vurgu: S.dk >= a && S.dk <= b, kilit: S.bugun.ders[i] ? 'Bu derse girdin' : S.dk < a ? `Ders ${saatYaz(a)} olunca başlar` : S.dk > b ? 'Dersi kaçırdın' : yeter(c), fn: () => ders(k, i) }); });
    if (!d && !s) satir.push({ ad: 'Bugün ders yok', acik: 'Arkadaşlarınla gez, çalış ya da para biriktir', kilit: ' ', fn() {} });
    const o = { dk: 30, nese: -2 }; satir.push({ ad: 'Bahçede oyalan', acik: 'Zil çalana kadar yarım saat geçir', cip: o, kilit: '', fn: () => yap('Dakikalar akıyor…', o) });
    menu('Fakülte', `${GUN_ADI[haftaGun()]}, ${S.gun}. gün`, satir);
  },
  kutuphane() {
    const c = { enerji: -12, nese: -4, dk: 90 }, b = eslik ? 30 : 20;
    menu('Kütüphane', eslik ? `${esAd()} ile çalışmak bilgiyi hızlandırır` : 'Bilgi 30 olunca sınavda o derste joker kazanırsın', Object.keys(DERSLER).map(k => ({ ad: DERSLER[k].ad + ' çalış', acik: `Bilgin ${S.notlar[k].bilgi} / 100, bu seansta +${b}`, cip: c, kilit: yeter(c, S.notlar[k].bilgi >= 100 ? 'Bu dersi yuttun' : ''), fn: () => yap(DERSLER[k].ad + ' notları açıldı…', c, () => { S.notlar[k].bilgi = Math.min(100, S.notlar[k].bilgi + b); ver({ xp: 15 }, true); olay('calis'); birlikte('kutuphane', 'calis', 8); }) })));
  },
  yurt(tur) {
    const gece = S.dk >= 1200, n = { enerji: 35, dk: 120 }, m = { para: -30, tokluk: 30, dk: 30 }, d = { nese: 14, enerji: 5, dk: 60 };
    const ca = { enerji: -12, nese: -4, dk: 90 }, zayif = Object.keys(DERSLER).reduce((a, k) => S.notlar[k].bilgi < S.notlar[a].bilgi ? k : a);
    menu({ yatak: 'Yatak', masa: 'Çalışma masası', mutfak: 'Mutfak' }[tur] || 'Yurt', `Oda 214, ${kacis(S.ad)}`, [
      { ad: 'Uyu', t: 'yatak', acik: 'Yeni güne tam enerjiyle başla. Oyun kaydedilir.', vurgu: gece, kilit: gece ? '' : 'Yatmak için 20.00\'yi bekle, şimdilik kestir', fn: () => uyu(false) },
      { ad: 'Kestir', t: 'yatak', acik: 'İki saatlik güzellik uykusu', cip: n, kilit: S.dk > 1320 ? 'Artık uyku vakti' : '', fn: () => yap('Zzz…', n) },
      { ad: 'Makarna yap', t: 'mutfak', acik: 'Öğrenci klasiği', cip: m, kilit: yeter(m), fn: () => yap('Su kaynıyor…', m, () => olay('yemek')) },
      { ad: `${DERSLER[zayif].ad} tekrar et`, t: 'masa', acik: 'En zayıf dersin. Odada +12 bilgi, kütüphanede daha çok', cip: ca, kilit: yeter(ca, S.notlar[zayif].bilgi >= 100 ? 'Bütün dersleri yuttun' : ''), fn: () => yap('Masa lambası yandı…', ca, () => { S.notlar[zayif].bilgi = Math.min(100, S.notlar[zayif].bilgi + 12); ver({ xp: 8 }, true); }) },
      { ad: 'Dizi izle', t: 'masa', acik: 'Bir bölüm daha, söz', cip: d, kilit: '', fn: () => yap('Bir bölüm daha…', d) },
      { ad: 'Gardırop', t: 'dolap', acik: 'Saçını ve kıyafetini değiştir', fn: () => { if (ic) { ben.x = ic.ox; ben.z = 1; } ben.yon = kam.ayna = ic ? 0 : Math.PI / 2; gorunumPenceresi(S.g, { ad: null, sahip: S.sahip, dugme: 'Tamam', degisti: benYenile, bitti: kaydet, kapan: true }); } }
    ].filter(s => !tur || s.t === tur));
  },
  market() {
    const s = { para: -70, tokluk: 30, dk: 5 }, e = { para: -90, enerji: 30, dk: 5 }, al = (fiyat, fn) => () => { ver({ para: -fiyat }); fn(); SES.altin(); kaydet(); };
    menu('Market', 'Kasada sıra yok, şanslısın', [
      { ad: 'Sandviç', cip: s, kilit: yeter(s), fn: () => { zamanGec(5); ver(s); olay('yemek'); } },
      { ad: 'Meyveli enerji barı', cip: e, kilit: yeter(e, S.bugun.bar >= 2 ? 'Günde iki tane yeter' : ''), fn: () => { zamanGec(5); ver(e); S.bugun.bar = (S.bugun.bar || 0) + 1; } },
      { ad: 'Çikolata', acik: `Arkadaşına ver, dostluğunuz artsın. Çantanda ${S.cikolata} tane`, cip: { para: -80 }, kilit: yeter({ para: -80 }), fn: al(80, () => { S.cikolata++; bildir('Çikolata çantanda'); }) },
      { ad: 'Kaykay', acik: 'Kampüste çok daha hızlı gezersin', cip: { para: -2500 }, kilit: S.kaykay ? 'Zaten senin' : yeter({ para: -2500 }), fn: al(2500, () => { S.kaykay = true; benYenile(); olay('kaykay'); bildir('Kaykayın hazır: koşarken kendiliğinden binersin', 'iyi'); }) },
      ...Object.keys(AKSESUAR).slice(1).map(a => ({ ad: AKSESUAR[a][0], acik: 'Aksesuar; yurtta değiştirebilirsin', cip: { para: -AKSESUAR[a][1] }, kilit: S.sahip.includes(a) ? 'Zaten senin' : yeter({ para: -AKSESUAR[a][1] }), fn: al(AKSESUAR[a][1], () => { S.sahip.push(a); S.g.aksesuar = a; benYenile(); }) }))
    ]);
  },
  sinema() {
    const kap = S.dk >= 720 && S.dk < 1410 ? '' : 'Seanslar 12.00 ile 23.30 arası', t = { para: -180, nese: 26, dk: 120 }, i = { para: -320, nese: 40, dk: 120 };
    menu('Sinema', 'Bu gece: Yıldızların Altında', [
      eslik && { ad: `${esAd()} ile film izle`, acik: 'İki bilet, bir kova mısır', cip: i, vurgu: 1, kilit: yeter(i, kap), fn: () => yap('Işıklar söndü…', i, () => { olay('film'); birlikte('sinema', 'film', 18); }) },
      { ad: 'Tek başına izle', acik: 'Orta sıra, tam ortadan', cip: t, kilit: yeter(t, kap), fn: () => yap('Işıklar söndü…', t, () => { ver({ xp: 10 }, true); olay('film'); }) }
    ].filter(Boolean));
  },
  saha() {
    const c = { enerji: -12, dk: 45 };
    menu('Basket sahası', eslik ? `${esAd()} topu sana attı` : 'Top seni bekliyor', [{ ad: eslik ? `${esAd()} ile oyna` : 'Beş atış yap', acik: 'İmleç yeşile gelince at. Her basket neşe ve deneyim verir.', cip: c, vurgu: 1, kilit: yeter(c), fn: basketOyna }]);
  },
  park() {
    const o = { para: -15, nese: 12, dk: 20 }, p = { para: -150, nese: 28, tokluk: 25, dk: 75 }, d = { enerji: 16, nese: 8, dk: 45 };
    menu('Göl kıyısı', 'Ördekler sana doğru yüzüyor', [
      eslik && { ad: `${esAd()} ile piknik`, acik: 'Örtüyü ser, simitleri böl', cip: p, vurgu: 1, kilit: yeter(p, S.dk > 1260 ? 'Piknik için çok karanlık' : ''), fn: () => yap('Çimlerin üstünde, suyun kenarında…', p, () => birlikte('park', 'piknik', 16)) },
      { ad: 'Bankta dinlen', acik: 'Parasız enerji', cip: d, kilit: S.bugun.bank >= 2 ? 'Bugün yeterince oturdun' : '', fn: () => yap('Rüzgâr hafif hafif esiyor…', d, () => S.bugun.bank = (S.bugun.bank || 0) + 1) },
      { ad: 'Ördekleri besle', cip: o, kilit: yeter(o), fn: () => yap('Vak vak vak…', o, () => { ver({ xp: 6 }, true); olay('ordek'); }) }
    ].filter(Boolean));
  }
};
/* ---- bina içi ---- */
function tahtaGuncelle() {
  const s = sinavGunu(), d = bugunDersler(), i = d && (S.dk <= DERS_SAAT[0][1] ? 0 : S.dk <= DERS_SAAT[1][1] ? 1 : -1);
  if (s) tahtaYaz(s === 'vize' ? 'VİZE' : 'FİNAL', '09.00 ile 16.00 arası'); else if (d && i >= 0) tahtaYaz(DERSLER[d[i]].ad, `Giriş ${saatYaz(DERS_SAAT[i][0])} ile ${saatYaz(DERS_SAAT[i][1])} arası`); else tahtaYaz('Bugün ders bitti', 'İyi dinlenmeler!');
}
function icKoy(ad) { // ad null ise dışarı
  const eski = ic; ic = ad ? ODA[ad] : null; aktif = ic || aktifDis; disari.visible = !ic; masada = ben.otur = false; ben.hiz = 0;
  for (const k in ODA) { ODA[k].g.visible = ODA[k] === ic; ODA[k].kisiler.forEach(o => o.kok.visible = ODA[k] === ic); }
  sahne.background = ic ? new THREE.Color('#1f2a4d') : null; const c = gunes.shadow.camera, u = ic ? 15 : 72; Object.assign(c, { left: -u, right: u, top: u, bottom: -u }); c.updateProjectionMatrix(); gunes.target.position.set(ic ? ic.ox : 0, 0, 0); sonGolge = -99;
  if (ic) { ben.x = ic.ox; ben.z = ic.d / 2 - 2.6; ben.yon = Math.PI; kam.yaw = 0; if (ad === 'sinif') tahtaGuncelle(); if (ad === 'yurt') eslik = null; }
  else if (eski) { const y = YERLER[KAPISI[eski.ad]], u = Math.hypot(y.x, y.z); ben.x = y.x - y.x / u * 9; ben.z = y.z - y.z / u * 9; ben.yon = Math.atan2(-y.x, -y.z); kam.yaw = Math.atan2(y.x, y.z); dostlariKoy(); }
  if (eslik) Object.assign(dostlar[eslik].o, { x: ben.x + 1, z: ben.z + 0.4, otur: false }); kam.bas = 0; ben.kok.rotation.y = ben.yon; isikAyarla(S.dk); kameraKur(0, true); eylemAnahtar = '?';
}
async function gecisKapi(ad, yazi) { if (mesgul) return; mesgul = true; await gecis(yazi, () => icKoy(ad), 120); mesgul = false; hudCiz(); kaydet(); }
/* oyuncuyu (ve yanındakini) sandalyeye oturtur */
function koltuga() {
  if (!ic || !(ic.ad in BEN_KOLTUK)) return; const n = BEN_KOLTUK[ic.ad], k = ic.koltuk[n]; Object.assign(ben, { x: k.x, z: k.z, yon: k.yon, otur: true, hiz: 0 }); kam.yaw = ic.ad === 'sinif' ? 0 : 0.5;
  if (S.goz) kam.yaw = k.yon - Math.PI; if (eslik) { const e = ic.koltuk[n + 1]; Object.assign(dostlar[eslik].o, { x: e.x, z: e.z, yon: e.yon, otur: true, hiz: 0 }); if (ic.ad === 'sinif') { dostlar[eslik].o.x = k.x + 1.9; dostlar[eslik].o.otur = false; } masada = true; }
}
function kalk() { if (!ic || !ben.otur) return; ben.otur = masada = false; if (ic.ad === 'sinif') { ben.x += 1.95; ben.z += 0.5; } else { ben.z += 1.5; } }
async function otur(yazi, o, sonra) { mesgul = true; koltuga(); if (ic) await bekle(1300); await yap(yazi, o, () => { sonra && sonra(); kalk(); }); }
function icKisiGuncelle(dt, gizle) {
  if (!ic) return; const derste = (bugunDersler() || sinavGunu()) && S.dk > 510 && S.dk < 1000;
  ic.kisiler.forEach((o, i) => { o.kok.visible = !gizle && (o.kim !== 'ogrenci' || derste); if (!o.otur) { const u = Math.hypot(o.x - ben.x, o.z - ben.z); o.sallan = u < 6 && u > 3.2 && o.kim === 'barista'; o.yon = u < 7 ? Math.atan2(ben.x - o.x, ben.z - o.z) : 0; } canlandir(o, dt); });
}
function hocaKonus() {
  const z = Object.keys(DERSLER).reduce((a, k) => puan(S.notlar[k]) < puan(S.notlar[a]) ? k : a), d = DERSLER[z].ad, kalan = S.gun <= VIZE_GUN ? ['vizeye', VIZE_GUN - S.gun] : S.gun <= FINAL_GUN ? ['finale', FINAL_GUN - S.gun] : null;
  const soz = sec([`${S.ad}, en çok ${d} dersine çalışmalısın. Bilgin 30 olunca sınavda joker kazanırsın.`, kalan ? kalan[1] ? `${S.ad}, ${kalan[0]} ${kalan[1]} gün kaldı. Kütüphanenin yolunu biliyorsun, değil mi?` : `Bugün sınav günü ${S.ad}. Derin bir nefes al, yaparsın.` : `Sınavlar bitti ${S.ad}. Biraz dinlenmeyi hak ettin.`, `Derse her geldiğinde notun yükseliyor ${S.ad}. Sıranı kimseye kaptırma!`]);
  pencere(`<div class="pen">${baslik('Selin Hoca', 'Dört dersin de hocası, kahvesiz görülmedi', yuz({ ten: '#eec09c', sac: '#5a2f1c', stil: 'topuz', ust: '#5b4a8a' }))}<div class="govde"><div class="balon">${kacis(soz)}</div><button class="buyuk ikinci" data-kapat style="flex:none">Teşekkürler hocam</button></div></div>`);
}
const NOKTA_IS = { cik: () => gecisKapi(null, 'Kampüse çıkılıyor…'), yatak: () => MEKAN.yurt('yatak'), mutfak: () => MEKAN.yurt('mutfak'), dolap: () => MEKAN.yurt('dolap'), hoca: hocaKonus, sira: () => MEKAN.fakulte(), tezgah: () => MEKAN.kafe('tezgah'), vardiya: () => MEKAN.kafe('vardiya'), masa: () => ic.ad === 'yurt' ? MEKAN.yurt('masa') : MEKAN.kafe('masa') };
const GIRIS_YAZI = { yurt: 'Oda 214…', fakulte: 'Sınıfa giriliyor…', kafe: 'Kapı zili çaldı…' };

async function vardiya() {
  mesgul = true; const n = await vardiyaOyna(), kaz = 100 + n * 45; mesgul = false;
  await yap(`Vardiya bitti: ${n} sipariş`, { enerji: -20, para: kaz, dk: 150 }, () => { ver({ xp: 10 + n * 2 }, true); olay('is'); if (n) olay('siparis', null, n); });
}
async function ders(k, i) {
  mesgul = true; koltuga(); tahtaYaz(DERSLER[k].ad, `${GUN_ADI[haftaGun()]}, ${S.gun}. gün`); const s = await sinavYap(`${kacis(S.ad)}, tahtaya!`, soruSec(k, 3, S.donem), 18), n = s.filter(x => x.ok).length; mesgul = false; S.bugun.ders[i] = 1; const t = S.notlar[k]; t.ders++; t.kat += 4 + n * 2;
  await yap(n === 3 ? `"Aferin ${S.ad}, harika!" dedi hoca` : n ? `${n} doğru cevap, güzel not aldın` : 'Bugün pek anlamadın, kütüphaneye uğra', { enerji: -14, dk: 90 }, () => { kalk(); t.bilgi = Math.min(100, t.bilgi + 2 + n * 2); ver({ xp: 12 + n * 6 }, true); olay('ders', k); if (n) olay('dogru', null, n); });
}
async function sinav(tur) {
  mesgul = true; koltuga(); tahtaYaz(tur === 'vize' ? 'VİZE' : 'FİNAL', 'Başarılar! Telefonlar kapalı.'); const jok = {}; for (const k in DERSLER) jok[k] = Math.floor(S.notlar[k].bilgi / 30);
  const s = await sinavYap(tur === 'vize' ? 'Vize' : 'Final', Object.keys(DERSLER).flatMap(k => soruSec(k, 3, S.donem + 1)), 22, jok); mesgul = false; S.bugun.sinav = true;
  for (const k in DERSLER) S.notlar[k][tur] = Math.round(s.filter(x => x.ders === k && x.ok).length / 3 * 100);
  const n = s.filter(x => x.ok).length;
  await yap(`Sınav bitti: 12 soruda ${n} doğru`, { enerji: -20, dk: 120 }, () => { kalk(); ver({ xp: 30 + n * 6 }, true); olay(tur); if (n) olay('dogru', null, n); });
}
/* basket: 3D atış */
let basket = null;
function basketOyna() {
  mesgul = true; ben.x = 0; ben.z = 46.6; ben.yon = 0; ben.hiz = 0; if (eslik) Object.assign(dostlar[eslik].o, { x: 3, z: 48 });
  basket = { atis: 0, isabet: 0, t: 0, u: 0, yes: 0.5, gen: 0.24 }; document.body.classList.add('basketMod'); $('hud').hidden = true; $('basketUi').hidden = false; yeniAtis();
}
function yeniAtis() { const b = basket; b.u = 0; b.ucus = false; b.t = Math.random() * 2; b.gen = 0.25 - b.atis * 0.022; b.yes = 0.2 + Math.random() * 0.55; $('yesil').style.cssText = `left:${b.yes * 100}%;width:${b.gen * 100}%`; $('basketYazi').textContent = `Atış ${b.atis + 1} / 5 · Basket ${b.isabet}`; topG.visible = true; $('atDugme').disabled = false; }
$('atDugme').onpointerdown = () => { const b = basket; if (!b || b.ucus) return; b.ucus = true; b.fark = b.p < b.yes ? b.p - b.yes : b.p > b.yes + b.gen ? b.p - b.yes - b.gen : 0; b.girdi = b.fark === 0; b.u = 0; $('atDugme').disabled = true; SES.tik(); };
function basketKare(dt) {
  const b = basket; ben.kolD.rotation.x = -2.3;
  if (!b.ucus) { b.t += dt; const f = b.t * (0.8 + b.atis * 0.09) % 2; b.p = f < 1 ? f : 2 - f; $('imlec').style.left = b.p * 100 + '%'; topG.position.set(0.4, 2.3, 47.1); }
  else {
    b.u += dt / 0.95; const u = b.u, s = b.fark * 5, hz = POTA.z + (b.girdi ? 0 : sinirla(s, -2.4, 0.5) + (s < 0 ? -0.5 : 0.25)), hx = b.girdi ? 0 : s * 0.5;
    if (u <= 1) topG.position.set(0.4 + (hx - 0.4) * u, 2.3 + (POTA.y + 0.15 - 2.3) * u + 10.4 * u * (1 - u), 47.1 + (hz - 47.1) * u);
    else { if (!b.ses) { b.ses = 1; if (b.girdi) { b.isabet++; SES.altin(); bildir(sec(['Deliksiz!', 'Tam isabet!', 'Yıldız gibi!']), 'iyi'); } else SES.kotu(); $('basketYazi').textContent = `Atış ${b.atis + 1} / 5 · Basket ${b.isabet}`; } const v = u - 1; topG.position.y = Math.max(0.3, POTA.y - v * 3 - v * v * 9); if (!b.girdi) topG.position.z = hz - v * 2.5; }
    topG.rotation.x += dt * 9;
    if (u > 1.75) { b.ses = 0; b.atis++; if (b.atis < 5) yeniAtis(); else basketBit(); }
  }
}
function basketBit() {
  const n = basket.isabet; basket = null; topG.visible = false; $('basketUi').hidden = true; $('hud').hidden = false; ben.x = 0; ben.z = 35;
  yap(`${n} / 5 basket`, { enerji: -12, nese: 6 + n * 5, dk: 45 }, () => { ver({ xp: 5 + n * 5 }, true); if (n) olay('basket', null, n); birlikte('saha', 'basket', 14); });
}

/* ---- gün ve dönem ---- */
async function uyu(sizdi) {
  if (mesgul) return; mesgul = true; kapatPencere(); eslik = null;
  await gecis(sizdi ? 'Gözlerin kapandı, güvenlik seni yurda taşıdı…' : 'İyi geceler…', () => {
    S.gun++; S.dk = sizdi ? UYANIS + 90 : UYANIS; S.enerji = sizdi ? 55 : S.tokluk < 10 ? 75 : 100; S.tokluk = Math.max(15, S.tokluk - 25); S.nese = sinirla(S.nese + (sizdi ? -12 : 8), 0, 100); S.davet = null; if (S.izle === 'davet') S.izle = 'ana'; S.bugun = bosBugun();
    icKoy('yurt'); ben.x = ic.ox - 1.6; ben.z = 0.8; ben.yon = 0.6; if (S.gun <= DONEM_GUN) gunBasla(); isikAyarla(S.dk);
  });
  mesgul = false; if (!sizdi) olay('uyku'); if (S.gun > DONEM_GUN) return donemBitti(); kaydet(); sabahKarti();
}
function gunBasla() {
  gunlukSec(); S.toplanan = [...Array(12).fill('altin'), ...Array(4).fill('simsek')].map(tip => ({ tip, ...rastgeleYer() })); toplanacakKoy(S.toplanan);
  if (haftaGun() === 0 && !(S.gun === 1 && S.donem === 1)) { S.para += 1500; setTimeout(() => bildir('Bursun yattı: 1.500 ₺', 'altin'), 1500); } hudCiz();
}
function sabahKarti() {
  const d = bugunDersler(), s = sinavGunu();
  menu(`Günaydın ${kacis(S.ad)}!`, `${S.donem}. dönem, ${S.gun}. gün, ${GUN_ADI[haftaGun()]}`, [
    s ? { ad: s === 'vize' ? 'Bugün vize var' : 'Bugün final var', acik: '09.00 ile 16.00 arasında fakültede ol', fn() {} } : d ? { ad: d.map(k => DERSLER[k].ad).join(' ve '), acik: 'İlk ders 09.00, ikincisi 13.30', fn() {} } : { ad: 'Bugün ders yok', acik: 'Gün senin: gez, çalış, biriktir', fn() {} },
    ...(S.gun === VIZE_GUN - 1 || S.gun === FINAL_GUN - 1 ? [{ ad: 'Yarın sınav günü', acik: 'Kütüphanede çalışırsan joker kazanırsın', fn() {} }] : []),
    { ad: 'Güne başla', acik: 'Üç yeni günlük görevin telefonda', vurgu: 1, fn() {} }]);
}
const puan = n => Math.min(100, Math.round(Math.min(1, n.kat / 40) * 30 + n.bilgi * 0.15 + (n.vize || 0) * 0.25 + (n.final || 0) * 0.3));
const HARF = [[90, 'AA', 4], [82, 'BA', 3.5], [74, 'BB', 3], [66, 'CB', 2.5], [58, 'CC', 2], [48, 'DC', 1.5], [38, 'DD', 1], [-1, 'FF', 0]];
const harf = p => HARF.find(h => p >= h[0]);
const ort = nt => Object.values(nt).reduce((t, n) => t + harf(puan(n))[2], 0) / 4;
const ondalik = n => n.toFixed(2).replace('.', ',');
function notHtml(nt, suren) { return Object.keys(DERSLER).map(k => { const n = nt[k], p = puan(n); return `<div class="not"><b>${DERSLER[k].ad}</b><strong style="color:${DERSLER[k].renk}">${suren ? p : harf(p)[1]}</strong><small>${n.ders} derse katıldın · bilgi ${n.bilgi} · vize ${n.vize ?? 'yok'} · final ${n.final ?? 'yok'}</small><div class="ilerle"><i style="width:${p}%;background:${DERSLER[k].renk}"></i></div></div>`; }).join(''); }
function donemBitti() {
  const nt = S.notlar, o = ort(nt), gecti = o >= 1.5, burs = o >= 3 ? 3000 : o >= 2 ? 1000 : 0, no = S.donem; S.karne.push({ donem: no, ort: o, gecti });
  S.notlar = bosNot(); S.gun = 1; if (gecti) S.donem++; const mezun = gecti && no === SON_DONEM && !S.mezun; if (mezun) S.mezun = true; if (burs) ver({ para: burs }, true); gunBasla(); dostlariKoy(); kaydet(); if (gecti) { konfeti(); SES.seviye(); }
  const p = pencere(`<div class="pen">${baslik(mezun ? 'Mezun oldun!' : gecti ? 'Dönemi geçtin!' : 'Bu dönem olmadı', mezun ? `Sekiz dönem, sayısız anı. Tebrikler ${kacis(S.ad)}.` : gecti ? 'Yeni dönem yarın sabah başlıyor.' : 'Ortalaman 1,50 altında kaldı, dönemi tekrar ediyorsun.', '', false)}<div class="govde"><div class="ozet"><span>${no}. dönem ortalaması${burs ? `<br>Başarı bursu ${lira(burs)}` : ''}</span><strong>${ondalik(o)}</strong></div>${notHtml(nt)}<button class="buyuk" data-kapat style="flex:none">${mezun ? 'Kampüste kal, oynamaya devam' : 'Yeni döneme başla'}</button></div></div>`, { kapaninca: () => { if (gecti) olay('donem'); if (mezun) olay('mezun'); kaydet(); sabahKarti(); } });
  return p;
}

/* ---- telefon ---- */
let sekme = 'gorev';
function telefon() {
  $('telDugme').classList.remove('yeni'); const T = { gorev: ['Görevler', 'gorev'], program: ['Program', 'takvim'], rehber: ['Rehber', 'kisi'], not: ['Notlar', 'kitap'], ayar: ['Ayarlar', 'ayar'] }; let h = '', alt = `Seviye ${S.sev} · ${S.xp} / ${xpGerek()} deneyim`;
  const kart = (id, ad, acik, il, hedef, o, bitti) => `<button class="gorev ${bitti ? 'bitti' : ''} ${S.izle === id && !bitti ? 'izle' : ''}" ${bitti ? 'disabled' : `data-izle="${id}"`}><b>${ad}</b><p>${bitti ? 'Tamamlandı' : acik}</p>${o ? cipler(o) : ''}${hedef ? `<div class="ilerle"><i style="width:${Math.min(100, il / hedef * 100)}%"></i></div>` : ''}</button>`;
  if (sekme === 'gorev') {
    const a = anaG(); h = '<h3>Hikâye</h3>' + (a ? kart('ana', a.ad, a.acik, S.anaIl, a.hedef, a) : '<div class="gorev"><b>Hikâye tamamlandı</b><p>Kampüsün efsanesi oldun.</p></div>');
    if (S.davet) h += '<h3>Davet</h3>' + kart('davet', `${DOSTLAR[S.davet.kim].ad} ile buluş`, `${YERLER[S.davet.yer].ad}, en geç ${saatYaz(S.davet.bit)}`, 0, 0, { enerji: 20, xp: 25 });
    h += '<h3>Bugün</h3>' + S.gunluk.map(q => { const g = gunlukTanim(q.id); return kart(q.id, g.ad, `${Math.min(q.il, g.hedef)} / ${g.hedef}${g.yer ? ' · ' + YERLER[g.yer].ad : ''}`, q.il, g.hedef, { para: g.para, enerji: g.enerji, xp: g.xp }, q.bitti); }).join('');
  } else if (sekme === 'program') {
    alt = `${S.donem}. dönem, ${S.gun <= 7 ? 1 : 2}. hafta`; const b = S.gun <= 7 ? 1 : 8; h = `<div class="prog">${GUN_ADI.slice(0, 5).map((g, i) => { const n = b + i, bu = n === S.gun ? 'bugun' : ''; return `<div class="gn ${bu}">${g}</div>` + (i < 4 ? PROGRAM[i].map((k, j) => `<div class="d" style="background:${DERSLER[k].renk}">${DERSLER[k].ad}<small>${saatYaz(DERS_SAAT[j][0])}</small></div>`).join('') : `<div class="tam">${n === VIZE_GUN ? 'Vize' : 'Final'}, 09.00 ile 16.00 arası</div>`); }).join('')}<div class="gn">Hafta sonu</div><div class="bos" style="grid-column:span 2">Ders yok</div></div><h3>Not nasıl hesaplanır?</h3><div class="gorev"><p>Derse katılım ve doğru cevap 30, kütüphane bilgisi 15, vize 25, final 30 puan. Ortalaman 3,00 olursa 3.000 ₺ başarı bursu alırsın.</p></div>`;
  } else if (sekme === 'rehber') { alt = 'Kim nerede, kim ne sever?'; h = DID.map(id => { const d = DOSTLAR[id]; return `<div class="kisi">${yuz(d.gorunum)}<div><b>${d.ad}</b><small>${dostUnvan(S.dost[id])} · şimdi: ${eslik === id ? 'yanında' : YERLER[dostYeri(id)].ad}</small>${S.dost[id] >= 20 ? `<small>Sevdiği konular: ${d.sever.map(k => KONULAR[k].replace(/(lerden|lardan|den|dan|ten|tan)$/, m => ({ lerden: 'ler', lardan: 'lar' }[m] || ''))).join(', ').toLocaleLowerCase('tr')}</small>` : ''}<div class="kalpbar"><i style="width:${S.dost[id]}%"></i></div></div></div>`; }).join(''); }
  else if (sekme === 'not') { alt = `${S.donem}. dönem, ${S.gun}. gün`; h = `<div class="ozet"><span>Topladığın puan (100 üzerinden)<br>Dönemi geçmek için derslerde 48 yeter</span><strong>${Math.round(Object.values(S.notlar).reduce((t, n) => t + puan(n), 0) / 4)}</strong></div>${notHtml(S.notlar, true)}${S.karne.length ? `<h3>Eski karneler</h3><div class="gorev"><p>${S.karne.map(k => `${k.donem}. dönem: ${ondalik(k.ort)}${k.gecti ? '' : ' (tekrar)'}`).join('<br>')}</p></div>` : ''}`; }
  else { h = `<button class="sec" data-a="ses"><b>Ses: ${sesAcik ? 'açık' : 'kapalı'}</b></button><div class="gorev"><b>Nasıl oynanır?</b><p>Ekranın sol yarısında parmağını sürükle, yürü. Sağ yarıda sürükle, etrafına bak. Göz tuşu kamerayı kendi gözüne alır, tekrar basınca arkadan görürsün. Bilgisayarda WASD ile yürü, E ile etkileşime gir, V ile bakışı değiştir. Pencere açıkken saat durur.</p></div><div class="gorev"><b>Enerji nasıl dolar?</b><p>Uyku, yemek, kahve ve yeşil şimşeklerle. Oyun kapalıyken de her üç dakikada 1 enerji gelir.</p></div><button class="sec" data-a="sifir"><b>Baştan başla</b><small>Bütün ilerleme silinir</small></button>`; }
  const p = pencere(`<div class="pen tel">${baslik(T[sekme][0], alt)}<div class="govde">${h}</div><div class="sekme" role="tablist">${Object.keys(T).map(k => `<button role="tab" data-sek="${k}" aria-selected="${k === sekme}">${ik(T[k][1])}${T[k][0]}</button>`).join('')}</div></div>`);
  p.onclick = e => {
    const s = e.target.closest('[data-sek]'), i = e.target.closest('[data-izle]'), a = e.target.closest('[data-a]'); if (s) { sekme = s.dataset.sek; SES.tik(); telefon(); } if (i) { S.izle = i.dataset.izle; SES.tik(); hudCiz(); telefon(); }
    if (a && a.dataset.a === 'ses') { S.ses = sesAcik = !sesAcik; SES.tik(); telefon(); }
    if (a && a.dataset.a === 'sifir') { if (a.dataset.emin) { oyunda = false; try { localStorage.removeItem(ANAHTAR); } catch { /* yok */ } kapatPencere(); acilisGoster(); } else { a.dataset.emin = 1; a.classList.add('vurgu'); a.innerHTML = '<b>Emin misin? Silmek için tekrar dokun</b>'; } }
  };
}
function gozCiz() { $('gozDugme').innerHTML = ik(S.goz ? 'kamera' : 'goz'); $('gozDugme').setAttribute('aria-label', S.goz ? 'Arkadan bak' : 'Birinci şahıs bak'); }
function gozDegis() { if (mesgul) return; S.goz = !S.goz; SES.tik(); gozCiz(); kam.bas = 0; bildir(S.goz ? 'Birinci şahıs: kendi gözünden' : 'Arkadan bakış'); kaydet(); }
$('gozDugme').onclick = gozDegis;
$('telDugme').innerHTML = ik('tel'); $('telDugme').onclick = () => { if (!mesgul) { SES.tik(); telefon(); } }; $('gorevCip').onclick = () => { if (!mesgul) { SES.tik(); sekme = 'gorev'; telefon(); } };

/* ---- HUD ---- */
const BAR = [['bEnerji', 'enerji', '#1f9e6d'], ['bTokluk', 'tokluk', '#f08a24'], ['bNese', 'nese', '#e2456b']];
BAR.forEach(([id, k, r]) => { $(id).innerHTML = `${ik(k)}<u><i style="background:${r}"></i></u><b></b>`; $(id).firstChild.style.color = r; $(id).setAttribute('aria-label', { enerji: 'Enerji', tokluk: 'Tokluk', nese: 'Neşe' }[k]); });
let cipAd = '';
function hudCiz() {
  $('saat').textContent = saatYaz(S.dk); $('gun').textContent = `${GUN_ADI[haftaGun()]}, ${S.gun}. gün`; $('para').textContent = lira(S.para);
  for (const [id, k] of BAR) { const e = $(id), v = Math.round(S[k]); e.querySelector('i').style.width = v + '%'; e.lastChild.textContent = v; e.classList.toggle('az', v < 20); }
  const g = izlenen(), h = hedefYer(); $('gorevCip').hidden = !g;
  if (g) { const a = g.ad + (g.hedef > 1 ? ` ${Math.min(g.il, g.hedef)}/${g.hedef}` : ''); if (a !== cipAd || !$('gorevCip').firstChild) { cipAd = a; $('gorevCip').innerHTML = `<span class="yon">${ik('ok')}</span><span><b></b><small></small></span>`; $('gorevCip').querySelector('b').textContent = a; } $('gorevCip').querySelector('small').textContent = h ? `${h.ad}, ${Math.round(Math.hypot(h.x - ben.x, h.z - ben.z))} m` : g.alt || 'Kampüsün her yerinde'; }
  $('esCip').hidden = !eslik; if (eslik) $('esCip').innerHTML = `${ik('kalp')}${esAd()} yanında`;
}
const hrt = $('harita').getContext('2d'), HZ = document.createElement('canvas'); HZ.width = HZ.height = 640;
{ const g = HZ.getContext('2d'), k = 5, o = 320; g.fillStyle = '#8cc75a'; g.fillRect(0, 0, 640, 640); g.strokeStyle = '#f3e6c8'; g.lineWidth = 26; g.lineCap = 'round'; for (const y of Object.values(YERLER)) { g.beginPath(); g.moveTo(o, o); g.lineTo(o + y.x * k, o + y.z * k); g.stroke(); } g.fillStyle = '#f3e6c8'; g.beginPath(); g.arc(o, o, 60, 0, 7); g.fill(); g.fillStyle = '#3fa9cf'; g.beginPath(); g.arc(o - 190, o + 230, 60, 0, 7); g.fill(); g.beginPath(); g.arc(o, o, 21, 0, 7); g.fill(); g.fillStyle = '#df7a45'; g.fillRect(o - 38, o + 185, 76, 90); ['#c96a4a', '#2d6a78', '#e9a92b', '#7a4a30', '#1f8f5f', '#e23d5b'].forEach((r, i) => { const b = KUTULAR[i]; g.fillStyle = r; g.fillRect(o + b.x0 * k, o + b.z0 * k, (b.x1 - b.x0) * k, (b.z1 - b.z0) * k); }); }
function haritaCiz() {
  if (ic) { // oda planı
    const w = 208, k = 156 / Math.max(ic.w, ic.d), X = x => w / 2 + (x - ic.ox) * k, Z = z => w / 2 + z * k, n = (x, z, r, c) => { hrt.fillStyle = c; hrt.beginPath(); hrt.arc(X(x), Z(z), r, 0, 7); hrt.fill(); };
    hrt.fillStyle = '#1f2a4d'; hrt.fillRect(0, 0, w, w); hrt.fillStyle = '#f3e6c8'; hrt.fillRect(X(ic.ox - ic.w / 2), Z(-ic.d / 2), ic.w * k, ic.d * k); hrt.fillStyle = '#c9a873'; ic.kutular.forEach(b => hrt.fillRect(X(b.x0), Z(b.z0), (b.x1 - b.x0) * k, (b.z1 - b.z0) * k)); ic.daireler.forEach(d => n(d.x, d.z, d.r * k, '#c9a873'));
    ic.noktalar.forEach(p => n(p.x, p.z, 7, p.id === 'cik' ? '#1f9e6d' : '#ff5a3c')); DID.forEach(id => dostlar[id].o.kok.visible && n(dostlar[id].o.x, dostlar[id].o.z, 7, DOSTLAR[id].gorunum.ust));
    hrt.save(); hrt.translate(X(ben.x), Z(ben.z)); hrt.rotate(Math.PI - ben.kok.rotation.y); hrt.fillStyle = '#1f2a4d'; hrt.strokeStyle = '#fff'; hrt.lineWidth = 3; hrt.beginPath(); hrt.moveTo(0, -13); hrt.lineTo(9, 9); hrt.lineTo(-9, 9); hrt.closePath(); hrt.stroke(); hrt.fill(); hrt.restore(); return;
  }
  const w = 208, k = 1.9, z = k / 5; hrt.fillStyle = '#7fb86a'; hrt.fillRect(0, 0, w, w); hrt.save(); hrt.translate(w / 2, w / 2); hrt.rotate(kam.yaw); hrt.translate(-ben.x * k, -ben.z * k); hrt.drawImage(HZ, -320 * z, -320 * z, 640 * z, 640 * z);
  const nk = (x, y, r, c) => { hrt.fillStyle = c; hrt.beginPath(); hrt.arc(x * k, y * k, r, 0, 7); hrt.fill(); hrt.lineWidth = 2.5; hrt.strokeStyle = '#fff'; hrt.stroke(); }; DID.forEach(id => nk(dostlar[id].o.x, dostlar[id].o.z, 6, DOSTLAR[id].gorunum.ust)); hrt.restore();
  const h = hedefYer(); if (h) { let dx = (h.x - ben.x) * k, dz = (h.z - ben.z) * k; const c = Math.cos(kam.yaw), s = Math.sin(kam.yaw), u = Math.hypot(dx, dz), m = Math.min(1, 86 / (u || 1)); [dx, dz] = [(dx * c - dz * s) * m, (dx * s + dz * c) * m]; hrt.fillStyle = '#ff5a3c'; hrt.beginPath(); hrt.arc(w / 2 + dx, w / 2 + dz, 11, 0, 7); hrt.fill(); hrt.lineWidth = 4; hrt.strokeStyle = '#fff'; hrt.stroke(); }
  hrt.save(); hrt.translate(w / 2, w / 2); hrt.rotate(Math.PI - ben.kok.rotation.y + kam.yaw); hrt.fillStyle = '#1f2a4d'; hrt.strokeStyle = '#fff'; hrt.lineWidth = 3; hrt.beginPath(); hrt.moveTo(0, -14); hrt.lineTo(10, 10); hrt.lineTo(0, 5); hrt.lineTo(-10, 10); hrt.closePath(); hrt.stroke(); hrt.fill(); hrt.restore();
}
let eylemAnahtar = '', eylemler = [];
function eylemBul() {
  const e = [];
  let en = null, enU = ic ? 2.4 : 3.4; for (const id of DID) { const u = Math.hypot(dostlar[id].o.x - ben.x, dostlar[id].o.z - ben.z); if (u < enU) { enU = u; en = id; } }
  if (en) e.push({ k: 'd' + en, sinif: 'dost', html: ik('konus') + DOSTLAR[en].ad, fn: () => konus(en) });
  if (ic) for (const n of ic.noktalar) { if (Math.hypot(n.x - ben.x, n.z - ben.z) < n.r) e.push({ k: 'n' + n.id, sinif: '', html: ik(n.simge) + n.ad, fn: NOKTA_IS[n.id] }); }
  else for (const k in MEKAN) { const y = YERLER[k]; if (Math.hypot(y.x - ben.x, y.z - ben.z) < y.r) e.push({ k, sinif: '', html: ik(k === 'saha' || k === 'park' ? 'nese' : 'kapi') + y.ad, fn: () => { const d = S.davet; if (d && d.yer === k && !eslik && Math.hypot(dostlar[d.kim].o.x - ben.x, dostlar[d.kim].o.z - ben.z) < 9) { eslik = d.kim; hudCiz(); } ICI[k] ? gecisKapi(ICI[k], GIRIS_YAZI[k]) : MEKAN[k](); } }); }
  const a = e.map(x => x.k).join(); eylemler = e; if (a !== eylemAnahtar) { eylemAnahtar = a; $('eylem').innerHTML = e.map((x, i) => `<button class="${x.sinif}" data-i="${i}">${x.html}</button>`).join(''); }
}
$('eylem').onclick = e => { const b = e.target.closest('[data-i]'); if (b && !mesgul && !penAcik && eylemler[b.dataset.i]) { SES.tik(); eylemler[b.dataset.i].fn(); } };

/* ---- kontroller ---- */
const joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, bak = { id: null, x: 0, y: 0, son: -9 }, tus = {}, kam = { yaw: 0, egim: 0.3, bas: 0, ayna: 0, uz: 12, g: new THREE.Vector3(), t: new THREE.Vector3() };
function joyBirak() { joy.id = null; joy.x = joy.y = 0; bak.id = null; for (const k in tus) tus[k] = false; $('cubuk').hidden = true; }
cv.addEventListener('pointerdown', e => {
  if (penAcik && $('perde').className === 'saydam') { bak.id = e.pointerId; bak.x = nokta(e).x; return; }
  if (!oyunda || penAcik || mesgul) return; try { cv.setPointerCapture(e.pointerId); } catch { /* sentetik dokunuş */ }
  const n = nokta(e);
  if (e.pointerType !== 'mouse' && n.x < ekran.en * 0.5 && joy.id === null) { joy.id = e.pointerId; joy.ox = n.x; joy.oy = n.y; const c = $('cubuk'); c.className = ''; c.hidden = false; c.style.left = n.x + 'px'; c.style.top = n.y + 'px'; c.firstChild.style.transform = ''; }
  else if (bak.id === null) { bak.id = e.pointerId; bak.x = n.x; bak.y = n.y; }
});
cv.addEventListener('pointermove', e => {
  const n = nokta(e);
  if (penAcik) { if (e.pointerId === bak.id) { ben.yon += (n.x - bak.x) * 0.012; bak.x = n.x; } return; }
  if (e.pointerId === joy.id) { let dx = n.x - joy.ox, dy = n.y - joy.oy; const u = Math.hypot(dx, dy), m = 48; if (u > m) { dx *= m / u; dy *= m / u; } joy.x = dx / m; joy.y = -dy / m; $('cubuk').firstChild.style.transform = `translate(${dx}px,${dy}px)`; }
  else if (e.pointerId === bak.id) { kam.yaw -= (n.x - bak.x) * 0.006; if (S.goz) kam.bas = sinirla(kam.bas - (n.y - bak.y) * 0.005, -0.9, 0.9); else kam.egim = sinirla(kam.egim + (n.y - bak.y) * 0.004, 0.12, 1.1); bak.x = n.x; bak.y = n.y; bak.son = zaman; }
});
const birak = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('cubuk').hidden = true; } if (e.pointerId === bak.id) bak.id = null; };
addEventListener('pointerup', birak); addEventListener('pointercancel', birak); addEventListener('blur', joyBirak);
cv.addEventListener('wheel', e => { kam.uz = sinirla(kam.uz + e.deltaY * 0.008, 6, 18); }, { passive: true });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Escape' && $('perde').querySelector('[data-kapat]')) return kapatPencere(); if (basket && (e.code === 'Space' || e.code === 'KeyE')) { e.preventDefault(); return $('atDugme').onpointerdown(); } if (!oyunda || penAcik || mesgul) return; tus[e.code] = true; if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat && eylemler[0]) { e.preventDefault(); tus[e.code] = false; eylemler[0].fn(); } if (e.code === 'KeyT') telefon(); if (e.code === 'KeyV') gozDegis(); });
addEventListener('keyup', e => tus[e.code] = false);

/* ---- kişiler ---- */
let ben = karakterYap(S.g);
function benYenile() { const e = ben; karakterSil(e); ben = karakterYap(S.g); Object.assign(ben, { x: e.x, z: e.z, yon: e.yon }); ben.kok.rotation.y = e.kok.rotation.y; if (S.kaykay) { ben.tahta = new THREE.Mesh(kaykayG, mKati); ben.tahta.visible = false; ben.kok.add(ben.tahta); ben.kay = true; } }
DID.forEach(id => dostlar[id] = { o: karakterYap(DOSTLAR[id].gorunum), rota: [], yer: '' });
const gezenler = [...Array(9)].map((_, i) => { const n = { o: karakterYap({ ten: sec(TENLER), sac: sec(SACLAR.slice(0, 5)), stil: sec(SAC_STIL)[0], ust: sec(USTLER), alt: sec(ALTLAR), canta: sec(['#7a3b26', '#3a4a78', '#1f9e6d', '#c4572b']) }), rota: [], bek: 0, hiz: 1.9 + Math.random() * 1.1, i }; Object.assign(n.o, yerNokta(sec(Object.keys(YERLER)), i)); return n; });
function gezenGuncelle(dt) { gezenler.forEach(n => { n.o.kok.visible = !gece || n.i < 3; if (!rotaYuru(n, dt, n.hiz) && (n.bek -= dt) < 0) { n.bek = 2 + Math.random() * 8; const p = yerNokta(sec(Object.keys(YERLER)), rast(0, 4)); p.x += Math.random() - 0.5; p.z += Math.random() - 0.5; n.rota = rotaKur(n.o, p); } canlandir(n.o, dt); }); }

/* yanından geçenler ismiyle selam verir: baş üstünde balon */
let sozKim = null, sozSure = 0, sozBek = 4;
function sozGuncelle(dt) {
  const el = $('soz'); sozSure -= dt; if (oyunda && !penAcik && !mesgul) sozBek -= dt;
  if (oyunda && !penAcik && !mesgul && sozBek < 0) {
    const a = [...DID.filter(id => id !== eslik && S.tanisti[id]).map(id => dostlar[id].o), ...gezenler.map(n => n.o), ...(ic ? ic.kisiler : [])].filter(o => o.kok.visible && Math.hypot(o.x - ben.x, o.z - ben.z) < 7);
    if (a.length) { sozKim = sec(a); sozSure = 2.8; sozBek = rast(12, 20); el.textContent = hitap(sec(YOLDA_SOZ.filter(s => S.dk < 720 || !s.startsWith('Günaydın')))); }
  }
  if (!sozKim || sozSure < 0 || !oyunda || penAcik || basket) { el.hidden = true; return; }
  _v.set(sozKim.x, 2.75 * sozKim.boy, sozKim.z).project(kamera); el.hidden = _v.z > 1 || Math.abs(_v.x) > 1.1 || Math.abs(_v.y) > 1.1;
  el.style.transform = `translate(${(_v.x + 1) / 2 * ekran.en}px,${(1 - _v.y) / 2 * ekran.boy}px) translate(-50%,-100%)`;
}

/* ---- ana döngü ---- */
let zaman = 0, onceki = performance.now(), hudSay = 0, kareOrt = 16, kareSay = 0, kayitSay = 0;
function yuru(dt) {
  let jx = joy.x, jy = joy.y; if (tus.KeyW || tus.ArrowUp) jy = 1; if (tus.KeyS || tus.ArrowDown) jy = -1; if (tus.KeyA || tus.ArrowLeft) jx = -1; if (tus.KeyD || tus.ArrowRight) jx = 1;
  let g = Math.hypot(jx, jy); if (g > 1) { jx /= g; jy /= g; g = 1; }
  ben.kay = S.kaykay && !ic; const enHiz = (ic ? 5 : S.kaykay ? 11.5 : 7) * (S.enerji <= 0 ? 0.55 : 1), h = g > 0.12 ? g * enHiz : 0; ben.hiz += (h - ben.hiz) * Math.min(1, dt * 9); if (ben.hiz < 0.05) ben.hiz = 0;
  if (h) { const s = Math.sin(kam.yaw), c = Math.cos(kam.yaw), vx = -s * jy + c * jx, vz = -c * jy - s * jx; ben.yon = Math.atan2(vx, vz); if (!S.goz && zaman - bak.son > 1.2 && bak.id === null) kam.yaw -= jx * dt * 1.25; }
  if (ben.hiz) { ben.x += Math.sin(ben.yon) * ben.hiz * dt; ben.z += Math.cos(ben.yon) * ben.hiz * dt; carpis(ben); }
}
function kameraKur(dt, an) {
  let hx, hy, hz, px, py, pz; const ayna = penAcik && $('perde').className === 'saydam', gozde = oyunda && S.goz && !ayna, fov = gozde && !basket ? 66 : 50;
  ben.kok.visible = !gozde; if (kamera.fov !== fov) { kamera.fov = fov; kamera.updateProjectionMatrix(); an = true; }
  if (gozde !== kam.gozde) { kam.gozde = gozde; an = true; }
  if (gozde) { // birinci şahıs
    const sal = Math.sin(ben.faz * 2) * Math.min(1, ben.hiz / 7) * 0.045;
    if (basket) kamera.position.set(0, 2.6, 44.2), kamera.lookAt(0, 3.5, 52.5);
    else { const c = Math.cos(kam.bas), gy = 1.95 * ben.boy; kamera.position.set(ben.x, gy + sal, ben.z); kamera.lookAt(ben.x - Math.sin(kam.yaw) * c, gy + sal + Math.sin(kam.bas), ben.z - Math.cos(kam.yaw) * c); }
    return;
  }
  if (basket) { hx = 0; hy = 3.3; hz = 51; px = 1.8; py = 3.6; pz = 40.6; }
  else {
    const duz = ayna, yaw = duz ? kam.ayna : kam.yaw, e = duz ? 0.12 : ic ? Math.min(1.2, kam.egim + 0.28) : kam.egim, u = duz ? 5 : ic ? Math.min(kam.uz, 11) * 0.82 : kam.uz, c = Math.cos(e); hx = ben.x; hz = ben.z; hy = duz || ic ? 1.7 : 2.9; let L = u;
    if (!duz && !ic) for (let i = 1; i <= 12; i++) { const l = u * i / 12, x = hx + Math.sin(yaw) * c * l, z = hz + Math.cos(yaw) * c * l, y = hy + Math.sin(e) * l; if (KUTULAR.some(b => x > b.x0 - 0.5 && x < b.x1 + 0.5 && z > b.z0 - 0.5 && z < b.z1 + 0.5 && y < b.h + 0.5) || (i > 3 && y < 6 && AGAC.some(a => Math.hypot(a.x - x, a.z - z) < 1.5 * a.s + 0.3))) { L = Math.max(1.6, l - 0.9); break; } }
    px = hx + Math.sin(yaw) * c * L; py = hy + Math.sin(e) * L + 0.3; pz = hz + Math.cos(yaw) * c * L;
    if (duz) { const kay = 2.2 * Math.min(1, ekran.en / ekran.boy / 2.16); hx += Math.cos(yaw) * kay; hz -= Math.sin(yaw) * kay; px += Math.cos(yaw) * kay; pz -= Math.sin(yaw) * kay; hy = 1.3; }
  }
  const k = an ? 1 : Math.min(1, dt * 11); kam.g.lerp(_v.set(px, py, pz), k); kam.t.lerp(_v.set(hx, hy, hz), an ? 1 : Math.min(1, dt * 14)); kamera.position.copy(kam.g); kamera.lookAt(kam.t);
}
function kare(simdi) {
  requestAnimationFrame(kare); const ham = simdi - onceki; onceki = simdi; const dt = sinirla(ham / 1000, 0, 0.05); zaman += dt;
  if (oyunda && !penAcik && !mesgul) {
    yuru(dt); zamanGec(dt * DK_HIZ); S.enerji = Math.min(100, S.enerji + (S.tokluk > 0 ? dt / 22 : 0)); isikAyarla(S.dk);
    for (let i = toplanacak.length; i--;) { const t = toplanacak[i]; if (Math.hypot(t.x - ben.x, t.z - ben.z) < 1.3) { disari.remove(t.m); toplanacak.splice(i, 1); S.toplanan = toplanacak.map(({ tip, x, z }) => ({ tip, x, z })); SES.altin(); if (t.tip === 'altin') { ver({ para: 15 }); olay('altin'); } else ver({ enerji: 10 }); } }
    const b = S.bugun; if (!b.davetOldu && S.dk > b.davetSaat && (S.gun > 1 || S.donem > 1)) { b.davetOldu = true; const ad = DID.filter(d => S.dost[d] >= 6 && d !== eslik); if (ad.length) { const kim = sec(ad), yer = sec(['kafe', 'park', 'saha', 'sinema']); S.davet = { kim, yer, bit: Math.min(S.dk + 210, 1350) }; bildir(`${DOSTLAR[kim].ad}: ${YERLER[yer].ad} tarafına gelsene ${S.ad}, ${saatYaz(S.davet.bit)} olmadan!`, 'altin'); SES.mesaj(); $('telDugme').classList.add('yeni'); } }
    if (S.davet && S.dk > S.davet.bit) { bildir(`${DOSTLAR[S.davet.kim].ad} seni bekledi ama gelmedin`, 'kotu'); dostArtir(S.davet.kim, -4); S.davet = null; if (S.izle === 'davet') S.izle = 'ana'; }
    if (S.dk >= SIZMA) uyu(true);
    if ((kayitSay += dt) > 8) { kayitSay = 0; kaydet(); }
  } else if (!basket) ben.hiz = 0;
  if (!oyunda) { if (!penAcik) kam.yaw += dt * 0.07; }
  canlandir(ben, oyunda && penAcik && $('perde').className !== 'saydam' ? 0 : dt); sozGuncelle(dt); if (basket) basketKare(dt); dostGuncelle(penAcik && oyunda ? 0 : dt); gezenGuncelle(dt);
  { const tek = penAcik && $('perde').className === 'saydam'; DID.forEach(id => dostlar[id].o.kok.visible = !tek && dostlar[id].o.gor !== false); if (tek || ic) gezenler.forEach(n => n.o.kok.visible = false); icKisiGuncelle(dt, tek); } // tasarım ekranında kadraj temiz
  dunyaCanlan(zaman, dt);
  if (!oyunda && !penAcik) { kamera.position.set(Math.sin(kam.yaw) * 44, 17, Math.cos(kam.yaw) * 44); kamera.lookAt(0, 6, 0); kam.g.copy(kamera.position); kam.t.set(0, 3, 0); } else kameraKur(dt);
  const h = oyunda && !basket && hedefYer(); ok.visible = hedefHalka.visible = !!h; if (h) { ok.position.set(h.x, (h.kisi ? 3.7 : 4) + Math.sin(zaman * 3.5) * 0.3, h.z); hedefHalka.position.set(h.x, ic ? 0.07 : 0.17, h.z); ok.scale.setScalar(ic ? 0.55 : 1); if (ic) hedefHalka.scale.multiplyScalar(0.55); if (ic) ok.position.y -= 0.5; }
  if (oyunda && (hudSay += dt) > 0.12) { hudSay = 0; if (!penAcik) { hudCiz(); eylemBul(); if (h) { const a = Math.atan2(h.x - ben.x, h.z - ben.z), y = $('gorevCip').querySelector('.yon svg'); if (y) y.style.transform = `rotate(${Math.PI - a + kam.yaw}rad)`; } } haritaCiz(); }
  // telefon zorlanırsa çözünürlüğü kademeli düşür (çizimden önce: boyut değişince tuval silinir)
  if (ham < 200) { kareOrt += (ham - kareOrt) * 0.04; if (++kareSay > 90) { if (kareOrt > 27 && oran > 0.9) { oran = Math.max(0.9, oran * 0.82); cizici.setPixelRatio(oran); boyutla(); } kareSay = 0; } }
  cizici.render(sahne, kamera);
}

/* ---- açılış ---- */
/* Android'de tam ekran ve gerçek yatay kilit; iPhone izin vermez, orada sahneyi CSS çevirir */
async function tamEkran() { if (!matchMedia('(pointer:coarse)').matches) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* desteklenmiyor */ } }
function basla(yeni) {
  document.body.classList.remove('giris'); oyunda = true; sesAcik = S.ses; gozCiz(); tamEkran(); benYenile(); ben.x = S.x; ben.z = S.z; kam.yaw = 0; kam.egim = 0.3;
  if (yeni) { gunBasla(); ben.yon = Math.PI; } else { toplanacakKoy(S.toplanan); const n = Math.min(100 - S.enerji, Math.floor((Date.now() - S.son) / 180000)); if (n >= 1) { S.enerji += n; bildir(`Sen yokken ${Math.round(n)} enerji doldu`, 'iyi'); } }
  icKoy(yeni ? null : S.ic && ODA[S.ic] ? S.ic : null); dostlariKoy(); isikAyarla(S.dk); kameraKur(0, true); hudCiz(); eylemBul();
  if (yeni) { const c = $('cubuk'); if (matchMedia('(pointer:coarse)').matches) { c.className = 'ipucu'; c.style.left = c.style.top = ''; c.hidden = false; } setTimeout(() => bildir(`Hoş geldin ${S.ad}! Turuncu oku takip et, Elif seni bekliyor.`, 'altin'), 500); } kaydet();
}
function acilisGoster() {
  const k = oku(); document.body.classList.add('giris'); eslik = null; if (k) S = k; else S = yeniDurum(); icKoy(null); benYenile(); ben.x = 0; ben.z = 17; ben.yon = 0; isikAyarla(600); dostlariKoy(); $('yukleniyor').hidden = true; const d = $('acilisDugme'); d.hidden = false;
  d.innerHTML = k ? `<button class="buyuk" id="devam">Devam et</button><button class="buyuk ikinci" id="yeniOyun">Yeni oyun</button>` : '<button class="buyuk" id="yeniOyun">Kampüse gir</button>';
  if (k) $('devam').onclick = () => { SES.iyi(); basla(false); };
  $('yeniOyun').onclick = () => { S = yeniDurum(); SES.tik(); benYenile(); ben.x = 0; ben.z = 17; ben.yon = 0; kam.yaw = kam.ayna = 0; $('acilis').hidden = true; gorunumPenceresi(S.g, { ad: '', sahip: S.sahip, dugme: 'Hayata başla', degisti: benYenile, kapan: false, bitti: a => { S.ad = a; $('acilis').hidden = false; basla(true); } }); };
}
addEventListener('visibilitychange', () => { if (document.hidden) { kaydet(); joyBirak(); } }); addEventListener('pagehide', kaydet);
if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => { kaydet(); return {}; });
window.HAZIR = true; acilisGoster(); requestAnimationFrame(kare);
