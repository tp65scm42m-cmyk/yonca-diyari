/* Çığlık, vuruş ve fısıltı gerçek kayıt (assets/ses, Pixabay); gerisi kodla üretilir. Dosya inmediyse kodla üretilen yedeği çalar. */
const SND = (() => {
  /* ölçülen seviyelere göre kısık kalan seslerin çarpanı */
  const BOOST = { beep: 8, step: 13, door: 4.5, click: 4.5, rustle: 6, pour: 2, roll: 5, drip: 4, msg: 2, ding: 1.6, ring: 1.7, whisper: 1.7, crank: 1.3 }; let mul = 1, live = false;
  let ac, rainG, out, amb, noise, hum, heart = 0, vol = +(STORE.getItem('merget.vol') ?? 0.8);
  function init() {
    if (ac) { ac.resume(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* eski iOS */ } // iPhone sessiz tuşundayken de çalsın
    setTimeout(loadClips); live = true; addEventListener('pointerup', () => { if (live && ac.state !== 'running') ac.resume(); }); // arama gelip gidince ses geri dönsün
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 12; lim.connect(ac.destination);
    out = ac.createGain(); out.gain.value = vol; out.connect(lim);
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    amb = ac.createGain(); amb.connect(out);
    const wind = src(true), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 0.7;
    const g = ac.createGain(); g.gain.value = 0.16; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.09; lg.gain.value = 140; l.connect(lg).connect(f.frequency); l.start();
    windG = g; wind.connect(f).connect(g).connect(amb); wind.start();
    hum = ac.createGain(); hum.gain.value = 0; hum.connect(amb); humS = ac.createGain(); humS.connect(hum);
    for (const [hz, v] of [[100, 0.03], [200, 0.012], [51, 0.04]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; og.gain.value = v; o.connect(og).connect(humS); o.start(); }
  }
  const src = loop => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = !!loop; return s; };
  function env(v, a, d, at = 0) { v *= mul; const g = ac.createGain(), n = ac.currentTime + at; g.gain.setValueAtTime(0.0001, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(0.0001, n + a + d); g.connect(out); return g; }
  function hiss(v, d, hz, type = 'lowpass', at = 0) { if (!ac) return; const s = src(), f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; s.connect(f).connect(env(v, 0.005, d, at)); s.start(ac.currentTime + at, Math.random() * 2, d + 0.1); }
  function tone(hz, v, d, type = 'sine', to = hz, at = 0) { if (!ac) return; const o = ac.createOscillator(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(hz, n); o.frequency.exponentialRampToValueAtTime(to, n + d); o.connect(env(v, 0.008, d, at)); o.start(n); o.stop(n + d + 0.1); }
  /* kayıtlar */
  const CL = {}, FILES = ['ciglik1', 'ciglik2', 'ciglik3', 'ciglik4', 'ciglik5', 'ciglik6', 'uzak', 'vurus1', 'vurus2', 'fisilti', 'nefes1', 'nefes2', 'nefes3', 'nefes4', 'adim', 'gicirti', 'kapi', 'yagmur', 'gece', 'lamba', 'zil1', 'zil2', 'kutu']; let mb = null, mbAt = 0, mbR = null; let rg = null, rgN = 1; let windG, humS, bed = null, deep = 1; let rainF = null, rainR = null; let lastF = 0; let br = null, lastN = 0; let lastS = '', atS = -9, atW = -9, pitch = 1;
  const RAW = {}; for (const f of FILES) RAW[f] = fetch(`assets/ses/${f}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); // menüdeyken iner
  function loadClips() { for (const f of FILES) RAW[f].then(b => new Promise((r, j) => ac.decodeAudioData(b, r, j))).then(b => { CL[f] = b; if (f === 'gece') { bed = loop(b, 0.62, 22.3, amb); bed.playbackRate.value = deep; windG.gain.setTargetAtTime(0.07, ac.currentTime, 1); } if (f === 'lamba') { loop(b, 0.13, 9.302517, hum); humS.gain.setTargetAtTime(0, ac.currentTime, 0.2); } }).catch(() => { /* yedek ses çalar */ }); }
  function loop(b, v, end, to) { const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = b; q.loop = true; q.loopStart = 0.3; q.loopEnd = end; g.gain.value = 0; g.gain.setTargetAtTime(v, ac.currentTime, 0.8); q.connect(g).connect(to); q.start(0, 0.3); return q; }
  function clip(n, v, rate = 1, cut = 0) { const b = CL[n]; if (!ac || !b) return false; const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = b; q.playbackRate.value = rate; g.gain.value = v; if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; q.connect(f).connect(g); } else q.connect(g); g.connect(out); q.start(); return true; }
  const rr = (a, b) => a + Math.random() * (b - a);
  function yell(v) { const L = FILES.filter(f => f[0] === 'c' && f !== lastS && CL[f]); if (!L.length) return false; if (ac.currentTime - atS < 0.35) return true; const f = L[Math.random() * L.length | 0]; lastS = f; atS = ac.currentTime; return clip(f, v, pitch * rr(0.93, 1.08)); }
  /* konuşmalar: dil ve gece başına bir paket (assets/konus). Her karakterin sesi ayrı; yapay zekâyla üretildi, metin değişirse o satır sessiz kalır. */
  const VP = {}, hash = t => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of new TextEncoder().encode(t)) { a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; } return a.toString(36) + b.toString(36); };
  let vx = null, vn = 0, an = null, vol2 = +(STORE.getItem('merget.voice') ?? 1); const ad = new Uint8Array(256);
  const pack = n => VP[n] ??= fetch(`assets/konus/${n}.bin`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => { const k = new DataView(b).getUint32(0, true); return { b, o: 4 + k, H: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, k))) }; }).catch(() => { delete VP[n]; return null; });
  let vl = 'en', vg = 1;
  const api = {
    /* o gecenin konuşmaları arkada iner */
    voices(lang, night) { const o = vl; vl = lang; vg = night || vg; if (o !== vl) for (const k in VP) delete VP[k]; pack(vl + 0); pack(vl + vg); },
    get voiceVol() { return vol2; }, set voiceVol(v) { vol2 = v; STORE.setItem('merget.voice', v); },
    /* söyler ve süresini döndürür (ses yoksa 0) */
    async speak(who, en, { v = 1, rate = 1, pan = 0 } = {}) {
      const my = ++vn; this.hush(); if (!ac || !vol2) return 0; const h = hash(who + '|' + en), P = (await Promise.all([pack(vl + vg), pack(vl + 0)])).find(p => p?.H[h]); if (!P || my !== vn) return 0;
      const [o, l] = P.H[h], b = await new Promise((r, j) => ac.decodeAudioData(P.b.slice(P.o + o, P.o + o + l), r, j)).catch(() => null); if (!b || my !== vn) return 0;
      const q = ac.createBufferSource(), g = ac.createGain(); if (!an) { an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.45; an.connect(out); } q.buffer = b; q.playbackRate.value = rate; g.gain.value = 1.05 * v * vol2; let n = q.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(an); q.start(); vx = { q, g, end: ac.currentTime + b.duration / rate, v }; q.onended = () => { if (vx?.q === q) vx = null; }; return b.duration / rate;
    },
    hush() { if (vx) { const x = vx; vx = null; x.g.gain.setTargetAtTime(0, ac.currentTime, 0.03); x.q.stop(ac.currentTime + 0.2); } },
    shut() { vn++; this.hush(); }, get speaking() { return !!vx; },
    /* ağız açıklığı ve yuvarlaklığı, çalan sesten */
    get mouth() { if (!vx || !an) return undefined; an.getByteTimeDomainData(ad); let e = 0; for (const a of ad) e += (a - 128) ** 2; return Math.min(1, (Math.sqrt(e / 256) / 128 / (1.05 * vx.v * vol2 + 0.01) / 0.17) ** 0.8); },
    get round() { if (!vx || !an) return undefined; an.getByteFrequencyData(ad); let a = 1, b = 1; for (let i = 2; i < 9; i++) a += ad[i]; for (let i = 14; i < 40; i++) b += ad[i]; return Math.max(0, Math.min(1, a / 7 / (b / 26) - 1)); },
    set pitch(v) { pitch = v; }, set night(n) { deep = 1.04 - n * 0.045; if (bed) bed.playbackRate.value = deep; }, /* her gece uğultu biraz daha kalın */ get clips() { return Object.keys(CL).length; },
    /* tek adım: kayıttaki 10 adımdan biri; pan -1 sol, 1 sağ */
    foot(v = 0.4, rate = 1, pan = 0, cut = 0) { const b = CL.adim; if (!ac) return; if (!b) return hiss(v * 0.5, 0.08, 340); let i; do i = Math.random() * 10 | 0; while (i === lastF); lastF = i; const q = ac.createBufferSource(), g = ac.createGain(); let n = q; q.buffer = b; q.playbackRate.value = rate * rr(0.94, 1.07); g.gain.value = v * 1.9 * rr(0.8, 1.1); if (cut) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; n = n.connect(f); } n = n.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; n = n.connect(p); } n.connect(out); q.start(0, i * 0.45, 0.44); },
    /* arkandaki nefes: kulağın birine yakın; vuruş gelince bıçak gibi kesilir */
    breath(v = 0.5) { let i; do i = 1 + Math.random() * 4 | 0; while (i === lastN); const b = CL['nefes' + (lastN = i)]; if (!ac) return; if (!b) { hiss(0.2, 0.9, 700, 'bandpass'); hiss(0.13, 1.1, 420, 'bandpass', 1.2); return; } this.hold(); const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = b; q.playbackRate.value = pitch * rr(0.9, 1.05); g.gain.value = v; q.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = (Math.random() < 0.5 ? -1 : 1) * rr(0.35, 0.75); g.connect(p).connect(out); } else g.connect(out); q.start(); br = g; },
    hangup() { if (rg) { rg.gain.setTargetAtTime(0, ac.currentTime, 0.02); rg = null; } },
    hold() { if (br) { br.gain.setTargetAtTime(0, ac.currentTime, 0.03); br = null; } },
    far() { clip('uzak', 0.22, rr(0.8, 1), 1500) || this.croak(0.08, 1); },
    init, tone, hiss,
    get vol() { return vol; }, set vol(v) { vol = v; STORE.setItem('merget.vol', v); if (out) out.gain.value = v; },
    suspend(b) { live = !b; if (ac) b ? ac.suspend() : ac.resume(); },
    /* paranormal sesler */
    whisper(v = 0.3) { if (CL.fisilti) { if (ac.currentTime - atW > 0.8) { atW = ac.currentTime; clip('fisilti', Math.min(0.7, v * 1.8), rr(0.82, 1.06)); } return; } for (let i = 0; i < 9; i++) { hiss(v * (0.4 + Math.random() * 0.6), 0.09 + Math.random() * 0.14, 1400 + Math.random() * 3200, 'bandpass', i * 0.13 + Math.random() * 0.05); } },
    scream(v = 0.3) { if (yell(Math.min(1, v * 3))) return; for (const h of [820, 847, 1240, 1660, 2510]) { tone(h * 0.7, v, 0.35, 'sawtooth', h * 1.25); tone(h * 1.25, v, 1.3, 'sawtooth', h * 0.55, 0.3); } hiss(0.8, 1.4, 3200, 'bandpass'); tone(48, 0.9, 1.1, 'sine', 26); },
    /* insan sesine yakın, pürüzlü çığlık: titreşen testere dişi, gırtlak süzgeçleri ve bozma */
    shriek(v = 0.5, d = 1.25) { if (!ac) return; const n = ac.currentTime, g = env(v, 0.004, d), ws = ac.createWaveShaper(), c = new Float32Array(257), k = 0.8 + Math.random() * 0.5; for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 5); ws.curve = c; ws.connect(g); const mix = ac.createGain(); mix.gain.value = 1.4; mix.connect(ws);
      const fm = ac.createOscillator(), fg = ac.createGain(); fm.type = 'square'; fm.frequency.setValueAtTime(58, n); fm.frequency.linearRampToValueAtTime(96, n + d); fg.gain.value = 130; fm.connect(fg); fm.start(n); fm.stop(n + d + 0.1); const F = [[1150, 7, 1], [2700, 9, 0.8], [3700, 10, 0.5]].map(([f, q, a]) => { const b = ac.createBiquadFilter(), z = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f * (0.9 + Math.random() * 0.2); b.Q.value = q * 0.45; z.gain.value = a; b.connect(z).connect(mix); return b; });
      for (const h of [1, 1.035, 1.49]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420 * h * k, n); o.frequency.exponentialRampToValueAtTime(1080 * h * k, n + 0.09); o.frequency.linearRampToValueAtTime(900 * h * k, n + d * 0.6); o.frequency.exponentialRampToValueAtTime(330 * h * k, n + d); fg.connect(o.frequency); F.forEach(b => o.connect(b)); o.start(n); o.stop(n + d + 0.1); }
      const s = src(), ng = ac.createGain(); ng.gain.value = 0.5; s.connect(ng); F.forEach(b => ng.connect(b)); s.start(n, Math.random(), d + 0.1); },
    boom() { tone(150, 1, 0.5, 'sine', 30); tone(320, 0.55, 0.14, 'triangle', 90); hiss(1.3, 0.12, 5200); hiss(0.7, 0.5, 900); },
    hit() { this.shut(); this.hold(); this.hangup(); const k = clip(Math.random() < 0.6 ? 'vurus1' : 'vurus2', 0.8, rr(0.9, 1.08)); if (yell(0.92)) { k || this.boom(); tone(150, 0.6, 0.5, 'sine', 30); return; } this.boom(); this.shriek(1.1 + Math.random() * 0.4, 1 + Math.random() * 0.5); }, ringing() { tone(3900, 0.022, 3.2, 'sine', 3860); },
    crack(n = 5, v = 0.5) { for (let i = 0; i < n; i++) { const a = i * 0.07 + Math.random() * 0.05; hiss(v, 0.03, 1900 + Math.random() * 1800, 'bandpass', a); tone(190 + Math.random() * 90, v * 0.5, 0.03, 'square', 80, a); } },
    croak(v = 0.35, d = 1.6) { for (let i = 0; i < d * 19; i++) tone(74 + Math.random() * 16, v, 0.035, 'sawtooth', 48, i / 19 + Math.random() * 0.015); hiss(v * 0.4, d, 500, 'bandpass'); },
    howl() { for (const h of [92, 97, 184, 277]) tone(h * 1.6, 0.26, 1.7, 'sawtooth', h * 0.7); for (let i = 0; i < 26; i++) tone(120, 0.3, 0.03, 'square', 60, i * 0.05); hiss(0.9, 1.3, 1200); tone(50, 0.9, 1, 'sine', 24); },
    slam() { this.thud(1); hiss(0.9, 0.5, 6000); for (const h of [1480, 1571, 2093, 2217]) tone(h, 0.13, 1.1, 'square', h * 0.96); },
    swell() { for (const h of [110, 116.5, 233, 247]) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; o.type = 'sawtooth'; o.frequency.value = h; g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.2, n + 0.9); g.gain.linearRampToValueAtTime(0.0001, n + 1); o.connect(g).connect(out); o.start(n); o.stop(n + 1.05); } this.sting(); },
    /* duvardaki eski telefon: uzaklaştıkça kısılır ve boğulur; açılınca hangup keser */
    ring(far = 0) { const b = CL['zil' + (rgN = 3 - rgN)]; if (b) { this.hangup(); const q = ac.createBufferSource(), f = ac.createBiquadFilter(); rg = ac.createGain(); q.buffer = b; q.playbackRate.value = 0.94 * deep; f.type = 'lowpass'; f.frequency.value = 9000 - 7800 * far; rg.gain.value = 0.55 - 0.33 * far; q.connect(f).connect(rg).connect(out); q.start(); return; } for (const a of [0, 0.42]) for (let i = 0; i < 9; i++) tone(i % 2 ? 1180 : 980, 0.09, 0.035, 'square', i % 2 ? 1180 : 980, a + i * 0.036); },
    knock(n = 3) { for (let i = 0; i < n; i++) { tone(430, 0.3, 0.07, 'triangle', 210, i * 0.34); hiss(0.6, 0.04, 1500, 'bandpass', i * 0.34); tone(120, 0.6, 0.1, 'sine', 60, i * 0.34); hiss(0.3, 0.06, 700, 'lowpass', i * 0.34); } },
    /* June'un müzik kutusu. Her çağrı kaydı bir saniye daha yürütür; çağrı kesilince kurgusu biter gibi yavaşlayıp susar, sonra kaldığı yerden sürer. */
    musicbox(i, far = 0, back = false) {
      if (CL.kutu) {
        const n = ac.currentTime;
        if (!mb || mb.back !== back) {
          if (mb) mb.end(); let b = CL.kutu; if (back) { if (!mbR) { mbR = ac.createBuffer(1, b.length, b.sampleRate); mbR.getChannelData(0).set(b.getChannelData(0).slice().reverse()); } b = mbR; }
          const q = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), r = 0.98 * deep, me = mb = { q, f, g, back, t0: n - mbAt / r }; q.buffer = b; q.loop = true; q.playbackRate.value = r; f.type = 'lowpass'; f.frequency.value = far ? 900 : 12000; g.gain.value = 0; q.connect(f).connect(g).connect(out); q.start(0, mbAt % b.duration);
          me.end = () => { const t = ac.currentTime; clearTimeout(me.tm); mbAt = ((t - me.t0) * r) % b.duration; q.playbackRate.setTargetAtTime(r * 0.72, t, 0.25); g.gain.setTargetAtTime(0, t, 0.16); q.stop(t + 1.2); if (mb === me) mb = null; };
        }
        mb.g.gain.setTargetAtTime(far ? 0.3 : 0.5, n, 0.05); mb.f.frequency.setTargetAtTime(far ? 900 : 12000, n, 0.2); clearTimeout(mb.tm); mb.tm = setTimeout(mb.end, 1000); return;
      }
      const m = [76, 83, 81, 79, 76, 74, 71, 74, 76, 79, 83, 86, 84, 83, 79, 76], h = 440 * 2 ** ((m[i % 16] - 69 - (i % 7 === 5 ? 1 : 0)) / 12); tone(h, 0.09, 1.1, 'sine', h * 0.985); tone(h * 3.01, 0.025, 0.4);
    },
    unbox() { if (mb) mb.end(); },
    static(v = 0.12, d = 0.4) { hiss(v, d, 2600, 'highpass'); hiss(v, d * 0.5, 900, 'bandpass', d * 0.4); },
    roll() { for (let i = 0; i < 12; i++) hiss(0.09, 0.05, 900 + i * 40, 'bandpass', i * 0.09); }, drip() { tone(900, 0.12, 0.08, 'sine', 1700); },
    /* yağmur: içeride çatıdan boğuk, dışarıda açık. Dosyanın sonu başını tekrar eder, döngünün eki duyulmaz. */
    rain(v) { if (ac && CL.yagmur) { if (!rainF) { if (!v) return; const q = ac.createBufferSource(); rainF = ac.createBiquadFilter(); rainF.type = 'lowpass'; rainF.frequency.value = 900; rainR = ac.createGain(); rainR.gain.value = 0; q.buffer = CL.yagmur; q.loop = true; q.loopStart = 0.3; q.loopEnd = 22.3; q.connect(rainF).connect(rainR).connect(out); q.start(0, 0.3 + Math.random() * 20); rainG?.gain.setTargetAtTime(0, ac.currentTime, 0.3); } const o = v > 0.1; rainF.frequency.setTargetAtTime(o ? 14000 : 850, ac.currentTime, 0.25); rainR.gain.setTargetAtTime(v ? (o ? 0.5 : 0.42) : 0, ac.currentTime, 0.4); return; } if (!ac) return; if (!rainG) { rainG = ac.createGain(); rainG.gain.value = 0; const s = src(true), f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900; s.connect(f).connect(rainG).connect(out); s.start(); } rainG.gain.setTargetAtTime(v, ac.currentTime, 0.5); },
    ambient(v, s = 0.4) { if (ac) amb.gain.setTargetAtTime(v, ac.currentTime, s); },
    hum(v) { if (ac) hum.gain.setTargetAtTime(v, ac.currentTime, 0.2); },
    step(o, k = 0.5) { if (!CL.adim) return hiss(0.12, 0.09, o ? 900 : 420); this.foot(0.04 + 0.12 * k, o ? 0.8 : 0.9, 0, o ? 1100 : 2600); if (o) hiss(0.05, 0.09, 1400, 'bandpass'); },
    bell() { tone(1320, 0.12, 0.6); tone(1056, 0.12, 0.9, 'sine', 1056, 0.16); },
    door(slow) { if (clip(slow ? 'gicirti' : 'kapi', slow ? 0.6 : 0.3, slow ? rr(0.8, 1) : rr(1, 1.25))) { hiss(0.02, 0.08, 900); return; } tone(140, 0.05, 0.5, 'sawtooth', 210); hiss(0.1, 0.15, 500, 'lowpass', 0.4); },
    beep() { tone(1760, 0.09, 0.09, 'square'); }, ding() { tone(2093, 0.12, 0.9); tone(4186, 0.04, 0.5); }, drawer() { tone(1568, 0.1, 0.5); tone(2093, 0.1, 0.6, 'sine', 2093, 0.08); hiss(0.25, 0.18, 1200, 'bandpass', 0.12); this.thud(0.3); },
    click() { hiss(0.2, 0.04, 2500, 'highpass'); }, msg() { tone(880, 0.08, 0.12, 'square'); tone(1175, 0.08, 0.16, 'square', 1175, 0.13); },
    thud(v = 0.6) { tone(520, v * 0.5, 0.13, 'triangle', 190); hiss(v * 2, 0.09, 1100, 'bandpass'); tone(80, v, 0.3, 'sine', 35); hiss(v * 0.5, 0.2, 300); },
    pour() { hiss(0.12, 1.2, 1800, 'bandpass'); }, rustle() { hiss(0.15, 0.25, 2200, 'bandpass'); },
    power(on) { on ? tone(50, 0.3, 0.8, 'sawtooth', 100) : tone(110, 0.4, 1.4, 'sawtooth', 28); this.thud(0.4); },
    engine(d = 3) { tone(55, 0.12, d, 'sawtooth', 38); hiss(0.1, d, 160); }, crank() { for (let i = 0; i < 4; i++) tone(70, 0.2, 0.1, 'sawtooth', 50, i * 0.14); },
    sting() { for (const h of [97, 103, 311, 329, 622, 659, 933, 1397]) tone(h * (0.98 + Math.random() * 0.04), 0.16, 1.5, 'sawtooth', h * 0.8); hiss(0.9, 0.7, 5000); tone(60, 0.9, 0.9, 'sine', 28); },
    horn() { for (const h of [185, 233, 277]) tone(h, 0.3, 1.6, 'sawtooth'); hiss(0.4, 1.2, 900); },
    heart(dt, rate) { if ((heart -= dt * rate) < 0) { heart = 1; tone(560, 0.42, 0.09, 'triangle', 300); tone(480, 0.3, 0.09, 'triangle', 260, 0.17); // küçük hoparlörde de duyulsun
      tone(58, 0.5, 0.14, 'sine', 40); tone(52, 0.35, 0.14, 'sine', 36, 0.17); } },
  };
  for (const k in BOOST) { const f = api[k]; api[k] = (...a) => { mul = BOOST[k]; try { f.apply(api, a); } finally { mul = 1; } }; }
  return api;
})();
