/* Dünya: benzinlik, orman, ışıklar, insanlar, araçlar. Birim metre; +z ön taraf (yol), -z arka bahçe. */
const W = (() => {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070a10); scene.fog = new THREE.FogExp2(0x070a10, 0.036);
  const cols = [], spots = {}, lights = [], glows = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  let seed = 7; const sr = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // aynı orman her seferinde

  /* ---- dokular ---- */
  function tex(w, h, draw, rep = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const x = new THREE.CanvasTexture(c); x.magFilter = THREE.NearestFilter; x.minFilter = THREE.NearestMipmapLinearFilter; x.colorSpace = THREE.SRGBColorSpace; if (rep) x.wrapS = x.wrapT = THREE.RepeatWrapping; return x;
  }
  const grain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${sr() < 0.5 ? '0,0,0' : '255,255,255'},${sr() * a})`; g.fillRect(sr() * w | 0, sr() * h | 0, 1 + sr() * 3, 1 + sr() * 2); } };
  const flat = (c, n = 300, a = 0.12) => tex(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); grain(g, w, h, n, a); });
  const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
  const M = {
    wall: lam(tex(64, 64, (g, w, h) => { g.fillStyle = '#b9b39c'; g.fillRect(0, 0, w, h); grain(g, w, h, 260, 0.1); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(70,55,30,.12)'; g.fillRect(sr() * 64, 0, 2, 20 + sr() * 40); } })),
    brick: lam(tex(64, 64, (g) => { g.fillStyle = '#4a3f3a'; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = `hsl(${8 + sr() * 10},24%,${24 + sr() * 10}%)`; g.fillRect(x * 16 + (y % 2) * 8 + 1, y * 8 + 1, 14, 6); } })),
    tile: lam(tex(64, 64, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = (i % 3) ? '#8f8d80' : '#a5a392'; g.fillRect((i % 2) * 32, (i >> 1) * 32, 31, 31); } grain(g, w, h, 300, 0.16); })),
    wtile: lam(tex(64, 64, (g, w, h) => { g.fillStyle = '#6d7d78'; g.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = `hsl(160,8%,${58 + sr() * 9}%)`; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } grain(g, w, h, 100, 0.2); })),
    ceil: lam(flat('#8d8c84')), asphalt: lam(tex(128, 128, (g, w, h) => { g.fillStyle = '#3a3c3f'; g.fillRect(0, 0, w, h); grain(g, w, h, 2200, 0.16); g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(10, 0); for (let i = 0; i < 12; i++) g.lineTo(10 + sr() * 50 + i * 4, i * 11); g.stroke(); })),
    grass: lam(tex(64, 64, (g, w, h) => { g.fillStyle = '#26301f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = `hsl(${80 + sr() * 40},22%,${10 + sr() * 16}%)`; g.fillRect(sr() * 64, sr() * 64, 1, 3); } })),
    wood: lam(tex(64, 64, (g, w, h) => { g.fillStyle = '#5b412c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(20,10,0,${sr() * 0.3})`; g.fillRect(0, sr() * 64, 64, 1); } })),
    metal: lam(flat('#74787a')), dark: lam(flat('#23272a')), red: lam(flat('#8c2620')), white: lam(flat('#c9c6ba')), green: lam(flat('#31503c')), card: lam(flat('#8a6a43', 200, 0.2)), blue: lam(flat('#33506b')), cloth: lam(flat('#4b4f45', 900, 0.2)), skin: lam(flat('#c99a7c', 60, 0.05)),
    goods: lam(tex(128, 64, (g) => { const c = ['#a33a2c', '#c59a35', '#3f6b8a', '#55793f', '#8d5a8a', '#c7c1ac', '#b8652e']; g.fillStyle = '#1b1a18'; g.fillRect(0, 0, 128, 64); for (let y = 0; y < 2; y++) for (let x = 1; x < 124;) { const w = 7 + sr() * 13 | 0, n = 1 + sr() * 3 | 0, h = 12 + sr() * 16 | 0, k = c[sr() * 7 | 0], q = c[sr() * 7 | 0], B = y * 32 + 32, can = sr() < 0.4; for (let i = 0; i < n && x < 124; i++, x += w + 1) { g.fillStyle = k; g.fillRect(x, B - h, w, h); g.fillStyle = q; g.fillRect(x, B - h * 0.7, w, h * 0.35); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 2, B - h * 0.6, w - 4, 2); if (can) { g.fillStyle = '#9a9c98'; g.fillRect(x, B - h, w, 2); g.fillRect(x, B - 2, w, 2); } g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + w - 2, B - h, 2, h); } x += sr() * 5 | 0; } })),
    glass: new THREE.MeshBasicMaterial({ color: 0x9fc0c8, transparent: true, opacity: 0.045, depthWrite: false }),
  };
  const glow = (c, map) => { const m = new THREE.MeshBasicMaterial({ color: c, map: map || null }); m.userData.base = m.color.clone(); glows.push(m); return m; };
  M.lamp = glow(0xe8f0dc); M.cool = glow(0xa8c8d0); M.hot = glow(0xff5a3a);

  /* ---- kutu yapıcı: aynı malzemeler tek parçada birleşir ---- */
  const bag = new Map();
  function geoAdd(mat, geo, m) { if (!bag.has(mat)) bag.set(mat, []); bag.get(mat).push(geo.toNonIndexed().applyMatrix4(m)); }
  function boxGeo(w, h, d, s = 1) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const f = D[i >> 2]; u.setXY(i, u.getX(i) * f[0] * (s[0] ?? s), u.getY(i) * f[1] * (s[1] ?? s)); } return g; }
  function box(mat, x, y, z, w, h, d, solid = true, s = 0.5, ry = 0) {
    geoAdd(mat, boxGeo(w, h, d, s), new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    if (solid && y - h / 2 < 1.6 && y + h / 2 > 0.25) return addCol(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
  }
  function addCol(x1, z1, x2, z2) { const c = { x1, z1, x2, z2, on: true }; cols.push(c); return c; }
  function flush() { for (const [mat, list] of bag) { const n = list.reduce((a, g) => a + g.attributes.position.count, 0), G = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(a, s)); } const m = new THREE.Mesh(G, mat); m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial; scene.add(m); } bag.clear(); }
  const mesh = (mat, w, h, d, x = 0, y = 0, z = 0, p = scene) => { const m = new THREE.Mesh(boxGeo(w, h, d, 0.5), mat); m.position.set(x, y, z); p.add(m); return m; };
  const spot = (n, x, y, z) => spots[n] = new THREE.Vector3(x, y, z);
  function sign(w, h, x, y, z, ry, draw, lit, pw = 128) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit ? glow(0xffffff, tex(pw, pw * h / w | 0, draw, false)) : lam(tex(pw, pw * h / w | 0, draw, false))); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; }
  const label = (txt, bg, fg, px, font = 'monospace') => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `bold ${px}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const a = txt.split('\n'); a.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (a.length - 1) / 2) * px * 1.05, w - 6)); };

  /* ---- zemin ---- */
  const plane = (mat, x, z, w, d, y, s) => { const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w * s, u.getY(i) * d * s); const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); };
  plane(M.grass, 0, 5, 150, 130, -0.04, 0.5); plane(M.asphalt, 0, 6, 42, 38, 0, 0.25); plane(M.asphalt, 0, 31, 150, 9, 0.01, 0.25);
  for (let x = -60; x < 60; x += 5) box(M.white, x, 0.02, 31, 2.2, 0.01, 0.14, false);
  plane(M.tile, 0, -2.5, 12, 13, 0.02, 0.5);

  /* ---- bina ---- */
  const H = 3, wl = (x, z, w, d, y = H / 2, h = H, m = M.wall) => box(m, x, y, z, w, h, d);
  for (const s of [-1, 1]) { wl(s * 5.75, 4, 0.7, 0.2); wl(s * 3.1, 4, 4.7, 0.2, 0.35, 0.7); wl(s * 3.1, 4, 4.7, 0.2, 2.75, 0.5); wl(s * 0.85, 4, 0.2, 0.2);
    const g = new THREE.Mesh(new THREE.PlaneGeometry(4.45, 1.8), M.glass); M.glass.side = THREE.DoubleSide; g.position.set(s * 3.15, 1.6, 4); scene.add(g); addCol(s * 3.1 - 2.3, 3.9, s * 3.1 + 2.3, 4.1); box(M.metal, s * 3.15, 1.6, 4, 0.06, 1.8, 0.08, false);
    wl(s * 6, -2.5, 0.2, 13.2); box(M.brick, s * 6.13, 1.6, -2.5, 0.08, 3.2, 13.3); wl(s * 3.25, -4, 5.5, 0.18); wl(s * 3.25, -9, 5.5, 0.2); box(M.brick, s * 3.25, 1.6, -9.13, 5.5, 3.2, 0.08);
    wl(s * 0.95, -4.75, 0.14, 1.5); wl(s * 0.95, -7.75, 0.14, 2.5); wl(s * 0.95, -6, 0.14, 1, 2.6, 0.8); }
  wl(0, 4, 1.5, 0.2, 2.75, 0.5); wl(0, -4, 1, 0.18, 2.6, 0.8); wl(0, -9, 1, 0.2, 2.6, 0.8);
  box(M.ceil, 0, 3.05, -2.5, 12.3, 0.1, 13.3, false); box(M.dark, 0, 3.25, -2.5, 12.8, 0.3, 13.8, false);
  sign(7, 1, 0, 3.5, 4.52, 0, label('LAST STOP FUEL', '#7c1d17', '#f3e9cf', 26), true, 256);

  /* dükkân içi */
  for (const z of [1.2, -1.2]) { box(M.metal, -2.7, 0.75, z, 4, 1.5, 0.12, false); addCol(-4.7, z - 0.36, -0.7, z + 0.36); for (const y of [0.12, 0.6, 1.08]) box(M.metal, -2.7, y, z, 4, 0.05, 0.72, false); for (const y of [0.33, 0.81, 1.28]) for (const s of [-1, 1]) box(M.goods, -2.7, y, z + s * 0.2, 3.9, 0.36, 0.22, false, [0.72, 1.39]); }
  box(M.dark, -3.5, 1.1, -3.55, 4.4, 2.2, 0.7); box(M.goods, -3.5, 1.15, -3.18, 4.2, 1.9, 0.02, false, [0.7, 1.05]); for (let i = 0; i < 6; i++) box(M.metal, -5.65 + i * 0.86, 1.15, -3.14, 0.05, 2, 0.05, false); box(M.cool, -3.5, 2.13, -3.17, 4.3, 0.1, 0.05, false);
  box(M.wood, 3.9, 0.5, 1.2, 3.3, 1, 0.7); box(M.metal, 3.9, 1.02, 1.2, 3.4, 0.05, 0.8, false); box(M.goods, 5.75, 1.6, 0, 0.2, 1.4, 2.4, false, [1, 1.43]);
  box(M.dark, 3.1, 1.16, 1.15, 0.42, 0.22, 0.4, false); box(M.metal, 3.1, 1.36, 1.02, 0.3, 0.2, 0.06, false);
  box(M.dark, 4.9, 1.25, 1.25, 0.5, 0.4, 0.4, false); const cctv = sign(0.42, 0.32, 4.9, 1.26, 1.045, Math.PI, (g, w, h) => { g.fillStyle = '#16261c'; g.fillRect(0, 0, w, h); g.fillStyle = '#54755d'; g.fillRect(4, 4, w / 2 - 6, h / 2 - 6); g.fillRect(w / 2 + 2, h / 2 + 2, w / 2 - 6, h / 2 - 6); g.fillStyle = '#33503c'; g.fillRect(w / 2 + 2, 4, w / 2 - 6, h / 2 - 6); g.fillRect(4, h / 2 + 2, w / 2 - 6, h / 2 - 6); }, true, 64); spot('cctv', 4.9, 1.26, 1.05);
  box(M.metal, 2.2, 0.45, -3.6, 1.9, 0.9, 0.6); box(M.dark, 2.2, 1.2, -3.65, 0.5, 0.6, 0.45, false); box(M.hot, 2.2, 1.4, -3.42, 0.06, 0.04, 0.02, false); spot('coffee', 2.2, 1.2, -3.4);
  box(M.dark, 4.5, 1.5, -3.86, 0.3, 0.4, 0.12, false); box(M.cool, 4.5, 1.58, -3.79, 0.2, 0.09, 0.02, false); spot('punch', 4.5, 1.5, -3.8);
  box(M.red, 5.6, 1.5, -1.6, 0.4, 0.3, 0.2, false); box(M.wood, 5.85, 1.5, -1.6, 0.1, 0.5, 0.4, false); spot('wphone', 5.65, 1.5, -1.6);
  box(M.green, 1.5, 0.4, 3.4, 0.5, 0.8, 0.5); spot('trash', 1.5, 0.75, 3.35);
  spot('sh1', -1.6, 1.1, 1.6); spot('sh2', -4, 1.1, -0.8); spot('sh3', -2.2, 1.1, -1.6);
  sign(0.9, 1.2, 3.6, 1.8, -3.89, 0, label('SMILE!\nYOU ARE\nON CAMERA', '#d8cfae', '#7c1d17', 20)); sign(0.7, 0.9, -5.88, 2, 2.6, Math.PI / 2, label('MISSING\n\n?', '#ddd8c6', '#222', 24));
  const paper = (x, y, z, ry, txt, w = 0.5, h = 0.25) => sign(w, h, x, y, z, ry, label(txt, '#d8d4c4', '#333', 20)); paper(-0.86, 1.75, -4.85, Math.PI / 2, 'WC'); paper(0.86, 1.75, -4.85, -Math.PI / 2, 'STORAGE', 0.6);

  /* tuvalet */
  plane(M.wtile, -3.45, -6.5, 4.9, 4.8, 0.03, 0.5); box(M.wtile, -5.86, 1, -6.5, 0.04, 2, 4.9, false); box(M.wtile, -3.4, 1, -8.87, 4.9, 2, 0.04, false); box(M.wtile, -3.4, 1, -4.13, 4.9, 2, 0.04, false);
  box(M.white, -3, 0.82, -4.4, 1.6, 0.16, 0.5); box(M.metal, -3, 1.0, -4.25, 0.06, 0.25, 0.2, false);
  const mirror = [0, 1].map(k => { const m = sign(1.5, 0.9, -3, 1.65, -4.16, Math.PI, (g, w, h) => { const a = g.createLinearGradient(0, 0, w, h); a.addColorStop(0, '#50615f'); a.addColorStop(0.5, '#2c3837'); a.addColorStop(1, '#4b5a57'); g.fillStyle = a; g.fillRect(0, 0, w, h); if (!k) grain(g, w, h, 1500, 0.5); else { g.fillStyle = '#b9c8c2'; g.font = '24px cursive'; g.textAlign = 'center'; g.fillText('HI MERGET', w / 2, h / 2 + 8); for (let i = 0; i < 9; i++) g.fillRect(14 + i * 12, h / 2 + 10, 1, 6 + sr() * 18); } }); m.visible = !k; return m; }); spot('mirror', -3, 1.6, -4.2);
  for (const x of [-4.4, -2.9]) box(M.green, x, 1.15, -8.2, 0.06, 1.9, 1.5); for (const x of [-5.15, -3.65]) { box(M.white, x, 0.25, -8.4, 0.4, 0.5, 0.6); box(M.white, x, 0.7, -8.72, 0.45, 0.45, 0.2, false); }
  const stainMat = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, map: tex(64, 64, (g) => { for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(48,24,14,${0.1 + sr() * 0.2})`; g.beginPath(); g.arc(32 + (sr() - 0.5) * 34, 32 + (sr() - 0.5) * 34, 3 + sr() * 9, 0, 7); g.fill(); } }, false) });
  const stains = [[-2, -6.7], [-4.5, -5.6], [-2, -8.1]].map(([x, z], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), stainMat); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.045, z); scene.add(m); spot('stain' + i, x, 0.1, z); return m; });

  /* depo + gizli bölme */
  box(M.metal, 2.8, 1.1, -7.3, 3.7, 0.05, 0.5, false); wl(2.75, -7.3, 3.7, 0.08, 1.5, 3, M.card); box(M.dark, 5.85, 1.5, -7.3, 0.3, 3, 0.1);
  for (const y of [0.1, 0.9, 1.7]) { box(M.metal, 5.6, y, -5.6, 0.6, 0.05, 2.6, false); for (let i = 0; i < 4; i++) if (sr() < 0.85) box(M.card, 5.6, y + 0.24, -4.7 - i * 0.62, 0.45, 0.42, 0.5, false, 1); } addCol(5.3, -6.9, 5.9, -4.3);
  box(M.card, 1.5, 0.3, -6.95, 0.7, 0.6, 0.5); box(M.card, 2.4, 0.35, -6.95, 0.6, 0.7, 0.5); box(M.card, 1.55, 0.8, -6.95, 0.5, 0.4, 0.4, false); box(M.wood, 3.2, 0.4, -4.4, 1.6, 0.8, 0.55);
  const tarp = mesh(M.blue, 1.15, 2.9, 0.08, 5.15, 1.45, -7.3); tarp.col = addCol(4.55, -7.38, 5.75, -7.22); spot('tarp', 5.1, 1.4, -7.25);
  box(M.cloth, 2.2, 0.12, -8.3, 2, 0.22, 0.95, false); box(M.white, 1.4, 0.28, -8.3, 0.4, 0.12, 0.6, false); for (let i = 0; i < 9; i++) box([M.red, M.goods, M.white][i % 3], 3.3 + sr() * 1.6, 0.06, -8.7 + sr() * 0.9, 0.14, 0.07, 0.1, false, 1, sr() * 3);
  const picDraw = (g, w, h) => { g.fillStyle = '#dcd8c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2320'; g.fillRect(3, 3, w - 6, h - 12); g.fillStyle = '#6b5a45'; g.fillRect(6, h - 22, w - 12, 12); g.fillStyle = '#3a1d14'; g.fillRect(w / 2 - 5, 9, 10, 12); g.fillStyle = '#c99a7c'; g.fillRect(w / 2 - 3, 11, 6, 7); g.fillStyle = '#8c2620'; g.fillRect(w / 2 - 6, 19, 12, 9); };
  for (let i = 0; i < 26; i++) { const m = sign(0.22, 0.27, 1.4 + (i % 9) * 0.45 + sr() * 0.12, 1 + (i / 9 | 0) * 0.42 + sr() * 0.12, -8.88 + i * 0.0004, 0, picDraw, false, 40); m.rotation.z = (sr() - 0.5) * 0.4; }
  const keys = mesh(M.hot, 0.14, 0.03, 0.06, 2.4, 0.26, -8.2); spot('keys', 2.4, 0.4, -8.2);
  const stockBox = mesh(M.card, 0.55, 0.42, 0.42, 3.2, 1.02, -4.4); spot('box', 3.2, 1.05, -4.45);

  /* ---- dışarı ---- */
  box(M.white, 0, 4.9, 14, 15, 0.5, 8, false); box(M.red, 0, 4.9, 14, 15.1, 0.18, 8.1, false);
  for (const x of [-5.5, 5.5]) for (const z of [11.5, 16.5]) box(M.white, x, 2.35, z, 0.35, 4.7, 0.35);
  for (const [i, x] of [-3.3, 3.3].entries()) { box(M.ceil, x, 0.1, 14, 1.3, 0.2, 4, false); box(M.red, x, 1, 14, 0.7, 1.7, 1.1); box(M.dark, x, 1.35, 14, 0.74, 0.5, 0.8, false); box(M.cool, x, 1.45, 14, 0.76, 0.14, 0.5, false); box(M.dark, x + 0.4, 0.9, 13.7, 0.08, 0.5, 0.08, false); for (const s of [-1, 1]) sign(0.3, 0.3, x, 1.68, 14 + s * 0.56, s > 0 ? 0 : Math.PI, label(String(i + 1), '#e9e6d8', '#7c1d17', 46), false, 48); }
  spot('pump', 3.3, 1.4, 13.4); const pumpPic = sign(0.22, 0.27, 3.55, 1.3, 13.44, Math.PI, picDraw, false, 40); pumpPic.visible = false;
  box(M.metal, -12, 3, 22, 0.25, 6, 0.25); box(M.dark, -12, 6.2, 22, 3.4, 2.6, 0.3, false); for (const s of [-1, 1]) sign(3.2, 2.4, -12, 6.2, 22 + s * 0.17, s > 0 ? 0 : Math.PI, label('LAST STOP\nREG 3.19\nDSL 3.67', '#5a1712', '#f3e9cf', 27), true);
  box(M.green, -4, 0.7, -14, 2.4, 1.4, 1.4); const lid = mesh(M.dark, 2.4, 0.08, 1.4, 0, 0, 0.7); const lidP = new THREE.Group(); lidP.position.set(-4, 1.43, -14.7); lidP.add(lid); scene.add(lidP); spot('dump', -4, 1.3, -13.3);
  box(M.metal, 3.5, 1.5, -9.24, 0.6, 0.9, 0.16, false); box(M.hot, 3.5, 1.75, -9.33, 0.06, 0.06, 0.02, false); spot('breaker', 3.5, 1.5, -9.3);
  box(M.metal, 8.4, 0.6, -8, 1.2, 1.2, 1.2); for (let i = 0; i < 4; i++) box(M.wood, -7.6 - (i % 2) * 0.2, 0.1 + i * 0.16, -6, 1.2, 0.12, 1.2);
  for (let x = -20; x <= 20; x += 2.5) box(M.wood, x, 0.6, -18.5, 0.14, 1.2, 0.14, false); for (const y of [0.5, 1]) box(M.wood, 0, y, -18.5, 40, 0.1, 0.06, false);
  const treeTex = tex(64, 128, (g) => { g.fillStyle = '#1d140d'; g.fillRect(29, 60, 6, 68); for (let i = 0; i < 1500; i++) { const y = sr() * 112, w = 3 + y * 0.24 * (0.6 + 0.4 * ((y % 16) / 16)); g.fillStyle = `hsl(${120 + sr() * 30},22%,${7 + sr() * 12}%)`; g.fillRect(32 + (sr() - 0.5) * 2 * w, y, 3, 5); } }, false);
  const tm = new THREE.MeshLambertMaterial({ map: treeTex, alphaTest: 0.5, side: THREE.DoubleSide }), tg = [0, Math.PI / 2].map(a => new THREE.PlaneGeometry(4.6, 9).toNonIndexed().rotateY(a)), TG = new THREE.BufferGeometry();
  for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = tg[0].attributes[k].array, b = tg[1].attributes[k].array, c = new Float32Array(a.length * 2); c.set(a); c.set(b, a.length); TG.setAttribute(k, new THREE.BufferAttribute(c, s)); }
  const N = 420, trees = new THREE.InstancedMesh(TG, tm, N), o3 = new THREE.Object3D();
  for (let i = 0; i < N;) { const x = (sr() - 0.5) * 110, z = 5 + (sr() - 0.5) * 100; if ((Math.abs(x) < 21.5 && z > -20 && z < 38) || (z > 24 && z < 38)) continue; const s = 0.8 + sr() * 0.8; o3.position.set(x, 4.3 * s, z); o3.scale.setScalar(s); o3.rotation.y = sr() * 3; o3.updateMatrix(); trees.setMatrixAt(i++, o3.matrix); } scene.add(trees);
  /* çizgi ve kabuk */
  for (let i = 0; i < 4; i++) box(M.white, 7.6 + i * 3, 0.012, 3, 0.1, 0.01, 4.4, false);

  /* ---- ışıklar ---- */
  function light(x, y, z, c, I, dist, lamp) { const l = new THREE.PointLight(c, I, dist, 1.6); l.position.set(x, y, z); l.userData.I = I; lights.push(l); scene.add(l); if (lamp) box(M.lamp, x, y + 0.2, z, lamp[0], 0.06, lamp[1], false); return l; }
  light(-2.7, 2.75, 0, 0xe4f0d4, 9, 10, [2.4, 0.4]); light(3, 2.75, 0, 0xe4f0d4, 9, 10, [2.4, 0.4]); light(0, 2.75, -6.6, 0xe8d9a8, 2.4, 5, [0.3, 1]); light(-3.4, 2.75, -6.4, 0xcfe6dc, 5, 7, [1.2, 0.3]); light(3.4, 2.75, -5.7, 0xe8c98a, 4, 7, [0.9, 0.25]);
  light(-3.3, 4.4, 14, 0xdfe9f0, 14, 17, [1.6, 1.6]); light(3.3, 4.4, 14, 0xdfe9f0, 14, 17, [1.6, 1.6]); light(0, 2.6, -9.6, 0xe0a058, 5, 10); box(M.hot, 0, 2.7, -9.25, 0.2, 0.2, 0.16, false);
  scene.add(new THREE.HemisphereLight(0x4a5e80, 0x181410, 0.55)); const moon = new THREE.DirectionalLight(0x6f8fc0, 0.28); moon.position.set(-20, 30, -14); scene.add(moon);
  const torch = new THREE.SpotLight(0xfff0d0, 0, 26, 0.46, 0.55, 1.3); torch.castShadow = true; torch.shadow.mapSize.set(512, 512); torch.shadow.camera.near = 0.2; torch.shadow.bias = -0.004; scene.add(torch, torch.target);
  let power = true, flick = 1;
  function setLights() { const k = power ? flick : 0; for (const l of lights) l.intensity = l.userData.I * k; for (const m of glows) m.color.copy(m.userData.base).multiplyScalar(Math.max(k, 0.04)); }

  /* ---- kapılar: yaklaşınca açılır, kilitliyse açılmaz ---- */
  const doors = {};
  function door(n, x, z, w, ry, glass) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; if (glass) { mesh(M.glass, w, 2.4, 0.03, w / 2, 1.25, 0, p); for (const [a, b, c, d] of [[w, 0.1, w / 2, 0.08], [w, 0.1, w / 2, 2.42], [0.08, 2.4, 0.04, 1.25], [0.08, 2.4, w - 0.04, 1.25]]) mesh(M.metal, a, b, 0.06, c, d, 0, p); } else { mesh(M.wood, w, 2.18, 0.06, w / 2, 1.1, 0, p); mesh(M.metal, 0.12, 0.05, 0.16, w - 0.12, 1.05, 0, p); } scene.add(p);
    const cx = x + Math.cos(ry) * w / 2, cz = z - Math.sin(ry) * w / 2, al = Math.abs(Math.cos(ry)) > 0.5; const c = al ? addCol(cx - w / 2, cz - 0.06, cx + w / 2, cz + 0.06) : addCol(cx - 0.06, cz - w / 2, cx + 0.06, cz + w / 2); doors[n] = { p, ry, cx, cz, c, open: 0, want: 0, locked: false }; spot('door_' + n, cx, 1.2, cz); }
  door('front', -0.75, 4, 1.5, 0, true); door('hall', -0.5, -4, 1, 0); door('wc', -0.95, -5.5, 1, Math.PI / 2); door('store', 0.95, -5.5, 1, Math.PI / 2); door('back', -0.5, -9, 1, 0);
  function tickDoors(dt, who) { for (const k in doors) { const d = doors[k], near = !d.locked && who.some(p => Math.hypot(p.x - d.cx, p.z - d.cz) < 1.35) ? 1 : 0; if (near && !d.want && d.open < 0.1) k === 'front' ? SND.bell() : SND.door(); d.want = near; d.open += Math.sign(near - d.open) * Math.min(Math.abs(near - d.open), dt * 3.2); d.p.rotation.y = d.ry + d.open * 1.5 * (k === 'store' ? 1 : -1) * (k === 'hall' || k === 'back' ? -1 : 1); d.c.on = d.open < 0.35; } }

  /* ---- insanlar ---- */
  function headTex(o) { return tex(256, 128, (g) => {
    const X = 64, Y = 66; g.fillStyle = o.mask ? '#a08a62' : o.skin; g.fillRect(0, 0, 256, 128);
    if (o.mask) { for (let i = 0; i < 128; i += 3) { g.fillStyle = `rgba(50,35,15,${0.1 + sr() * 0.22})`; g.fillRect(0, i, 256, 1); g.fillRect(i * 2, 0, 1, 128); } for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(40,14,8,.2)'; g.beginPath(); g.arc(X + (sr() - 0.5) * 60, Y + sr() * 40, 3 + sr() * 9, 0, 7); g.fill(); }
      for (const s of [-1, 1]) { g.fillStyle = '#050302'; g.beginPath(); g.ellipse(X + s * 14, Y - 8, 9, 8 + s * 2, s * 0.2, 0, 7); g.fill(); g.fillStyle = '#e8e2d0'; g.beginPath(); g.arc(X + s * 13, Y - 7, 3.2, 0, 7); g.fill(); g.fillStyle = '#000'; g.fillRect(X + s * 13 - 1, Y - 8, 2, 2); }
      g.strokeStyle = '#1a0a06'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 28, Y + 10); g.quadraticCurveTo(X, Y + 44, X + 28, Y + 8); g.stroke(); g.lineWidth = 2; for (let i = -3; i <= 3; i++) { const y = Y + 26 - i * i * 1.7; g.beginPath(); g.moveTo(X + i * 8, y - 6); g.lineTo(X + i * 8 + 2, y + 6); g.stroke(); } return; }
    g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(X - 24, Y - 14, 18, 10); g.fillRect(X + 6, Y - 14, 18, 10);
    for (const s of [-1, 1]) { g.fillStyle = '#efe9dc'; g.fillRect(X + s * 14 - 5, Y - 9, 10, 5); g.fillStyle = '#20150e'; g.fillRect(X + s * 14 - 2, Y - 9, 4, 5); g.fillStyle = o.hair; g.fillRect(X + s * 14 - 7, Y - 17, 14, 3); }
    g.fillStyle = 'rgba(80,30,10,.35)'; g.fillRect(X - 3, Y - 4, 6, 13); g.fillStyle = '#7d3a30'; g.fillRect(X - 9, Y + 18, 18, 3); if (o.beard) { g.fillStyle = o.hair; g.globalAlpha = 0.85; g.fillRect(X - 22, Y + 12, 44, 4); g.fillRect(X - 26, Y + 24, 52, 24); g.globalAlpha = 1; } }, false); }
  function person(o) {
    const G = new THREE.Group(), mat = c => lam(flat(c, 400, 0.14)), top = mat(o.top), pants = mat(o.pants), skin = o.mask ? mat('#2a2420') : mat(o.skin), hair = mat(o.mask ? '#1b1d1c' : o.hair);
    const part = (geo, m, x, y, z, p = G, sx = 1, sz = 1) => { const a = new THREE.Mesh(geo, m); a.position.set(x, y, z); a.scale.set(sx, 1, sz); a.castShadow = true; p.add(a); return a; };
    part(new THREE.CapsuleGeometry(0.19, 0.42, 3, 10), top, 0, 1.17, 0, G, 1.12, 0.72); part(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), skin, 0, 1.5, 0);
    const head = new THREE.Group(); head.position.set(0, 1.66, 0); G.add(head); const h = part(new THREE.SphereGeometry(0.125, 18, 14), new THREE.MeshLambertMaterial({ map: headTex(o) }), 0, 0, 0, head, 0.92, 1); h.scale.y = 1.25;
    if (o.mask) { const c = part(new THREE.SphereGeometry(0.185, 14, 10, 0, 7, 0, 1.75), hair, 0, 0.01, -0.045, head); c.rotation.x = -0.42; part(new THREE.CylinderGeometry(0.15, 0.24, 0.16, 10), hair, 0, -0.17, -0.03, head); }
    else { const c = part(new THREE.SphereGeometry(0.137, 14, 8, 0, 7, 0, 1.5), hair, 0, 0.035, -0.02, head); c.rotation.x = -0.35; c.scale.y = 1.15; if (o.long) part(new THREE.CapsuleGeometry(0.1, 0.18, 3, 8), hair, 0, -0.1, -0.09, head); if (o.cap) { part(new THREE.CylinderGeometry(0.137, 0.14, 0.1, 12), mat(o.cap), 0, 0.12, 0, head); part(new THREE.BoxGeometry(0.2, 0.02, 0.16), mat(o.cap), 0, 0.08, 0.17, head); } }
    const limb = (m, x, y, len, r, end) => { const p = new THREE.Group(); p.position.set(x, y, 0); G.add(p); part(new THREE.CapsuleGeometry(r, len, 3, 8), m, 0, -len / 2, 0, p); if (end === 'hand') part(new THREE.SphereGeometry(0.05, 8, 6), skin, 0, -len - 0.07, 0, p); else part(new THREE.BoxGeometry(0.11, 0.09, 0.26), M.dark, 0, -len - 0.07, 0.05, p); return p; };
    const arms = [limb(top, -0.27, 1.4, 0.5, 0.055, 'hand'), limb(top, 0.27, 1.4, 0.5, 0.055, 'hand')], legs = [limb(pants, -0.1, 0.88, 0.76, 0.08), limb(pants, 0.1, 0.88, 0.76, 0.08)];
    G.scale.setScalar(o.size || 1); G.visible = false; scene.add(G);
    const P = { G, head, arms, legs, ph: 0, path: null, speed: 1.3, reach: 0,
      at(x, z, ry = 0) { G.position.set(x, 0, z); G.rotation.y = ry; G.visible = true; P.path = null; P.reach = 0; head.rotation.set(0, 0, 0); P.pose(0); return P; }, hide() { G.visible = false; P.path = null; },
      face(p) { G.rotation.y = Math.atan2(p.x - G.position.x, p.z - G.position.z); },
      walk(pts, speed = 1.3) { P.path = pts.slice(); P.speed = speed; return new Promise(r => P.done = r); },
      pose(v) { const s = Math.sin(P.ph) * v; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s * 0.8 - P.reach; arms[1].rotation.x = s * 0.8 - P.reach; arms[0].rotation.z = -0.1; arms[1].rotation.z = 0.1; },
      tick(dt) { if (!P.path) return; let d = dt * P.speed; while (P.path.length && d > 0) { const [x, z] = P.path[0], dx = x - G.position.x, dz = z - G.position.z, l = Math.hypot(dx, dz); if (l > 0.02) G.rotation.y = Math.atan2(dx, dz); if (l <= d) { G.position.x = x; G.position.z = z; d -= l; P.path.shift(); } else { G.position.x += dx / l * d; G.position.z += dz / l * d; d = 0; } } P.ph += dt * P.speed * 4.2; P.pose(Math.min(0.75, 0.25 + P.speed * 0.13)); if (!P.path.length) { P.path = null; P.pose(0); P.done?.(); } } };
    return P;
  }
  const ppl = {
    man: person({ mask: true, top: '#1f2322', pants: '#23262b', size: 1.06 }), hank: person({ skin: '#c4957a', hair: '#8c8478', beard: true, cap: '#3f5a42', top: '#7a3328', pants: '#33425a', size: 1.03 }),
    dale: person({ skin: '#d8b49c', hair: '#3a2a1c', top: '#55604c', pants: '#2c2d31' }), merget: person({ skin: '#dba98c', hair: '#5a2a1a', long: true, top: '#8c2620', pants: '#2b3550', size: 0.94 }),
  };
  const cat = new THREE.Group(); { const f = lam(flat('#17171a')); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.28, 3, 8).rotateX(Math.PI / 2), f); cat.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), f); h.position.set(0, 0.09, 0.23); cat.add(h); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 4), f); e.position.set(s * 0.045, 0.18, 0.22); const y = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), new THREE.MeshBasicMaterial({ color: 0xd8f06a })); y.position.set(s * 0.035, 0.11, 0.305); cat.add(e, y); for (const z of [-0.14, 0.14]) mesh(f, 0.04, 0.2, 0.04, s * 0.06, -0.13, z, cat); } cat.visible = false; cat.scale.setScalar(1.3); scene.add(cat); }

  /* ---- araçlar ---- */
  const glareTex = tex(64, 64, (g) => { const a = g.createRadialGradient(32, 32, 1, 32, 32, 32); a.addColorStop(0, '#fffbe8'); a.addColorStop(0.25, '#b8a878'); a.addColorStop(1, '#000'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); }, false);
  function car(body, truck) { const G = new THREE.Group(), L = truck ? 5.6 : 4.3, wd = 1.85; mesh(body, wd, truck ? 0.75 : 0.6, L, 0, truck ? 0.85 : 0.65, 0, G); const cz = truck ? 0.5 : -0.2, cl = truck ? 1.7 : 2.1; mesh(M.dark, wd - 0.18, 0.62, cl, 0, truck ? 1.5 : 1.22, cz, G); mesh(body, wd - 0.24, 0.08, cl - 0.3, 0, truck ? 1.85 : 1.55, cz, G);
    for (const x of [-0.85, 0.85]) for (const z of [-L * 0.31, L * 0.31]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 12).rotateZ(Math.PI / 2), M.dark); w.position.set(x, 0.36, z); G.add(w); }
    const hl = new THREE.MeshBasicMaterial({ color: 0x33332c }), tl = new THREE.MeshBasicMaterial({ color: 0x300806 }); for (const x of [-0.62, 0.62]) { mesh(hl, 0.36, 0.18, 0.05, x, truck ? 0.9 : 0.68, L / 2 + 0.01, G); mesh(tl, 0.3, 0.14, 0.05, x, truck ? 0.9 : 0.7, -L / 2 - 0.01, G); } const glare = [-0.62, 0.62].map(x => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glareTex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.set(x, truck ? 0.9 : 0.68, L / 2 + 0.12); s.scale.setScalar(1.7); s.visible = false; G.add(s); return s; });
    scene.add(G); G.lit = b => { glare.forEach(s => s.visible = b); hl.color.set(b ? 0xfff6d8 : 0x33332c); tl.color.set(b ? 0xc01810 : 0x300806); }; return G; }
  const mycar = car(M.blue); mycar.position.set(10.6, 0, 3); mycar.rotation.y = 0; addCol(9.6, 0.8, 11.6, 5.2); spot('car', 9.7, 1.1, 3.1);
  const truck = car(M.red, true); truck.visible = false; const truckCol = addCol(0, 0, 0, 0); truckCol.on = false;
  const beam = new THREE.SpotLight(0xfff2d0, 0, 34, 0.5, 0.6, 1.2); scene.add(beam, beam.target);
  flush(); setLights();

  return { scene, cols, spots, doors, tickDoors, lights, torch, beam, ppl, cat, lid: lidP, tarp, keys, stockBox, stains, mirror, pumpPic, truck, truckCol, mycar, M, mesh, cctv,
    get power() { return power; }, set power(v) { power = v; setLights(); }, get flick() { return flick; }, set flick(v) { if (v !== flick) { flick = v; setLights(); } },
    zone(p) { return p.z > 4 || p.z < -9 || Math.abs(p.x) > 6 ? (p.z < -8 ? 'yard' : 'out') : p.z > -4 ? 'shop' : p.x < -0.95 ? 'wc' : p.x > 0.95 ? 'store' : 'hall'; } };
})();
