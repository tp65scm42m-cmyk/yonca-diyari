/* İnsanlar: gerçek anatomili, iskeletli modeller (tools/build_people.py üretir). Yürüme, bakma ve konuşma kodla hesaplanır. */
const People = (() => {
  const V3 = THREE.Vector3, Q = THREE.Quaternion, TW = 0.75, texL = new THREE.TextureLoader();
  const tex = (f, srgb = true) => new Promise((r, j) => texL.load('assets/' + f, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping; r(t); }, undefined, () => j(new Error(f))));
  async function load(name) {
    const [J, B] = await Promise.all([fetch(`assets/${name}.json`).then(r => r.json()), fetch(`assets/${name}.bin`).then(r => r.arrayBuffer())]), n = J.v, g = new THREE.BufferGeometry(); let o = 0;
    const take = (T, k) => { const a = new T(B, o, k); o += a.byteLength; return a; };
    const idx = take(Uint32Array, J.i), pos = Float32Array.from(take(Int16Array, n * 3), v => v * J.s), uv = take(Uint16Array, n * 2), nor = take(Int8Array, n * 3), si = take(Uint8Array, n * 4), sw = take(Uint8Array, n * 4);
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor, v => v / 127), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
    const mats = await Promise.all(J.groups.map(async (q, i) => { g.addGroup(q.start, q.count, i); const [map, nm] = await Promise.all([tex(q.map), q.nrm ? tex(q.nrm, false) : null]);
      const m = new THREE.MeshStandardMaterial({ map, normalMap: nm, roughness: q.r, metalness: 0, side: q.two || q.a ? THREE.DoubleSide : THREE.FrontSide }); if (q.a === 1) m.alphaTest = 0.42; if (q.a === 2) { m.transparent = true; m.depthWrite = false; } m.name = q.n; return m; }));
    const bones = J.bones.map(b => { const k = new THREE.Bone(); k.name = b.n; return k; }), by = {}; J.bones.forEach((b, i) => { by[b.n] = bones[i]; const p = b.p >= 0 ? J.bones[b.p].h : [0, 0, 0]; bones[i].position.set(b.h[0] - p[0], b.h[1] - p[1], b.h[2] - p[2]); if (b.p >= 0) bones[b.p].add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(g, mats); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones)); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
    return { mesh, by, rest: by.root.position.clone() };
  }
  function make(scene, name) {
    const G = new THREE.Group(); G.visible = false; scene.add(G);
    const P = { G, head: new THREE.Object3D(), ph: 0, path: null, speed: 1.3, reach: 0, talk: 0, look: null, t: Math.random() * 9, v: 0,
      at(x, z, ry = 0) { G.position.set(x, 0, z); G.rotation.y = ry; G.visible = true; P.path = null; P.reach = 0; P.look = null; P.head.rotation.set(0, 0, 0); P.pose(0); return P; }, hide() { G.visible = false; P.path = null; },
      face(p) { G.rotation.y = Math.atan2(p.x - G.position.x, p.z - G.position.z); }, walk(pts, speed = 1.3) { P.path = pts.slice(); P.speed = speed; return new Promise(r => P.done = r); }, pose() {},
      tick(dt) { P.t += dt; let v = 0; if (P.path) { let d = dt * P.speed; while (P.path.length && d > 0) { const [x, z] = P.path[0], dx = x - G.position.x, dz = z - G.position.z, l = Math.hypot(dx, dz); if (l > 0.02) { const a = Math.atan2(dx, dz) - G.rotation.y; G.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); } if (l <= d) { G.position.x = x; G.position.z = z; d -= l; P.path.shift(); } else { G.position.x += dx / l * d; G.position.z += dz / l * d; d = 0; } } v = Math.min(1.5, P.speed / 1.35); P.ph += dt * P.speed * 4.4; if (!P.path.length) { P.path = null; P.done?.(); } } P.v += (v - P.v) * Math.min(1, dt * 7); P.pose(P.v); } };
    P.ready = load(name).then(({ mesh, by, rest }) => {
      G.add(mesh); const hr = P.head.rotation.clone(); P.head = by.head; P.head.rotation.copy(hr); const q = new Q(), q2 = new Q(), a = new V3(), b = new V3(), R = {}; for (const s of 'LR') R[s] = { u: by['lowerarm01.' + s].position.clone().normalize(), f: by['wrist.' + s].position.clone().normalize() };
      const arm = (s, swing, out, elbow, inn = 0) => { const k = s === 'L' ? 1 : -1, U = by['upperarm01.' + s], L = by['lowerarm01.' + s]; a.set(k * Math.sin(out), -Math.cos(out) * Math.cos(swing), Math.cos(out) * Math.sin(swing)).normalize(); q.setFromUnitVectors(R[s].u, a); U.quaternion.copy(q); b.copy(R[s].f).applyQuaternion(q); a.set(-k * inn, -Math.cos(swing + elbow), Math.sin(swing + elbow)).normalize(); q2.setFromUnitVectors(b, a); L.quaternion.copy(q).invert().multiply(q2).multiply(q); };
      P.pose = v => { const s = Math.sin(P.ph), c = Math.cos(P.ph), br = Math.sin(P.t * 1.7), sw = Math.sin(P.t * 0.55), r = P.reach;
        for (const [n, k] of [['L', 1], ['R', -1]]) { const hip = -0.44 * v * s * k, sp = Math.max(0, c * k); by['upperleg01.' + n].rotation.x = hip - 0.12 * v * sp; by['lowerleg01.' + n].rotation.x = v * (0.12 + 0.85 * Math.pow(sp, 1.4)); by['foot.' + n].rotation.x = v * (-0.1 + 0.25 * Math.max(0, s * -k)); if (r) arm(n, r * (1 + 0.05 * Math.sin(P.t * 9 + k)), 0.3, Math.max(0, 0.75 - Math.abs(r - 1.3) * 0.5), 0.12); else arm(n, -0.42 * v * s * k + 0.03 + br * 0.008, 0.13, 0.16 + 0.3 * v * Math.max(0, -s * k) + 0.12 * v); if (r) by['wrist.' + n].rotation.set(-0.7, 0, 0); else by['wrist.' + n].quaternion.setFromAxisAngle(R[n].f, k * TW); by['upperleg01.' + n].rotation.z = -0.075 * k; by['foot.' + n].rotation.z = 0.06 * k; }
        by.root.position.y = rest.y - v * 0.018 + v * 0.022 * Math.cos(P.ph * 2); by.root.position.x = v * 0.02 * c + 0.006 * sw * (1 - v); by.root.rotation.set(0.05 * v, 0.07 * v * s, 0); by.spine03.rotation.set(0.012 * br + r * 0.08, -0.12 * v * s, 0.012 * sw); by.spine01.rotation.x = 0.01 * br;
        by.neck01.rotation.set(0, 0, 0); if (P.look) { by.neck01.getWorldPosition(a); const y = Math.atan2(P.look.x - a.x, P.look.z - a.z) - G.rotation.y; by.neck01.rotation.y = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(y), Math.cos(y)))) * 0.85; }
        by.jaw.rotation.x = P.talk ? 0.07 + 0.07 * Math.sin(P.t * 13) * Math.sin(P.t * 5.3) : 0; };
      P.mats = mesh.material; P.pose(0); });
    return P;
  }
  return { make };
})();
