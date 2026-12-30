"""Karakter tarifleri: vücut, yüz, saç, kıyafet, renk."""
def macro(g, age, muscle='averagemuscle', weight='averageweight', w=1, race='caucasian'):
    return {f'macrodetails/{race}-{g}-{age}': w, f'macrodetails/universal-{g}-{age}-{muscle}-{weight}': w}
def mix(*ds):
    r = {}
    for d in ds:
        for k, v in d.items(): r[k] = r.get(k, 0) + v
    return r
def lr(n, w): return {n: w, n.replace('/l-', '/r-'): w}
EX = 'expression/units/caucasian/'

def PEOPLE(tint, tex, clothes, Image, F, np):
    def outfit(n, shirt, jeans, amt=1): s, o, m = clothes(n, shirt, jeans, amt=amt); return Image.composite(o, s, m)
    def grime(im, k=.5):
        r = np.random.default_rng(9); a = np.asarray(im.convert('RGB')).astype('f4'); n = sum(np.asarray(Image.fromarray(r.integers(0, 255, (z, z)).astype('u1')).resize(im.size, Image.BICUBIC)).astype('f4') / 255 * w for z, w in ((9, .5), (40, .3), (160, .2)))
        return Image.fromarray(np.clip(a * (1 - k * np.clip((n - .38) * 3, 0, 1))[..., None] + np.array([10, 6, 2]) * k * n[..., None], 0, 255).astype('u1'))
    def pale(k, c=(205, 200, 185)): return lambda im: Image.blend(im, Image.new('RGB', im.size, c), k)
    def veins(k, c, seed=2, lines=260):                                # soluk ten + mor damarlar + kir
        def fx(im):
            from PIL import ImageDraw
            r = np.random.default_rng(seed); im = Image.blend(im, Image.new('RGB', im.size, c), k); v = Image.new('L', im.size, 0); d = ImageDraw.Draw(v)
            for _ in range(lines):
                x, y, a = r.uniform(0, 1024), r.uniform(0, 1024), r.uniform(0, 6.3)
                for i in range(int(r.integers(8, 26))): a += r.normal(0, .5); x2, y2 = x + np.cos(a) * 9, y + np.sin(a) * 9; d.line([(x, y), (x2, y2)], fill=int(r.integers(60, 150)), width=int(r.integers(1, 4))); x, y = x2, y2
            return grime(Image.composite(Image.new('RGB', im.size, (52, 40, 66)), im, v.filter(F.GaussianBlur(1.6))), .4)
        return fx
    return {
        'june': dict(shape=mix(macro('female', 'young', weight='minweight', w=.75), macro('female', 'old', weight='minweight', w=.25), {'armslegs/l-hand-fingers-length-incr': .5, 'armslegs/r-hand-fingers-length-incr': .5, 'head/head-oval': .6}, lr('cheek/l-cheek-volume-decr', 1), lr('eyes/l-eye-bag-incr', .7), {EX + 'eye-left-opened-up': .8, EX + 'eye-right-opened-up': .8}),
            size=1.01, two=1, curl=(.2, .3, .25), outfit='aethelraed_flapper_dress', img=grime(tint(tex('outfit_aethelraed_flapper_dress_solid.jpg'), (188, 184, 172)), .75), hair='long01', haircol=(26, 23, 24), brow='eyebrow002', eyes='ice', teeth='teeth_base', holes=.3, skin='skin_young_caucasian_female', skinfx=veins(.5, (166, 172, 176))),
        'caller': dict(shape=mix(macro('male', 'old', weight='minweight', w=.6), macro('male', 'young', 'minmuscle', 'minweight', w=.4), {'armslegs/l-hand-fingers-length-incr': 1, 'armslegs/r-hand-fingers-length-incr': 1, 'head/head-scale-vert-incr': .8}, lr('armslegs/l-lowerarm-scale-vert-incr', 2.2), lr('armslegs/l-upperarm-scale-vert-incr', 1.6), lr('cheek/l-cheek-volume-decr', 1), lr('cheek/l-cheek-bones-incr', .8)),
            size=1.05, curl=(.25, .4, .4), outfit='male_worksuit01', img=grime(tint(tex('outfit_male_worksuit01.jpg'), (120, 132, 138)), .8), eyes='blackbrown', teeth='teeth_shape05', holes=.44, skin='skin_old_caucasian_male', skinfx=veins(.7, (150, 150, 146), 5, 420)),
        'dop': dict(shape=mix(macro('female', 'young', weight='averageweight', w=.7), macro('female', 'young', weight='minweight', w=.3), {'head/head-oval': .5, 'nose/nose-scale-horiz-decr': .3, 'mouth/mouth-scale-horiz-incr': .9, EX + 'mouth-corner-puller': 1, EX + 'eye-left-opened-up': 1, EX + 'eye-right-opened-up': 1}, lr('eyes/l-eye-scale-incr', .5)),
            size=1, outfit='female_casualsuit01', img=grime(outfit('female_casualsuit01', (140, 34, 28), (100, 104, 116)), .45), shoes='shoes04', hair='ponytail01', haircol=(104, 52, 32), brow='eyebrow004', eyes='blackbrown', teeth='teeth_base', holes=.3, skin='skin_young_caucasian_female', skinfx=veins(.3, (170, 172, 172), 7, 90)),
        'merget': dict(shape=mix(macro('female', 'young', weight='averageweight', w=.7), macro('female', 'young', weight='minweight', w=.3), {'head/head-oval': .5, 'nose/nose-scale-horiz-decr': .3, 'mouth/mouth-scale-horiz-incr': .2, EX + 'eyebrows-left-inner-up': .3, EX + 'eyebrows-right-inner-up': .3}, lr('eyes/l-eye-scale-incr', .35)),
            size=1, outfit='female_casualsuit01', img=outfit('female_casualsuit01', (168, 44, 36), (120, 125, 140)), shoes='shoes04', hair='ponytail01', haircol=(120, 62, 38), brow='eyebrow004', eyes='brown', skin='skin_young_caucasian_female'),
        'nora': dict(shape=mix(macro('female', 'old', w=.45), macro('female', 'young', weight='maxweight', w=.2), macro('female', 'young', w=.35), {'head/head-fat-incr': .2, 'nose/nose-scale-horiz-incr': .15}, lr('eyes/l-eye-bag-incr', .55)),
            size=.99, outfit='female_casualsuit01', img=grime(outfit('female_casualsuit01', (92, 158, 160), (150, 156, 170)), .15), shoes='shoes04', hair='bob01', haircol=(126, 104, 84), brow='eyebrow004', eyes='green', skin='skin_middleage_caucasian_female'),
        'earl': dict(shape=mix(macro('male', 'old', weight='maxweight', w=.3, race='african'), macro('male', 'young', weight='maxweight', w=.3, race='african'), macro('male', 'old', w=.4, race='african'), {'head/head-square': .3, 'neck/neck-double-incr': .3}, lr('eyes/l-eye-bag-incr', .4)),
            size=1.04, outfit='male_worksuit01', img=grime(tint(tex('outfit_male_worksuit01.jpg'), (150, 112, 74), .75), .4), shoes='shoes01', hair='short01', haircol=(120, 116, 110), brow='eyebrow008', eyes='brown', skin='skin_old_african_male'),
        'milo': dict(shape=mix(macro('male', 'young', weight='minweight', w=.5, race='asian'), macro('male', 'young', w=.5, race='asian'), {'head/head-oval': .4, EX + 'eyebrows-left-inner-up': .2, EX + 'eyebrows-right-inner-up': .2}),
            size=1.0, outfit='male_casualsuit04', img=grime(tex('outfit_male_casualsuit04.jpg'), .1), shoes='shoes02', hair='short01', haircol=(34, 30, 32), brow='eyebrow006', eyes='brown', skin='skin_young_asian_male'),
        'hank': dict(shape=mix(macro('male', 'old', weight='maxweight', w=.42), macro('male', 'old', w=.2), macro('male', 'young', weight='maxweight', w=.38), {'head/head-square': .5, 'head/head-fat-incr': .3, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-volume-incr': .4, 'nose/nose-hump-incr': .4, 'neck/neck-double-incr': .5, 'chin/chin-width-incr': .4}, lr('eyes/l-eye-bag-incr', .5)),
            size=1.01, outfit='male_casualsuit05', img=grime(tex('outfit_male_casualsuit05.jpg'), .35), shoes='shoes01', hair='short04', haircol=(150, 142, 132), brow='eyebrow008', eyes='lightblue', skin='skin_old_caucasian_male'),
        'dale': dict(shape=mix(macro('male', 'young', weight='minweight', w=.35), macro('male', 'young', w=.35), macro('male', 'old', weight='minweight', w=.3), {'head/head-scale-vert-incr': .3, 'head/head-triangular': .35, 'nose/nose-scale-vert-incr': .3, 'nose/nose-curve-convex': .4, 'chin/chin-prominent-incr': .3, 'mouth/mouth-scale-horiz-incr': .4, EX + 'mouth-corner-puller': .55}, lr('eyes/l-eye-bag-incr', .6), lr('cheek/l-cheek-volume-decr', .5), lr('cheek/l-cheek-bones-incr', .4)),
            size=1.04, outfit='male_casualsuit03', img=grime(outfit('male_casualsuit03', (92, 98, 78), (95, 98, 108)), .3), shoes='shoes02', hair='short02', haircol=(74, 56, 40), brow='eyebrow006', eyes='ice', skin='skin_middleage_caucasian_male', skinfx=pale(.16)),
        'man': dict(shape=mix(macro('male', 'young', weight='minweight', w=.35), macro('male', 'young', w=.35), macro('male', 'old', weight='minweight', w=.3), {'armslegs/l-hand-fingers-length-incr': .5, 'armslegs/r-hand-fingers-length-incr': .5}, lr('eyes/l-eye-height2-incr', 1), lr('eyes/l-eye-height1-incr', .6), lr('eyes/l-eye-height3-incr', .6), {EX + 'eye-left-opened-up': 1, EX + 'eye-right-opened-up': 1}),
            size=1.07, sack=1, curl=(.35, .6, .5), outfit='male_casualsuit03', img=grime(outfit('male_casualsuit03', (46, 44, 40), (46, 47, 50)), .7), over='male_worksuit01', overimg=grime(tint(tex('outfit_male_worksuit01.jpg'), (74, 70, 58)), .85), shoes='shoes01', eyes='ice', skin='skin_old_caucasian_male', skinfx=pale(.62, (58, 40, 34))),
    }
