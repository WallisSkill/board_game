"""The buildings modelled by hand (figures/houses.mjs), packed into public/art/nhan-vat.
Usage: python pack_houses.py <dir with nha-<set>-<n>.png, or -00.png and on for a film> <dir with the large ones> <public dir>"""
import os
import re
import sys
from PIL import Image

raw, large, out = sys.argv[1], sys.argv[2], sys.argv[3] + '/art/nhan-vat'


def fit(ims, w, h):
    """All pictures of a film cut alike, and stood on the foot of w by h."""
    box = None
    for im in ims:
        b = im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox()
        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    box = (box[0] - 5, box[1] - 5, box[2] + 5, box[3] + 5)
    s = min(w / (box[2] - box[0]), h / (box[3] - box[1]))
    size = (round((box[2] - box[0]) * s), round((box[3] - box[1]) * s))
    done = []
    for im in ims:
        o = Image.new('RGBA', (w, h))
        o.paste(im.crop(box).resize(size, Image.LANCZOS), ((w - size[0]) // 2, h - size[1]))
        done.append(o)
    return done


def save(ims, path, q):
    more = dict(save_all=True, append_images=ims[1:], duration=1040 // len(ims), loop=0, minimize_size=True) if len(ims) > 1 else {}
    ims[0].save(path, 'WEBP', quality=q, method=6, alpha_quality=80, **more)
    print(f'{os.path.getsize(path) / 1024:6.1f} KB {len(ims)} {os.path.basename(path)}')


names = {}
for f in sorted(os.listdir(raw)):
    m = re.fullmatch(r'(nha-.+?-\d)(-\d\d)?\.png', f)
    if m:
        names.setdefault(m[1], []).append(f'{raw}/{f}')
for k, files in names.items():
    ims = fit([Image.open(f).convert('RGBA') for f in files], 230, 250)
    save(ims, f'{out}/ban/{k}.webp', 66 if len(ims) > 1 else 84)
for f in sorted(os.listdir(large)):
    if f == 'nha-lang-tho-5.png':  # no building: the steps of that set
        im = Image.open(f'{large}/{f}').convert('RGBA')
        save(fit([im], 720, 740), f'{out}/tien/b-vuon-tim-to.webp', 82)
        save(fit([im], 185, 190), f'{out}/buoc/b-vuon-tim.webp', 84)
        continue
    save(fit([Image.open(f'{large}/{f}').convert('RGBA')], 690, 750), f'{out}/tien/{f[:-6]}-to.webp', 82)
