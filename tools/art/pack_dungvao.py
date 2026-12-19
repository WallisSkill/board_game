"""Đừng Vào Đó: packs the picked pictures of dungvao_list.py into public/art/dung-vao. Usage: python pack_dungvao.py <rawdir> <public dir>
How they were made: paint2.py with dungvao_list.py. PICK is the seed where it is not 1."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
from pack2 import cover, glow, manifest, onto, save, trim
from dungvao_list import CARD, ROOM

raw, out = sys.argv[1], sys.argv[2] + '/art/dung-vao'
PICK = {'la-mirror': 2, 'la-portrait': 2, 'la-twin': 2, 'la-lockbox': 3, 'la-crucifix': 2, 'la-chalice': 2, 'la-key': 2, 'la-ouija': 2, 'la-raven': 2, 'la-taxidermy': 2, 'la-wand': 2, 'la-clock': 2, 'la-tome': 2, 'la-rose': 2,
        'la-ring': 3, 'la-coffin': 11, 'la-scroll': 4, 'la-stake': 3, 'la-invite': 12, 'ma': 3, 'doi': 3, 'fx-ma': 5, 'fx-doi': 5, 'fx-thoat': 3, 'fx-giai': 3}
ZOOM = {'la-coffin': 1.14, 'la-invite': 1.42}
pic = lambda k: Image.open(f'{raw}/{k}_{PICK.get(k, 1)}.png').convert('RGB')
url = lambda f: f'/art/dung-vao/{f}'


def off_black(im, size):
    """A thing on black: transparent wherever the black reaches in from the edge; what is dark inside it stays."""
    a = np.asarray(im, np.float32)
    lab, _ = ndimage.label(a.max(2) < 34)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    lab, n = ndimage.label(~np.isin(lab, edge[edge > 0]))
    size_of = ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1))
    al = ndimage.gaussian_filter((lab == 1 + int(np.argmax(size_of))).astype(np.float32), 1.5)
    out = im.convert('RGBA')
    out.putalpha(Image.fromarray((al * 255).astype('uint8')))
    return onto(trim(out), size, size)


M = {'card': {}, 'room': {}, 'pal': [], 'foe': {}, 'fx': {}}
for k in CARD:  # the name lies over the foot of the card, so the picture sits a little high
    save(cover(pic('la-' + k), 350, 490, top=0.35, zoom=ZOOM.get('la-' + k, 1)), f'{out}/la-{k}.webp', 26_000)
    M['card'][k] = url(f'la-{k}.webp')
for k in ROOM:
    save(cover(pic('phong-' + k), 1000, 620, top=0.6), f'{out}/phong-{k}.webp', 62_000)
    M['room'][k] = url(f'phong-{k}.webp')
for i in range(5):
    save(cover(pic(f'ban-{i}'), 160, 160, top=0.16, zoom=1.25), f'{out}/ban-{i}.webp', 8_000)
    M['pal'].append(url(f'ban-{i}.webp'))
for f, k in (('g', 'ma'), ('v', 'doi')):
    save(off_black(pic(k), 128), f'{out}/{k}.webp', 9_000)
    M['foe'][f] = url(f'{k}.webp')
for k in ('ma', 'doi', 'thoat', 'giai'):
    save(glow(pic('fx-' + k), 460, edge=0.5), f'{out}/fx-{k}.webp', 60_000)
    M['fx'][k] = url(f'fx-{k}.webp')
save(cover(pic('lung'), 350, 490), f'{out}/lung.webp', 26_000)
save(cover(pic('home'), 1600, 914), f'{out}/home.webp', 200_000)
save(cover(pic('nen'), 1400, 875), f'{out}/nen.webp', 90_000)
M.update(back=url('lung.webp'), home=url('home.webp'), table=url('nen.webp'))
manifest(f'{out}/manifest.js', 'DV_IMG', M, 'pack_dungvao.py')
