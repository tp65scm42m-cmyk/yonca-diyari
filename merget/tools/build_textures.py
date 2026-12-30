#!/usr/bin/env python3
"""Poly Haven (CC0) dokularını oyunun boyutuna ve rengine getirir. Kullanım: build_textures.py <fitout dokuları> <merget/assets/tex>"""
import sys, numpy as np
from PIL import Image, ImageFilter
I, O = sys.argv[1:3]; r = np.random.default_rng(3)
def grade(n, sat, col, con=1):
    a = np.asarray(Image.open(f'{I}/{n}').convert('RGB')).astype('f4') / 255; g = a.mean(2, keepdims=True); a = g + (a - g) * sat; a = (a / a.mean() - 1) * con + 1; return Image.fromarray((np.clip(a * np.array(col) / 255, 0, 1) * 255).astype('u1'))
def save(im, n): im.resize((512, 512), Image.LANCZOS).save(f'{O}/{n}.webp', quality=84, method=6)
def normal(h, k):
    dx, dy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0); n = np.dstack([-dx * k, dy * k, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return Image.fromarray(((n * .5 + .5) * 255).astype('u1'))
for src, n, sat, col, con in [('wall.brick-white', 'brick', .8, (118, 108, 98), 1.1), ('floor.tile', 'tile', .35, (150, 146, 134), 1.2), ('wall.plaster-white', 'plaster', .5, (178, 172, 150), 1.2), ('floor.walnut', 'planks', .7, (96, 78, 62), 1.1), ('wall.oak', 'door', .9, (112, 82, 58), 1.1), ('wall.concrete', 'concrete', .5, (140, 138, 132), 1.1)]:
    save(grade(src + '_0.webp', sat, col, con), n); save(Image.open(f'{I}/{src}_1.webp').convert('RGB'), n + '_n')
def noise(z): 
    a = r.integers(0, 255, (z, z)).astype('u1'); a = np.pad(a, 2, mode='wrap'); s = 512 // z; return np.asarray(Image.fromarray(a).resize((512 + 4 * s, 512 + 4 * s), Image.BICUBIC)).astype('f4')[2 * s:2 * s + 512, 2 * s:2 * s + 512] / 255
stones = noise(256) * .5 + noise(128) * .5; h = np.clip((stones - .35) * 2, 0, 1); low = noise(8) * .6 + noise(16) * .4; base = 46 + 34 * h * (.6 + .4 * noise(256)) + 26 * (low - .5)
save(Image.fromarray(np.clip(np.dstack([base, base * 1.0, base * 1.03]), 0, 255).astype('u1')), 'asphalt'); save(normal(h, 1.4), 'asphalt_n')
