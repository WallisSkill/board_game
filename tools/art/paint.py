"""Paint over the SVG guides in raw/vg with img2img. Usage: python paint.py <seeds,> <denoises,> [id ...]"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
TAIL = ', simple background, black background, object focus, detailed texture, dramatic rim light, dark fantasy, painterly, masterpiece, high score, great score, absurdres'
NEG = 'text, letters, watermark, signature, flat color, simple shading, vector, emoji, 1girl, 1boy, frame, border, lowres, worst quality, low quality, blurry, '
P = {
    'ghoul': ('horror, floating severed head of a pale ghost woman, very long flowing black hair, glowing red eyes, sharp teeth grin, glowing green entrails ribbons trailing down from the neck, green spectral glow', 'body, hat'),
    'spear': ('no humans, one long spear, polished steel leaf blade, red tassel, carved wooden shaft, weapon', ''),
    'eye': ('no humans, one mystic eye, glowing blue iris, golden ornate eyelid rim, magic light, all-seeing eye', 'face'),
    'sticks': ('no humans, red lacquered bamboo cup with gold rim and gold emblem, long bamboo fortune sticks standing in it, kau cim', 'food, french fries'),
    'stick': ('no humans, one flat bamboo fortune stick, red painted tip, wood grain, worn', ''),
    'temple': ('no humans, old vietnamese communal house, curved red clay tile roof, golden dragon ridge ornaments, carved wooden pillars, open door with warm golden light, stone steps', ''),
    'home': ('no humans, small old village cottage at night, thatched straw roof, clay walls, wooden door, two dark windows, moonlit', ''),
    'dagger': ('no humans, one dagger pointing down, polished steel blade, golden crossguard, leather wrapped handle, ruby pommel', ''),
    'cracker': ('no humans, string of red paper firecrackers tied on a golden cord, burning fuse with sparks, gold bands', ''),
    'tail': ('no humans, one fluffy fox tail, orange fur with white tip, soft detailed fur, animal fur', 'fox, animal, face, eyes, feather'),
    'bowl': ('no humans, one upside down blue and white porcelain bowl, blue floral pattern, glossy ceramic', ''),
    'block': ('no humans, round wooden temple block, hollow wooden fish drum, carved reddish wood, glossy lacquer, dark slit', 'face, smile, creature'),
    'mallet': ('no humans, one wooden drum mallet, round red padded leather head, polished wooden handle', 'lollipop, candy'),
    'fang2': ('no humans, two sharp ivory vampire fangs, upper teeth, dark red gums, red blood drops on the tips, glossy', 'face'),
    'scroll': ('no humans, old parchment scroll with wooden rollers, faint ink lines, big red wax seal with a star, ancient paper', ''),
}


def prep(k):
    im = Image.open(f'{HERE}/raw/vg/{k}.png').convert('RGB')
    if k == 'ghoul':  # long hair around the head
        hair = Image.new('RGB', im.size); d = ImageDraw.Draw(hair)
        d.polygon([(360, 150), (512, 90), (664, 150), (760, 420), (820, 760), (700, 620), (690, 840), (600, 560), (424, 560), (334, 840), (324, 620), (204, 760), (264, 420)], fill=(38, 46, 66))
        for x in range(230, 800, 26):
            d.line([(512 + (x - 512) * .5, 130), (x, 420), (x + (x - 512) * .12, 760)], fill=(74, 88, 120), width=4)
        a = np.asarray(im).astype(int); m = (a.sum(axis=2) > 24) & ~((abs(a - [18, 32, 24]).sum(axis=2) < 40))
        h = np.asarray(hair.filter(ImageFilter.GaussianBlur(2))).copy(); h[m] = np.asarray(im)[m]
        im = Image.fromarray(h)
    if k == 'tail':  # real fur strokes along a gentle curve, tip up
        import math, random
        random.seed(7); im = Image.new('RGB', (1024, 1024)); d = ImageDraw.Draw(im)
        for _ in range(5200):
            t = random.random() ** .8; u = random.gauss(0, .42)
            if abs(u) > 1: continue
            w = 200 * math.sin(math.pi * min(1, t * .9 + .09)) ** .75
            x = 512 + 70 * math.sin(t * 3.0 - .6) + u * w; y = 960 - 860 * t
            ln = random.uniform(50, 110); lean = u * .8
            base = (255, 238, 214) if t > .72 + .05 * math.sin(u * 9) else (236, 128, 44)
            f = random.uniform(.62, 1.12) * (1.08 - .3 * u)
            d.line([(x, y), (x + lean * ln * .5, y - ln * .6), (x + lean * ln * .7, y - ln)], fill=tuple(min(255, int(c * f)) for c in base), width=random.choice((4, 6, 8)))
    # a soft vertical light so flat fills have some form to build on
    a = np.asarray(im).astype(np.float32); yy, xx = np.mgrid[0:1024, 0:1024]
    n = np.random.default_rng(3).normal(0, 9, (1024, 1024))[..., None] * (a.max(axis=2, keepdims=True) > 12)
    a = a * (1.12 - .34 * (xx / 1024) - .16 * (yy / 1024))[..., None] + n
    out = f'{HERE}/raw/vg/{k}_g.png'; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(out); return out


if __name__ == '__main__':
    seeds, dens, ids = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:] or list(P)
    for k in ids:
        g = prep(k)
        for s in seeds:
            for d in dens:
                subprocess.run([sys.executable, f'{HERE}/img2img.py', g, f'{HERE}/raw/vg/out_{k}_{s}_{d}.png', P[k][0] + TAIL, NEG + P[k][1], s, d], check=True, stdout=subprocess.DEVNULL)
