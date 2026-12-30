"""Karakter tarifleri: vücut, yüz, saç, kıyafet, renk."""
def macro(g, age, muscle='averagemuscle', weight='averageweight', w=1):
    return {f'macrodetails/caucasian-{g}-{age}': w, f'macrodetails/universal-{g}-{age}-{muscle}-{weight}': w}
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
    return {
        'merget': dict(shape=mix(macro('female', 'young', weight='averageweight', w=.7), macro('female', 'young', weight='minweight', w=.3), {'head/head-oval': .5, 'nose/nose-scale-horiz-decr': .3, 'mouth/mouth-scale-horiz-incr': .2, EX + 'eyebrows-left-inner-up': .3, EX + 'eyebrows-right-inner-up': .3}, lr('eyes/l-eye-scale-incr', .35)),
            size=1, outfit='female_casualsuit01', img=outfit('female_casualsuit01', (168, 44, 36), (120, 125, 140)), shoes='shoes04', hair='ponytail01', haircol=(120, 62, 38), brow='eyebrow004', eyes='brown', skin='skin_young_caucasian_female'),
        'hank': dict(shape=mix(macro('male', 'old', weight='maxweight', w=.42), macro('male', 'old', w=.2), macro('male', 'young', weight='maxweight', w=.38), {'head/head-square': .5, 'head/head-fat-incr': .3, 'nose/nose-scale-horiz-incr': .5, 'nose/nose-volume-incr': .4, 'nose/nose-hump-incr': .4, 'neck/neck-double-incr': .5, 'chin/chin-width-incr': .4}, lr('eyes/l-eye-bag-incr', .5)),
            size=1.01, outfit='male_casualsuit05', img=grime(tex('outfit_male_casualsuit05.jpg'), .35), shoes='shoes01', hair='short04', haircol=(150, 142, 132), brow='eyebrow008', eyes='lightblue', skin='skin_old_caucasian_male'),
        'dale': dict(shape=mix(macro('male', 'young', weight='minweight', w=.35), macro('male', 'young', w=.35), macro('male', 'old', weight='minweight', w=.3), {'head/head-scale-vert-incr': .3, 'head/head-triangular': .35, 'nose/nose-scale-vert-incr': .3, 'nose/nose-curve-convex': .4, 'chin/chin-prominent-incr': .3, 'mouth/mouth-scale-horiz-incr': .4, EX + 'mouth-corner-puller': .55}, lr('eyes/l-eye-bag-incr', .6), lr('cheek/l-cheek-volume-decr', .5), lr('cheek/l-cheek-bones-incr', .4)),
            size=1.04, outfit='male_casualsuit03', img=grime(outfit('male_casualsuit03', (92, 98, 78), (95, 98, 108)), .3), shoes='shoes02', hair='short02', haircol=(74, 56, 40), brow='eyebrow006', eyes='ice', skin='skin_middleage_caucasian_male', skinfx=pale(.16)),
        'man': dict(shape=mix(macro('male', 'young', weight='minweight', w=.35), macro('male', 'young', w=.35), macro('male', 'old', weight='minweight', w=.3), {'armslegs/l-hand-fingers-length-incr': .5, 'armslegs/r-hand-fingers-length-incr': .5}, lr('eyes/l-eye-height2-incr', 1), lr('eyes/l-eye-height1-incr', .6), lr('eyes/l-eye-height3-incr', .6), {EX + 'eye-left-opened-up': 1, EX + 'eye-right-opened-up': 1}),
            size=1.07, sack=1, curl=(.35, .6, .5), outfit='male_casualsuit03', img=grime(outfit('male_casualsuit03', (46, 44, 40), (46, 47, 50)), .7), over='male_worksuit01', overimg=grime(tint(tex('outfit_male_worksuit01.jpg'), (74, 70, 58)), .85), shoes='shoes01', eyes='ice', skin='skin_old_caucasian_male', skinfx=pale(.62, (58, 40, 34))),
    }
