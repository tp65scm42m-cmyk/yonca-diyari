/* Oyunun kaynağı depoda açık durmaz: şifreyle kilitlenip kutu.js olarak saklanır.
   Kilitle:  SIFRE='…' node paket.mjs kilitle   (kaynak/ → kutu.js)
   Aç:       SIFRE='…' node paket.mjs ac        (kutu.js → kaynak/) */
import { readFileSync as oku, writeFileSync as yaz, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { webcrypto as w, createHash } from 'node:crypto';
import { dirname } from 'node:path';
process.chdir(import.meta.dirname);
const TUR = 600000, b64 = b => Buffer.from(b).toString('base64'), ham = s => new Uint8Array(Buffer.from(s, 'base64'));
const sifre = (process.env.SIFRE || '').toLowerCase().replace(/[^a-z0-9]/g, ''); if (!sifre) throw new Error('SIFRE ortam değişkeni gerekli');
const eski = existsSync('kutu.js') ? JSON.parse(oku('kutu.js', 'utf8').replace(/^window\.KUTU=|;\s*$/g, '')) : null;
const tuz = eski ? ham(eski.tuz) : w.getRandomValues(new Uint8Array(16));
const k = await w.subtle.importKey('raw', new TextEncoder().encode(sifre), 'PBKDF2', false, ['deriveKey']);
const anahtar = await w.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: TUR }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
const coz = async () => JSON.parse(new TextDecoder().decode(await w.subtle.decrypt({ name: 'AES-GCM', iv: ham(eski.iv) }, anahtar, ham(eski.veri))));
if (process.argv[2] === 'ac') {
  const d = await coz(); for (const [ad, icerik] of Object.entries(d)) { mkdirSync(dirname('kaynak/' + ad), { recursive: true }); yaz('kaynak/' + ad, icerik); } console.log('açıldı:', Object.keys(d).join(' '));
} else {
  if (eski) await coz(); // yanlış şifreyle üzerine yazmayı önler
  const d = {}; for (const ad of ['index.html', 'css/oyun.css', ...readdirSync('kaynak/js').map(a => 'js/' + a)]) d[ad] = oku('kaynak/' + ad, 'utf8');
  const iv = w.getRandomValues(new Uint8Array(12)), veri = await w.subtle.encrypt({ name: 'AES-GCM', iv }, anahtar, new TextEncoder().encode(JSON.stringify(d)));
  const s = `window.KUTU=${JSON.stringify({ tur: TUR, tuz: b64(tuz), iv: b64(iv), veri: b64(veri) })};\n`; yaz('kutu.js', s);
  const v = createHash('sha256').update(s).digest('hex').slice(0, 8); yaz('index.html', oku('index.html', 'utf8').replace(/kutu\.js(\?v=\w+)?/, 'kutu.js?v=' + v)); console.log('kilitlendi:', s.length, 'bayt, sürüm', v);
}
