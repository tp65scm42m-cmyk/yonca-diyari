/* Oyun: kontroller, görevler, rastgele korkutmalar, kovalamaca, görüntü. */
(() => {
  const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a, b) => Math.min(b, Math.max(a, v)), pick = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a);
  const { spots, doors, ppl } = W, touch = matchMedia('(pointer:coarse)').matches;

  /* ---- görüntü: sahne -> yarım boy (temas gölgesi + parlama) -> bulanıklaştırma -> film ---- */
  const cv = $('view'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setPixelRatio(1);
  const cam = new THREE.PerspectiveCamera(68, 1, 0.06, 90); cam.rotation.order = 'YXZ'; const camC = new THREE.PerspectiveCamera(70, 1, 0.06, 90);
  const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, RT = new THREE.WebGLRenderTarget(4, 4, { ...hf, samples: touch ? 2 : 4 }), HA = new THREE.WebGLRenderTarget(4, 4, { ...hf, depthBuffer: false }), HB = HA.clone(); RT.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', V2 = THREE.Vector2, pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: vs, fragmentShader: 'precision highp float;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' + fragmentShader });
  const pre = pass({ m: { value: RT.texture }, z: { value: RT.depthTexture }, asp: { value: 1 }, f: { value: 1 } }, `uniform sampler2D m,z;uniform float asp,f;
      float L(vec2 p){float d=texture2D(z,p).r*2.-1.;return 2.*.06*90./(90.06-d*89.94);}
      void main(){float d=L(u),o=0.,a=h(gl_FragCoord.xy)*6.283,r=min(.16,.3*f/d);
        if(d<30.)for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;a+=2.4;vec2 q=vec2(cos(a)/asp,sin(a))*r*k;float e=d-L(u+q),g=d-L(u-q);float w=.02+.012*d;o+=smoothstep(w,w*4.,e+g)*smoothstep(1.1,.25,max(e,g));}
        vec3 c=texture2D(m,u).rgb;float b=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(.9,2.4,b),vec3(6.)),1.-o/12.);}`);
  const blur = pass({ m: { value: null }, d: { value: new V2() } }, `uniform sampler2D m;uniform vec2 d;void main(){vec3 c=vec3(0.);float a=0.,w=0.,v=0.;for(int i=-6;i<=6;i++){float x=float(i),g=exp(-x*x*.07);c+=texture2D(m,u+d*x*2.6).rgb*g;w+=g;g=exp(-x*x*.16);a+=texture2D(m,u+d*x*.8).a*g;v+=g;}gl_FragColor=vec4(c/w,a/v);}`);
  const post = pass({ m: { value: RT.texture }, b: { value: HA.texture }, t: { value: 0 }, fear: { value: 0 }, tv: { value: 0 }, res: { value: new V2(1, 1) } }, `uniform sampler2D m,b;uniform float t,fear,tv;uniform vec2 res;
      vec3 A(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 p=u,q=u-.5;float row=floor(p.y*res.y*.5);p.x+=(h(vec2(row,floor(t*24.)))-.5)*(fear*.007+tv*.004);p.x+=smoothstep(.02,0.,abs(fract(p.y+t*.07)-.5))*(tv*.012+fear*.004);
        vec2 a=q*dot(q,q)*(.006+fear*.03);vec3 c=vec3(texture2D(m,p+a).r,texture2D(m,p).g,texture2D(m,p-a).b);vec4 g=texture2D(b,p);c*=mix(1.,g.a,.85);c+=g.rgb*.32;
        c=pow(A(c*1.15),vec3(1./2.2));float l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,.86);c=mix(c,c*vec3(.92,1.,1.08),1.-l);c+=vec3(-.004,0.,.006);
        if(tv>.5)c=vec3(.55,.95,.68)*(l*1.3+.03);c+=(h(u*res+fract(t)*91.)-.5)*(.035+.03*(1.-l)+tv*.1+fear*.06);c*=1.-tv*.07*(1.-sin(u.y*res.y*1.57));c*=1.-dot(q,q)*(.95+fear*.8);gl_FragColor=vec4(c,1.);}`);
  const pScene = new THREE.Scene(), pCam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); quad.frustumCulled = false; pScene.add(quad); let quality = touch ? 0.85 : 1;
  function size() { const a = innerWidth / innerHeight, h = Math.min(Math.round(innerHeight * Math.min(2, devicePixelRatio)), a > 1 ? 800 : 1250) * quality | 0, w = Math.round(h * a); R.setSize(w, h, false); RT.setSize(w, h); HA.setSize(w >> 1, h >> 1); HB.setSize(w >> 1, h >> 1); post.uniforms.res.value.set(w, h); pre.uniforms.asp.value = cam.aspect = camC.aspect = a; cam.fov = a > 1 ? 68 : 84; camC.fov = a > 1 ? 70 : 95; pre.uniforms.f.value = 0.5 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); camC.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  const face = new THREE.PointLight(0xffe8c8, 0, 5, 1.4); W.scene.add(face);
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.36), W.M.card), bag = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), W.M.dark), cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.14, 10), W.M.white);
  W.scene.add(cam); for (const [m, x, y, z] of [[box, 0, -0.42, -0.75], [bag, 0.34, -0.42, -0.7], [cup, 0.24, -0.2, -0.5]]) { m.position.set(x, y, z); m.visible = false; cam.add(m); }
  const dash = new THREE.Group(); W.mesh(W.M.dark, 1.7, 0.2, 0.3, 0, 0.98, 0.85, dash); W.mesh(W.M.dark, 0.07, 0.75, 0.07, -0.84, 1.35, 0.75, dash); W.mesh(W.M.dark, 0.07, 0.75, 0.07, 0.84, 1.35, 0.75, dash); W.mesh(W.M.dark, 1.7, 0.07, 0.1, 0, 1.68, 0.7, dash); const whl = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 6, 18), W.M.metal); whl.position.set(0.38, 1.08, 0.62); whl.rotation.x = -0.4; dash.add(whl); dash.visible = false; W.mycar.add(dash);

  /* ---- durum ---- */
  const pl = { x: 8.2, z: 8, yaw: 0.9, pit: 0, bob: 0 }; let S = {}, playing = false, paused = true, time = 0, lock = 0, calm = 0, torchOn = false, aim = null, shake = 0, fear = 0, clock = 23 * 60, clockTo = clock, inCar = false, tv = -1, talking = false, spd = 0;
  const waits = [], msgs = []; let sens = +(STORE.getItem('merget.sens') ?? 1), task = null;
  const wait = s => new Promise(r => waits.push({ s, r })), until = f => new Promise(r => waits.push({ f, r }));
  const save = () => { try { STORE.setItem('merget.save', JSON.stringify(S)); } catch { /* gizli sekme */ } }, load = () => { try { return JSON.parse(STORE.getItem('merget.save')); } catch { return null; } };
  const setTask = p => { task = p; $('task').textContent = p ? t(p) : ''; };
  let toastN = 0; function msg(who, p) { msgs.push([who, p]); SND.msg(); const e = $('toast'), n = ++toastN; e.innerHTML = '<b></b><span></span>'; e.firstChild.textContent = t(who); e.lastChild.textContent = t(p); e.hidden = false; wait(7).then(() => { if (n === toastN) e.hidden = true; }); }

  /* ---- konuşma ---- */
  const K = $('talk'); let adv = null, sub = 0;
  function think(list) { if (!Array.isArray(list[0])) list = [list]; const n = ++sub; return (async () => { for (const p of list) { if (n !== sub || talking) return; K.className = 'sub'; K.hidden = false; K.children[0].textContent = ''; K.children[1].textContent = t(p); K.children[2].innerHTML = ''; await wait(1.8 + t(p).length * 0.05); } if (n === sub && !talking) K.hidden = true; })(); }
  async function talk(lines, opts, npc) {
    talking = true; sub++; lock++; stopMove(); if (npc) { aim = npc.head.getWorldPosition(V()); aim.y += 0.08; npc.face(pl); }
    for (const [who, en, tr] of lines) { if (npc) npc.talk = who !== 'me'; K.className = ''; K.hidden = false; K.children[0].textContent = t(T[who]); K.children[1].textContent = t([en, tr]); K.children[2].innerHTML = ''; await new Promise(r => { const t0 = performance.now(); adv = () => { if (performance.now() - t0 > 250) { adv = null; SND.click(); r(); } }; }); }
    if (npc) npc.talk = 0; let res = 0;
    if (opts) { K.hidden = false; if (document.pointerLockElement) { expectUnlock = true; document.exitPointerLock(); } res = await new Promise(r => opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = `${i + 1}. ${t(o)}`; b.onclick = e => { e.stopPropagation(); choose = null; grab(); r(i); }; choose = n => K.children[2].children[n]?.click(); K.children[2].append(b); })); }
    K.hidden = true; talking = false; lock--; aim = null; return res;
  }
  let choose = null, expectUnlock = false; K.onclick = () => adv?.();

  /* ---- etkileşim ---- */
  let active = [], cur = null, holding = false, prog = 0;
  function use(list) { return new Promise(r => { if (!Array.isArray(list)) list = [list]; active = list; for (const a of list) { a.p = a.p || spots[a.at]; a.res = () => { active = []; cur = null; prog = 0; holding = false; r(a); }; } }); }
  const U = (at, label, hold = 0.35, o = {}) => use({ at, label, hold, ...o });
  async function useAll(ats, label, hold, fn, ok) { const left = ats.slice(); while (left.length) { const a = await use(left.map(at => ({ at, label, hold, ok }))); left.splice(left.indexOf(a.at), 1); fn(a.at, ats.length - left.length); } }
  const tmp = V(), dir = V(), area = p => W.zone(p).replace('yard', 'out'), reachable = a => /^door_/.test(a.at || '') || inCar || area(a.p) === area(pl); // duvarın arkasından alınmasın
  function tickUse(dt) {
    cur = null; let best = 0.78, near = null, nd = 9; cam.getWorldDirection(dir);
    if (!lock) for (const a of active) { if (a.ok && !a.ok() || !reachable(a)) continue; tmp.copy(a.p).sub(cam.position); const d = tmp.length(), c = tmp.normalize().dot(dir); if (d < nd && c > 0.3) { nd = d; near = a; } if (d < (a.reach || 2.35) && c > best) { best = c; cur = a; } }
    const A = $('act'), D = $('dot'); near = cur || near;
    if (near) { tmp.copy(near.p).project(cam); D.hidden = false; D.style.transform = `translate(${(tmp.x + 1) / 2 * innerWidth}px,${(1 - tmp.y) / 2 * innerHeight}px)`; D.style.opacity = cur ? 1 : 0.4; } else D.hidden = true;
    A.hidden = !cur; if (!cur) { prog = 0; if (!lock) return; }
    if (cur) { const s = (touch ? '' : 'E · ') + t(cur.label); if (A.children[1].textContent !== s) A.children[1].textContent = s; if (holding) { prog += dt; cur.tick?.(dt); if (prog >= cur.hold) cur.res(); } else if (!cur.keep) prog = 0; }
    A.firstChild.style.transform = `scaleX(${cur ? cl(prog / cur.hold, 0, 1) : 0})`;
  }

  /* ---- hareket ---- */
  const key = {}, joy = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, lookP = { id: null, x: 0, y: 0 };
  function stopMove() { for (const k in key) key[k] = false; joy.id = null; joy.x = joy.y = 0; $('stick').hidden = true; holding = false; }
  const grab = () => { if (!touch && playing && !paused) try { cv.requestPointerLock()?.catch?.(() => {}); } catch { /* yok */ } };
  function look(dx, dy, k) { if (lock || aim) return; pl.yaw -= dx * k * sens; pl.pit = cl(pl.pit - dy * k * sens, -1.35, 1.2); }
  cv.addEventListener('pointerdown', e => { if (!playing || paused) return; if (e.pointerType === 'mouse') { if (document.pointerLockElement) { if (talking) adv?.(); else holding = true; } else { grab(); lookP.id = e.pointerId; lookP.x = e.clientX; lookP.y = e.clientY; } return; }
    if (e.clientX < innerWidth * 0.45 && joy.id === null) { Object.assign(joy, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); const s = $('stick'); s.hidden = false; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; s.firstChild.style.transform = ''; } else if (lookP.id === null) Object.assign(lookP, { id: e.pointerId, x: e.clientX, y: e.clientY }); });
  addEventListener('pointermove', e => { if (!playing || paused) return; if (document.pointerLockElement) return look(e.movementX, e.movementY, 0.0022);
    if (e.pointerId === joy.id) { let x = e.clientX - joy.ox, y = e.clientY - joy.oy; const l = Math.hypot(x, y), m = 52; if (l > m) { x *= m / l; y *= m / l; } joy.x = x / m; joy.y = y / m; $('stick').firstChild.style.transform = `translate(${x}px,${y}px)`; }
    else if (e.pointerId === lookP.id) { look(e.clientX - lookP.x, e.clientY - lookP.y, 0.0058); lookP.x = e.clientX; lookP.y = e.clientY; } });
  const up = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('stick').hidden = true; } if (e.pointerId === lookP.id) lookP.id = null; if (e.pointerType === 'mouse' || e.target === $('act')) holding = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  $('act').addEventListener('pointerdown', e => { e.preventDefault(); $('act').setPointerCapture(e.pointerId); holding = true; });
  addEventListener('contextmenu', e => e.preventDefault()); addEventListener('blur', stopMove);
  addEventListener('keydown', e => { if (!playing || e.repeat) return; if (paused) { if (e.code === 'KeyT' || e.code === 'Escape') resume(); return; } if (choose && /^Digit[1-9]$/.test(e.code)) return choose(+e.code[5] - 1); if (talking) { if (/Key[EF]|Space|Enter/.test(e.code) && e.target.tagName !== 'BUTTON') { e.preventDefault(); adv?.(); } return; }
    if (tv >= 0) { if (e.code === 'KeyA' || e.code === 'ArrowLeft') $('cPrev').click(); if (e.code === 'KeyD' || e.code === 'ArrowRight') $('cNext').click(); if (e.code === 'KeyE') $('cOut').click(); return; }
    key[e.code] = true; if (/Arrow|Space|Tab/.test(e.code)) e.preventDefault(); if (e.code === 'KeyE') holding = true; if (e.code === 'KeyF') $('bLight').click(); if (e.code === 'KeyT') phone(); if (e.code === 'Escape' || e.code === 'KeyP') pause(); });
  addEventListener('keyup', e => { key[e.code] = false; if (e.code === 'KeyE') holding = false; });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) return; holding = false; if (expectUnlock) { expectUnlock = false; return; } if (playing && !paused) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing && !paused) pause(); });
  $('bLight').onclick = () => { torchOn = !torchOn; SND.click(); }; $('bPhone').onclick = phone; $('bPause').onclick = () => pause();

  function push(p, r) { for (let k = 0; k < 2; k++) for (const c of W.cols) { if (!c.on) continue; const nx = cl(p.x, c.x1, c.x2), nz = cl(p.z, c.z1, c.z2), dx = p.x - nx, dz = p.z - nz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-4) { p.x = nx + dx / d * r; p.z = nz + dz / d * r; } else { const a = [p.x - c.x1, c.x2 - p.x, p.z - c.z1, c.z2 - p.z], i = a.indexOf(Math.min(...a)); if (i === 0) p.x = c.x1 - r; else if (i === 1) p.x = c.x2 + r; else if (i === 2) p.z = c.z1 - r; else p.z = c.z2 + r; } } }
  function tickMove(dt) {
    let f = 0, s = 0, run = false; if (!lock && !inCar) { f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - joy.y; s = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0) + joy.x; run = key.ShiftLeft || key.ShiftRight || Math.hypot(joy.x, joy.y) > 0.96; }
    const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } spd += ((l > 0.1 ? (run ? 4.4 : 2.6) * Math.min(1, l) : 0) - spd) * Math.min(1, dt * 12);
    if (l > 0.1) { const c = Math.cos(pl.yaw), n = Math.sin(pl.yaw); const st = spd * dt / Math.max(0.01, Math.min(1, l)); pl.x += (-n * f + c * s) * st; pl.z += (-c * f - n * s) * st; push(pl, 0.27); for (const k in ppl) { const P = ppl[k]; if (k === 'merget' || k === 'man' || !P.G.visible) continue; const dx = pl.x - P.G.position.x, dz = pl.z - P.G.position.z, d = Math.hypot(dx, dz); if (d < 0.55 && d > 0.01) { pl.x += dx / d * (0.55 - d); pl.z += dz / d * (0.55 - d); } } pl.x = cl(pl.x, -20, 20); pl.z = cl(pl.z, -18, 25);
      const b = pl.bob; pl.bob += spd * dt * 2.1; if (Math.floor(b / Math.PI) !== Math.floor(pl.bob / Math.PI)) SND.step(/out|yard/.test(W.zone(pl))); }
    if (aim) { const dx = aim.x - cam.position.x, dy = aim.y - cam.position.y, dz = aim.z - cam.position.z, y = Math.atan2(-dx, -dz), p = Math.atan2(dy, Math.hypot(dx, dz)), k = Math.min(1, dt * (aim.fast ? 22 : 6)); pl.yaw += Math.atan2(Math.sin(y - pl.yaw), Math.cos(y - pl.yaw)) * k; pl.pit += (p - pl.pit) * k; }
    cam.position.set(pl.x + (Math.random() - 0.5) * shake, (inCar ? 1.36 : 1.6) + Math.sin(pl.bob * 2) * 0.022 * Math.min(1, spd / 2) + (Math.random() - 0.5) * shake, pl.z + (Math.random() - 0.5) * shake); cam.rotation.set(pl.pit, pl.yaw, Math.sin(pl.bob) * 0.004 * Math.min(1, spd) + (Math.random() - 0.5) * shake * 0.6); cam.updateMatrixWorld(); shake *= Math.exp(-dt * 3.5);
  }

  /* ---- korkutma yönetmeni: gecede tam 5 tane; zamanı, yeri ve türü her oyunda rastgele ---- */
  const man = ppl.man; let armed = 1e9, scaring = false, sinceScare = 99, anim = null, tries = 0;
  const clear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.12); for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (W.cols.some(c => c.on && x > c.x1 - 0.12 && x < c.x2 + 0.12 && z > c.z1 - 0.12 && z < c.z2 + 0.12)) return false; } return true; };
  function dirFree(d, from) { let best = null, bs = 9; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = pl.x - Math.sin(a) * d, z = pl.z - Math.cos(a) * d, k = Math.abs(Math.atan2(Math.sin(a - from), Math.cos(a - from))); if (k < bs && clear(pl.x, pl.z, x, z)) { bs = k; best = [x, z]; } } return best; }
  const headAim = (o, y = 1.71) => { const a = V(o.x, y, o.z); a.fast = true; return a; };
  const lunge = (P, dist, s, y = 1.71) => { anim = () => { const G = P.G || P, dx = pl.x - G.position.x, dz = pl.z - G.position.z, d = Math.hypot(dx, dz), m = Math.min(s * step, Math.max(0, d - dist)); G.position.x += dx / d * m; G.position.z += dz / d * m; if (P.face) { P.face(pl); P.ph += step * 16; if (P.reach < 1.5) P.reach += step * 5; P.pose(d > dist + 0.05 ? 0.9 : 0); } aim = headAim(G.position, y); }; };
  const close = (x, z) => { man.at(x, z); man.face(pl); man.reach = 1.35; man.pose(0); aim = headAim(man.G.position); anim = () => { man.head.rotation.z = Math.sin(time * 38) * 0.14; shake = Math.max(shake, 0.02); }; };
  const SC = {
    behind: { ok: () => true, go() { const p = dirFree(0.72, pl.yaw + Math.PI) || [pl.x + Math.sin(pl.yaw) * 0.6, pl.z + Math.cos(pl.yaw) * 0.6]; close(...p); } },
    window: { ok: z => z === 'shop' && pl.z > 0.4 && Math.abs(pl.x) > 0.9, go() { const s = pl.x < 0 ? -1 : 1; man.at(s * cl(Math.abs(pl.x), 1.4, 5), 4.13); man.face(pl); man.reach = 2.4; man.pose(0); aim = headAim(man.G.position); face.intensity = 4; SND.thud(1); wait(0.45).then(() => SND.thud(1)); } },
    shelf: { ok: z => z === 'shop' && pl.x < -0.8 && pl.x > -4.6 && Math.abs(pl.z) < 3, go() { const sz = pl.z > 0 ? 1.2 : -1.2, s = Math.sign(sz - pl.z) || 1; man.at(pl.x, sz + s * 0.5); man.face(pl); const y0 = -1.1; man.G.position.y = y0; aim = headAim(man.G.position); let u = 0; anim = () => { u = Math.min(1, u + step * 7); man.G.position.y = y0 * (1 - u); man.head.rotation.z = Math.sin(time * 30) * 0.1; }; } },
    counter: { ok: z => z === 'shop' && pl.x > 2 && Math.abs(pl.z - 1.2) < 1.9, go() { const s = pl.z < 1.2 ? 1 : -1; man.at(cl(pl.x, 2.6, 5.1), 1.2 + s * 0.5); man.face(pl); man.reach = 1.3; man.pose(0); let u = 0; aim = headAim(man.G.position); anim = () => { u = Math.min(1, u + step * 7); man.G.position.y = -1.2 * (1 - u); }; } },
    stall: { ok: z => z === 'wc' && pl.z > -7.4, go() { man.at(-3.65, -7.7); man.face(pl); lunge(man, 0.66, 8); } },
    corner: { ok: z => /store|hall|wc/.test(z) && !!dirFree(2.2, pl.yaw), go() { const p = dirFree(2.2, pl.yaw); man.at(...p); man.face(pl); lunge(man, 0.64, 7); } },
    rush: { ok: z => /out|yard/.test(z) && !!dirFree(9, pl.yaw), go() { const p = dirFree(9, pl.yaw); man.at(...p); man.face(pl); lunge(man, 0.66, 11); }, t: 1.7 },
    cat: { ok: z => /out|yard/.test(z), go() { const p = dirFree(2.6, pl.yaw + 0.5) || [pl.x + 1, pl.z]; face.intensity = 0.35; W.cat.visible = true; W.cat.position.set(p[0], 0.4, p[1]); let u = 0; anim = () => { u += step * 2.6; const c = W.cat, dx = pl.x - c.position.x, dz = pl.z - c.position.z, d = Math.hypot(dx, dz); c.rotation.y = Math.atan2(dx, dz); const m = Math.min(step * 6, Math.max(0, d - 0.8)); c.position.x += dx / d * m; c.position.z += dz / d * m; c.position.y = 0.4 + Math.min(1, u) * 1.0; aim = headAim(c.position, c.position.y + 0.1); }; SND.tone(900, 0.4, 0.7, 'sawtooth', 420); SND.tone(1240, 0.25, 0.6, 'square', 600); } },
    horn: { ok: () => pl.z > 5.5 && pl.z < 20 && Math.abs(pl.x) < 13 && !W.truck.visible, go() { const T0 = W.truck; T0.visible = true; T0.lit(true); T0.position.set(pl.x, 0, 33); T0.rotation.y = Math.PI; SND.horn(); W.beam.intensity = 90; anim = () => { T0.position.z = Math.max(pl.z + 5.6, T0.position.z - step * 26); W.beam.position.set(pl.x, 1.1, T0.position.z - 3); W.beam.target.position.set(pl.x, 1.4, pl.z); aim = headAim(T0.position, 1.2); }; }, t: 1.5 },
    blackout: { ok: z => W.power && /shop|hall|store|wc/.test(z), async pre() { SND.power(false); W.power = false; torchOn = false; await wait(rnd(1.1, 2.6)); }, go() { W.power = true; const p = dirFree(0.8, pl.yaw) || [pl.x, pl.z]; close(...p); } },
  };
  async function scare() {
    const z = W.zone(pl), un = Object.keys(SC).filter(k => !S.used.includes(k) && SC[k].ok(z)), sp = un.filter(k => k !== 'behind');
    if (!un.length && tries++ < 6) { armed = 1.5; return; } // aynı korkutma tekrar etmesin: yer değişmesini bekle
    scaring = true; tries = 0; let k = sp.length && Math.random() < 0.85 ? pick(sp) : pick(un.length ? un : Object.keys(SC).filter(k => SC[k].ok(z) && k !== S.used.at(-1)).concat(S.used.at(-1) === 'behind' ? [] : ['behind']));
    const quiet = Math.random() < 0.55; if (quiet) { SND.ambient(0, 0.25); await wait(rnd(1.3, 3.4)); } // bazen önce sessizlik, bazen hiç uyarı yok
    if (lock || calm) { scaring = false; armed = 3; SND.ambient(1); return; }
    if (SC[k].pre) await SC[k].pre(); if (!SC[k].ok(W.zone(pl)) && k !== 'blackout') k = 'behind';
    armed = 1e9; S.used.push(k); S.pending--; S.fired++; sinceScare = 0; if (!talking) { sub++; K.hidden = true; } save(); lock++; stopMove(); fear = 1; shake = 0.09; SND.sting(); face.intensity = 0.85; SC[k].go();
    await wait(SC[k].t || 1.15); $('black').style.transition = 'none'; $('black').style.opacity = 1; SND.ambient(0, 0.05); anim = null; aim = null; man.hide(); W.cat.visible = false; if (k === 'horn') { W.truck.visible = false; W.beam.intensity = 0; } face.intensity = 0;
    await wait(0.7); $('black').style.transition = ''; $('black').style.opacity = 0; pl.pit *= 0.2; lock--; SND.ambient(1, 2); scaring = false; if (S.pending) armed = rnd(16, 34); await wait(0.9); if (!talking && K.hidden) think(pick(T.react));
  }
  function plan() { const a = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; while (a.length > 5) a.splice(Math.random() * a.length | 0, 1); return a; }
  async function flush() { while (S.pending > 0 || scaring) { if (!scaring) armed = Math.min(armed, 0.4); await wait(0.3); } }

  /* ---- görevler ---- */
  const inShop = () => W.zone(pl) === 'shop', inside = () => /shop|hall|store|wc/.test(W.zone(pl));
  async function drive(x0, z0, x1, z1, s, off) { const G = W.truck; G.visible = true; G.lit(true); G.position.set(x0, 0, z0); G.rotation.y = Math.atan2(x1 - x0, z1 - z0); W.beam.intensity = 60; SND.engine(4); await new Promise(r => { driving = () => { const dx = x1 - G.position.x, dz = z1 - G.position.z, d = Math.hypot(dx, dz), m = Math.min(d, Math.max(1.2, Math.min(s, d * 1.1)) * step); if (d < 0.05) { driving = null; r(); return; } G.position.x += dx / d * m; G.position.z += dz / d * m; const f = V(Math.sin(G.rotation.y), 0, Math.cos(G.rotation.y)); W.beam.position.copy(G.position).addScaledVector(f, 2.9).setY(1); W.beam.target.position.copy(G.position).addScaledVector(f, 14).setY(0.4); }; }); W.beam.intensity = 0; if (off) { G.visible = false; G.lit(false); } }
  let driving = null;
  const npcSpot = P => P.head.getWorldPosition(V()).setY(1.4);
  const steps = [
    { h: 1382, async run() { await think(T.intro); setTask(T.t0); await U('punch', T.punch, 0.6); SND.click(); SND.tone(700, 0.2, 0.2, 'square'); await wait(1); msg(T.ruth, T.m0); } },
    { h: 1400, async run() { setTask(T.t1a); W.stockBox.visible = true; await U('box', T.box, 0.5); SND.rustle(); W.stockBox.visible = false; box.visible = true; think(T.s1); const L = n => setTask(T.t1b.map(s => `${s} ${n}/3`)); L(0); await useAll(['sh1', 'sh2', 'sh3'], T.stock, 1.3, (a, n) => { SND.rustle(); L(n); }); box.visible = false; } },
    { h: 1435, async run() { calm++; setTask(null); await wait(2); const H = ppl.hank; await drive(44, 20, 2, 20, 11); W.truck.lit(false); Object.assign(W.truckCol, { x1: -0.9, x2: 4.9, z1: 19, z2: 21, on: true }); setTask(T.t2); H.at(1, 18.4); await H.walk([[0, 11], [0, 4.6], [0, 2.8], [2, 2.3], [3.7, 2.05]]); H.G.rotation.y = Math.PI;
      await use({ p: npcSpot(H), label: T.talk, hold: 0.1, reach: 2.8 }); await talk(T.h1, null, H); H.G.rotation.y = Math.PI; setTask(T.t2b); await U('coffee', T.brew, 2.2, { tick: () => { if (Math.random() < 0.05) SND.pour(); } }); cup.visible = true; setTask(T.t2c); await use({ p: npcSpot(H), label: T.give, hold: 0.1, reach: 2.8 }); cup.visible = false; await talk(T.h2, null, H); setTask(null);
      await H.walk([[2, 2.4], [0, 2.8], [0, 4.6], [0, 11], [1, 18.4]], 1.7); H.hide(); W.truckCol.on = false; drive(2, 20, -48, 20, 12, true); calm--; await wait(3); } },
    { h: 25 * 60, async run() { setTask(T.t3); W.stains.forEach(s => s.visible = true); await useAll([0, 1, 2].map(i => 'stain' + i), T.mop, 1.6, a => { W.stains[+a.slice(-1)].visible = false; SND.rustle(); }); setTask(T.t3b); await U('mirror', T.wipe, 1.6); W.mirror[0].visible = false; W.mirror[1].visible = true; SND.tone(220, 0.12, 2, 'sine', 110); await think(T.s3); } },
    { h: 25 * 60 + 32, async run() { setTask(T.t4a); await U('trash', T.bag); SND.rustle(); bag.visible = true; setTask(T.t4b); await U('dump', T.dump, 0.6); bag.visible = false; open(1); SND.thud(0.5); await wait(0.8); open(0); SND.thud(0.7); await think(T.s4); } },
    { h: 26 * 60, async run() { setTask(T.t4c); calm++; await until(() => !scaring); const D = ppl.dale; if (!inShop()) await until(() => W.zone(pl) === 'hall' || pl.z > 4.6 && Math.abs(pl.x) < 6 || inShop()); D.at(3.7, 2.05, Math.PI); SND.bell(); await until(inShop); setTask(T.t5); await use({ p: npcSpot(D), label: T.talk, hold: 0.1, reach: 2.8 });
      const no = await talk(T.d1, [T.cYes, T.cNo], D); S.dale = !no; await talk(no ? T.dNo : T.dYes, null, D); setTask(null); if (no) await D.walk([[2, 2.4], [0, 2.8], [0, 5.5], [-8, 9], [-19, 12]], 1.8); else await D.walk([[1.8, 2.3], [0.9, 0], [0, -3.2], [0, -5.6], [2.2, -6]], 1.4); D.hide(); calm--; await think(T.s5); } },
    { h: 26 * 60 + 25, async run() { msg(T.ruth, T.m6); setTask(T.t6); await U('pump', T.reset, 1.4); SND.tone(500, 0.2, 0.3, 'square', 900); W.pumpPic.visible = true; await wait(0.6); setTask(T.t6b); await use({ p: W.pumpPic.position, label: T.pic, hold: 0.3 }); W.pumpPic.visible = false; SND.rustle(); await think(T.s6); msg(T.ruth, T.m6b); } },
    { h: 27 * 60, async run() { setTask(T.t7); for (;;) { await U('cctv', T.watch, 0.3); await until(() => !scaring); if (await cameras()) break; } } },
    { h: 27 * 60 + 18, async run() { W.power = false; SND.power(false); torchOn = true; setTask(T.t8); await U('breaker', T.breaker, 2); W.power = true; SND.power(true); await think(T.s8); } },
    { h: 27 * 60 + 40, async run() { msg(T.ruth, T.m9a); await wait(4); msg(T.ruth, T.m9b); setTask(T.t9); await useAll(['door_front', 'door_back'], T.lock, 1, a => { doors[a.slice(5)].locked = true; SND.click(); SND.thud(0.3); }, inside); S.locked = true; setTask(T.t9b); await U('wphone', T.call, 0.4); await until(() => !scaring); S.call = !(await talk([], [T.c911, T.cRuth])); await talk(S.call ? T.r911 : T.rRuth); SND.thud(1); SND.rustle(); shake = 0.02; await think(T.s9); } },
    { h: 28 * 60, async run() { setTask(T.t10); await U('tarp', T.tarp, 1); SND.rustle(); W.tarp.visible = W.tarp.col.on = false; setTask(T.t10b); await until(() => pl.z < -7.6 && W.zone(pl) === 'store'); think(T.s10); setTask(T.keys); await U('keys', T.keys, 0.5); W.keys.visible = false; SND.tone(2400, 0.1, 0.2); await flush(); } },
    { h: 28 * 60 + 9, async run() { while (!(await escape())); } },
  ];
  const open = v => { lidTo = v * 1.3; }; let lidTo = 0;

  /* ---- kameralar ---- */
  const CV = [[5.6, 2.8, -3.5, 0.6, 0.9, 2.6], [0, 4.4, 5, 0, 0.6, 11.5], [1.5, 2.9, -9.4, -2.6, 0.3, -15], [5.2, 2.8, -4.5, 1.6, 0.6, -6.8], [2.3, 2.2, 0.6, 0, 1.45, 4.6]];
  let tvEnd = null, seen = new Set();
  function setCam(i) { tv = i === 4 ? 0 : (i + 4) % 4; const c = CV[i === 4 ? 4 : tv]; camC.position.set(c[0], c[1], c[2]); camC.lookAt(c[3], c[4], c[5]); $('cctv').firstChild.textContent = `CAM ${tv + 1} · ${t(T.cams[tv])}`; SND.hiss(0.1, 0.15, 3000, 'highpass'); seen.add(tv); fear = Math.max(fear, 0.35); }
  async function cameras() {
    lock++; calm++; stopMove(); $('hud').hidden = true; $('cctv').hidden = false; $('cOut').textContent = t(T.leave); if (document.pointerLockElement) { expectUnlock = true; document.exitPointerLock(); } document.body.classList.add('tv'); seen = new Set(); man.at(0, 9.2, Math.PI); man.head.rotation.x = -0.4; ppl.merget.at(pl.x, pl.z, pl.yaw + Math.PI); setCam(0); let out = false, said = false; tvEnd = () => out = true;
    await until(() => { if (tv === 1 && !said) { said = true; SND.tone(90, 0.3, 2.5, 'sine', 60); think(T.s7); } return out || seen.size === 4; }); let done = false;
    if (!out) { await wait(2.2); man.at(0, 4.45); man.face({ x: 2.3, z: 0.6 }); setCam(4); W.beam.position.set(1.5, 2.5, 3); W.beam.target.position.set(0, 1.5, 4.45); W.beam.intensity = 14; tvEnd = null; $('cctv').lastChild.hidden = true; think(T.s7b); SND.tone(70, 0.4, 3, 'sine', 45); await wait(3.2); W.beam.intensity = 0; W.power = false; done = true; }
    $('cctv').lastChild.hidden = false; $('cctv').hidden = true; $('hud').hidden = false; tv = -1; document.body.classList.remove('tv'); man.hide(); ppl.merget.hide(); lock--; calm--; return done;
  }
  $('cPrev').onclick = () => setCam(tv + 3); $('cNext').onclick = () => setCam(tv + 1); $('cOut').onclick = () => { tvEnd?.(); grab(); };

  /* ---- kaçış ---- */
  let chase = null, falls = 0;
  async function escape() {
    calm = 1; doors.front.locked = true; doors.back.locked = false; W.tarp.visible = W.tarp.col.on = W.keys.visible = false; torchOn = true; inCar = false; SND.door(); SND.thud(0.5); think(T.dcall); setTask(T.t11); let dead = false, won = false; const t0 = time;
    chase = { on: false, trail: [], v: (S.dale ? 3.4 : 3.1) - Math.min(0.8, falls * 0.25), // her yakalanışta biraz yavaşlar
      hit: () => dead = true };
    until(() => dead || W.zone(pl) === 'shop' || pl.z > 3 || inCar || time - t0 > 22).then(() => { if (dead || !chase) return; const z = W.zone(pl); man.at(0, -8.5); man.reach = 0.9; chase.on = true; chase.trail = z === 'store' ? [[0, -6], [1.6, -6]].concat(pl.z < -7.3 ? [[3, -6.2], [5.1, -6.9], [5, -7.9]] : []) : z === 'wc' ? [[0, -6], [-1.6, -6]] : [[0, -6], [0, -3.6]]; SND.sting(); fear = 0.6; });
    (async () => { await U('door_front', T.unlock, 1.2); if (dead) return; doors.front.locked = false; SND.click(); await U('car', T.enter, 0.35, { reach: 2.8 }); if (dead) return;
      SND.thud(0.4); inCar = true; dash.visible = true; pl.x = 10.98; pl.z = 2.75; pl.yaw = Math.PI; pl.pit = 0; setTask(T.t11b); chase.car = 0; const wh = V(10.98, 1.1, 3.6); let c = 0; await use({ p: wh, label: T.ign, hold: 3.2, keep: true, ok: () => (wh.copy(cam.position).add(dir), true), tick: dt => { if ((c -= dt) < 0) { c = 0.75; SND.crank(); } } }); if (dead) return; won = true; })();
    await until(() => dead || won); chase = null; active = []; const B = $('black');
    if (won) { W.mycar.children.forEach(() => 0); SND.engine(5); W.beam.intensity = 70; carGo = 1; lock++; think(T.dcall); await wait(2); B.style.opacity = 1; await wait(1.2); carGo = 0; lock--; return true; }
    falls++; lock++; stopMove(); if (!inCar) close(...(dirFree(0.66, pl.yaw) || [pl.x, pl.z + 0.5])); else { man.at(pl.x + 0.62, pl.z + 0.15); man.face(pl); aim = headAim(man.G.position, 1.72); } face.intensity = 0.85; fear = 1; shake = 0.1; SND.sting(); await wait(1.1); B.style.transition = 'none'; B.style.opacity = 1; await wait(0.8); man.hide(); face.intensity = 0; anim = aim = null; dash.visible = false; inCar = false;
    await panel(T.dead, T.deadP, T.retry); B.style.transition = ''; B.style.opacity = 0; Object.assign(pl, { x: 2.6, z: -7.9, yaw: -1.4, pit: 0 }); lock--; return false;
  }
  let carGo = 0;
  function tickChase(dt) { const C = chase; if (!C?.on) return; const G = man.G, L = C.trail, l = L[L.length - 1]; if (!inCar && (!l || Math.hypot(l[0] - pl.x, l[1] - pl.z) > 0.35)) L.push([pl.x, pl.z]); if (inCar && !C.car0) { C.car0 = 1; C.trail = L.slice(0, -1).concat([[12.05, 6], [12.1, 2.8]]); if (G.position.z > 3) C.trail = [[9, 6.2], [12.05, 6], [12.1, 2.8]]; }
    let d = C.v * dt; while (C.trail.length && d > 0) { const [x, z] = C.trail[0], dx = x - G.position.x, dz = z - G.position.z, k = Math.hypot(dx, dz); if (k <= d) { d -= k; G.position.x = x; G.position.z = z; C.trail.shift(); } else { G.position.x += dx / k * d; G.position.z += dz / k * d; G.rotation.y = Math.atan2(dx, dz); d = 0; } }
    man.ph += dt * 13; man.reach = 0.9; const D = Math.hypot(G.position.x - pl.x, G.position.z - pl.z); man.pose(d > 0 ? 0 : 0.8); SND.heart(dt, cl(4 - D * 0.18, 1.4, 3.4)); fear = Math.max(fear, cl(0.6 - D * 0.05, 0.08, 0.5));
    if (inCar) { if (D < 1.4) { man.face(pl); man.reach = 1.5 + Math.sin(time * 12) * 0.4; man.pose(0); const b = C.car; C.car += dt; if (Math.floor(b / 0.7) !== Math.floor(C.car / 0.7)) { SND.thud(1); shake = 0.05; } if (C.car > 6.5) C.hit(); } } else if (D < 0.75) C.hit(); }

  /* ---- ana akış ---- */
  function begin(s) {
    S = s || { step: 0, plan: plan(), pending: 0, fired: 0, used: [], dale: false, call: false, locked: false }; const k = S.step; if (k) { const back = k === 11; Object.assign(pl, back ? { x: 2.6, z: -7.9, yaw: -1.4 } : { x: 0, z: 1.8, yaw: 0 }); W.mirror[0].visible = k < 4; W.mirror[1].visible = k > 3; }
    W.stockBox.visible = k < 2; W.stains.forEach(m => m.visible = k < 4); if (S.locked) doors.front.locked = doors.back.locked = true; clock = steps[k].h; playing = true; $('hud').hidden = false; resume(); SND.ambient(1); story();
  }
  async function story() {
    for (let i = S.step; i < steps.length; i++) { const again = S.step === i && S.began === i; S.step = i; S.began = i; if (!again && S.plan.includes(i)) S.pending++; save(); if (S.pending) armed = Math.min(armed, rnd(4, 24)); clockTo = steps[i].h; await steps[i].run(); }
    setTask(null); playing = false; try { STORE.removeItem('merget.save'); } catch { /* yok */ } if (document.pointerLockElement) document.exitPointerLock(); SND.ambient(0.4); const e = S.call ? [T.endA, T.endAP] : [T.endB, T.endBP]; await panel(e[0], e[1], T.title, S.dale ? T.yes : T.no); location.reload();
  }
  const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; }, btn = (txt, fn, cls) => { const b = el('button', txt, cls); b.onclick = fn; return b; }, row = (...a) => { const r = el('div', null, 'row'); r.append(...a); return r; };
  function screen(...a) { const s = $('screen'); s.replaceChildren(...a); s.hidden = false; }
  function panel(h, p, b, extra) { paused = true; $('hud').hidden = true; if (document.pointerLockElement) { expectUnlock = true; document.exitPointerLock(); } return new Promise(r => screen(el('h2', t(h)), el('p', t(p)), ...(extra ? [el('p', t(extra))] : []), btn(t(b), () => { if (playing) { paused = false; $('hud').hidden = false; $('screen').hidden = true; grab(); } r(); }, 'go'))); }
  function range(label, v, max, fn) { const l = el('label', t(label)), i = document.createElement('input'); i.type = 'range'; i.min = 0; i.max = max; i.step = 0.05; i.value = v; i.oninput = () => fn(+i.value); l.append(i); return l; }
  const langs = re => row(...['English', 'Türkçe'].map((n, i) => btn(n, () => { lang = i; STORE.setItem('merget.lang', i ? 'tr' : 'en'); labels(); re(); }, lang === i ? 'on' : '')));
  function labels() { document.documentElement.lang = lang ? 'tr' : 'en'; $('bLight').textContent = t(T.light); $('bPhone').textContent = t(T.phone); $('bPause').setAttribute('aria-label', t(T.paused)); $('cOut').textContent = t(T.leave); setTask(task); }
  function menu() { const s = load(); screen(el('h1', 'MERGET'), el('h2', t(T.sub)), langs(menu), row(...(s?.step > 0 ? [btn(t(T.cont), () => { SND.init(); begin(s); }, 'go')] : []), btn(t(T.start), () => { SND.init(); full(); begin(); }, s?.step > 0 ? '' : 'go')), el('p', t(touch ? T.keysTouch : T.keysPC)), el('p', t(T.warn))); }
  async function full() { if (!touch) return; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await window.screen.orientation.lock('landscape'); } catch { /* desteklenmiyor */ } }
  function halt() { paused = true; stopMove(); SND.suspend(true); if (document.pointerLockElement) { expectUnlock = true; document.exitPointerLock(); } }
  function pause() { if (paused) return; halt(); const draw = () => screen(el('h2', t(T.paused)), btn(t(T.back), resume, 'go'), langs(draw), range(T.sens, sens, 2.5, v => { sens = Math.max(0.15, v); STORE.setItem('merget.sens', sens); }), range(T.vol, SND.vol, 1, v => SND.vol = v), el('p', t(touch ? T.keysTouch : T.keysPC)), btn(t(T.title), () => location.reload())); draw(); }
  function phone() { if (paused || lock) return; halt(); const m = el('div', null, 'msgs'); if (!msgs.length) m.append(el('div', t(T.noMsg))); for (const [w, p] of msgs) { const d = el('div'); d.append(el('b', t(w)), document.createElement('br'), t(p)); m.append(d); } screen(el('h2', t(T.phone)), m, btn(t(T.close), resume, 'go')); }
  function resume() { paused = false; $('screen').hidden = true; SND.suspend(false); grab(); }

  /* ---- döngü ---- */
  let last = 0, step = 0; const tpos = V(0, 0, 0); let fl = 0, hadPpl = false;
  function update(dt) {
    step = dt; time += dt; sinceScare += dt;
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.f ? w.f() : (w.s -= dt) <= 0) { waits.splice(i, 1); w.r(); } }
    if (carGo) { carGo += dt * 5; W.mycar.position.z += carGo * dt; pl.z += carGo * dt; W.beam.position.set(10.6, 0.8, pl.z + 2.6); W.beam.target.position.set(10.6, 0.3, pl.z + 14); }
    if (chase?.on) tickChase(dt); anim?.(); driving?.(); tickMove(dt); for (const k in ppl) { const P = ppl[k]; if (!P.G.visible) continue; if (k === 'hank' || k === 'dale') P.look = !P.path && Math.hypot(P.G.position.x - pl.x, P.G.position.z - pl.z) < 5 ? cam.position : null; if (k !== 'man') P.tick(dt); else { P.t += dt; if (!anim && !chase?.on) P.pose(0); }
      const z = W.zone(P.G.position), l = W.sun[z === 'yard' || z === 'hall' ? 'shop' : z] || W.sun.shop; l.shadow.needsUpdate = true; }
    if (W.truck.visible) W.sun.out.shadow.needsUpdate = true;
    const who = [pl]; for (const k in ppl) if (k !== 'merget' && ppl[k].G.visible && !scaring && tv < 0) who.push(ppl[k].G.position); W.tickDoors(dt, inCar ? who.slice(1) : who); tickUse(dt); W.lid.rotation.x += (-lidTo - W.lid.rotation.x) * Math.min(1, dt * 7);
    if (S.pending > 0 && !scaring && !lock && !calm && !talking && K.hidden && tv < 0) { armed -= dt; if (armed <= 0 && (sinceScare > 15 || S.step === 10)) scare(); }
    clock += Math.max(0, clockTo - clock) * Math.min(1, dt * 1.5) + dt * 0.12; const h = (clock / 60 | 0) % 24, m = clock % 60 | 0, c = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; if ($('clock').textContent !== c) $('clock').textContent = c;
    if ((fl -= dt) < 0) fl = W.flick < 1 ? rnd(4, 14) : rnd(0.05, 0.12); W.flick = fl < 0.12 && Math.random() < 0.3 ? 0.55 : 1;
    fear = Math.max(0, fear - dt * 0.7); SND.hum(W.power && inside() ? 0.5 : 0); W.torch.intensity = torchOn && tv < 0 ? 30 : 0; W.torch.castShadow = torchOn; if (hadPpl !== (hadPpl = Object.values(ppl).some(P => P.G.visible))) for (const n in W.sun) W.sun[n].shadow.needsUpdate = true;
    cam.getWorldDirection(dir); W.torch.position.copy(cam.position).addScaledVector(dir, 0.05); W.torch.position.y -= 0.18; tpos.copy(cam.position).addScaledVector(dir, 6); W.torch.target.position.lerp(tpos, Math.min(1, dt * 14)); face.position.copy(cam.position); face.position.y += 0.25;
  }
  function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!paused) { slow += ((now - prev) - slow) * 0.04; if (slow > 27 && quality > 0.5 && ++lag > 70) { quality *= 0.84; lag = 0; size(); } else if (slow <= 27) lag = 0; } prev = now; if (!paused) update(dt); else if (!playing) { menuT += dt; cam.position.set(Math.sin(menuT * 0.05) * 5 - 3, 1.7, 21); cam.rotation.set(0.04, 0.12 + Math.sin(menuT * 0.05) * 0.2, 0); } draw(now / 1000); }
  let menuT = 0, slow = 16, lag = 0, prev = 0; function run(m, to) { quad.material = m; R.setRenderTarget(to); R.render(pScene, pCam); }
  function draw(n) { post.uniforms.t.value = n % 600; post.uniforms.fear.value = fear; post.uniforms.tv.value = tv >= 0 ? 1 : 0; R.setRenderTarget(RT); R.render(W.scene, tv >= 0 ? camC : cam); run(pre, HA); const D = blur.uniforms.d.value; blur.uniforms.m.value = HA.texture; D.set(1 / HA.width, 0); run(blur, HB); blur.uniforms.m.value = HB.texture; D.set(0, 1 / HA.height); run(blur, HA); run(post, null); }
  labels(); W.ready.then(() => { W.finish(R); size(); menu(); window.READY = true; requestAnimationFrame(frame); }).catch(e => { $('screen').textContent = 'The game could not load: ' + e.message + '. Check your connection and reload.'; });
  window.MG = { pl, SC, spots, W, get S() { return S; }, get lock() { return lock; }, get active() { return active; }, get talking() { return talking; }, get scaring() { return scaring; }, get tv() { return tv; }, get chase() { return chase; }, adv: () => adv?.(), choose: n => choose?.(n), update, force: k => { lock++; face.intensity = 0.85; SC[k].go(); }, unforce() { lock--; anim = aim = null; man.hide(); W.cat.visible = W.truck.visible = false; face.intensity = 0; W.beam.intensity = 0; }, torch: v => torchOn = v };
})();
