"""Packs the Mèo Nổ faces and duel moves (picks2.json, groups mmcat and mmmove) into 320x320 WebP and adds them to the manifest.
Usage: python pack_mmcats.py ../../public [check.png]
The flat background is set to one exact colour (BG in mmcats.py). check.png shows every picture cut to a circle, as the page does."""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from mmcats import BG

HERE = os.path.dirname(os.path.abspath(__file__))
pub = sys.argv[1]
picks = json.load(open(f'{HERE}/picks2.json', encoding='utf-8'))
LIMIT = 25_000


def flat(im, colour):
    """Everything near the corner colours and joined to the edge becomes `colour`; the soft edge of the ink is blended."""
    a = np.asarray(im.convert('RGB'), dtype=np.float32)
    ring = np.concatenate([a[:24].reshape(-1, 3), a[-24:].reshape(-1, 3), a[:, :24].reshape(-1, 3), a[:, -24:].reshape(-1, 3)])
    bg = np.median(ring, axis=0)
    far = np.abs(a - bg).max(axis=2)
    lab, _ = ndimage.label(far < 34)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    m = ndimage.gaussian_filter(np.isin(lab, list(edge)).astype(np.float32), 1.2)[..., None]
    new = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32)
    return Image.fromarray(np.clip(a + m * (new - bg), 0, 255).astype(np.uint8))


out = {}
for group, kind in (('mmcat', 'cat'), ('mmmove', 'move')):
    os.makedirs(f'{pub}/art/meo-min/{kind}', exist_ok=True)
    out[kind] = {}
    for key, src in picks[group].items():
        im = flat(Image.open(f'{HERE}/{src}'), BG[key]).resize((320, 320), Image.LANCZOS)
        path = f'{pub}/art/meo-min/{kind}/{key}.webp'
        for q in range(90, 40, -5):
            im.save(path, 'WEBP', quality=q, method=6)
            if os.path.getsize(path) <= LIMIT:
                break
        print(path, q, os.path.getsize(path))
        out[kind][key] = f'/art/meo-min/{kind}/{key}.webp'

man = f'{pub}/art/meo-min/manifest.js'
js = open(man, encoding='utf-8').read()
head, body = js.split('export const MM_IMG = ')
mm = json.loads(body.rstrip().rstrip(';'))
mm = {'card': mm['card'], 'ghost': mm['ghost'], 'cat': out['cat'], 'move': out['move'], 'fx': mm['fx'], 'back': mm['back'], 'home': mm['home']}
head = re.sub(r'Kinds: .*? plus', 'Kinds: card, ghost, cat, move, fx; plus', head)
open(man, 'w', encoding='utf-8', newline='\n').write(f'{head}export const MM_IMG = {json.dumps(mm, indent=2, ensure_ascii=False)};\n')

if len(sys.argv) > 2:
    files = [f'{pub}{p}' for k in out for p in out[k].values()]
    sheet = Image.new('RGB', (len(files) * 140 + 10, 290), '#0e3540')
    for n, f in enumerate(files):
        for size, y in ((40, 10), (70, 60), (130, 145)):
            big = Image.open(f).convert('RGB').resize((size * 2, size * 2), Image.LANCZOS)
            mask = Image.new('L', (size * 4, size * 4))
            ImageDraw.Draw(mask).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
            sheet.paste(big.resize((size, size), Image.LANCZOS), (10 + n * 140 + (130 - size) // 2, y), mask.resize((size, size), Image.LANCZOS))
    sheet.save(sys.argv[2])
