/* Kampüs Hayatı — bina içleri: yurt odası, sınıf, kafe
   Odalar kampüsten uzakta kurulur, sadece içindeyken görünür.
   Duvarlar tek yüzlüdür: kamera duvarın arkasına geçince duvar görünmez olur. */
const disari = new THREE.Group();
sahne.children.slice().forEach(c => { if (!c.isLight && c !== gunes.target && ![ok, hedefHalka, topG].includes(c)) disari.add(c); });
sahne.add(disari);
const mGokCam = new THREE.MeshBasicMaterial({ color: '#bfe3f2' });
const mOdaIsik = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffd58a', emissiveIntensity: 0.8 });
const ODA = {};

function odaKur(ad, ox, w, d, h, renk, ciz) {
  const g = new THREE.Group(), o = { ad, ox, w, d, h, g, noktalar: [], koltuk: [], kisiler: [], x0: ox - w / 2 + 0.5, x1: ox + w / 2 - 0.5, z0: -d / 2 + 0.5, z1: d / 2 - 0.5, kutular: [], daireler: [] };
  Object.assign(havuz, { kati: [], cam: [], lamba: [], yer: [] }); const gokler = []; tabelaAna = g;
  yerel = new THREE.Matrix4().makeTranslation(ox, 0, 0);
  const D = { arka: [0, -d / 2, 0], on: [0, d / 2, Math.PI], sol: [-w / 2, 0, Math.PI / 2], sag: [w / 2, 0, -Math.PI / 2] };
  // duvara yapışık düz parça: a = duvar boyunca kayma, y = merkez yüksekliği, k = katman
  const levha = (duvar, pw, ph, r, a, y, k = 1, hv = havuz.yer) => { const [x, z, ry] = D[duvar], s = 0.02 * k; ekle(hv, new THREE.PlaneGeometry(pw, ph), r, x + Math.cos(ry) * a + Math.sin(ry) * s, y, z - Math.sin(ry) * a + Math.cos(ry) * s, ry); };
  const yazi = (duvar, t, pw, ph, z1, r, a, y) => { const [x, z, ry] = D[duvar]; tabela(t, pw, ph, z1, r, x + Math.cos(ry) * a + Math.sin(ry) * 0.12, y, z - Math.sin(ry) * a + Math.cos(ry) * 0.12, ry); };
  for (const k in D) { const u = k === 'arka' || k === 'on' ? w : d; levha(k, u, h, renk.duvar, 0, h / 2, 0); levha(k, u, 1.2, renk.alt, 0, 0.6, 1); levha(k, u, 0.12, '#fffaf0', 0, 1.24, 2); levha(k, u, 0.24, '#fffaf0', 0, 0.12, 2); }
  ekle(havuz.yer, new THREE.PlaneGeometry(w, d), renk.zemin, 0, 0, 0, 0, -Math.PI / 2);
  for (let i = 1; i < d / 1.1; i++) ekle(havuz.yer, new THREE.PlaneGeometry(w, 0.05), renk.cizgi, 0, 0.012, -d / 2 + i * 1.1, 0, -Math.PI / 2);
  ekle(havuz.yer, new THREE.PlaneGeometry(w, d), '#fffaf0', 0, h, 0, 0, Math.PI / 2); // tavan: üstten bakınca görünmez
  levha('on', 2.9, 3.7, '#fffaf0', 0, 1.85, 3); levha('on', 2.4, 3.4, renk.kapi, 0, 1.7, 4); levha('on', 0.06, 3.4, '#fffaf0', 0, 1.7, 5); levha('on', 0.1, 0.4, '#ffc62b', 0.25, 1.6, 6); levha('on', 0.1, 0.4, '#ffc62b', -0.25, 1.6, 6);
  const pencere3 = (duvar, a, y, pw, ph) => { levha(duvar, pw + 0.4, ph + 0.4, '#fffaf0', a, y, 3); levha(duvar, pw, ph, '#ffffff', a, y, 4, gokler); levha(duvar, 0.12, ph, '#fffaf0', a, y, 5); levha(duvar, pw, 0.12, '#fffaf0', a, y, 5); };
  const engel = (x, z, ew, ed) => o.kutular.push({ x0: ox + x - ew / 2, x1: ox + x + ew / 2, z0: z - ed / 2, z1: z + ed / 2 });
  const nk = (id, ad, simge, x, z, r) => { o.noktalar.push({ id, ad, simge, x: ox + x, z, r }); ekle(havuz.yer, new THREE.RingGeometry(0.55, 0.7, 28), id === 'cik' ? '#1f2a4d' : '#ff5a3c', x, 0.05, z, 0, -Math.PI / 2); };
  nk('cik', 'Dışarı çık', 'kapi', 0, d / 2 - 1.3, 1.7);
  ciz({ o, levha, yazi, pencere3, engel, nk });
  const ek = (l, m, golge) => { if (!l.length) return; const x = new THREE.Mesh(birles(l), m); x.castShadow = !!golge; x.receiveShadow = true; g.add(x); };
  ek(havuz.kati, mKati, true); ek(havuz.yer, mKati); ek(havuz.cam, mKati); ek(havuz.lamba, mOdaIsik); ek(gokler, mGokCam);
  yerel = new THREE.Matrix4(); tabelaAna = sahne; g.visible = false; sahne.add(g); ODA[ad] = o; return o;
}
const sil = (r1, r2, h, renk, x, y, z, n = 16) => ekle(havuz.kati, SLN(r1, r2, h, n), renk, x, y + h / 2, z);
const yum = (w, h, d, renk, x, y, z, r = 0.1, ry = 0) => ekle(havuz.kati, YK(w, h, d, r), renk, x, y + h / 2, z, ry);
function bitki(x, z, b = 1) { sil(0.42 * b, 0.3 * b, 0.7 * b, '#e8543f', x, 0, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; ekle(havuz.kati, new THREE.SphereGeometry(0.34 * b, 8, 6).scale(0.5, 1.7, 0.25), i % 2 ? '#3f9a4d' : '#58b45f', x + Math.cos(a) * 0.26 * b, 1.15 * b, z + Math.sin(a) * 0.26 * b, -a, 0, Math.cos(a) * -0.45); } }
function tabure(x, z, r) { sil(0.42, 0.4, 0.12, r, x, 0.42, z); sil(0.07, 0.2, 0.42, '#36405a', x, 0, z, 8); }

/* Yurt odası */
odaKur('yurt', 300, 13, 11, 5, { duvar: '#f8dfb8', alt: '#5aa0a8', zemin: '#c98f57', cizgi: '#b57c47', kapi: '#7d3f1d' }, ({ levha, yazi, pencere3, engel, nk }) => {
  // yatak
  kup(3.3, 0.45, 5.2, '#8a5b36', -4.6, 0, -2.6); yum(3.1, 0.42, 5, '#fffdf6', -4.6, 0.42, -2.6, 0.14); yum(3.25, 0.32, 3.3, '#2f6fde', -4.6, 0.64, -1.7, 0.13); yum(3.3, 0.36, 0.6, '#fffdf6', -4.6, 0.64, -3.2, 0.14); yum(2, 0.4, 0.95, '#ffe9b0', -4.6, 0.8, -4.4, 0.18); kup(3.4, 1.7, 0.25, '#6d4527', -4.6, 0, -5.25);
  engel(-4.6, -2.6, 3.3, 5.3); nk('yatak', 'Yatak', 'saat', -2, -1.6, 1.9);
  kup(0.9, 0.8, 0.9, '#6d4527', -2.3, 0, -4.8); sil(0.12, 0.2, 0.4, '#e8543f', -2.3, 0.8, -4.8); ekle(havuz.lamba, SLN(0.22, 0.4, 0.4), '#fff0c2', -2.3, 1.4, -4.8); engel(-2.3, -4.8, 0.9, 0.9);
  // çalışma masası
  kup(3.6, 0.14, 1.4, '#fffaf0', 1.6, 1, -4.6); for (const x of [0, 3.2]) kup(0.14, 1, 1.2, '#36405a', x, 0, -4.6);
  yum(1.1, 0.07, 0.75, '#36405a', 1.5, 1.14, -4.4, 0.03); ekle(havuz.kati, YK(1.1, 0.75, 0.07, 0.03), '#36405a', 1.5, 1.56, -4.82, 0, -0.15); ekle(havuz.lamba, K(0.96, 0.6, 0.02), '#8fd3f0', 1.5, 1.56, -4.775, 0, -0.15);
  [['#e8543f', 0], ['#1f9e6d', 0.13], ['#ffc62b', 0.26]].forEach(([r, y], i) => kup(0.7, 0.13, 0.5, r, 2.75, 1.14 + y, -4.7, i * 0.2)); sil(0.13, 0.11, 0.26, '#fff', 0.5, 1.14, -4.3);
  tabure(1.5, -3.3, '#e8543f'); engel(1.6, -4.6, 3.6, 1.4); nk('masa', 'Çalışma masası', 'kitap', 1.6, -2.3, 1.8);
  // mutfak
  kup(1.4, 1.1, 4.2, '#fffaf0', 5.7, 0, 0.6); kup(1.5, 0.12, 4.3, '#c98f57', 5.7, 1.1, 0.6); for (const z of [-0.8, 0.6, 2]) kup(0.05, 0.75, 1.2, '#5aa0a8', 4.98, 0.18, z);
  for (const z of [-0.4, 0.4]) sil(0.28, 0.28, 0.03, '#262b38', 5.7, 1.22, z); sil(0.32, 0.28, 0.4, '#e8543f', 5.7, 1.24, -0.4); sil(0.3, 0.3, 0.05, '#262b38', 5.7, 1.64, -0.4); kup(0.7, 0.04, 0.9, '#9fb3bd', 5.7, 1.21, 1.9);
  yum(1.5, 2.9, 1.5, '#e8f2f0', 5.65, 0, -2.6, 0.12); kup(0.05, 0.03, 1.3, '#9fb3bd', 4.88, 1.8, -2.6); kup(0.07, 0.6, 0.07, '#36405a', 4.86, 2, -2.1); kup(0.05, 0.3, 0.3, '#ffc62b', 4.87, 1.2, -2.8);
  engel(5.7, -0.4, 1.5, 6.2); nk('mutfak', 'Mutfak', 'tokluk', 3.9, 0.3, 1.7);
  // dolap
  kup(1.4, 3.6, 2.8, '#b9773d', -5.7, 0, 3); for (const z of [2.35, 3.65]) { kup(0.06, 3.2, 1.2, '#d9975a', -4.98, 0.2, z); kup(0.08, 0.4, 0.08, '#ffc62b', -4.92, 1.7, z < 3 ? 2.85 : 3.15); }
  engel(-5.7, 3, 1.4, 2.8); nk('dolap', 'Gardırop', 'kisi', -3.6, 3, 1.7);
  // halı, puf, bitki, süs
  ekle(havuz.yer, new THREE.CircleGeometry(2.1, 36), '#e8543f', 0.6, 0.02, 1, 0, -Math.PI / 2); ekle(havuz.yer, new THREE.RingGeometry(1.5, 1.7, 36), '#fff3d9', 0.6, 0.03, 1, 0, -Math.PI / 2);
  ekle(havuz.kati, new THREE.SphereGeometry(0.85, 16, 12).scale(1, 0.65, 1), '#8c3fa8', 4, 0.5, 4); engel(4, 4, 1.4, 1.4); bitki(5.7, 4.2, 1.05);
  pencere3('arka', 1.6, 3.2, 3, 1.9); levha('arka', 1.3, 1.8, '#e23d5b', 4.6, 3.3, 3); levha('arka', 1, 1, '#ffc62b', 4.6, 3.45, 4); yazi('sol', 'HAYAL ET', 2.6, 1, '#1f2a4d', '#ffc62b', 2.4, 3.3); pencere3('sag', 1.2, 3.3, 2.2, 1.6);
  for (let i = 0; i < 15; i++) ekle(havuz.lamba, new THREE.IcosahedronGeometry(0.09, 1), ['#ffe08a', '#ff9a7a', '#9adcf0'][i % 3], -6 + i * 0.86, 4.5 - Math.sin((i % 5) / 5 * Math.PI) * 0.35, -5.35);
});

/* Sınıf */
let tahtaG, tahtaT;
odaKur('sinif', 400, 19, 16, 6, { duvar: '#f4ead6', alt: '#c96a4a', zemin: '#d8b98a', cizgi: '#c7a676', kapi: '#7a3b26' }, ({ o, levha, yazi, pencere3, engel, nk }) => {
  levha('arka', 10.6, 3.5, '#8a5b36', -1, 3.5, 3); const c = document.createElement('canvas'); c.width = 1024; c.height = 320; tahtaG = c.getContext('2d'); tahtaT = new THREE.CanvasTexture(c); tahtaT.colorSpace = THREE.SRGBColorSpace; tahtaT.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(10.2, 3.1875), new THREE.MeshBasicMaterial({ map: tahtaT })); m.position.set(399, 3.5, -7.9); tabelaAna.add(m); kup(10.2, 0.1, 0.3, '#8a5b36', -1, 1.72, -7.85); for (const x of [-3, -2.6, 0.4]) kup(0.25, 0.07, 0.07, '#fff', x, 1.82, -7.8);
  // kürsü
  kup(3, 1.15, 1.2, '#8a5b36', 5.6, 0, -4.9); kup(3.2, 0.12, 1.4, '#b9773d', 5.6, 1.15, -4.9); kup(0.7, 0.12, 0.5, '#e8543f', 5, 1.27, -4.9); kup(0.65, 0.12, 0.5, '#2f6fde', 5, 1.39, -4.9, 0.2); ekle(havuz.kati, new THREE.SphereGeometry(0.16, 10, 8), '#c62f14', 6.5, 1.42, -4.9);
  engel(5.6, -4.9, 3.2, 1.4); nk('hoca', 'Selin Hoca', 'konus', 1.8, -4.2, 1.9);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
    const x = -6.3 + k * 4.2, z = -1.4 + r * 2.9; kup(2.5, 0.12, 1.05, '#e0a86a', x, 0.98, z); kup(2.3, 0.4, 0.06, '#c98a4b', x, 0.58, z - 0.45); for (const s of [-1.1, 1.1]) kup(0.1, 0.98, 0.9, '#36405a', x + s, 0, z);
    if ((r + k) % 2) { kup(0.55, 0.05, 0.4, '#fff', x - 0.4, 1.1, z, 0.15); kup(0.4, 0.09, 0.3, ['#e8543f', '#1f9e6d', '#2f6fde'][r], x + 0.6, 1.1, z, -0.2); }
    kup(0.95, 0.1, 0.85, '#5aa0a8', x, 0.44, z + 1.05); kup(0.95, 0.7, 0.1, '#5aa0a8', x, 0.62, z + 1.5); kup(0.1, 0.44, 0.7, '#36405a', x - 0.38, 0, z + 1.05); kup(0.1, 0.44, 0.7, '#36405a', x + 0.38, 0, z + 1.05);
    engel(x, z, 2.5, 1.05); o.koltuk.push({ x: 400 + x, z: z + 1, yon: Math.PI });
  }
  nk('sira', 'Sırana otur', 'kitap', -4.2, 1.6, 2.1);
  for (const a of [-4.5, 0, 4.5]) pencere3('sol', a, 3.6, 3.2, 2.4); levha('sag', 4.6, 2.8, '#8a5b36', 2.4, 3.6, 3); levha('sag', 4.3, 2.5, '#7cc4e0', 2.4, 3.6, 4); [[1.2, 0.5, 1.3, 0.8], [1.6, -0.5, 0.6, 0.9], [3, 0.4, 1.7, 1], [3.2, -0.5, 0.8, 0.7]].forEach(([a, y, pw, ph], i) => levha('sag', pw, ph, ['#8cc75a', '#e0b45c', '#8cc75a', '#f08a24'][i], a, 3.6 + y, 5)); yazi('sag', 'BİLGİ GÜÇTÜR', 3.4, 0.9, '#1f2a4d', '#fff', -3.6, 3.8);
  bitki(8.6, 6.9, 1.2); kup(1, 2.2, 3, '#b9773d', 8.9, 0, 1); for (let i = 0; i < 16; i++) kup(0.5, 0.6 + (i % 3) * 0.1, 0.24, ['#e8543f', '#2f6fde', '#1f9e6d', '#ffc62b', '#8c3fa8'][i % 5], 8.3, i < 8 ? 0.3 : 1.3, -0.2 + (i % 8) * 0.32); engel(8.8, 1, 1.4, 3);
  for (const x of [-4, 4]) for (const z of [-2, 3]) ekle(havuz.lamba, new THREE.PlaneGeometry(3, 0.6), '#fffdf0', x, 5.95, z, 0, Math.PI / 2);
});
function tahtaYaz(ust, alt) {
  const g = tahtaG; g.fillStyle = '#2d6654'; g.fillRect(0, 0, 1024, 320); g.fillStyle = '#ffffff12'; for (let i = 0; i < 9; i++) g.fillRect(i * 130 - 30, (i * 71) % 260, 190, 24);
  g.fillStyle = '#fdfbe9'; g.textAlign = 'center'; g.textBaseline = 'middle'; const yaz = (t, y, b) => { do g.font = `700 ${b}px "Baloo 2", system-ui, sans-serif`; while (g.measureText(t).width > 940 && (b -= 3) > 20); g.fillText(t, 512, y); }; yaz(ust, 125, 110); yaz(alt, 235, 52); tahtaT.needsUpdate = true;
}

/* Kafe */
odaKur('kafe', 500, 19, 15, 5.6, { duvar: '#f7ecd9', alt: '#7a4a30', zemin: '#b9824f', cizgi: '#a57042', kapi: '#2f7d6b' }, ({ o, levha, yazi, pencere3, engel, nk }) => {
  // tezgâh
  kup(9.4, 1.25, 1.3, '#2f7d6b', -3, 0, -3.8); kup(9.7, 0.14, 1.6, '#e0b27a', -3, 1.25, -3.8); for (let i = 0; i < 10; i++) kup(0.08, 1, 0.05, '#256656', -7.4 + i * 0.97, 0.12, -3.13);
  engel(-3, -3.8, 9.7, 1.6);
  yum(1.7, 1, 0.9, '#c9d3d6', -5.6, 1.39, -3.9, 0.12); kup(1.4, 0.2, 0.3, '#262b38', -5.6, 1.8, -3.4); for (const x of [-6, -5.2]) { sil(0.05, 0.05, 0.25, '#262b38', x, 1.62, -3.35, 8); sil(0.13, 0.1, 0.2, '#fff', x, 1.4, -3.35); }
  kup(2.6, 0.1, 1, '#fffaf0', 0, 1.39, -3.8); ekle(havuz.cam, K(2.6, 0.05, 1), '#cfeadf', 0, 2.32, -3.8); for (const x of [-1.28, 1.28]) kup(0.05, 0.85, 1, '#cfeadf', x, 1.46, -3.8);
  ['#e8543f', '#7a4a30', '#ffc62b', '#ef7fa8'].forEach((r, i) => { sil(0.22, 0.17, 0.2, '#fff3c4', -0.9 + i * 0.6, 1.5, -3.7); ekle(havuz.kati, new THREE.SphereGeometry(0.24, 10, 8), r, -0.9 + i * 0.6, 1.76, -3.7); }); yum(0.8, 0.55, 0.6, '#36405a', -2.6, 1.39, -3.8, 0.06);
  // arka raflar
  for (const y of [2.2, 3.2]) { kup(8.6, 0.12, 0.6, '#7a4a30', -3, y, -7.15); for (let i = 0; i < 13; i++) sil(0.16, 0.13, 0.34 + (i % 3) * 0.1, ['#fff', '#e8543f', '#ffc62b', '#5aa0a8'][i % 4], -7 + i * 0.66, y + 0.12, -7.15, 10); }
  kup(9, 1.1, 0.9, '#7a4a30', -3, 0, -7); engel(-3, -7, 9, 0.9); yazi('arka', 'ÇAY · KAHVE · SİMİT · KEK', 7.6, 0.95, '#36251c', '#ffe9c9', -3, 4.7);
  nk('tezgah', 'Sipariş ver', 'tokluk', -2.6, -1.9, 2.2); nk('vardiya', 'Vardiya çalış', 'gorev', 3.6, -4.6, 1.8);
  const mas = (x, z, r) => { sil(1.05, 1.05, 0.12, '#fffaf0', x, 1, z, 22); sil(0.09, 0.4, 1, '#36405a', x, 0, z, 10); o.daireler.push({ x: 500 + x, z, r: 0.95 }); sil(0.14, 0.11, 0.24, r, x + 0.35, 1.12, z + 0.2, 10); sil(0.32, 0.32, 0.04, '#fff', x - 0.3, 1.12, z - 0.2, 14); for (const s of [-1, 1]) { tabure(x + s * 1.65, z, r); o.koltuk.push({ x: 500 + x + s * 1.65, z, yon: -s * Math.PI / 2 }); } };
  mas(-5.6, 2.6, '#e8543f'); mas(6.4, -1.2, '#ffc62b'); mas(5.4, 3.4, '#5aa0a8'); mas(0.4, 1.4, '#8c3fa8'); nk('masa', 'Masaya otur', 'nese', -5.6, 4.2, 1.9);
  yum(1.3, 0.6, 4.4, '#e8543f', 8.6, 0, 2.6, 0.2); yum(0.5, 1.5, 4.4, '#d1452f', 9.15, 0, 2.6, 0.18); engel(8.7, 2.6, 1.3, 4.4); bitki(8.5, -6.4, 1.3); bitki(-8.6, 6.3, 1.2);
  for (const a of [-3.6, 2.6]) pencere3('sol', a, 3.4, 3.6, 2.4); pencere3('on', -5.4, 3.2, 4, 2.4); pencere3('on', 5.4, 3.2, 4, 2.4); yazi('sag', 'BİR KAHVE, BİR DOST', 5.4, 1.1, '#e8543f', '#fffaf0', -2, 3.8); levha('arka', 2, 2.2, '#5aa0a8', 5.6, 3.5, 3); levha('arka', 1.1, 1.3, '#fffaf0', 5.6, 3.4, 4); levha('arka', 0.8, 0.5, '#7a4a30', 5.6, 3.55, 5);
  for (const [x, z] of [[-5.6, 2.6], [6.4, -1.2], [5.4, 3.4], [0.4, 1.4], [-5, -3.2], [-1, -3.2]]) { ekle(havuz.lamba, new THREE.SphereGeometry(0.3, 14, 10), '#ffe9b0', x, 4.6, z); kup(0.04, 0.8, 0.04, '#36251c', x, 4.8, z); }
});

/* içerideki sabit kişiler */
const kisiYap = (oda, g, x, z, yon, otur, kim) => { const o = karakterYap(g); Object.assign(o, { x: ODA[oda].ox + x, z, yon, otur, kim }); o.kok.rotation.y = yon; ODA[oda].kisiler.push(o); return o; };
kisiYap('sinif', { ten: '#eec09c', sac: '#5a2f1c', stil: 'topuz', ust: '#5b4a8a', alt: '#262b38', ustStil: 'ceket', aksesuar: 'gozluk', altStil: 'etek' }, 1.8, -5.9, 0, false, 'hoca');
kisiYap('kafe', { ten: '#d9a37b', sac: '#1d1a1c', stil: 'dik', ust: '#2f7d6b', alt: '#262b38', sakal: 'biyik' }, -2.6, -5.4, 0, false, 'barista');
const rasGiyim = () => { const g = { aksesuar: 'yok' }; rastgeleGorunum(g); return g; };
[1, 3, 6, 8, 11].forEach(i => { const k = ODA.sinif.koltuk[i]; kisiYap('sinif', rasGiyim(), k.x - 400, k.z, k.yon, true, 'ogrenci'); });
[3, 5].forEach(i => { const k = ODA.kafe.koltuk[i]; kisiYap('kafe', rasGiyim(), k.x - 500, k.z, k.yon, true, 'musteri'); });
/* arkadaşların içerideki yerleri ve oyuncunun yeri */
const DOST_KOLTUK = { sinif: [0, 2, 5, 7, 10], kafe: [2, 4, 6, 7, 3] }, BEN_KOLTUK = { sinif: 4, kafe: 0 };
const KAPISI = { yurt: 'yurt', sinif: 'fakulte', kafe: 'kafe' }, ICI = { yurt: 'yurt', fakulte: 'sinif', kafe: 'kafe' };
Object.values(ODA).forEach(o => o.kisiler.forEach(k => k.kok.visible = false));
