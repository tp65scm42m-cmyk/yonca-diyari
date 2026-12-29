/* Kampüs Hayatı — simgeler, pencereler, bildirimler, ses */
const $ = id => document.getElementById(id);
const kacis = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const YOL = {
  enerji: '<path d="M13 2 5 13.5h6L10 22l9-12h-6.5z" fill="currentColor"/>', tokluk: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1.5-4 5-4 9h4"/>',
  nese: '<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.400 3 4 3s3-1 4-3M9 9.500v.1M15 9.500v.1"/>', tel: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  goz: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>', kamera: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/>',
  kalp: '<path d="M12 20S3 14.500 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700C21 14.500 12 20 12 20z" fill="currentColor"/>', saat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  ok: '<path d="M12 3 20 20l-8-4-8 4z" fill="currentColor"/>', kapat: '<path d="M6 6l12 12M18 6 6 18"/>', konus: '<path d="M4 5h16v11h-9l-5 4v-4H4z"/>', kapi: '<path d="M6 21V3h12v18M3 21h18M14 12v.1"/>',
  gorev: '<path d="M4 6l2 2 3-4M4 16l2 2 3-4M13 7h7M13 17h7"/>', takvim: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>', kisi: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.500 1 3.500 3 3.500 6"/>',
  kitap: '<path d="M4 4h6a2 2 0 0 1 2 2v14a3 3 0 0 0-3-2H4zM20 4h-6a2 2 0 0 0-2 2v14a3 3 0 0 1 3-2h5z"/>', ayar: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', xp: '<path d="m12 3 2.700 5.600 6.300.9-4.500 4.300 1 6.200-5.500-3-5.500 3 1-6.200L3 9.500l6.300-.9z" fill="currentColor"/>'
};
const ik = a => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${YOL[a]}</svg>`;
const lira = n => Math.round(n).toLocaleString('tr-TR') + ' ₺';
const saatYaz = dk => { dk = Math.floor(dk) % 1440; return String(Math.floor(dk / 60)).padStart(2, '0') + '.' + String(dk % 60).padStart(2, '0'); };

/* ses: dosya yok, tarayıcı üretir */
let sesK = null, sesAcik = true;
function bip(notalar, tip = 'triangle', g = 0.06, ara = 0.08) {
  if (!sesAcik) return;
  try {
    sesK = sesK || new (window.AudioContext || window.webkitAudioContext)(); if (sesK.state === 'suspended') sesK.resume();
    notalar.forEach((f, i) => { const o = sesK.createOscillator(), v = sesK.createGain(), t = sesK.currentTime + i * ara; o.type = tip; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(v).connect(sesK.destination); o.start(t); o.stop(t + 0.2); });
  } catch { /* ses yoksa oyun sessiz sürer */ }
}
const SES = { tik: () => bip([520], 'triangle', 0.04), iyi: () => bip([523, 659, 784]), kotu: () => bip([240, 180], 'sawtooth', 0.035, 0.12), altin: () => bip([988, 1319], 'square', 0.025, 0.06), seviye: () => bip([523, 659, 784, 1047, 1319], 'triangle', 0.07, 0.1), mesaj: () => bip([880, 1175], 'sine', 0.06, 0.12) };

let bekleyen = []; // pencere açıkken gelen bildirimler kapanınca gösterilir
function bildir(yazi, tur = '') {
  if (penAcik) { bekleyen.push([yazi, tur]); return; }
  const d = document.createElement('div'); d.className = tur; d.textContent = yazi; $('bildirim').append(d);
  while ($('bildirim').children.length > 4) $('bildirim').firstChild.remove();
  setTimeout(() => d.remove(), 2600 + yazi.length * 28);
}
function konfeti() {
  for (let i = 0; i < 46; i++) { const k = document.createElement('i'); k.className = 'konfeti'; k.style.cssText = `left:${Math.random() * 100}%;background:${sec(['#ff5a3c', '#ffc62b', '#1f9e6d', '#2f6fde', '#fff'])};animation-delay:${Math.random()}s`; $('oyun').append(k); setTimeout(() => k.remove(), 3800); }
}
const bekle = ms => new Promise(r => setTimeout(r, ms));
async function gecis(yazi, ara, sure = 850) {
  $('gecis').firstChild.textContent = yazi; $('gecis').classList.add('acik'); await bekle(320);
  try { ara && ara(); } finally { await bekle(sure); $('gecis').classList.remove('acik'); }
}

/* pencere: aynı anda tek tane; açıkken oyun saati durur */
let penAcik = false, penKapaninca = null;
function pencere(html, { kapaninca = null, saydam = false } = {}) {
  const p = $('perde'); p.innerHTML = html; p.hidden = false; p.className = saydam ? 'saydam' : ''; penAcik = true; penKapaninca = kapaninca;
  $('bildirim').innerHTML = ''; joyBirak(); return p.firstElementChild;
}
function kapatPencere() { if (!penAcik) return; $('perde').hidden = true; $('perde').innerHTML = ''; penAcik = false; const k = penKapaninca; penKapaninca = null; k && k();
  setTimeout(() => { if (!penAcik) { const b = bekleyen.slice(-4); bekleyen = []; b.forEach(x => bildir(...x)); } }, 60); }
const baslik = (ad, alt, on = '', kapan = true) => `<header>${on}<div><h2>${ad}</h2>${alt ? `<p>${alt}</p>` : ''}</div>${kapan ? `<button class="kapat" data-kapat aria-label="Kapat">${ik('kapat')}</button>` : ''}</header>`;
$('perde').addEventListener('click', e => { if (e.target.closest('[data-kapat]') || (e.target === $('perde') && $('perde').querySelector('[data-kapat]'))) { SES.tik(); kapatPencere(); } });

const CIPAD = { enerji: 'enerji', tokluk: 'tokluk', nese: 'nese', xp: 'xp' };
function cipler(o) {
  let s = '';
  if (o.para) s += `<span class="cip ${o.para > 0 ? 'art' : 'eks'}">${o.para > 0 ? '+' : '−'}${lira(Math.abs(o.para))}</span>`;
  for (const k in CIPAD) if (o[k]) s += `<span class="cip ${o[k] > 0 ? 'art' : 'eks'}">${ik(k)}${o[k] > 0 ? '+' : '−'}${Math.abs(o[k])}</span>`;
  if (o.dk) s += `<span class="cip">${ik('saat')}${o.dk >= 60 ? Math.floor(o.dk / 60) + ' sa ' : ''}${o.dk % 60 ? o.dk % 60 + ' dk' : ''}</span>`;
  return s ? `<span class="cipler">${s}</span>` : '';
}
/* satir: {ad, acik, cip, kilit, fn, vurgu} */
function menu(ad, alt, satirlar) {
  const p = pencere(`<div class="pen ${satirlar.length > 1 ? 'genis' : ''}">${baslik(ad, alt)}<div class="govde">${satirlar.map((s, i) => `<button class="sec ${s.vurgu && !s.kilit ? 'vurgu' : ''}" data-i="${i}" ${s.kilit ? 'disabled' : ''}><b>${s.ad}</b>${s.acik ? `<small>${s.acik}</small>` : ''}${s.kilit ? `<small class="kilit">${s.kilit}</small>` : ''}${s.cip ? cipler(s.cip) : ''}</button>`).join('')}</div></div>`);
  p.querySelector('.govde').onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; SES.tik(); const f = satirlar[b.dataset.i].fn; if (!satirlar[b.dataset.i].kal) kapatPencere(); f(); };
}

/* yüz resmi (SVG) */
function yuz(g) {
  const s = g.sac, uz = g.stil === 'uzun' ? `<rect x="11" y="18" width="36" height="38" rx="12" fill="${s}"/>` : g.stil === 'topuz' ? `<circle cx="29" cy="8" r="7" fill="${s}"/>` : g.stil === 'orgu' ? `<circle cx="11" cy="38" r="5" fill="${s}"/><circle cx="47" cy="38" r="5" fill="${s}"/><circle cx="10" cy="47" r="4" fill="${s}"/><circle cx="48" cy="47" r="4" fill="${s}"/>` : g.stil === 'kabarik' ? `<circle cx="17" cy="16" r="8" fill="${s}"/><circle cx="29" cy="11" r="9" fill="${s}"/><circle cx="41" cy="16" r="8" fill="${s}"/>` : '';
  return `<svg class="yuz" viewBox="0 0 58 58" aria-hidden="true"><rect width="58" height="58" fill="#ffe9b0"/>${uz}<rect x="12" y="49" width="34" height="16" rx="8" fill="${g.ust}"/><rect x="14" y="14" width="30" height="33" rx="13" fill="${g.ten}"/><path d="M13 26c0-13 7-17 16-17s16 4 16 17c-5-1-8-4-10-7-5 4-14 5-22 7z" fill="${s}"/><ellipse cx="23" cy="31" rx="2.200" ry="3" fill="#241c22"/><ellipse cx="35" cy="31" rx="2.200" ry="3" fill="#241c22"/><path d="M25 38.500c2 2.500 6 2.500 8 0" stroke="#8c3b35" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="19" cy="36" r="2.500" fill="#ee8f7d" opacity=".6"/><circle cx="39" cy="36" r="2.500" fill="#ee8f7d" opacity=".6"/></svg>`;
}

/* sınav: [{ders,q}] → [{ders,ok}] */
function sinavYap(ad, sorular, sure, jokerler = {}) {
  return new Promise(bitir => {
    const son = []; let i = 0;
    const sor = () => {
      if (i >= sorular.length) { kapatPencere(); return bitir(son); }
      const { ders, q } = sorular[i], sik = karistir(q.slice(1)); let bitti = false, kalan = sure, onceki = performance.now();
      const p = pencere(`<div class="pen sinav">${baslik(ad, `Soru ${i + 1} / ${sorular.length}`, `<span class="rozet" style="background:${DERSLER[ders].renk}">${DERSLER[ders].ad}</span>`, false)}<div class="sure"><i style="width:100%"></i></div><div class="govde"><div class="soru">${kacis(q[0])}</div><div class="siklar">${sik.map((s, j) => `<button class="sec sik" data-j="${j}"><b>${kacis(s)}</b></button>`).join('')}</div>${jokerler[ders] ? '<button class="buyuk ikinci" id="joker">Notlarını hatırla: iki şıkkı ele</button>' : ''}</div></div>`);
      const dug = [...p.querySelectorAll('.sik')], cizgi = p.querySelector('.sure i');
      const cevap = async j => {
        if (bitti) return; bitti = true; const ok = sik[j] === q[1]; son.push({ ders, ok });
        dug.forEach((b, k) => { b.disabled = true; if (sik[k] === q[1]) b.classList.add('dogru'); }); if (!ok && j >= 0) dug[j].classList.add('yanlis');
        ok ? SES.iyi() : SES.kotu(); await bekle(ok ? 800 : 1500); i++; sor();
      };
      dug.forEach((b, j) => b.onclick = () => cevap(j));
      const jo = p.querySelector('#joker'); if (jo) jo.onclick = () => { jokerler[ders]--; jo.remove(); karistir(dug.filter((_, k) => sik[k] !== q[1])).slice(0, 2).forEach(b => { b.classList.add('sil'); b.disabled = true; }); SES.tik(); };
      const say = () => { if (bitti || !p.isConnected) return; const n = performance.now(); kalan -= Math.min(0.25, (n - onceki) / 1000); onceki = n; cizgi.style.width = Math.max(0, kalan / sure * 100) + '%'; kalan <= 0 ? cevap(-1) : requestAnimationFrame(say); }; say();
    }; sor();
  });
}

/* kafe vardiyası */
const URUN = {
  kahve: ['Kahve', '<path d="M12 16h26l-3 28H15z" fill="#fff8ea" stroke="#7a4a30" stroke-width="2.500"/><path d="M13 24h24l-1.300 11H14.300z" fill="#c98a4b"/><rect x="10" y="11" width="30" height="6" rx="3" fill="#7a4a30"/>'],
  cay: ['Çay', '<path d="M17 9h18c1 8-4 10-4 15 0 6 5 7 3 17H18c-2-10 3-11 3-17 0-5-5-7-4-15z" fill="#c8371c" stroke="#fff" stroke-width="2"/><path d="M17 9h18l-1 5H18z" fill="#f3e3d8"/><ellipse cx="26" cy="43" rx="16" ry="3.500" fill="#2f6fde"/>'],
  tost: ['Tost', '<rect x="7" y="16" width="38" height="12" rx="6" fill="#e0a254"/><path d="M8 27h36l-4 6-5-4-6 6-6-5-6 4-6-4z" fill="#ffd34d"/><rect x="7" y="31" width="38" height="11" rx="5" fill="#c9853a"/><path d="M15 17l-3 8M25 17l-3 9M35 17l-3 9" stroke="#8a5320" stroke-width="2.500"/>'],
  kek: ['Kek', '<path d="M13 27h26l-4 17H17z" fill="#e8543f"/><path d="M20 28l1 15M26 28v15M32 28l-1 15" stroke="#fff" stroke-width="2"/><path d="M10 27c-1-6 4-7 6-8 1-6 6-9 10-9s9 3 10 9c2 1 7 2 6 8z" fill="#7a4a30"/><circle cx="26" cy="10" r="4" fill="#e23d5b"/>'],
  limon: ['Limonata', '<path d="M30 4 26 18" stroke="#e8543f" stroke-width="3"/><path d="M13 13h26l-3 32H16z" fill="#e9f8ff" stroke="#7fb8d4" stroke-width="2"/><path d="M14 20h24l-2.400 24H16.400z" fill="#ffe14d"/><circle cx="37" cy="14" r="7" fill="#ffd21f" stroke="#fff6b8" stroke-width="2"/>'],
  simit: ['Simit', '<circle cx="26" cy="27" r="13" fill="none" stroke="#b9682a" stroke-width="11"/><circle cx="26" cy="27" r="13" fill="none" stroke="#fff3c4" stroke-width="3" stroke-dasharray="1.500 5.500" stroke-linecap="round"/>']
};
const urunS = k => `<svg viewBox="0 0 52 52" aria-hidden="true">${URUN[k][1]}</svg>`;
function vardiyaOyna() {
  return new Promise(bitir => {
    const SURE = 35; let kalan = SURE, onceki = performance.now(), dogru = 0, siparis = [], verilen = [], bitti = false;
    const p = pencere(`<div class="pen sinav">${baslik('Vardiya başladı', 'Fişteki ürünlere dokun. Yanlış ürün iki saniye götürür.', '', false)}<div class="sure"><i></i></div><div class="govde" style="padding-top:12px"><div class="fis"></div><div class="tezgah">${Object.keys(URUN).map(k => `<button class="urun" data-u="${k}">${urunS(k)}${URUN[k][0]}</button>`).join('')}</div></div></div>`);
    const fis = p.querySelector('.fis'), alt = p.querySelector('header p');
    const ciz = () => fis.innerHTML = `<div>${siparis.map((u, i) => `<span class="${verilen[i] ? 'ok' : ''}">${urunS(u)}</span>`).join('')}</div>`;
    const yeni = () => { siparis = Array.from({ length: Math.min(4, 2 + Math.floor(dogru / 3)) }, () => sec(Object.keys(URUN))); verilen = siparis.map(() => false); ciz(); };
    p.querySelector('.tezgah').onpointerdown = e => {
      const b = e.target.closest('[data-u]'); if (!b || bitti) return; const i = siparis.findIndex((u, i) => u === b.dataset.u && !verilen[i]);
      if (i < 0) { kalan -= 2; SES.kotu(); fis.classList.remove('hata'); void fis.offsetWidth; fis.classList.add('hata'); return; }
      verilen[i] = true; SES.tik(); if (verilen.every(Boolean)) { dogru++; SES.altin(); alt.textContent = `${dogru} sipariş hazır`; yeni(); } else ciz();
    };
    yeni();
    const say = () => { const n = performance.now(); kalan -= Math.min(0.25, (n - onceki) / 1000); onceki = n; p.querySelector('.sure i').style.width = Math.max(0, kalan / SURE * 100) + '%'; if (kalan <= 0) { bitti = true; kapatPencere(); bitir(dogru); } else requestAnimationFrame(say); }; say();
  });
}

/* karakter tasarımı: solda 3D karakter (sürükleyince döner), sağda seçenekler */
let gSekme = 'yuz';
const GSEK = { yuz: 'Yüz', sac: 'Saç', giysi: 'Kıyafet' };
function rastgeleGorunum(g) {
  Object.assign(g, { ten: sec(TENLER), goz: sec(GOZLER), yuz: sec(YUZLER)[0], sakal: sec(['yok', 'yok', 'yok', ...SAKALLAR.map(x => x[0])]), boy: sec(BOYLAR)[0], stil: sec(SAC_STIL)[0], sac: sec(SACLAR), ustStil: sec(UST_STIL)[0], ust: sec(USTLER), altStil: sec(ALT_STIL)[0], alt: sec(ALTLAR), ayak: sec(AYAKKABI), canta: sec(CANTALAR) });
}
function gorunumPenceresi(g, { ad, sahip, dugme, degisti, bitti, kapan }) {
  const yeni = ad != null;
  const ciz = () => {
    const r = (n, k, d) => `<h3>${n}</h3><div class="renkler">${d.map((c, i) => `<button data-k="${k}" data-v="${c}" aria-pressed="${g[k] === c}" aria-label="${n} rengi ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
    const y = (n, k, d) => `<h3>${n}</h3><div class="yazilar">${d.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${g[k] === v}">${t}</button>`).join('')}</div>`;
    const govde = { yuz: () => r('Ten', 'ten', TENLER) + r('Göz', 'goz', GOZLER) + y('Yüz', 'yuz', YUZLER) + y('Sakal', 'sakal', SAKALLAR) + y('Boy', 'boy', BOYLAR), sac: () => y('Model', 'stil', SAC_STIL) + r('Renk', 'sac', SACLAR), giysi: () => y('Üst', 'ustStil', UST_STIL) + r('Üst rengi', 'ust', USTLER) + y('Alt', 'altStil', ALT_STIL) + r('Alt rengi', 'alt', ALTLAR) + r('Ayakkabı', 'ayak', AYAKKABI) + r('Çanta', 'canta', CANTALAR) + y('Aksesuar', 'aksesuar', sahip.map(a => [a, AKSESUAR[a][0]])) }[gSekme]();
    const adDeger = $('adGir') ? $('adGir').value : ad; penKapaninca = null;
    const p = pencere(`<div class="pen gorunum">${yeni ? `<div class="adsatir"><label for="adGir">Adın ne?</label><input id="adGir" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="İsmini yaz"></div>` : baslik('Gardırop', 'Yeni aksesuarlar markette', '', true)}<div class="gsek" role="tablist">${Object.keys(GSEK).map(k => `<button role="tab" data-g="${k}" aria-selected="${k === gSekme}">${GSEK[k]}</button>`).join('')}<button data-g="rast">Rastgele</button></div><div class="govde">${govde}</div><div class="galt"><button class="buyuk" id="gBitti">${dugme}</button></div></div>`, { saydam: true, kapaninca: kapan ? bitti : null });
    if (yeni) $('adGir').value = adDeger;
    p.onclick = e => {
      const b = e.target.closest('[data-k]'), s = e.target.closest('[data-g]'), kay = p.querySelector('.govde').scrollTop;
      if (b) { g[b.dataset.k] = b.dataset.v; SES.tik(); degisti(g); ciz(); $('perde').querySelector('.govde').scrollTop = kay; }
      if (s) { SES.tik(); if (s.dataset.g === 'rast') { rastgeleGorunum(g); degisti(g); } else gSekme = s.dataset.g; ciz(); }
    };
    $('gBitti').onclick = () => {
      if (!yeni) { SES.iyi(); return kapatPencere(); }
      const a = $('adGir').value.trim(); if (!a) { SES.kotu(); $('adGir').placeholder = 'Önce ismini yaz'; $('adGir').classList.add('eksik'); return $('adGir').focus(); }
      SES.iyi(); $('adGir').blur(); kapatPencere(); bitti(a);
    };
  }; ciz();
}
