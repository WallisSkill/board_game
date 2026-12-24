"""Cờ Tỷ Phú, the large map: packs what only it needs (the marked entries of typhu_list.py and figures_list.py) and adds it to the
manifests, which keep all the rest. Usage: python pack_banlon.py <rawdir> <public dir> [check.png]. PICK is the seed of each."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFilter
from pack2 import cover, onto, parted, save, trim

raw, pub = sys.argv[1], sys.argv[2]
PICK = {'dat-vung-tau': 3, 'dat-tay-ninh': 1, 'dat-can-gio': 1, 'dat-co-to': 1, 'dat-ly-son': 6, 'dat-con-dao': 2, 'dat-cho-ben-thanh': 5, 'dat-dien-gio': 3, 'dat-nha-may-nuoc': 3,
        'o-rail': 2, 'o-tax': 1, 'o-stock': 1, 'nghe-ga': 5, 'nghe-cong': 1, 'chuyen-tau': 1, 'nv-hoa': 2, 'nv-bien': 3, 'nv-giao': 2, 'nv-dan': 1, 'nha-5': 3}
pic = lambda k: Image.open(f'{raw}/{k}_{PICK[k]}.png').convert('RGB')
# The tower is as grey as its backdrop: a line drawn round it by hand, in parts of a thousand.
TOWER = [(364, 80), (379, 42), (449, 42), (450, 175), (573, 174), (575, 826), (625, 814), (664, 880), (710, 887), (710, 905), (389, 929), (267, 897), (267, 877), (304, 872), (322, 810), (364, 804)]


def listed(path, name, change):
    s = open(path, encoding='utf8').read()
    a, b = s.index('{'), s.rindex('}') + 1
    m = json.loads(s[a:b])
    change(m)
    open(path, 'w', encoding='utf8', newline='\n').write(s[:a] + json.dumps(m, ensure_ascii=False, indent=2) + s[b:])


new, seen = {'land': {}, 'square': {}, 'role': {}, 'event': {}}, []
KIND = {'dat': ('land', lambda im: cover(im, 340, 212), 17_000), 'o': ('square', lambda im: cover(im, 260, 260, zoom=1.12), 13_000),
        'nghe': ('role', lambda im: cover(im, 240, 240, top=0.1, zoom=1.08), 13_000), 'chuyen': ('event', lambda im: cover(im, 300, 300), 20_000)}
for k in PICK:
    pre, _, name = k.partition('-')
    if pre in KIND:
        to, fit, limit = KIND[pre]
        im = fit(pic(k))
        save(im, f'{pub}/art/ty-phu/{k}.webp', limit)
        new[to][name] = f'/art/ty-phu/{k}.webp'
        seen.append(im)
listed(f'{pub}/art/ty-phu/manifest.js', 'TP_IMG', lambda m: [m[t].update(x) for t, x in new.items()])
folk = {}
for k in ('hoa', 'bien', 'giao', 'dan'):
    im = onto(parted(pic('nv-' + k)), 260, 285, foot=True)
    save(im, f'{pub}/art/nhan-vat/nv-{k}.webp', 22_000)
    folk[k] = f'/art/nhan-vat/nv-{k}.webp'
    seen.append(im)
im = pic('nha-5').convert('RGBA')
m = Image.new('L', im.size)
ImageDraw.Draw(m).polygon([(x * im.width / 1000, y * im.height / 1000) for x, y in TOWER], fill=255)
im.putalpha(m.filter(ImageFilter.GaussianBlur(1.4)))
im = onto(trim(im, 0.004), 230, 330, foot=True)
save(im, f'{pub}/art/nhan-vat/nha-5.webp', 20_000)
seen.append(im)


def people(m):
    m['person'].update(folk)
    m['house'] = m['house'][:4] + ['/art/nhan-vat/nha-5.webp']


listed(f'{pub}/art/nhan-vat/manifest.js', 'FIG_IMG', people)
if len(sys.argv) > 3:
    W = Image.new('RGB', (7 * 345, -(-len(seen) // 7) * 335), (120, 170, 120))
    for i, im in enumerate(seen):
        W.paste(im, (i % 7 * 345, i // 7 * 335), im if im.mode == 'RGBA' else None)
    W.save(sys.argv[3])
