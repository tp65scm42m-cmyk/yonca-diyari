/* Bütün sesler kodla üretilir; ses dosyası yok. */
const SND = (() => {
  let ac, out, amb, noise, hum, heart = 0, vol = +(STORE.getItem('merget.vol') ?? 0.8);
  function init() {
    if (ac) { ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 12; lim.connect(ac.destination);
    out = ac.createGain(); out.gain.value = vol; out.connect(lim);
    noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    amb = ac.createGain(); amb.connect(out);
    const wind = src(true), f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 0.7;
    const g = ac.createGain(); g.gain.value = 0.16; const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.09; lg.gain.value = 140; l.connect(lg).connect(f.frequency); l.start();
    wind.connect(f).connect(g).connect(amb); wind.start();
    hum = ac.createGain(); hum.gain.value = 0; hum.connect(amb);
    for (const [hz, v] of [[100, 0.03], [200, 0.012], [51, 0.04]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; og.gain.value = v; o.connect(og).connect(hum); o.start(); }
  }
  const src = loop => { const s = ac.createBufferSource(); s.buffer = noise; s.loop = !!loop; return s; };
  function env(v, a, d, at = 0) { const g = ac.createGain(), n = ac.currentTime + at; g.gain.setValueAtTime(0.0001, n); g.gain.linearRampToValueAtTime(v, n + a); g.gain.exponentialRampToValueAtTime(0.0001, n + a + d); g.connect(out); return g; }
  function hiss(v, d, hz, type = 'lowpass', at = 0) { if (!ac) return; const s = src(), f = ac.createBiquadFilter(); f.type = type; f.frequency.value = hz; s.connect(f).connect(env(v, 0.005, d, at)); s.start(ac.currentTime + at, Math.random() * 2, d + 0.1); }
  function tone(hz, v, d, type = 'sine', to = hz, at = 0) { if (!ac) return; const o = ac.createOscillator(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(hz, n); o.frequency.exponentialRampToValueAtTime(to, n + d); o.connect(env(v, 0.008, d, at)); o.start(n); o.stop(n + d + 0.1); }
  return {
    init, tone, hiss,
    get vol() { return vol; }, set vol(v) { vol = v; STORE.setItem('merget.vol', v); if (out) out.gain.value = v; },
    suspend(b) { if (ac) b ? ac.suspend() : ac.resume(); },
    ambient(v, s = 0.4) { if (ac) amb.gain.setTargetAtTime(v, ac.currentTime, s); },
    hum(v) { if (ac) hum.gain.setTargetAtTime(v, ac.currentTime, 0.2); },
    step(out) { hiss(0.12, 0.09, out ? 900 : 420); },
    bell() { tone(1320, 0.12, 0.6); tone(1056, 0.12, 0.9, 'sine', 1056, 0.16); },
    door() { tone(140, 0.05, 0.5, 'sawtooth', 210); hiss(0.1, 0.15, 500, 'lowpass', 0.4); },
    click() { hiss(0.2, 0.04, 2500, 'highpass'); }, msg() { tone(880, 0.08, 0.12, 'square'); tone(1175, 0.08, 0.16, 'square', 1175, 0.13); },
    thud(v = 0.6) { tone(80, v, 0.3, 'sine', 35); hiss(v * 0.5, 0.2, 300); },
    pour() { hiss(0.12, 1.2, 1800, 'bandpass'); }, rustle() { hiss(0.15, 0.25, 2200, 'bandpass'); },
    power(on) { on ? tone(50, 0.3, 0.8, 'sawtooth', 100) : tone(110, 0.4, 1.4, 'sawtooth', 28); this.thud(0.4); },
    engine(d = 3) { tone(55, 0.12, d, 'sawtooth', 38); hiss(0.1, d, 160); }, crank() { for (let i = 0; i < 4; i++) tone(70, 0.2, 0.1, 'sawtooth', 50, i * 0.14); },
    sting() { for (const h of [97, 103, 311, 329, 622, 659, 933, 1397]) tone(h * (0.98 + Math.random() * 0.04), 0.16, 1.5, 'sawtooth', h * 0.8); hiss(0.9, 0.7, 5000); tone(60, 0.9, 0.9, 'sine', 28); },
    horn() { for (const h of [185, 233, 277]) tone(h, 0.3, 1.6, 'sawtooth'); hiss(0.4, 1.2, 900); },
    heart(dt, rate) { if ((heart -= dt * rate) < 0) { heart = 1; tone(58, 0.5, 0.14, 'sine', 40); tone(52, 0.35, 0.14, 'sine', 36, 0.17); } },
  };
})();
