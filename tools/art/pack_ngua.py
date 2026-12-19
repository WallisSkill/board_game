"""Cá Ngựa: packs the picked pictures of ngua_list.py into public/art/ca-ngua. Usage: python pack_ngua.py <rawdir> <public dir>
How they were made: sketch.mjs with ngua_sketches.mjs, then paint2.py with ngua_list.py. PICK is the seed of each."""
import sys
from PIL import Image, ImageDraw
from pack2 import cover, glow, manifest, save

raw, out = sys.argv[1], sys.argv[2] + '/art/ca-ngua'
PICK = {'home': 2, 'nen': 1, 'giay': 1, 'rom': 2, 'go': 2, 'the-so': 2, 'the-lai': 2, 'the-phi': 2, 'the-bua': 1, 'the-day': 1, 'the-doi': 1, 'the-ra': 4,
        'o-gio': 1, 'o-mua': 1, 'o-co': 1, 'o-dinh': 4, 'o-bun': 1, 'fx-da': 1, 'fx-chuong': 1, 'fx-thang': 1}
pic = lambda k: Image.open(f'{raw}/{k}_{PICK[k]}.png').convert('RGB')
url = lambda f: f'/art/ca-ngua/{f}'
M = {'card': {}, 'field': {}, 'fx': {}}
for k in ('so', 'lai', 'phi', 'bua', 'day', 'doi', 'ra'):
    save(cover(pic('the-' + k), 360, 360), f'{out}/the-{k}.webp', 26_000)
    M['card'][k] = url(f'the-{k}.webp')
for k, zoom in {'gio': 1.12, 'mua': 1.3, 'co': 1.12, 'dinh': 1.16, 'bun': 1.28}.items():
    save(cover(pic('o-' + k), 220, 220, zoom=zoom), f'{out}/o-{k}.webp', 11_000)
    M['field'][k] = url(f'o-{k}.webp')
save(cover(pic('home'), 1600, 914), f'{out}/home.webp', 200_000)
save(cover(pic('nen'), 1400, 875), f'{out}/nen.webp', 110_000)
save(cover(pic('giay'), 760, 760, zoom=1.06), f'{out}/giay.webp', 34_000)
save(cover(pic('rom'), 420, 420), f'{out}/rom.webp', 34_000)
save(cover(pic('go'), 640, 640), f'{out}/go.webp', 34_000)
for k in ('home', 'nen', 'giay', 'rom', 'go'):
    M[k] = url(f'{k}.webp')
for k in ('da', 'chuong'):
    save(glow(pic('fx-' + k), 480), f'{out}/fx-{k}.webp', 75_000)
w = cover(pic('fx-thang'), 620, 620).convert('RGBA')
a = Image.new('L', (1240, 1240))
ImageDraw.Draw(a).ellipse([8, 8, 1232, 1232], fill=255)
w.putalpha(a.resize((620, 620), Image.LANCZOS))
save(w, f'{out}/fx-thang.webp', 100_000)
for k in ('da', 'chuong', 'thang'):
    M['fx'][k] = url(f'fx-{k}.webp')
manifest(f'{out}/manifest.js', 'CN_IMG', M, 'pack_ngua.py')
