"""Cờ Tỷ Phú: packs the picked pictures of typhu_list.py into public/art/ty-phu. Usage: python pack_typhu.py <rawdir> <public dir>
How they were made: sketch.mjs with typhu_sketches.mjs, then paint2.py with typhu_list.py. PICK is the seed where it is not 1."""
import os, sys
from PIL import Image, ImageDraw
from pack2 import cover, glow, manifest, save

raw, out = sys.argv[1], sys.argv[2] + '/art/ty-phu'
PICK = {'o-home': 3, 'o-toll': 6, 'home': 7, 'chuyen-thue': 7}
pic = lambda k: Image.open(f'{raw}/{k}_{PICK.get(k, 1)}.png').convert('RGB')
url = lambda f: f'/art/ty-phu/{f}'
keys = lambda pre: sorted({f[len(pre):].rsplit('_', 1)[0] for f in os.listdir(raw) if f.startswith(pre) and f.endswith('.png')})
M = {'land': {}, 'square': {}, 'role': {}, 'event': {}, 'fx': {}}
for k in keys('dat-'):
    save(cover(pic('dat-' + k), 340, 212), f'{out}/dat-{k}.webp', 17_000)
    M['land'][k] = url(f'dat-{k}.webp')
for k in keys('o-'):
    save(cover(pic('o-' + k), 260, 260, zoom=1.22), f'{out}/o-{k}.webp', 12_000)
    M['square'][k] = url(f'o-{k}.webp')
for k in keys('nghe-'):
    save(cover(pic('nghe-' + k), 240, 240, top=0.2, zoom=1.08), f'{out}/nghe-{k}.webp', 13_000)
    M['role'][k] = url(f'nghe-{k}.webp')
for k in keys('chuyen-'):
    save(cover(pic('chuyen-' + k), 300, 300), f'{out}/chuyen-{k}.webp', 20_000)
    M['event'][k] = url(f'chuyen-{k}.webp')
save(cover(pic('home'), 1600, 914), f'{out}/home.webp', 200_000)
save(cover(pic('nen'), 1400, 875), f'{out}/nen.webp', 110_000)
for k in ('home', 'nen'):
    M[k] = url(f'{k}.webp')
for k in keys('fx-'):
    save(glow(pic('fx-' + k), 480), f'{out}/fx-{k}.webp', 75_000)
    M['fx'][k] = url(f'fx-{k}.webp')
manifest(f'{out}/manifest.js', 'TP_IMG', M, 'pack_typhu.py')
