#!/usr/bin/env python3
"""CC0 MakeHuman verisinden (npm: ara3d-data) oyunun insanlarını üretir.
Kullanım: build_people.py <ara3d-data/assets> <merget/assets> [linen.webp]"""
import base64
import sys, json, gzip, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A, OUT, LINEN = sys.argv[1], sys.argv[2], sys.argv[3]
rng = np.random.default_rng(4)

def pack(p):
    b = gzip.decompress(open(f'{A}/{p}', 'rb').read()); n = int.from_bytes(b[4:8], 'little'); h = json.loads(b[8:8 + n]); o = 8 + n
    T = {'Uint32Array': 'u4', 'Float32Array': 'f4', 'Uint8Array': 'u1', 'Int16Array': 'i2', 'Uint16Array': 'u2', 'Int8Array': 'i1'}
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']).copy() for a in h['arrays']}, h['arrays']
CAT = json.load(open(f'{A}/catalog.json'))
BM, B, _ = pack('base.pack'); TM, TT, TA = pack('targets.pack')
if '--info' in sys.argv:
    print(TA); print(' '.join(k for k in TM['targets'])); sys.exit()
BASE = B['positions'].reshape(-1, 3).astype('f8'); names = [b['name'] for b in BM['bones']]; par = {b['name']: b['parent'] for b in BM['bones']}
CORE = ['root', 'spine05', 'spine03', 'spine01', 'neck01', 'head', 'jaw'] + [f'{n}.{s}' for s in 'LR' for n in ('clavicle', 'upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot')]
def core(n):
    while n not in CORE: n = par[n]
    return CORE.index(n)
CMAP = np.array([core(n) for n in names])
W = np.zeros((len(BASE), len(names)))
for v in range(len(BASE)):
    a, b = B['wOff'][v], B['wOff'][v + 1]; W[v, B['wBone'][a:b]] = B['wVal'][a:b]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

def target(name):
    """Biçim 2: değerler hedef başına fark kodlu, alçak/yüksek bayt düzlemleri ayrı."""
    o, n, s = TM['targets'][name]; u = lambda k: np.cumsum(TT[k + 'lo'][o:o + n].astype('i4') | (TT[k + 'hi'][o:o + n].astype('i4') << 8)).astype('u2').astype('i2')
    return np.cumsum(TT['idx'][o:o + n].astype('i8')) & 0xffff, np.stack([u(k) for k in 'xyz'], 1) * s

def proxy(f, V):
    m, a, _ = pack(f); R, w, off = a['refs'].reshape(-1, 3), a['weights'].reshape(-1, 3), a['offsets'].reshape(-1, 3)
    sc = np.array([1 if s is None else abs(V[s[0]][i] - V[s[1]][i]) / s[2] for i, s in enumerate(m['scale'])])
    P = (V[R] * w[..., None]).sum(1) + off * sc; WW = (W[R] * w[..., None]).sum(1); WW = np.maximum(WW, 0); WW /= np.maximum(WW.sum(1, keepdims=True), 1e-9)
    return P, WW, faces(a), a['uvs'].reshape(-1, 2), a.get('deleteVerts', np.zeros(0, int)), m
def faces(a):
    fv, fu = a['faceVerts'], a['faceUVs']; F = []
    sz = a['faceSizes'] if 'faceSizes' in a else np.full(len(fv) // 4, 4); o = 0
    for s in map(int, sz):
        for k in range(1, s - 1): F.append([(fv[o], fu[o]), (fv[o + k], fu[o + k]), (fv[o + k + 1], fu[o + k + 1])])
        o += s
    return np.array(F)          # (üçgen, köşe, [v, uv])

def rot(ax, a):
    ax = ax / np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K

def curl_fingers(V, J, amount):
    """Parmakları hafif kıvırır; iskelet sonra tek el kemiğine iner."""
    M = {}; bones = {b['name']: b for b in BM['bones']}
    for s in 'LR':
        c = J[f'wrist.{s}____head']; a = J[f'finger2-1.{s}____head'] - c; b = J[f'finger5-1.{s}____head'] - c; nrm = np.cross(a, b) * (1 if s == 'L' else -1); nrm /= np.linalg.norm(nrm)
        for f in range(2, 6):
            T = np.eye(4)
            for k in range(1, 4):
                n = f'finger{f}-{k}.{s}'; h, t = J[n + '____head'], J[n + '____tail']; ax = np.cross(t - h, nrm); R = rot(ax, amount[k - 1] * (0.8 + f * 0.08)); L = np.eye(4); L[:3, :3] = R; L[:3, 3] = h - R @ h; T = T @ L; M[n] = T
    P = np.zeros_like(V); H = np.c_[V, np.ones(len(V))]
    for i, n in enumerate(names):
        w = W[:, i]; k = w > 0
        if k.any(): P[k] += w[k, None] * ((H[k] @ M[n].T)[:, :3] if n in M else V[k])
    return P

def tint(img, col, amt=1.0):
    a = np.asarray(img.convert('RGB')).astype('f4') / 255; g = a.mean(2, keepdims=True); c = np.array(col) / 255
    return Image.fromarray((np.clip(a * (1 - amt) + g * c * amt, 0, 1) * 255).astype('u1'))
def tex(n, size=1024): return Image.open(f'{A}/textures/{n}').resize((size, size), Image.LANCZOS)
def maybe(n): return tex(n) if os.path.exists(f'{A}/textures/{n}') else None
def item(kind, i): return next(x for x in CAT[kind] if x['id'] == i)

def sack(V, J, w_full):
    """Kafaya oturan çuval: her yönde kafanın yarıçapı + pay, sonra kırışık ve boyun büzgüsü."""
    c = (J['head____head'] + J['head____tail']) / 2 + [0, -.05, .25]; hw = W[:, [i for i, n in enumerate(names) if CORE[CMAP[i]] in ('head', 'jaw')]].sum(1); hv = V[:13380][hw[:13380] > .5] - c
    r = np.linalg.norm(hv, axis=1); d = hv / r[:, None]; NU, NV = 96, 64; P = np.zeros((NV + 1, NU + 1, 3)); th = np.linspace(0, 2 * np.pi, NU + 1)
    vmax = 2.4; R = np.zeros((NV + 1, NU + 1))
    for j in range(NV + 1):
        ph = vmax * j / NV
        for i in range(NU):
            q = np.array([np.sin(ph) * np.sin(th[i]), np.cos(ph), np.sin(ph) * np.cos(th[i])]); k = d @ q; R[j, i] = np.percentile(r[k > .965], 90) if (k > .965).any() else 0
    R[:, NU] = R[:, 0]
    for _ in range(5): R[:, :NU] = (R[:, :NU] * 2 + np.roll(R[:, :NU], 1, 1) + np.roll(R[:, :NU], -1, 1) + np.r_[R[:1, :NU], R[:-1, :NU]] + np.r_[R[1:, :NU], R[-1:, :NU]]) / 6
    R[:, NU] = R[:, 0]; R += .09
    nk = (J['neck01____head'] + J['neck02____head']) / 2 if 'neck02____head' in J else J['neck01____head']
    for j in range(NV + 1):
        ph = vmax * j / NV
        for i in range(NU + 1):
            t = th[i]; f = np.clip((ph - 1.2) / .95, 0, 1); wr = .035 * np.sin(5 * t + 2 * np.sin(3 * ph)) * np.sin(ph) ** 2 * .35 + f ** 2 * .07 * np.sin(17 * t + 1.3 * np.sin(5 * t)) + .022 * np.sin(9 * ph + 3 * t)
            corner = .16 * max(0, np.sin(ph)) * abs(np.sin(t)) ** 12 * np.exp(-((ph - .55) / .28) ** 2)
            P[j, i] = c + (R[j, i] + wr + corner) * np.array([np.sin(ph) * np.sin(t), np.cos(ph), np.sin(ph) * np.cos(t)])
    rows = [P[j] for j in range(NV + 1)]; last = rows[-1]
    for k, (y, s, fl) in enumerate([(-.16, .93, .03), (-.34, .95, .03), (-.6, 1.18, .07), (-.85, 1.42, .09)]):   # büzgü ve saçak
        ring = np.array([[nk[0] + (last[i][0] - nk[0]) * s * (1 + fl * np.sin(19 * th[i])), last[i][1] + y * (1 if k < 3 else 1 + .14 * np.sin(7 * th[i]) + .1 * np.sin(23 * th[i])), nk[2] + (last[i][2] - nk[2]) * s * (1 + fl * np.sin(19 * th[i]))] for i in range(NU + 1)]); rows.append(ring)
    P = np.array(rows); nr = len(P); uv = np.array([[[i / NU, 1 - j / (nr - 1)] for i in range(NU + 1)] for j in range(nr)]).reshape(-1, 2); F = []
    for j in range(nr - 1):
        for i in range(NU):
            a, b, e, f = j * (NU + 1) + i, j * (NU + 1) + i + 1, (j + 1) * (NU + 1) + i, (j + 1) * (NU + 1) + i + 1; F += [[(a, a), (e, e), (b, b)], [(b, b), (e, e), (f, f)]]
    w = np.zeros((nr * (NU + 1), len(names))); y = P.reshape(-1, 3)[:, 1]; k = np.clip((y - nk[1] + .1) / .9, .1, 1); w[:, names.index('head')] = k; w[:, names.index('neck01')] = 1 - k
    def at(x, y):                                                    # önden bakınca (x, y) noktasını örten kumaşın doku yeri
        q = P.reshape(-1, 3); k = np.where((q[:, 2] > c[2] + .3), np.hypot(q[:, 0] - x, q[:, 1] - y), 9); i = np.argsort(k)[:4]; w4 = 1 / (k[i] + 1e-3); uu = (uv[i, 0] + .5) % 1 - .5; return (uu * w4).sum() / w4.sum(), 1 - (uv[i, 1] * w4).sum() / w4.sum()
    eyes = [at(*(J[f'eye.{s}____head'] * [1, 1, 1])[:2]) for s in 'LR']; mouth = at(0, J['jaw____tail'][1] + .7)[1]; neck = 1 - uv[(NV + 1) * (NU + 1), 1]
    return P.reshape(-1, 3), w, np.array(F), uv, sack_tex(eyes, mouth, neck)

def sack_tex(eyes, mouth, neck, S=1024):
    b = Image.open(LINEN).convert('L'); t = Image.new('L', (S, S)); q = b.resize((256, 256), Image.LANCZOS)
    for x in range(0, S, 256):
        for y in range(0, S, 256): t.paste(q, (x, y))
    a = np.asarray(t).astype('f4'); a = (a - a.mean()) / a.std(); yy, xx = np.mgrid[0:S, 0:S]
    weave = .5 * np.sin(xx * 2 * np.pi / 5) * np.sign(np.sin(yy * np.pi / 5)) + .5 * np.sin(yy * 2 * np.pi / 5) * np.sign(np.sin(xx * np.pi / 5))
    low = np.asarray(Image.fromarray(rng.integers(0, 255, (12, 12)).astype('u1')).resize((S, S), Image.BICUBIC)).astype('f4') / 255
    col = np.array([134, 112, 78])[None, None] * (1 + .1 * a + .11 * weave + .5 * (low - .5))[..., None]
    im = Image.fromarray(np.clip(col, 0, 255).astype('u1')); st = Image.new('L', (S, S), 0); d = ImageDraw.Draw(st); al = Image.new('L', (S, S), 255); da = ImageDraw.Draw(al); ln = Image.new('L', (S, S), 0); dl = ImageDraw.Draw(ln)
    f = lambda u: ((u + .5) % 1) * S                                    # yüz dokunun ortasına gelsin (dikiş arkada)
    for (u, v), rx, ry in zip(eyes, (24, 27), (20, 25)):
        x, y = f(u), v * S; d.ellipse([x - 46, y - 40, x + 46, y + 62], fill=235); pts = [(x + np.cos(k / 26 * 2 * np.pi) * rx * rng.uniform(.82, 1.16), y + np.sin(k / 26 * 2 * np.pi) * ry * rng.uniform(.8, 1.2)) for k in range(26)]; da.polygon(pts, fill=0)
        for _ in range(26): k = rng.uniform(0, 6.28); dl.line([(x + np.cos(k) * rx, y + np.sin(k) * ry), (x + np.cos(k) * (rx + rng.uniform(4, 12)), y + np.sin(k) * (ry + rng.uniform(4, 12)))], fill=200, width=1)
        for _ in range(4): xx0 = x + rng.uniform(-14, 14); d.line([(xx0, y + 10), (xx0 + rng.uniform(-8, 8), y + rng.uniform(50, 130))], fill=230, width=int(rng.integers(5, 11)))
    my = mouth * S; pts = [(S / 2 + x, my + (abs(x) / 62) ** 2 * -26 + 5 * np.sin(x * .13) + (4 if x > 0 else -2)) for x in range(-66, 67, 4)]; dl.line(pts, fill=255, width=5); d.line(pts, fill=235, width=46)
    for x, y in pts[1::3]: dl.line([(x - 3, y - 13 + rng.uniform(-3, 3)), (x + 4, y + 12 + rng.uniform(-3, 3))], fill=235, width=3)
    for _ in range(9): x, y = rng.uniform(0, S), rng.uniform(.3, 1) * S; r = rng.uniform(20, 80); d.ellipse([x - r, y - r, x + r, y + r * 1.4], fill=int(rng.uniform(40, 110)))
    dl.line([(S / 2 + 40, 10), (S / 2 + 52, my - 150)], fill=120, width=2)
    for y in range(20, int(my - 150), 14): dl.line([(S / 2 + 34, y), (S / 2 + 56, y + 5)], fill=170, width=2)
    d.line([(0, neck * S), (S, neck * S)], fill=230, width=26); dl.line([(0, neck * S - 5), (S, neck * S - 5)], fill=255, width=4); dl.line([(0, neck * S + 6), (S, neck * S + 6)], fill=255, width=4)
    for x in range(0, S, 9): dl.line([(x, neck * S - 6), (x + 7, neck * S + 6)], fill=190, width=2)
    st = st.filter(ImageFilter.GaussianBlur(13)); im = Image.composite(Image.new('RGB', (S, S), (38, 20, 13)), im, st); im = Image.composite(Image.new('RGB', (S, S), (13, 8, 6)), im, ln.filter(ImageFilter.GaussianBlur(.7)))
    yy = np.arange(S) / S; g = np.clip((yy - .72) / .28, 0, 1)[:, None, None] * .45; im = Image.fromarray((np.asarray(im) * (1 - g)).astype('u1')); im.putalpha(al)
    return ImageChops.offset(im, S // 2, 0)

def normals(P, F):
    n = np.zeros_like(P); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; fn = np.cross(b - a, c - a)
    for k in range(3): np.add.at(n, F[:, k], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def build(name, o):
    V = BASE.copy()
    for t, w in o['shape'].items():
        i, d = target(t); V[i] += d * w
    joints = lambda V: {k: V[v].mean(0) for k, v in BM['joints'].items()}
    for b in BM['bones']: BM['joints'].setdefault(b['name'] + '____head', BM['joints'].get(b['head'])); BM['joints'].setdefault(b['name'] + '____tail', BM['joints'].get(b['tail']))
    J = joints(V); V = curl_fingers(V, J, o.get('curl', (.3, .42, .3)))
    parts = []; hide = np.zeros(len(V), bool)
    def add(kind, i, img, normal=None, mat=None):
        P, w, F, uv, dele, m = proxy(item(kind, i)['file'], V); hide[dele] = True; parts.append(dict(n=kind, P=P, W=w, F=F, uv=uv, img=img, nrm=normal, **(mat or {}))); return parts[-1]
    if 'outfit' in o: add('outfits', o['outfit'], o['img'], maybe(f"outfit_{o['outfit']}_normal.jpg"), {'r': .9, 'two': o.get('two')})
    if 'over' in o: add('outfits', o['over'], o['overimg'], tex(f"outfit_{o['over']}_normal.jpg"), {'r': .85})
    if 'shoes' in o: add('shoes', o['shoes'], tint(tex(f"outfit_{o['shoes']}.jpg", 512), o.get('shoecol', (120, 105, 90)), .85), None, {'r': .6})
    if 'hair' in o:
        h = tex(f"hair_{o['hair']}_dye.png").convert('RGBA'); c = tint(h, o['haircol']); c.putalpha(h.getchannel('A')); add('hair', o['hair'], c, None, {'r': .62, 'a': 1})
        e = tex('eyebrows_' + o['brow'] + '.png', 256).convert('RGBA'); add('eyebrows', o['brow'], e, None, {'r': .8, 'a': 2})
    if 'teeth' in o: add('teeth', o['teeth'], tint(tex(f"teeth_{o['teeth']}.png", 512), (150, 132, 88)), None, {'r': .35})
    e = tex('eyelashes_eyelashes01.png', 256).convert('RGBA'); add('eyelashes', 'eyelashes01', e, None, {'r': .8, 'a': 2})
    P, w, F, uv, _, _ = proxy(CAT['eyeMesh'], V); parts.append(dict(n='eye', P=P, W=w, F=F, uv=uv, img=tex(f"eyes_{o['eyes']}.png", 512), nrm=None, r=.12))
    bf = faces(B); bf = bf[~hide[bf[:, :, 0]].all(1)]; buv = B['uvs'].reshape(-1, 2)
    if o.get('sack'):
        P, w, F, uv, im = sack(V, J, W); parts.append(dict(n='sack', P=P, W=w, F=F, uv=uv, img=im, nrm=None, r=.95, a=1, two=1)); hc = (J['head____head'] + J['head____tail']) / 2
        z = V[bf[:, :, 0]].mean(1); e = np.min([np.linalg.norm(z - J[f'eye.{s}____head'], axis=1) for s in 'LR'], axis=0); headw = W[:, [i for i, n in enumerate(names) if CORE[CMAP[i]] in ('head', 'jaw')]].sum(1)[bf[:, :, 0]].mean(1); bf = bf[(headw < .5) | (e < .55)]
    sk = tex(o['skin'] + '.jpg'); used = Image.new('L', sk.size, 0); dr = ImageDraw.Draw(used)
    for q in buv[bf[:, :, 1]]: dr.polygon([(x * 1024, (1 - y) * 1024) for x, y in q], fill=255, outline=255)
    used = used.filter(ImageFilter.MaxFilter(9)); sk = Image.composite(sk, Image.new('RGB', sk.size, o.get('fill', (200, 160, 135))), used)
    if 'holes' in o:                                                   # göz çukurlarını ve ağız kenarını karart
        d = Image.new('L', sk.size, 0); dd = ImageDraw.Draw(d); fv = bf[:, :, 0]; mid = V[fv].mean(1); hd = np.zeros(len(bf), bool)
        for s in 'LR': hd |= np.linalg.norm((mid - J[f'eye.{s}____head']) * [1, 1.15, 1], axis=1) < o['holes']
        tp = next(p for p in parts if p['n'] == 'teeth')['P']; tc = tp.mean(0); hd |= (np.linalg.norm(mid - tc, axis=1) < 1) & (mid[:, 2] < tp[:, 2].max() - .02)
        for q in buv[bf[hd][:, :, 1]]: dd.polygon([(x * 1024, (1 - y) * 1024) for x, y in q], fill=235, outline=235)
        sk = Image.composite(Image.new('RGB', sk.size, (14, 8, 8)), sk, d.filter(ImageFilter.GaussianBlur(7)))
    if 'skinfx' in o: sk = o['skinfx'](sk)
    parts.append(dict(n='skin', P=V, W=W, F=bf, uv=buv, img=sk, nrm=None, r=.62))
    foot = min(p['P'][np.unique(p['F'][:, :, 0])][:, 1].min() for p in parts); K = .1 * o.get('size', 1)
    pos, nor, uvs, si, sw, idx, meta, base = [], [], [], [], [], [], [], 0
    for p in parts:
        F = p['F']; n = normals(p['P'], F[:, :, 0]); key, inv = np.unique(F.reshape(-1, 2), axis=0, return_inverse=True); v, t = key[:, 0], key[:, 1]
        cw = np.zeros((len(v), len(CORE)))
        for i in range(len(names)): cw[:, CMAP[i]] += p['W'][v, i]
        top = np.argsort(-cw, 1)[:, :4]; ww = np.take_along_axis(cw, top, 1); ww /= ww.sum(1, keepdims=True); q = np.round(ww * 255).astype(int); q[:, 0] += 255 - q.sum(1)
        pos.append((p['P'][v] - [0, foot, 0]) * K); nor.append(n[v]); uvs.append(p['uv'][t]); si.append(top); sw.append(q); start = sum(len(x) for x in idx); idx.append(inv.reshape(-1) + base); base += len(v)
        f = f"{name}_{p['n']}.webp"; im = p['img']; im.save(f'{OUT}/{f}', quality=82, method=6); g = {'n': p['n'], 'start': start, 'count': len(idx[-1]), 'map': f, 'r': p['r']}
        if p.get('a'): g['a'] = p['a']
        if p.get('two'): g['two'] = 1
        if p['nrm']: f = f"{name}_{p['n']}_n.webp"; p['nrm'].resize((512, 512), Image.LANCZOS).convert('RGB').save(f'{OUT}/{f}', quality=84, method=6); g['nrm'] = f
        meta.append(g)
    pos, uvs = np.concatenate(pos), np.concatenate(uvs); s = 32767 / 2.2
    buf = [np.round(pos * s).astype('<i2').tobytes(), np.round(np.concatenate(nor) * 127).astype('i1').tobytes(), np.round(np.clip(uvs, 0, 1) * 65535).astype('<u2').tobytes(), np.concatenate(si).astype('u1').tobytes(), np.concatenate(sw).astype('u1').tobytes(), np.concatenate(idx).astype('<u4').tobytes()]
    order = [0, 2, 1, 3, 4, 5]; data = base64.b64encode(buf[5] + buf[0] + buf[2] + buf[1] + buf[3] + buf[4]).decode()
    bones = [{'n': n, 'p': CORE.index(core(par[n]) is not None and CORE[core(par[n])]) if par[n] else -1, 'h': [round(float(x), 4) for x in (J[n + '____head'] - [0, foot, 0]) * K]} for n in CORE]
    json.dump({'v': len(pos), 'i': int(sum(len(x) for x in idx)), 's': 1 / s, 'groups': meta, 'bones': bones, 'data': data}, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':')); print(name, len(pos), 'köşe', sum(len(x) for x in idx) // 3, 'üçgen', 'boy', round(pos[:, 1].max(), 2))

def clothes(outfit, shirt, jeans=(255, 255, 255), split=.42, amt=1):
    """Gömleği boyar, kotu olduğu gibi (karartarak) bırakır."""
    s, o = tint(tex(f'outfit_{outfit}_solid.jpg'), shirt, amt), tex(f'outfit_{outfit}.jpg').convert('RGB'); a = np.asarray(o).astype('f4'); o = Image.fromarray((a * np.array(jeans) / 255).astype('u1')); blue = (a[..., 2] > a[..., 0] * 1.18) & (a[..., 2] > 40); m = Image.fromarray((blue * 255).astype('u1')).filter(ImageFilter.MedianFilter(9))
    if 'female' in outfit: m = Image.new('L', s.size, 0); ImageDraw.Draw(m).rectangle([0, 440, 790, 1024], fill=255)
    return s, o, m
if __name__ == '__main__':
    from people import PEOPLE
    P = PEOPLE(tint, tex, clothes, Image, ImageFilter, np)
    for n in P:
        if len(sys.argv) < 5 or n in sys.argv[4:]: build(n, P[n])
