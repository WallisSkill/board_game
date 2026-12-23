"""Phá Án: packs the picked pictures of phaan_list.py into public/art/pha-an. Usage: python pack_phaan.py <rawdir> <public dir>
How they were made: paint2.py with phaan_list.py. PICK is the seed where it is not 1."""
import os, sys
from PIL import Image
from pack2 import cover, manifest, save
from phaan_list import PICTURES

raw, out = sys.argv[1], sys.argv[2] + '/art/pha-an'
PICK = {'vang-thoai': 2, 'vang-le': 3, 'vang-quan': 4, 'vang-khanh': 4, 'vang-diem': 2, 'vang-tiem': 3, 'ban': 4, 'bia': 3, 'dien-kha': 2, 'guom-phung': 2, 'guom-dien': 2, 'dien-bia': 5, 'guom-bia': 7, 'den-bia': 6, 'tau-bia': 7, 'den-ung': 2, 'tho-vong': 6}
os.makedirs(out, exist_ok=True)
M = {}
for k, x in PICTURES.items():
    f = f'{raw}/{k}_{PICK.get(k, 1)}.png'
    if not os.path.exists(f):
        print('missing', k)
        continue
    im = Image.open(f).convert('RGB')
    if k == 'ban':
        im, most = cover(im, 1600, 914), 110_000
    elif k == 'bia':
        im, most = cover(im, 1600, 914), 200_000
    elif x['h'] > x['w']:  # a face: shown from a stamp up to a third of a phone
        im, most = cover(im, 300, 360, top=0.2, zoom=1.12), 17_000
    else:
        im, most = cover(im, 900, 600, zoom=1.1), 75_000
    save(im, f'{out}/{k}.webp', most)
    M[k] = f'/art/pha-an/{k}.webp'
manifest(f'{out}/manifest.js', 'PA_IMG', M, 'pack_phaan.py')
