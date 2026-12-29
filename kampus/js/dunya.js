/* Kampüs Hayatı — 3D kampüs, gökyüzü, ışık ve karakter modelleri */
const YERLER = {
  meydan: { ad: 'Meydan', x: 0, z: 9 },
  fakulte: { ad: 'Fakülte', x: 0, z: -35, r: 5 },
  kutuphane: { ad: 'Kütüphane', x: -38, z: -25, r: 4.5 },
  yurt: { ad: 'Yurt', x: -43, z: 8, r: 4.5 },
  kafe: { ad: 'Kampüs Kafe', x: 22, z: 12, r: 4.5 },
  market: { ad: 'Market', x: 40, z: -22, r: 4.5 },
  sinema: { ad: 'Sinema', x: 32, z: 40, r: 4.5 },
  saha: { ad: 'Basket sahası', x: 0, z: 34, r: 5 },
  park: { ad: 'Göl kıyısı', x: -25, z: 35, r: 5 }
};
const SINIR = 62;
const KUTULAR = []; // çarpışma: {x0,x1,z0,z1,h}
const DAIRELER = [{ x: 0, z: 0, r: 4.6 }, { x: -38, z: 46, r: 12.4 }, { x: 0, z: 54.4, r: 0.6 }];

const cv = document.getElementById('sahne');
const cizici = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
let oran = Math.min(devicePixelRatio || 1, 2);
cizici.setPixelRatio(oran);
cizici.shadowMap.enabled = true;
cizici.shadowMap.type = THREE.PCFSoftShadowMap;
cizici.shadowMap.autoUpdate = false;
const sahne = new THREE.Scene();
sahne.fog = new THREE.Fog('#bfe3f2', 70, 190);
const kamera = new THREE.PerspectiveCamera(50, 1, 0.2, 420);

/* ---- geometri yardımcıları: duran her şey birkaç büyük parçada birleşir ---- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _r = new THREE.Color();
function boya(g, renk) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  _r.set(renk);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = _r.r; a[i * 3 + 1] = _r.g; a[i * 3 + 2] = _r.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}
const havuz = { kati: [], cam: [], lamba: [], yer: [] };
let yerel = new THREE.Matrix4();
function ekle(h, g, renk, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
  g = boya(g, renk);
  g.applyMatrix4(_m.compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
  g.applyMatrix4(yerel);
  h.push(g);
}
const K = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const YK = (w, h, d, r = 0.12) => new THREE.RoundedBoxGeometry(w, h, d, 2, r);
const SLN = (r1, r2, h, n = 14) => new THREE.CylinderGeometry(r1, r2, h, n);
const kup = (w, h, d, renk, x, y, z, ry, rx, rz) => ekle(havuz.kati, K(w, h, d), renk, x, y + h / 2, z, ry, rx, rz);
const cam = (w, h, d, renk, x, y, z, ry) => ekle(havuz.cam, K(w, h, d), renk, x, y, z, ry);

let tabelaAna = sahne; // iç mekânlar tabelayı kendi grubuna ekler
function tabela(yazi, w, h, zemin, renk, x, y, z, ry = 0) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d');
  g.fillStyle = zemin; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = renk; g.textAlign = 'center'; g.textBaseline = 'middle';
  let b = c.height * 0.68; const f = () => g.font = `800 ${b}px "Baloo 2", system-ui, sans-serif`;
  f(); while (g.measureText(yazi).width > c.width * 0.88) { b -= 2; f(); }
  g.fillText(yazi, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(x, y, z); m.rotation.y = ry; m.applyMatrix4(yerel); tabelaAna.add(m);
}
/* Bina: yerel uzayda kapı +z yönüne bakar */
function bina(x, z, w, d, h, don, ciz) {
  yerel = new THREE.Matrix4().makeRotationY(don).setPosition(x, 0, z);
  ciz(w, d, h);
  yerel = new THREE.Matrix4();
  const yan = Math.abs(Math.sin(don)) > 0.5, bw = yan ? d : w, bd = yan ? w : d;
  KUTULAR.push({ x0: x - bw / 2, x1: x + bw / 2, z0: z - bd / 2, z1: z + bd / 2, h });
}
const CAMRENK = ['#6fa9c9', '#7fb8d4', '#5f97b8', '#8cc4dc'];
function pencereler(w, d, kat, kh, y0, ara, pw, ph, cerceve, on = true) {
  for (let k = 0; k < kat; k++) {
    const y = y0 + k * kh;
    for (const s of [1, -1]) {
      if (s === 1 && !on) continue;
      const n = Math.floor((w - 1.5) / ara);
      for (let i = 0; i < n; i++) {
        const px = (i - (n - 1) / 2) * ara;
        if (s === 1 && k === 0 && Math.abs(px) < 2.6) continue;
        kup(pw + 0.3, ph + 0.3, 0.12, cerceve, px, y - ph / 2 - 0.15, s * (d / 2 + 0.04));
        cam(pw, ph, 0.12, sec(CAMRENK), px, y, s * (d / 2 + 0.1));
        kup(pw + 0.5, 0.14, 0.34, cerceve, px, y - ph / 2 - 0.24, s * (d / 2 + 0.16));
      }
    }
    for (const s of [1, -1]) {
      const n = Math.floor((d - 1.5) / ara);
      for (let i = 0; i < n; i++) {
        const pz = (i - (n - 1) / 2) * ara;
        kup(0.12, ph + 0.3, pw + 0.3, cerceve, s * (w / 2 + 0.04), y - ph / 2 - 0.15, pz);
        cam(0.12, ph, pw, sec(CAMRENK), s * (w / 2 + 0.1), y, pz);
      }
    }
  }
}
function kapi(d, w, h, renk, kasa) {
  kup(w + 0.6, h + 0.3, 0.3, kasa, 0, 0, d / 2 + 0.05);
  kup(w / 2 - 0.06, h, 0.2, renk, -w / 4, 0, d / 2 + 0.2);
  kup(w / 2 - 0.06, h, 0.2, renk, w / 4, 0, d / 2 + 0.2);
  cam(w / 2 - 0.5, h * 0.5, 0.1, '#9ccbe0', -w / 4, h * 0.62, d / 2 + 0.31);
  cam(w / 2 - 0.5, h * 0.5, 0.1, '#9ccbe0', w / 4, h * 0.62, d / 2 + 0.31);
}
function tente(w, der, r1, r2, y, z) {
  const n = Math.round(w / 0.9), g = w / n;
  for (let i = 0; i < n; i++) ekle(havuz.kati, K(g, 0.12, der), i % 2 ? r1 : r2, (i + 0.5) * g - w / 2, y, z + der / 2 - 0.1, 0, 0.35);
}

/* Fakülte */
bina(0, -46, 40, 16, 11, 0, (w, d, h) => {
  kup(w, h, d, '#c96a4a', 0, 0, 0); kup(w + 0.6, 0.9, d + 0.6, '#e9dcc3', 0, 0, 0);
  kup(w + 0.8, 0.7, d + 0.8, '#e9dcc3', 0, h, 0); kup(w - 1, 0.5, d - 1, '#8f4a35', 0, h + 0.7, 0);
  kup(w + 0.2, 0.35, d + 0.2, '#e9dcc3', 0, 5.4, 0);
  pencereler(w, d, 2, 5, 3.4, 3.2, 1.6, 2.4, '#f4ead6');
  kup(12, h + 1.4, 2.4, '#d97a57', 0, 0, d / 2);
  kup(13, 0.5, 4.8, '#e9dcc3', 0, 0, d / 2 + 2.2); kup(14, 0.25, 5.8, '#d9cbb0', 0, 0, d / 2 + 2.6);
  for (const x of [-5.2, -2.9, 2.9, 5.2]) {
    ekle(havuz.kati, SLN(0.42, 0.5, 6.6), '#fbf4e4', x, 3.8, d / 2 + 3.6);
    kup(1.3, 0.4, 1.3, '#fbf4e4', x, 6.9, d / 2 + 3.6);
  }
  kup(13, 0.8, 5, '#e9dcc3', 0, 7.3, d / 2 + 2.2);
  const u = new THREE.Shape([new THREE.Vector2(-6.8, 0), new THREE.Vector2(6.8, 0), new THREE.Vector2(0, 2.6)]);
  ekle(havuz.kati, new THREE.ExtrudeGeometry(u, { depth: 5, bevelEnabled: false }), '#f4ead6', 0, 8.1, d / 2 - 0.3);
  kapi(d + 2.4, 3.4, 4, '#7a3b26', '#fbf4e4');
  tabela('FAKÜLTE', 7, 0.8, '#7a3b26', '#fff3d9', 0, 7.7, d / 2 + 4.72);
  // saat kulesi
  kup(5, 9, 5, '#d97a57', 0, h, -2); kup(5.8, 0.6, 5.8, '#e9dcc3', 0, h + 9, -2);
  ekle(havuz.kati, new THREE.ConeGeometry(4.1, 4.6, 4), '#3f6f73', 0, h + 11.9, -2, Math.PI / 4);
  ekle(havuz.lamba, SLN(1.6, 1.6, 0.2, 24), '#fff6dd', 0, h + 6.4, 0.56, 0, Math.PI / 2);
  kup(0.16, 1.2, 0.08, '#3a2620', 0, h + 6.4, 0.72); ekle(havuz.kati, K(0.9, 0.16, 0.08), '#3a2620', 0.4, h + 6.4, 0.72);
});
/* Kütüphane: cam cephe ve dev kitaplar */
bina(-38, -36, 24, 16, 9, 0, (w, d, h) => {
  kup(w, h, d, '#efe6d2', 0, 0, 0); kup(w + 1.6, 0.7, d + 2, '#2d6a78', 0, h, 0.4);
  pencereler(w, d, 1, 4, 5, 3.2, 1.4, 5, '#2d6a78', false);
  for (let i = 0; i < 9; i++) { if (i === 4) continue; cam(2.1, 6.6, 0.14, sec(CAMRENK), (i - 4) * 2.45, 4.4, d / 2 + 0.08); }
  for (let i = 0; i <= 9; i++) kup(0.28, h, 0.5, '#2d6a78', (i - 4.5) * 2.45, 0, d / 2 + 0.1);
  kup(3, h, 0.4, '#2d6a78', 0, 0, d / 2); kapi(d + 0.3, 2.2, 3.6, '#e2a13a', '#fff');
  tabela('KÜTÜPHANE', 9, 1.2, '#2d6a78', '#fff', 0, 8.2, d / 2 + 0.45);
  [['#e8543f', 5, 0.15], ['#f2b632', 4.4, -0.2], ['#2f6fde', 4.8, 0.1]].forEach(([r, b, a], i) => {
    kup(b, 0.9, 3.4, r, 6, h + 0.7 + i * 0.95, 1, a); kup(b - 0.3, 0.6, 3.5, '#fff8e8', 6.1, h + 0.85 + i * 0.95, 1.05, a);
  });
});
/* Yurt */
bina(-52, 8, 26, 14, 14, Math.PI / 2, (w, d, h) => {
  kup(w, h, d, '#f3c24f', 0, 0, 0); kup(w + 0.5, 0.6, d + 0.5, '#fff6df', 0, h, 0);
  kup(5, h + 1.8, d + 1, '#e58e3c', 0, 0, 0);
  pencereler(w, d, 4, 3.4, 2.2, 3.4, 1.5, 1.7, '#fff6df');
  for (let k = 1; k < 4; k++) for (const x of [-9.8, -6.4, 6.4, 9.8]) {
    kup(2.6, 0.18, 1.3, '#fff6df', x, k * 3.4 + 0.4, d / 2 + 0.65); kup(2.6, 0.75, 0.1, '#5aa0a8', x, k * 3.4 + 0.55, d / 2 + 1.25);
    if ((k + Math.round(x)) % 2) kup(0.7, 0.9, 0.08, sec(['#e8543f', '#2f6fde', '#fff', '#8c3fa8']), x - 0.4, k * 3.4 + 0.5, d / 2 + 1.36);
  }
  for (let k = 0; k < 3; k++) cam(3, 1.7, 0.1, '#8cc4dc', 0, 7 + k * 3.2, d / 2 + 0.56);
  kapi(d + 1, 2.8, 3.2, '#7d3f1d', '#fff6df'); kup(5.4, 0.3, 2.4, '#fff6df', 0, 3.7, d / 2 + 1.2);
  tabela('YURT', 4, 1.2, '#7d3f1d', '#ffe9b0', 0, 4.8, d / 2 + 0.58);
});
/* Kafe */
bina(30, 12, 15, 13, 5.4, -Math.PI / 2, (w, d, h) => {
  kup(w, h, d, '#f7ecd9', 0, 0, 0); kup(w + 0.8, 0.5, d + 0.8, '#7a4a30', 0, h, 0); kup(w + 0.1, 1.1, d + 0.1, '#7a4a30', 0, 0, 0);
  for (const x of [-4.8, 4.8]) { kup(4.4, 2.7, 0.14, '#7a4a30', x, 1.2, d / 2 + 0.03); cam(4, 2.3, 0.14, '#ffd998', x, 2.55, d / 2 + 0.1); }
  tente(w, 2.3, '#e8543f', '#fff6ea', 4.2, d / 2);
  kapi(d, 2.2, 3, '#2f7d6b', '#fff6ea');
  tabela('KAMPÜS KAFE', 7, 1, '#7a4a30', '#ffe9c9', 0, h + 1.05, d / 2 + 0.42); kup(7.2, 1.2, 0.3, '#5e3722', 0, h + 0.45, d / 2 + 0.2);
  // çatıda dev fincan
  ekle(havuz.kati, SLN(2.3, 1.6, 2.6, 24), '#fffdf6', 0, h + 2.2, -1); ekle(havuz.kati, SLN(2.05, 2.05, 0.1, 24), '#5b3320', 0, h + 3.46, -1);
  ekle(havuz.kati, new THREE.TorusGeometry(0.85, 0.24, 8, 18), '#fffdf6', 2.5, h + 2.3, -1); ekle(havuz.kati, SLN(3.2, 2.9, 0.3, 24), '#e8543f', 0, h + 0.75, -1);
});
/* Market */
bina(40, -31, 18, 12, 5.6, 0, (w, d, h) => {
  kup(w, h, d, '#e9f1ea', 0, 0, 0); kup(w + 0.4, 1.7, d + 0.4, '#1f8f5f', 0, h - 0.6, 0); kup(w + 0.1, 0.7, d + 0.1, '#1f8f5f', 0, 0, 0);
  for (const x of [-5.4, 5.4]) cam(5.6, 2.9, 0.14, '#cfeadf', x, 2.4, d / 2 + 0.08);
  tente(w, 1.8, '#f2b632', '#fffaf0', 4.5, d / 2); kapi(d, 2.6, 3.1, '#f2b632', '#fff');
  tabela('MARKET', 6, 1.3, '#1f8f5f', '#fff', 0, h + 0.25, d / 2 + 0.23);
  [['#e8543f', -6.5], ['#f59a23', -4.9], ['#7cb93a', 4.9], ['#e6c62f', 6.5]].forEach(([r, x]) => {
    kup(1.4, 0.8, 1, '#a8763f', x, 0, d / 2 + 1.1);
    for (let i = 0; i < 6; i++) ekle(havuz.kati, new THREE.IcosahedronGeometry(0.24, 1), r, x - 0.42 + (i % 3) * 0.42, 0.9, d / 2 + 0.9 + (i > 2 ? 0.4 : 0));
  });
});
/* Sinema */
bina(41, 40, 22, 16, 10, -Math.PI / 2, (w, d, h) => {
  kup(w, h, d, '#5b2a5e', 0, 0, 0); kup(w + 0.5, 0.6, d + 0.5, '#f2b632', 0, h, 0); kup(8, h + 3, 1.4, '#e23d5b', 0, 0, d / 2);
  for (const x of [-3.7, 3.7]) for (let i = 0; i < 12; i++) ekle(havuz.lamba, new THREE.IcosahedronGeometry(0.17, 1), '#ffe08a', x, 1.4 + i * 0.95, d / 2 + 0.75);
  kup(11, 0.5, 3.6, '#f2b632', 0, 4.4, d / 2 + 1.8); kup(10.6, 1.3, 3.2, '#fff8e6', 0, 4.9, d / 2 + 1.7);
  tabela('BU GECE: YILDIZLARIN ALTINDA', 10, 1, '#fff8e6', '#5b2a5e', 0, 5.55, d / 2 + 3.34);
  tabela('SİNEMA', 6.4, 2, '#e23d5b', '#fff', 0, 9.4, d / 2 + 0.74);
  kapi(d + 1.4, 3, 3.6, '#3b1a3e', '#f2b632');
  [['#2f6fde', -8.6], ['#1f9e6d', -6], ['#f2b632', 6], ['#e8543f', 8.6]].forEach(([r, x]) => { kup(2.1, 3, 0.14, '#f2b632', x, 1.1, d / 2 + 0.03); ekle(havuz.lamba, K(1.8, 2.7, 0.12), r, x, 2.6, d / 2 + 0.1); });
  // patlamış mısır kovası
  ekle(havuz.kati, SLN(2, 1.4, 3.2, 16), '#e23d5b', 6.5, h + 2.2, 1); ekle(havuz.kati, SLN(2.04, 1.94, 0.6, 16), '#fff', 6.5, h + 3.4, 1);
  for (let i = 0; i < 14; i++) ekle(havuz.kati, new THREE.IcosahedronGeometry(0.62, 1), i % 3 ? '#fff3c4' : '#ffe08a', 6.5 + Math.cos(i * 2.4) * (i % 4) * 0.45, h + 4 + (i % 3) * 0.3, 1 + Math.sin(i * 2.4) * (i % 4) * 0.45);
});

/* ---- zemin ---- */
const yerKat = (g, renk, x, y, z, ry = 0) => ekle(havuz.yer, g, renk, x, y, z, ry, -Math.PI / 2);
yerKat(new THREE.CircleGeometry(230, 48), '#8cc75a', 0, 0, 0);
yerKat(new THREE.CircleGeometry(13, 40), '#ecdcbc', 0, 0.07, 0);
yerKat(new THREE.RingGeometry(9.6, 10.2, 40), '#d9b98a', 0, 0.09, 0);
for (const k in YERLER) {
  const y = YERLER[k]; if (k === 'meydan') continue;
  const u = Math.hypot(y.x, y.z), a = Math.atan2(y.x, y.z);
  yerKat(new THREE.PlaneGeometry(5.6, u - 9), '#d8c39c', y.x / u * (u + 9) / 2, 0.035, y.z / u * (u + 9) / 2, a);
  yerKat(new THREE.PlaneGeometry(4.8, u - 9), '#ecdcbc', y.x / u * (u + 9) / 2, 0.055, y.z / u * (u + 9) / 2, a);
  yerKat(new THREE.CircleGeometry(y.r + 0.4, 26), '#ecdcbc', y.x, 0.065, y.z);
}
// basket sahası
yerKat(new THREE.PlaneGeometry(18, 20), '#2b6f8c', 0, 0.075, 46);
yerKat(new THREE.PlaneGeometry(15, 17), '#df7a45', 0, 0.09, 46);
yerKat(new THREE.PlaneGeometry(5, 6), '#2b6f8c', 0, 0.105, 51.4);
yerKat(new THREE.RingGeometry(6.4, 6.6, 40, 1, 0, Math.PI), '#fff', 0, 0.12, 53.6);
yerKat(new THREE.RingGeometry(1.7, 1.85, 30), '#fff', 0, 0.12, 48.4);
// göl
yerKat(new THREE.CircleGeometry(13.6, 40), '#e8d9a8', -38, 0.06, 46);
// pota
ekle(havuz.kati, SLN(0.18, 0.22, 5), '#3a4152', 0, 2.5, 54.4); kup(0.25, 0.25, 1.2, '#3a4152', 0, 4.5, 53.8);
kup(3, 2, 0.14, '#fff', 0, 3.7, 53.2); kup(1, 0.75, 0.05, '#e8543f', 0, 4, 53.11); kup(0.8, 0.55, 0.06, '#fff', 0, 4.1, 53.1);
const POTA = new THREE.Vector3(0, 3.95, 52.5);
ekle(havuz.kati, new THREE.TorusGeometry(0.48, 0.05, 8, 20), '#e8543f', POTA.x, POTA.y, POTA.z, 0, Math.PI / 2);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ekle(havuz.kati, SLN(0.012, 0.012, 0.7, 4), '#fff', POTA.x + Math.cos(a) * 0.4, POTA.y - 0.35, POTA.z + Math.sin(a) * 0.4, 0, Math.sin(a) * -0.25, Math.cos(a) * 0.25); }

/* çeşme */
ekle(havuz.kati, SLN(4.3, 4.5, 0.8, 28), '#f4ead6', 0, 0.4, 0); ekle(havuz.kati, SLN(3.8, 3.8, 0.1, 28), '#62bfe0', 0, 0.8, 0);
ekle(havuz.kati, SLN(0.5, 0.8, 2.2, 12), '#f4ead6', 0, 1.6, 0); ekle(havuz.kati, SLN(1.8, 0.7, 0.5, 20), '#f4ead6', 0, 2.8, 0); ekle(havuz.kati, SLN(1.55, 1.55, 0.1, 20), '#62bfe0', 0, 3.05, 0);
ekle(havuz.kati, YK(1.5, 0.12, 1.5, 0.05), '#2f3a5f', 0, 4.4, 0, 0.6); ekle(havuz.kati, SLN(0.5, 0.55, 0.5, 14), '#2f3a5f', 0, 4.1, 0); ekle(havuz.kati, SLN(0.2, 0.35, 1), '#f4ead6', 0, 3.4, 0);

/* bank, lamba, kafe masaları */
function bank(x, z, ry) {
  yerel = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z);
  for (const i of [-0.25, 0.05, 0.35]) kup(2.2, 0.1, 0.24, '#b9773d', 0, 0.5, i);
  for (const i of [0.75, 1.05]) kup(2.2, 0.22, 0.09, '#b9773d', 0, i, -0.42, 0, -0.12);
  for (const i of [-0.9, 0.9]) { kup(0.1, 0.5, 0.8, '#3a4152', i, 0, 0.02); kup(0.1, 0.8, 0.1, '#3a4152', i, 0.5, -0.45); }
  yerel = new THREE.Matrix4();
}
const LAMBALAR = [];
function lamba(x, z) {
  ekle(havuz.kati, SLN(0.07, 0.12, 3.6, 8), '#36405a', x, 1.8, z); ekle(havuz.kati, SLN(0.36, 0.1, 0.16, 10), '#36405a', x, 4.15, z);
  ekle(havuz.lamba, new THREE.IcosahedronGeometry(0.3, 1), '#fff0c2', x, 3.85, z); LAMBALAR.push([x, z]);
}
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; bank(Math.sin(a) * 6.6, Math.cos(a) * 6.6, a); }
for (const k in YERLER) {
  const y = YERLER[k]; if (k === 'meydan') continue;
  const u = Math.hypot(y.x, y.z), nx = y.x / u, nz = y.z / u;
  for (let s = 14, i = 0; s < u - 2; s += 9, i++) { const t = i % 2 ? 1 : -1; lamba(nx * s - nz * 3.4 * t, nz * s + nx * 3.4 * t); }
}
bank(-27.5, 31.5, 2.4); bank(-23.4, 38.5, -1.9); bank(-8.6, 38, Math.PI / 2); bank(8.6, 38, -Math.PI / 2);
function masa(x, z, r) {
  ekle(havuz.kati, SLN(0.95, 0.95, 0.1, 18), '#fff8ea', x, 0.95, z); ekle(havuz.kati, SLN(0.06, 0.06, 2.7, 6), '#8a6a48', x, 1.35, z);
  ekle(havuz.kati, new THREE.ConeGeometry(1.7, 0.75, 8), r, x, 2.95, z);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; ekle(havuz.kati, SLN(0.32, 0.28, 0.5, 10), '#c98a4b', x + Math.cos(a) * 1.45, 0.25, z + Math.sin(a) * 1.45); }
  DAIRELER.push({ x, z, r: 0.9 });
}
masa(20.5, 5.5, '#e8543f'); masa(17.5, 3.4, '#f2b632'); masa(21, 19, '#2f8f7b'); masa(17.6, 21, '#e8543f');

/* ağaçlar ve çiçekler: tek çizimde yüzlerce kopya */
function bosMu(x, z, p) {
  if (Math.hypot(x, z) < 14 + p) return false;
  for (const b of KUTULAR) if (x > b.x0 - 2.5 - p && x < b.x1 + 2.5 + p && z > b.z0 - 2.5 - p && z < b.z1 + 2.5 + p) return false;
  if (Math.hypot(x + 38, z - 46) < 14 + p) return false;
  if (Math.abs(x) < 10.5 + p && z > 33 && z < 58) return false;
  for (const k in YERLER) {
    const y = YERLER[k], u = Math.hypot(y.x, y.z), nx = y.x / u, nz = y.z / u, s = x * nx + z * nz;
    if (s > 0 && s < u + 6 && Math.abs(x * nz - z * nx) < 3.8 + p) return false;
  }
  return !(Math.hypot(x - 19.5, z - 4) < 5 || Math.hypot(x - 19.5, z - 20) < 5);
}
let tohum = 7; const rr = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
const AGAC = [];
for (let i = 0; i < 1500 && AGAC.length < 78; i++) {
  const x = (rr() - 0.5) * 122, z = (rr() - 0.5) * 122;
  if (bosMu(x, z, 0.8) && AGAC.every(a => Math.hypot(a.x - x, a.z - z) > 5)) { AGAC.push({ x, z, s: 0.8 + rr() * 0.55 }); DAIRELER.push({ x, z, r: 0.45 }); }
}
for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2, r = 74 + rr() * 26; AGAC.push({ x: Math.sin(a) * r * 1.08, z: Math.cos(a) * r * 1.08, s: 1.1 + rr() * 0.9 }); }
const mKati = new THREE.MeshLambertMaterial({ vertexColors: true });
function coklu(geo, dizi, fn, golge = true) {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), dizi.length), o = new THREE.Object3D(), r = new THREE.Color();
  dizi.forEach((d, i) => { o.position.set(d.x, 0, d.z); o.rotation.set(0, i * 1.7, 0); o.scale.setScalar(d.s); r.set('#fff'); fn && fn(o, d, i, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, r); });
  m.castShadow = golge; m.receiveShadow = false; m.frustumCulled = false; sahne.add(m); return m;
}
const tasi = (g, x, y, z) => g.translate(x, y, z);
const birles = d => THREE.mergeGeometries(d);
const govde = boya(tasi(SLN(0.17, 0.28, 2, 7), 0, 1, 0), '#8a5b36');
const top3 = (r, x, y, z, c) => boya(tasi(new THREE.IcosahedronGeometry(r, 2), x, y, z), c);
const yuvarlak = birles([govde, top3(1.5, 0, 3, 0, '#58a845'), top3(1.1, 0.95, 2.6, 0.3, '#4c983d'), top3(1.05, -0.8, 2.75, -0.5, '#4f9d3f'), top3(0.95, 0.1, 4, 0.15, '#6cbb52')]);
const cam3 = birles([govde, ...[[1.7, 2, 2.2], [1.35, 1.8, 3.4], [0.95, 1.6, 4.5]].map(([r, h, y], i) => boya(tasi(new THREE.ConeGeometry(r, h, 9), 0, y, 0), ['#2f7d4f', '#37895a', '#429866'][i]))]);
const kiraz = birles([govde, top3(1.4, 0, 3, 0, '#f3a0bd'), top3(1.05, 0.95, 2.7, 0.2, '#ec8fb0'), top3(1, -0.85, 2.7, -0.3, '#f7b4cb'), top3(0.9, 0, 3.9, 0, '#fac6d8')]);
coklu(yuvarlak, AGAC.filter((_, i) => i % 5 < 2)); coklu(cam3, AGAC.filter((_, i) => i % 5 === 2 || i % 5 === 3)); coklu(kiraz, AGAC.filter((_, i) => i % 5 === 4));
const CICEK = [];
for (let i = 0; i < 2600 && CICEK.length < 380; i++) { const x = (rr() - 0.5) * 124, z = (rr() - 0.5) * 124; if (bosMu(x, z, -0.6)) CICEK.push({ x, z, s: 0.7 + rr() * 0.7 }); }
coklu(birles([boya(tasi(K(0.05, 0.4, 0.05), 0, 0.2, 0), '#ffffff'), boya(tasi(new THREE.IcosahedronGeometry(0.16, 0), 0, 0.46, 0), '#ffffff')]), CICEK, (o, d, i, r) => r.set(['#ff6f61', '#ffd34d', '#ffffff', '#b06be0', '#ff9ac1'][i % 5]), false);
const OT = [];
for (let i = 0; i < 3000 && OT.length < 420; i++) { const x = (rr() - 0.5) * 128, z = (rr() - 0.5) * 128; if (bosMu(x, z, -0.6)) OT.push({ x, z, s: 0.6 + rr() * 0.8 }); }
coklu(birles([-0.25, 0, 0.25].map(a => boya(new THREE.ConeGeometry(0.09, 0.6, 4).rotateZ(a).translate(-a * 0.6, 0.28, a * 0.4), '#6fb044'))), OT, null, false);
// uzak tepeler
[['#7fb86a', 118, 20], ['#93c49a', 150, 32]].forEach(([r, u, h], j) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + j * 0.2; ekle(havuz.yer, new THREE.SphereGeometry(1, 14, 8).scale(34 + (i * 7 % 13), h * (0.6 + (i * 5 % 7) / 12), 30), r, Math.sin(a) * u, -5, Math.cos(a) * u); } });

/* havuzları sahneye koy */
const mCam = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffb84d', emissiveIntensity: 0 });
const mLamba = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffcf70', emissiveIntensity: 0.15 });
const agKati = new THREE.Mesh(birles(havuz.kati), mKati); agKati.castShadow = agKati.receiveShadow = true;
const agYer = new THREE.Mesh(birles(havuz.yer), mKati); agYer.receiveShadow = true;
sahne.add(agKati, agYer, new THREE.Mesh(birles(havuz.cam), mCam), new THREE.Mesh(birles(havuz.lamba), mLamba));

const mSu = new THREE.MeshPhongMaterial({ color: '#3fa9cf', shininess: 90, specular: '#9adcf0' });
const su = new THREE.Mesh(new THREE.CircleGeometry(12.2, 48).rotateX(-Math.PI / 2), mSu); su.position.set(-38, 0.12, 46); su.receiveShadow = true; sahne.add(su);
const halkaG = new THREE.RingGeometry(0.92, 1, 32).rotateX(-Math.PI / 2);
const halkalar = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(halkaG, new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true })); m.position.set(-38 + Math.cos(i * 2) * 6, 0.15, 46 + Math.sin(i * 2) * 6); sahne.add(m); return m; });
const ordekG = birles([boya(new THREE.SphereGeometry(0.42, 10, 8).scale(1, 0.7, 1.4), '#fffdf4'), boya(tasi(new THREE.SphereGeometry(0.24, 10, 8), 0, 0.42, 0.45), '#2f8f5b'), boya(tasi(K(0.16, 0.08, 0.24), 0, 0.4, 0.72), '#f59a23')]);
const ordekler = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(ordekG, mKati); m.scale.setScalar(i ? 0.95 : 0.6); sahne.add(m); return m; });
const damlaSay = 40, damlalar = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), new THREE.MeshBasicMaterial({ color: '#d5f3ff' }), damlaSay); damlalar.frustumCulled = false; sahne.add(damlalar);
// gece lamba ışığı lekeleri
const lekeC = document.createElement('canvas'); lekeC.width = lekeC.height = 64;
{ const g = lekeC.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,205,120,1)'); r.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
const mLeke = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lekeC), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false });
const lekeYer = [...LAMBALAR, [22, 12], [-43, 8], [0, -34], [-38, -25], [40, -22], [32, 40]];
const lekeler = new THREE.InstancedMesh(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2), mLeke, lekeYer.length); lekeler.frustumCulled = false;
lekeYer.forEach(([x, z], i) => lekeler.setMatrixAt(i, _m.makeTranslation(x, 0.16, z))); sahne.add(lekeler);

/* gökyüzü */
const gokU = { ust: { value: new THREE.Color() }, alt: { value: new THREE.Color() } };
const gok = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: gokU,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;uniform vec3 ust;uniform vec3 alt;void main(){gl_FragColor=vec4(mix(alt,ust,smoothstep(.0,.55,p.y)),1.);\n#include <colorspace_fragment>\n}'
})); gok.renderOrder = -2; sahne.add(gok);
const yildizP = []; for (let i = 0; i < 420; i++) { const a = rr() * 6.283, y = 0.12 + rr() * 0.85, k = Math.sqrt(1 - y * y); yildizP.push(Math.cos(a) * k * 280, y * 280, Math.sin(a) * k * 280); }
const yildizlar = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(yildizP, 3)), new THREE.PointsMaterial({ color: '#fff', size: 2.2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); sahne.add(yildizlar);
const mGunes = new THREE.MeshBasicMaterial({ color: '#fff3c0', fog: false }), gunesTop = new THREE.Mesh(new THREE.SphereGeometry(11, 20, 14), mGunes); sahne.add(gunesTop);
const mBulut = new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.92, fog: false });
const bulutG = birles([[0, 0, 5], [5, -0.6, 3.8], [-5.2, -0.8, 3.6], [1.8, 2, 3.6], [9, -1.4, 2.4]].map(([x, y, r]) => new THREE.SphereGeometry(r, 12, 9).scale(1, 0.62, 0.8).translate(x, y, 0)));
const bulutlar = [...Array(9)].map((_, i) => { const m = new THREE.Mesh(bulutG, mBulut); m.position.set(Math.sin(i * 0.7) * 170, 58 + i * 7 % 26, Math.cos(i * 0.7) * 170); m.lookAt(0, m.position.y, 0); m.scale.setScalar(1 + i % 3 * 0.5); sahne.add(m); return m; });

const gunes = new THREE.DirectionalLight('#fff', 2.6); gunes.castShadow = true;
gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 10, far: 260 }); gunes.shadow.bias = -0.0008; gunes.shadow.normalBias = 0.09;
const yari = new THREE.HemisphereLight('#dff2ff', '#9bb870', 1.6); sahne.add(gunes, gunes.target, yari);

// saat, gök üst, gök alt, güneş rengi, güneş gücü, ortam gücü, ortam rengi
const ISIK = [
  [0, '#0d1638', '#2a3566', '#8fa8ff', 1, 1.6, '#7f93d8'], [5, '#1b2652', '#6a5a8c', '#a8b0ff', 0.9, 1.6, '#8f9add'],
  [6.6, '#5b92cf', '#ffc79a', '#ffc58a', 1.7, 1.25, '#ffe3cf'], [9, '#3f9fe0', '#c9ebf7', '#fff1d6', 2.7, 1.65, '#e6f5ff'],
  [15, '#3f9fe0', '#cdeef8', '#fff4e0', 2.8, 1.7, '#e6f5ff'], [18, '#4a7fc4', '#ffd29a', '#ffc078', 2.5, 1.9, '#ffe6cc'],
  [19.6, '#3b3f7e', '#ff8f6b', '#ff9f78', 1.7, 1.9, '#e0b0c4'], [21, '#141d47', '#4a4580', '#9aaaff', 1, 1.7, '#97a6ea'], [24, '#0d1638', '#2a3566', '#8fa8ff', 1, 1.6, '#7f93d8']
];
let sonGolge = -99, gece = 0, ic = null; // ic: içinde bulunulan oda
const aktifDis = { kutular: KUTULAR, daireler: DAIRELER, x0: -SINIR, x1: SINIR, z0: -SINIR, z1: SINIR };
let aktif = aktifDis;
const _c = new THREE.Color();
function isikAyarla(dk) {
  const h = (dk / 60) % 24; let i = 0; while (ISIK[i + 1][0] < h) i++;
  const a = ISIK[i], b = ISIK[i + 1], t = (h - a[0]) / (b[0] - a[0]), k = (h, n) => h.set(a[n]).lerp(_c.set(b[n]), t), s = n => a[n] + (b[n] - a[n]) * t;
  k(gokU.ust.value, 1); k(gokU.alt.value, 2); sahne.fog.color.copy(gokU.alt.value); k(gunes.color, 3); gunes.intensity = s(4); yari.intensity = s(5); k(yari.color, 6);
  gece = h < 6 ? 1 : h < 7 ? 7 - h : h < 18.4 ? 0 : h < 20 ? (h - 18.4) / 1.6 : 1;
  mCam.emissiveIntensity = gece * 0.95; mLamba.emissiveIntensity = 0.12 + gece * 1.1; mLeke.opacity = gece * 0.5; yildizlar.material.opacity = gece; yildizlar.visible = gece > 0.02;
  mBulut.color.set('#fff').lerp(_c.set('#3d4675'), gece).lerp(gokU.alt.value, 0.25);
  const gunduz = h > 6 && h < 19.7, p = gunduz ? (h - 6) / 13.7 : ((h + 24 - 19.7) % 24) / 10.3, ac = p * Math.PI;
  const y = Math.sin(ac) * 0.8 + 0.3; gunesTop.position.set(Math.cos(ac) * 210, Math.sin(ac) * 140 + 8, -150); mGunes.color.set(gunduz ? '#fff0b8' : '#e8edff'); gunesTop.scale.setScalar(gunduz ? 1 : 0.6);
  mGokCam.color.copy(gokU.alt.value).lerp(gokU.ust.value, 0.35);
  yari.groundColor.set(ic ? '#e0cdb0' : '#9bb870');
  if (ic) { gunes.color.set('#fff1d8'); gunes.intensity = 1.9 - gece * 0.4; yari.color.set('#fff4e2'); yari.intensity = 2.1 - gece * 0.3; if (sonGolge !== 'ic') { sonGolge = 'ic'; gunes.position.set(ic.ox + 14, 34, 18); cizici.shadowMap.needsUpdate = true; } return; }
  if (!(Math.abs(dk - sonGolge) <= 6)) { sonGolge = dk; gunes.position.set(Math.cos(ac) * 90, y * 95, 48); cizici.shadowMap.needsUpdate = true; }
}

/* ---- karakterler ---- */
const mGolge = new THREE.MeshBasicMaterial({ color: '#17301a', transparent: true, opacity: 0.28, depthWrite: false });
const golgeG = new THREE.CircleGeometry(0.62, 20).rotateX(-Math.PI / 2);
function karakterYap(g) {
  g = { stil: 'kisa', goz: '#241c22', sakal: 'yok', yuz: 'sade', boy: 'orta', ustStil: 'tisort', altStil: 'pantolon', ayak: '#fbfbf7', ...g };
  const kok = new THREE.Group(), p = [], e = (geo, r, x, y, z, rx = 0, rz = 0) => p.push(boya(geo.rotateX(rx).rotateZ(rz).translate(x, y, z), r));
  const koyu = '#' + new THREE.Color(g.ust).multiplyScalar(0.72).getHexString();
  e(YK(0.78, 0.78, 0.5, 0.16), g.ust, 0, 1.02, 0); e(YK(0.8, 0.16, 0.52, 0.06), koyu, 0, 0.7, 0); e(YK(0.72, 0.26, 0.46, 0.1), g.alt, 0, 0.62, 0);
  e(SLN(0.13, 0.15, 0.2, 10), g.ten, 0, 1.45, 0);
  e(YK(0.92, 0.84, 0.82, 0.3), g.ten, 0, 1.88, 0);
  for (const s of [-1, 1]) {
    e(new THREE.SphereGeometry(0.075, 10, 8).scale(1, 1.35, 0.5), g.goz, s * 0.2, 1.88, 0.4); e(new THREE.SphereGeometry(0.025, 6, 5), '#fff', s * 0.2 + 0.025, 1.93, 0.435);
    e(new THREE.SphereGeometry(0.075, 8, 6).scale(1, 0.6, 0.3), '#ee8f7d', s * 0.31, 1.74, 0.375); e(new THREE.SphereGeometry(0.1, 8, 6), g.ten, s * 0.47, 1.86, 0); e(K(0.16, 0.035, 0.05), g.sac, s * 0.2, 2.04, 0.405, 0, s * -0.12);
  }
  e(new THREE.TorusGeometry(0.075, 0.018, 6, 10, Math.PI).rotateZ(Math.PI), '#8c3b35', 0, 1.74, 0.405);
  // saç
  if (g.stil === 'basortu') {
    e(YK(1.04, 0.5, 0.96, 0.22), g.ust, 0, 2.18, -0.05); e(YK(1.02, 0.95, 0.4, 0.18), g.ust, 0, 1.86, -0.32); e(YK(0.96, 0.34, 0.86, 0.15), g.ust, 0, 1.46, -0.02); e(YK(0.9, 0.12, 0.2, 0.05), koyu, 0, 2.12, 0.38);
    for (const s of [-1, 1]) e(YK(0.2, 0.8, 0.74, 0.09), g.ust, s * 0.46, 1.8, -0.02);
  } else if (g.stil !== 'kel') { e(YK(1, 0.42, 0.92, 0.2), g.sac, 0, 2.2, -0.03); e(YK(0.98, 0.72, 0.3, 0.14), g.sac, 0, 1.98, -0.35); e(YK(0.84, 0.2, 0.22, 0.09), g.sac, 0.04, 2.13, 0.38, 0, -0.08); }
  if (g.stil === 'atkuyrugu') { e(new THREE.TorusGeometry(0.13, 0.05, 6, 12), g.ust, 0, 2.2, -0.52); for (let i = 0; i < 4; i++) e(new THREE.SphereGeometry(0.2 - i * 0.025, 10, 8), g.sac, 0, 2.18 - i * 0.2, -0.64 - Math.sin(i) * 0.06); }
  if (g.stil === 'dik') for (let i = 0; i < 7; i++) e(new THREE.ConeGeometry(0.17, 0.42, 6), g.sac, (i % 3 - 1) * 0.29, 2.5, 0.24 - Math.floor(i / 3) * 0.26, -0.2, (i % 3 - 1) * -0.25);
  // yüz ayrıntıları
  if (g.yuz === 'cilli') for (const s of [-1, 1]) for (const [x, y] of [[0.24, 1.79], [0.32, 1.8], [0.28, 1.74]]) e(new THREE.SphereGeometry(0.018, 5, 4), '#a8623c', s * x, y, 0.41);
  if (g.yuz === 'kirpik') for (const s of [-1, 1]) for (const i of [0, 1]) e(K(0.02, 0.075, 0.03), '#241c22', s * (0.26 + i * 0.035), 1.965 - i * 0.03, 0.425, 0, s * -(0.5 + i * 0.4));
  if (g.sakal === 'biyik' || g.sakal === 'sakal') for (const s of [-1, 1]) e(YK(0.17, 0.065, 0.07, 0.03), g.sac, s * 0.08, 1.775, 0.42, 0, s * -0.2);
  if (g.sakal === 'sakal') { e(YK(0.74, 0.22, 0.3, 0.1), g.sac, 0, 1.55, 0.27); for (const s of [-1, 1]) e(YK(0.12, 0.42, 0.3, 0.05), g.sac, s * 0.42, 1.72, 0.12); }
  if (g.sakal === 'kirli') e(YK(0.7, 0.13, 0.12, 0.05), '#' + new THREE.Color(g.ten).lerp(new THREE.Color(g.sac), 0.45).getHexString(), 0, 1.57, 0.35);
  // üst ve alt giyim
  if (g.ustStil === 'kapson') { e(YK(0.8, 0.3, 0.3, 0.13), koyu, 0, 1.42, -0.24); e(YK(0.46, 0.2, 0.06, 0.03), koyu, 0, 0.86, 0.25); for (const s of [-1, 1]) e(K(0.03, 0.2, 0.03), '#fff', s * 0.08, 1.24, 0.27); }
  if (g.ustStil === 'ceket') { e(K(0.2, 0.72, 0.04), '#fffaf0', 0, 1.04, 0.245); for (const s of [-1, 1]) e(YK(0.12, 0.36, 0.05, 0.02), koyu, s * 0.13, 1.22, 0.265, 0, s * 0.25); }
  if (g.ustStil === 'cizgili') for (const y of [0.86, 1.04, 1.22]) e(YK(0.795, 0.075, 0.515, 0.03), '#fffaf0', 0, y, 0);
  if (g.altStil === 'etek') e(SLN(0.36, 0.56, 0.42, 16), g.alt, 0, 0.52, 0);
  if (g.stil === 'uzun') { e(YK(1.02, 1.05, 0.28, 0.13), g.sac, 0, 1.72, -0.36); for (const s of [-1, 1]) e(YK(0.18, 0.8, 0.4, 0.08), g.sac, s * 0.47, 1.8, -0.1); }
  if (g.stil === 'topuz') { e(new THREE.SphereGeometry(0.27, 12, 10), g.sac, 0, 2.55, -0.14); e(new THREE.TorusGeometry(0.17, 0.05, 6, 12).rotateX(Math.PI / 2), g.ust, 0, 2.4, -0.13); }
  if (g.stil === 'kabarik') for (let i = 0; i < 9; i++) { const a = i * 0.7; e(new THREE.SphereGeometry(0.24, 8, 7), g.sac, Math.cos(a) * 0.36, 2.3 + (i % 3) * 0.06, Math.sin(a) * 0.32 - 0.06); }
  if (g.stil === 'orgu') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) e(new THREE.SphereGeometry(0.135 - i * 0.014, 8, 7), i === 3 ? g.ust : g.sac, s * 0.47, 1.7 - i * 0.19, -0.18 + i * 0.03);
  // çanta
  e(YK(0.6, 0.66, 0.26, 0.11), g.canta || '#3a4a78', 0, 1.06, -0.36); e(YK(0.4, 0.28, 0.12, 0.05), koyu, 0, 0.94, -0.5);
  for (const s of [-1, 1]) e(K(0.09, 0.6, 0.04), g.canta || '#3a4a78', s * 0.24, 1.08, 0.25);
  const ak = g.aksesuar;
  if (ak === 'kep') { e(YK(1.04, 0.3, 0.96, 0.14), g.ust, 0, 2.32, -0.02); e(YK(0.7, 0.07, 0.42, 0.03), koyu, 0, 2.21, 0.6); }
  if (ak === 'bere') { e(YK(1.06, 0.46, 0.98, 0.22), g.ust, 0, 2.32, -0.03); e(YK(1.09, 0.16, 1, 0.07), koyu, 0, 2.15, -0.02); e(new THREE.SphereGeometry(0.15, 10, 8), '#fff', 0, 2.63, -0.03); }
  if (ak === 'gozluk') { for (const s of [-1, 1]) e(new THREE.TorusGeometry(0.15, 0.025, 6, 16), '#262b38', s * 0.2, 1.88, 0.45); e(K(0.12, 0.03, 0.03), '#262b38', 0, 1.9, 0.45); }
  if (ak === 'kulaklik') { e(new THREE.TorusGeometry(0.55, 0.05, 8, 20, Math.PI), '#262b38', 0, 1.95, 0); for (const s of [-1, 1]) e(YK(0.16, 0.34, 0.34, 0.07), g.ust, s * 0.54, 1.88, 0); }
  kok.add(new THREE.Mesh(birles(p), mKati));
  const uzuv = (parcalar, x, y) => { const m = new THREE.Mesh(birles(parcalar), mKati); m.position.set(x, y, 0); kok.add(m); return m; };
  const uzunKol = g.ustStil === 'kapson' || g.ustStil === 'ceket' || g.stil === 'basortu';
  const kol = () => [boya(YK(0.22, 0.42, 0.26, 0.09).translate(0, -0.16, 0), g.ust), boya(YK(0.18, 0.3, 0.2, 0.08).translate(0, -0.44, 0), g.ten), ...(uzunKol ? [boya(YK(0.23, 0.26, 0.27, 0.08).translate(0, -0.36, 0), g.ust)] : [])];
  const kisaAlt = g.altStil !== 'pantolon';
  const bacak = () => [boya(YK(0.29, 0.5, 0.33, 0.09).translate(0, -0.2, 0), kisaAlt ? g.ten : g.alt), ...(g.altStil === 'sort' ? [boya(YK(0.32, 0.3, 0.36, 0.09).translate(0, -0.1, 0), g.alt)] : []), boya(YK(0.31, 0.2, 0.46, 0.08).translate(0, -0.49, 0.06), g.ayak)];
  const o = { kok, kolS: uzuv(kol(), -0.5, 1.32), kolD: uzuv(kol(), 0.5, 1.32), bacS: uzuv(bacak(), -0.19, 0.6), bacD: uzuv(bacak(), 0.19, 0.6), faz: Math.random() * 6, hiz: 0, x: 0, z: 0, yon: 0 };
  const go = new THREE.Mesh(golgeG, mGolge); go.position.y = 0.14; kok.add(go); o.golge = go; o.boy = { kisa: 0.9, orta: 1, uzun: 1.09 }[g.boy]; kok.scale.setScalar(o.boy);
  sahne.add(kok); return o;
}
function karakterSil(o) { sahne.remove(o.kok); o.kok.traverse(m => m.isMesh && m.geometry !== golgeG && m.geometry !== kaykayG && m.geometry.dispose()); }
const kaykayG = birles([boya(YK(0.5, 0.08, 1.7, 0.035).translate(0, 0.2, 0), '#e8543f'), ...[[-0.18, 0.55], [0.18, 0.55], [-0.18, -0.55], [0.18, -0.55]].map(([x, z]) => boya(SLN(0.09, 0.09, 0.1, 10).rotateZ(Math.PI / 2).translate(x, 0.1, z), '#fff3c4'))]);
function canlandir(o, dt) {
  const y = Math.min(o.hiz / 7, 1.3), k = o.kay && o.hiz > 0.4;
  o.faz += dt * (k ? 3 : 3 + o.hiz * 1.35);
  const s = Math.sin(o.faz), a = k ? 0.12 : y * 0.85;
  o.bacS.rotation.x = k ? 0.1 : s * a; o.bacD.rotation.x = k ? -0.15 : -s * a;
  o.kolS.rotation.x = o.sallan ? -2.7 + Math.sin(o.faz * 3) * 0.3 : -s * a; o.kolD.rotation.x = s * a;
  o.kolS.rotation.z = k ? -0.9 : -0.08; o.kolD.rotation.z = k ? 0.9 : 0.08;
  if (o.otur) { o.bacS.rotation.x = o.bacD.rotation.x = -1.45; o.kolS.rotation.x = o.kolD.rotation.x = -0.75 + Math.sin(o.faz * 0.6) * 0.05; }
  o.kok.position.set(o.x, (k ? 0.24 : 0) + Math.abs(Math.cos(o.faz)) * 0.09 * y * (k ? 0 : 1) + (y < 0.05 ? Math.sin(o.faz * 0.7) * 0.012 : 0), o.z);
  let d = o.yon - o.kok.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.kok.rotation.y += d * Math.min(1, dt * 12);
  if (o.tahta) { o.tahta.visible = k; o.tahta.position.y = -0.24; }
}
function carpis(o, r = 0.45, A = aktif) {
  for (const b of A.kutular) if (o.x > b.x0 - r && o.x < b.x1 + r && o.z > b.z0 - r && o.z < b.z1 + r) {
    const a = [o.x - b.x0 + r, b.x1 + r - o.x, o.z - b.z0 + r, b.z1 + r - o.z], m = Math.min(...a);
    if (m === a[0]) o.x = b.x0 - r; else if (m === a[1]) o.x = b.x1 + r; else if (m === a[2]) o.z = b.z0 - r; else o.z = b.z1 + r;
  }
  for (const d of A.daireler) { const dx = o.x - d.x, dz = o.z - d.z, u = Math.hypot(dx, dz), t = d.r + r; if (u < t && u > 1e-4) { o.x = d.x + dx / u * t; o.z = d.z + dz / u * t; } }
  o.x = sinirla(o.x, A.x0, A.x1); o.z = sinirla(o.z, A.z0, A.z1);
}

/* altın para, enerji içeceği ve hedef oku */
const altinG = birles([boya(SLN(0.36, 0.36, 0.1, 20).rotateX(Math.PI / 2), '#ffc62b'), boya(SLN(0.25, 0.25, 0.13, 20).rotateX(Math.PI / 2), '#ffe27a')]);
const simsekS = new THREE.Shape([[0.1, 0.5], [-0.28, -0.05], [-0.02, -0.05], [-0.12, -0.5], [0.28, 0.1], [0.02, 0.1]].map(p => new THREE.Vector2(...p)));
const simsekG = boya(new THREE.ExtrudeGeometry(simsekS, { depth: 0.14, bevelEnabled: false }), '#35d08b');
const mParlak = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.12 });
let toplanacak = [];
function toplanacakKoy(liste) {
  toplanacak.forEach(t => disari.remove(t.m));
  toplanacak = liste.map(t => { const m = new THREE.Mesh(t.tip === 'altin' ? altinG : simsekG, mParlak); m.position.set(t.x, 1, t.z); disari.add(m); return { ...t, m }; });
}
function rastgeleYer() { for (let i = 0; i < 60; i++) { const o = { x: (Math.random() - 0.5) * 112, z: (Math.random() - 0.5) * 112 }, x = o.x, z = o.z; carpis(o, 1.2, aktifDis); if (o.x === x && o.z === z) return o; } return { x: 10, z: 10 }; }
const okG = birles([boya(new THREE.ConeGeometry(0.55, 0.9, 4).rotateX(Math.PI), '#ff5a3c'), boya(tasi(K(0.4, 0.7, 0.4), 0, 0.75, 0), '#ff5a3c')]);
const ok = new THREE.Mesh(okG, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); sahne.add(ok);
const hedefHalka = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.8, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5a3c', transparent: true, depthWrite: false })); sahne.add(hedefHalka);
const topG = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), new THREE.MeshLambertMaterial({ color: '#e5742d' })); topG.visible = false; sahne.add(topG);

function dunyaCanlan(t, dt) {
  gok.position.copy(kamera.position); yildizlar.position.copy(kamera.position);
  bulutlar.forEach((b, i) => { const a = i * 0.7 + t * 0.004; b.position.x = Math.sin(a) * 170; b.position.z = Math.cos(a) * 170; });
  halkalar.forEach((h, i) => { const f = (t * 0.25 + i * 0.25) % 1; h.scale.setScalar(0.4 + f * 2.6); h.material.opacity = (1 - f) * 0.6; });
  ordekler.forEach((o, i) => { const a = t * (0.09 + i * 0.012) * (i % 2 ? -1 : 1) + i * 1.8, r = 4.5 + i * 1.7; o.position.set(-38 + Math.cos(a) * r, 0.3 + Math.sin(t * 2 + i) * 0.03, 46 + Math.sin(a) * r); o.rotation.y = i % 2 ? Math.PI - a : -a; });
  for (let i = 0; i < damlaSay; i++) { const f = (t * 0.8 + i / damlaSay * 5) % 1, a = i * 2.4, r = 0.3 + f * 3; damlalar.setMatrixAt(i, _m.makeTranslation(Math.cos(a) * r, 3.2 + f * 3.2 - f * f * 5.6, Math.sin(a) * r)); }
  damlalar.instanceMatrix.needsUpdate = true;
  toplanacak.forEach(p => { p.m.rotation.y = t * 2.4 + p.x; p.m.position.y = 1 + Math.sin(t * 2.5 + p.z) * 0.14; });
  ok.rotation.y = t * 1.6; hedefHalka.material.opacity = 0.75 - (t % 1.2) / 1.6; hedefHalka.scale.setScalar(0.7 + (t % 1.2) * 0.5);
}
function boyutla() {
  // klavye açılınca pencere kısalır; yazı yazarken yön değişmesin
  if (document.activeElement && document.activeElement.tagName === 'INPUT' && ekran.en) return;
  const W = innerWidth, H = innerHeight, dik = W < H, telefon = matchMedia('(pointer:coarse)').matches, e = ekran, k = document.getElementById('oyun');
  e.cevir = dik && telefon;                       // dik tutulan telefonda sahne yan çevrilir
  if (e.cevir) { e.en = H; e.boy = W; e.ox = W; e.oy = 0; } else { e.en = W; e.boy = dik ? Math.round(W * 0.6) : H; e.ox = 0; e.oy = Math.round((H - e.boy) / 2); }
  k.style.cssText = `width:${e.en}px;height:${e.boy}px;transform:translate(${e.ox}px,${e.oy}px)${e.cevir ? ' rotate(90deg)' : ''}`;
  document.body.classList.toggle('cevir', e.cevir); document.body.classList.toggle('alcak', e.boy < 540);
  cizici.setSize(e.en, e.boy, false); kamera.aspect = e.en / e.boy; kamera.updateProjectionMatrix();
}
const ekran = {};
/* ekran noktasını sahnenin kendi eksenine çevirir */
const nokta = e => ekran.cevir ? { x: e.clientY, y: ekran.ox - e.clientX } : { x: e.clientX, y: e.clientY - ekran.oy };
addEventListener('resize', boyutla); addEventListener('focusout', () => setTimeout(boyutla, 350)); boyutla();
