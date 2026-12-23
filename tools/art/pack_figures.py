"""The figures on the Cá Ngựa and Cờ Tỷ Phú boards (figures_list.py), packed into public/art/nhan-vat.
Usage: python pack_figures.py <rawdir> <public dir> [check.png]. PICK is the seed of each."""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from pack2 import cover, cut, manifest, onto, save, trim

raw, out = sys.argv[1], sys.argv[2] + '/art/nhan-vat'
PICK = {'ban-nv-tho': 4, 'ban-nv-ech': 4, 'ban-nv-heo': 3, 'ban-nv-cun': 3, 'ban-nv-canh-cut': 4, 'ban-nv-cao': 3, 'ban-nv-rong-con': 4, 'ban-nv-meo': 3, 'ban-nv-gau-truc': 3, 'ban-kiem': 2,
        'ban-buoc-tim': 3, 'ban-buoc-keo': 4, 'ban-buoc-bong': 2, 'ban-buoc-canh': 2, 'ban-buoc-gau': 1, 'ban-buoc-pha-le': 4, 'ban-buoc-hong': 2, 'ban-buoc-chan': 4,
        'ban-ky-ky-lan': 8, 'ban-ky-bach-ho': 3, 'ban-ky-ngua-sat': 4, 'ban-nv-vua-rong': 2, 'nv-co': 5, 'nv-di': 6, 'nv-cap': 1, 'nv-phuot': 1, 'nv-trau': 1, 'nv-xich': 1, 'ky-si': 1, 'nha-1': 3, 'nha-2': 2, 'nha-3': 3, 'nha-4': 3, 'dat-nuoc': 2}
SHADOW = {'ky-si': 80}
FLOOR = {'ban-nha-lang-tuyet-1': 0.918, 'ban-nha-pho-co-1': 0.922, 'ban-nha-vu-tru-1': 0.93, 'ban-buoc-pha-le': 0.75, 'ban-buoc-keo': 0.815}  # nothing stands lower than this: it is light on the ground
PARTS = {'ban-buoc-chan': 0.05}  # in several pieces: how small one may be beside the biggest
NEAT = {f'ban-nv-{x}' for x in ('tho', 'vit', 'ech', 'cun', 'meo', 'heo', 'canh-cut', 'gau-truc', 'cao', 'capybara', 'rong-con', 'tho-ngoc', 'kiem-dong', 'tien-tu', 'kiem-tien', 'ma-ton')}  # cut by whole()
MIRROR = {'ban-ky-ngua-sat'}  # painted looking to the right; riders look to the left
# Where a building is as pale as its backdrop, a line drawn round it by hand (in 270ths of the picture) says what belongs to it.
LINE = {
    'nha-1': [(50, 48), (92, 42), (212, 50), (232, 92), (200, 96), (200, 150), (218, 152), (219, 180), (224, 238), (203, 238), (202, 222), (108, 242), (60, 230), (60, 152), (72, 150), (68, 92), (52, 90)],
    'nha-3': [(26, 96), (40, 52), (70, 36), (118, 25), (220, 44), (244, 92), (240, 196), (262, 204), (258, 226), (236, 238), (192, 240), (100, 247), (20, 224), (18, 204), (30, 198)],
    'nha-4': [(28, 50), (44, 44), (62, 50), (63, 60), (90, 58), (104, 40), (124, 60), (136, 38), (165, 42), (166, 33), (183, 29), (202, 35), (201, 60), (204, 112), (222, 122), (240, 130), (256, 160), (264, 192), (246, 224), (190, 244), (120, 246), (60, 230), (22, 205), (16, 182), (22, 164), (38, 162), (32, 110)],
}
pic = lambda k: Image.open(f'{raw}/{k}_{PICK[k]}.png').convert('RGB')


def building(k):
    """Cut out of a backdrop that runs from light to dark: the backdrop is worked out from the edges of the picture, and a
    darker shade of it is its shadow."""
    im = pic(k)
    a = np.asarray(im, np.float32)
    h, w = a.shape[:2]
    y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
    T = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], 2)
    edge = np.zeros((h, w), bool)
    edge[:50], edge[-24:], edge[:, :30], edge[:, -30:] = True, True, True, True
    bg = np.zeros_like(a)
    for c in range(3):
        keep = edge.copy()
        for _ in range(4):
            q = np.linalg.lstsq(T[keep], a[..., c][keep], rcond=None)[0]
            bg[..., c] = T @ q
            keep = edge & (abs(a[..., c] - bg[..., c]) < 14)
    shade = (a * bg).sum(2) / (bg * bg).sum(2)
    off = np.abs(a - bg * shade[..., None]).max(2)
    back = ((np.abs(a - bg).max(2) < 15) | ((off < 10) & (shade > 0.42) & (shade < 1.03)))
    if k in LINE:
        m = Image.new('L', (w, h))
        ImageDraw.Draw(m).polygon([(x0 * w / 270, y0 * h / 270) for x0, y0 in LINE[k]], fill=255)
        back = (np.asarray(m) == 0) | (np.abs(a - bg).max(2) < 12)
    lab, _ = ndimage.label(back)
    rim = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    keep = ndimage.binary_opening(~np.isin(lab, rim[rim > 0]), iterations=5)
    lab, n = ndimage.label(keep)
    keep = ndimage.binary_fill_holes(lab == 1 + int(np.argmax(ndimage.sum(keep, lab, range(1, n + 1)))))
    o = im.convert('RGBA')
    o.putalpha(Image.fromarray((ndimage.binary_erosion(keep, iterations=2) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.4)))
    return trim(o, 0.004)


def out_of(k):
    """Cut out, and the backdrop gone as well where it shows between legs or through a handle: grey, smooth, shut in."""
    im = pic(k)
    o = cut(im, near=22, shadow=SHADOW.get(k, 95))
    a, al = np.asarray(im, np.float32), np.asarray(o.getchannel('A')).copy()
    light, plain = a.mean(2), a.max(2) - a.min(2)
    calm = ndimage.generic_gradient_magnitude(light, ndimage.sobel) < 26
    lab, n = ndimage.label(ndimage.binary_opening((plain < 20) & (light > 105) & (light < 222) & (al > 0) & calm, iterations=2))
    size = ndimage.sum(lab > 0, lab, range(1, n + 1)) if n else []
    hole = np.isin(lab, [i + 1 for i in range(n) if size[i] > 2200])
    hole = ndimage.binary_dilation(hole, iterations=5) & (plain < 34) & (light > 80)
    al = np.minimum(al, 255 - np.asarray(Image.fromarray((hole * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1))))
    o.putalpha(Image.fromarray(al))
    return trim(o, 0.004)


def outline(k):
    """Cut out along its outline: backdrop is all that can be reached from the edge without crossing a sharp line, so white and
    grey things stay whole and soft shadows go. What shows of the backdrop inside (between legs, through a handle) goes too."""
    im = pic(k)
    a, b = np.asarray(im, np.float32), np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)), np.float32)
    h, w = b.shape[:2]
    line = np.max([np.hypot(ndimage.sobel(b[..., c], 1), ndimage.sobel(b[..., c], 0)) / 8 for c in range(3)], 0)
    hue = np.median(np.concatenate([b[:12].reshape(-1, 3), b[:, :12].reshape(-1, 3), b[:, -12:].reshape(-1, 3)]), 0)
    tint = lambda v: v - v.mean(-1, keepdims=True)
    calm = (line < 2.6) & (np.abs(tint(b) - tint(hue)).max(2) < 30)
    calm[:3] = calm[-3:] = calm[:, :3] = calm[:, -3:] = True
    calm = ndimage.binary_erosion(calm, iterations=2, border_value=1)  # a narrow gap in a line is no way in
    lab, n = ndimage.label(calm)
    rim = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    back = np.isin(lab, rim[rim > 0])
    near = np.stack([ndimage.gaussian_filter(np.where(back, b[..., c], 0), 60) / np.maximum(ndimage.gaussian_filter(back.astype(np.float32), 60), 1e-3) for c in range(3)], 2)
    for i in range(1, n + 1):  # shut in, and of the colour the backdrop has round there
        m = lab == i
        if i not in rim and m.sum() > 500 and np.abs(b[m].mean(0) - near[m].mean(0)).max() < 22:
            back |= m
    keep = ndimage.binary_opening(~ndimage.binary_dilation(back, iterations=4), iterations=2)
    keep[round(h * FLOOR.get(k, 1)):] = False
    low = round(h * 0.86)  # thin streaks on the ground are what is left of a shadow
    keep[low:] = ndimage.binary_opening(keep, iterations=6)[low:]
    lab, n = ndimage.label(keep)
    size = ndimage.sum(keep, lab, range(1, n + 1))
    o = im.convert('RGBA')
    o.putalpha(Image.fromarray((np.isin(lab, [i + 1 for i in range(n) if size[i] > 0.3 * size.max()]) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)))
    return trim(o, 0.004)


def whole(k):
    """Cut out along its outline and by colour, and where the two do not agree (white fur on grey, a glow round a balloon) water
    settles it: it rises from what is surely the thing and what is surely backdrop, and they meet at the sharpest line between them."""
    im = pic(k)
    small = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    b = np.asarray(small.filter(ImageFilter.GaussianBlur(0.8)), np.float32)
    h, w = b.shape[:2]
    y = np.arange(h)[:, None] / h
    # The backdrop has a colour of its own on every line of the picture, read off at both sides.
    left, right = (ndimage.gaussian_filter1d(np.median(e, 1), 3, axis=0)[:, None] for e in (b[:, 2:14], b[:, -14:-2]))
    t = np.linspace(0, 1, w)[None, :, None]
    bg = left * (1 - t) + right * t
    line = np.max([np.hypot(ndimage.sobel(b[..., c], 1), ndimage.sobel(b[..., c], 0)) / 8 for c in range(3)], 0)
    shade = (b * bg).sum(2) / (bg * bg).sum(2)
    off = np.abs(b - bg * shade[..., None]).max(2)
    rim = np.zeros((h, w), bool)
    rim[:3] = rim[-3:] = rim[:, :3] = rim[:, -3:] = True

    def reach(m):  # what can be reached from the edge of the picture
        lab, _ = ndimage.label(ndimage.binary_erosion(m | rim, iterations=1, border_value=1))
        return np.isin(lab, np.setdiff1d(np.unique(lab[rim]), 0))

    like = reach(((off < 13) & (shade > 0.88) & (shade < 1.07) & (line < 5)) | ((y > 0.72) & (off < 24) & (shade > 0.2) & (shade < 1.1) & (line < 6)))
    calm = reach((line < 3.2) & (off < 34))  # no line in between
    m = np.zeros((h, w), np.int16)
    m[ndimage.binary_erosion(~calm & ~like, iterations=5)] = 2
    m[(calm & like) | rim] = 1
    keep = ndimage.watershed_ift(np.clip(line * 9, 0, 255).astype(np.uint8), m, np.ones((3, 3), int)) == 2
    keep = ndimage.binary_opening(keep, iterations=1)
    lab, n = ndimage.label(~keep)  # holes: only what is exactly the backdrop, between legs or behind a handle, stays one
    for i in range(1, n + 1):
        q = lab == i
        if not (q & rim).any() and not (q.sum() > 260 and np.abs(b - bg).max(2)[q].mean() < 12):
            keep |= q
    low = round(h * 0.8)
    keep[low:] = ndimage.binary_opening(keep, iterations=5)[low:]
    keep[round(h * FLOOR.get(k, 1)):] = False
    lab, n = ndimage.label(keep)
    size = ndimage.sum(keep, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if size[i] > PARTS.get(k, 0.3) * size.max()])
    al = Image.fromarray((ndimage.binary_erosion(keep) * 255).astype('uint8')).resize(im.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.4))
    o = im.convert('RGBA')
    o.putalpha(al)
    return trim(o, 0.004)


def team(im, hue, sat, val):
    """The same rider for another stable: what is red changes its colour, and the grey coat of the horse takes a tint of it."""
    a = np.asarray(im.convert('HSV')).astype(np.float32).copy()
    H, S, V = a[..., 0].copy(), a[..., 1].copy(), a[..., 2].copy()
    yy, xx = np.mgrid[0:im.height, 0:im.width]
    face = (abs(xx / im.width - 0.41) < 0.075) & (abs(yy / im.height - 0.2) < 0.065)
    red = ((H < 10) | (H > 238)) & (S > 110) & ~face
    coat = (S < 105) & (H > 130) & (H < 200) & (V > 45) & ~face
    a[..., 0][red] = hue
    a[..., 1][red] = np.clip(S[red] * sat, 0, 255)
    a[..., 2][red] = np.clip(V[red] * val, 0, 255)
    a[..., 0][coat] = hue
    a[..., 1][coat] = 150 * sat * np.clip((240 - V[coat]) / 110, 0.15, 1)
    a[..., 2][coat] = np.clip(V[coat] * 1.12 * val, 0, 255)
    o = Image.fromarray(a.astype('uint8'), 'HSV').convert('RGBA')
    o.putalpha(im.getchannel('A'))
    return o


url = lambda f: f'/art/nhan-vat/{f}'
M, seen = {'person': {}, 'rider': [], 'house': [], 'land': url('dat-nuoc.webp')}, []
for k in ('co', 'xich', 'cap', 'phuot', 'trau', 'di'):
    im = onto(out_of('nv-' + k), 260, 285, foot=True)
    save(im, f'{out}/nv-{k}.webp', 22_000)
    M['person'][k] = url(f'nv-{k}.webp')
    seen.append(im)
r = onto(out_of('ky-si'), 440, 480, foot=True)
for k, c in {'do': (0, 1, 1), 'cham': (153, 1, 1.05), 'vang': (30, 1.02, 1.2), 'luc': (98, 0.95, 0.9)}.items():
    im = team(r, *c).resize((260, 284), Image.LANCZOS)
    save(im, f'{out}/ky-si-{k}.webp', 22_000)
    M['rider'].append(url(f'ky-si-{k}.webp'))
    seen.append(im)
for k in (1, 2, 3, 4):
    im = onto(building(f'nha-{k}'), 230, 250, foot=True)
    save(im, f'{out}/nha-{k}.webp', 18_000)
    M['house'].append(url(f'nha-{k}.webp'))
    seen.append(im)
# ---------- For sale: one file each, named after its look in public/cosmetics-list.js ----------
for f in sorted(os.listdir(raw)):
    k, _, seed = f[:-4].rpartition('_')
    if not k.startswith('ban-') or k.startswith(('ban-buoc', 'ban-kiem', 'ban-may')) or not f.endswith('.png') or int(seed) != PICK.get(k, 1):
        continue
    PICK[k] = int(seed)
    tall = whole(k) if k in NEAT else outline(k)
    if k in MIRROR:
        tall = tall.transpose(Image.FLIP_LEFT_RIGHT)
    im = onto(tall, 230, 250, foot=True) if k.startswith('ban-nha') else onto(tall, 260, 285, foot=True)
    save(im, f'{out}/ban/{k[4:]}.webp', 22_000)
    seen.append(im)
# ---------- Modelled by hand (figures/draw.mjs, into the same folder): standing, and in flight to the side, away and towards you ----------
for k in ('kiem-thanh', 'tan-nuong', 'lam-diep', 'bang-diem', 'hoa-ma'):
    for part, w in (('', 260), ('-bay', 416), ('-len', 260), ('-xuong', 260)):
        im = Image.open(f'{raw}/ve-{k}{part}.png').convert('RGBA').resize((w, 285), Image.LANCZOS)
        save(im, f'{out}/ban/nv-{k}{part}.webp', 30_000)
        seen.append(onto(im, 260, 285, foot=True))
# ---------- And the greatest: a film of each (animated WebP), larger ones for his entrance and the shop, and his eyes ----------
def film(k, part, w, h, path, q, ms=95):
    f = sorted(x for x in os.listdir(raw) if x.startswith(f've-{k}{part}-') and x[len(f've-{k}{part}-'):-4].isdigit())
    ims = [Image.open(f'{raw}/{x}').convert('RGBA').resize((w, h), Image.LANCZOS) for x in f]
    ims[0].save(path, save_all=True, append_images=ims[1:], duration=ms, loop=0, quality=q, method=6, alpha_quality=80, minimize_size=True)
    print(f'{os.path.getsize(path) / 1024:6.1f} KB {len(ims)} pictures {os.path.basename(path)}')


os.makedirs(f'{out}/tien', exist_ok=True)
for k in ('thanh-van',):
    for part, w in (('', 260), ('-bay', 416), ('-len', 260), ('-xuong', 260)):
        film(k, part, w, 285, f'{out}/ban/nv-{k}{part}.webp', 72)
    film(k, '', 657, 720, f'{out}/tien/nv-{k}-to.webp', 70)
    im = Image.open(f'{raw}/ve-{k}-gan.png').convert('RGBA')
    im.resize((1200, 800), Image.LANCZOS).save(f'{out}/tien/nv-{k}-gan.webp', quality=82, method=6)
for part, name, size in (('head', 'rong-dau', (700, 500)), ('body', 'rong-than', (1600, 320))):  # his dragon (figures/long.mjs)
    Image.open(f'{raw}/long-{part}.png').convert('RGBA').resize(size, Image.LANCZOS).save(f'{out}/tien/{name}.webp', quality=84, method=6)
# ---------- Children modelled by hand (figures/toys.mjs, into the same folder) ----------
for k in ('cu-teo', 'be-buom'):
    im = onto(trim(Image.open(f'{raw}/ve-{k}.png').convert('RGBA'), 0.004), 260, 285, foot=True)
    save(im, f'{out}/ban/nv-{k}.webp', 22_000)
    seen.append(im)
# ---------- What flies up at a step: 120 pixels each, some in several colours ----------
def dye(im, hue, sat=1.0, val=1.0):
    """The same thing in another colour (hue 0 to 255): what has colour takes it, white and grey stay."""
    a = np.asarray(im.convert('HSV')).astype(np.float32).copy()
    m = a[..., 1] > 45
    a[..., 0][m] = hue
    a[..., 1][m] = np.clip(a[..., 1][m] * sat, 0, 255)
    a[..., 2][m] = np.clip(a[..., 2][m] * val, 0, 255)
    o = Image.fromarray(a.astype('uint8'), 'HSV').convert('RGBA')
    o.putalpha(im.getchannel('A'))
    return o


DYES = {
    'tim': {'tim-hong': None, 'tim-do': (252, 2.5, 0.98), 'tim-cam': (17, 1.5, 1.04), 'tim-vang': (33, 1.5, 1.08), 'tim-luc': (88, 1.15, 0.96), 'tim-lam': (146, 1.35, 1.04), 'tim-tim': (190, 1.05, 1)},
    'keo': {'keo-vang': None, 'keo-hong': (238, 0.75, 1), 'keo-xanh': (128, 0.7, 1)},
    'bong': {'bong-do': None, 'bong-hong': (234, 0.62, 1.15), 'bong-tim': (192, 0.72, 1.1)},
    'pha-le': {'pha-le': None, 'pha-le-tim': (194, 0.85, 1.05)},
}
for name, c in {'kiem-lam': None, 'kiem-hong': (228, 1, 1.05), 'kiem-vang': (30, 1.1, 1.12), 'kiem-do': (252, 1.35, 0.95), 'kiem-tim': (190, 1.1, 1)}.items():
    im = onto(whole('ban-kiem'), 72, 248)
    save(dye(im, *c) if c else im, f'{out}/buoc/{name}.webp', 9_000)
    seen.append(onto(dye(im, *c) if c else im, 260, 260))
PICK.setdefault('ban-may', 1)
im = onto(whole('ban-may'), 150, 90)
save(im, f'{out}/buoc/may.webp', 9_000)
seen.append(im)
for k in ('tim', 'keo', 'bong', 'canh', 'gau', 'pha-le', 'hong', 'chan'):
    PICK.setdefault(f'ban-buoc-{k}', 1)
    im = onto(whole(f'ban-buoc-{k}'), 120, 120)
    for name, c in DYES.get(k, {k: None}).items():
        one = dye(im, *c) if c else im
        save(one, f'{out}/buoc/{name}.webp', 9_000)
        seen.append(onto(one, 260, 260))
save(cover(pic('dat-nuoc'), 760, 760), f'{out}/dat-nuoc.webp', 80_000)
manifest(f'{out}/manifest.js', 'FIG_IMG', M, 'pack_figures.py')
if len(sys.argv) > 3:
    W = Image.new('RGB', (8 * 270, -(-len(seen) // 8) * 295), (190, 150, 100))
    for i, im in enumerate(seen):
        W.paste(im, (i % 8 * 270 + 5, i // 8 * 295 + 290 - im.height), im)
    W.save(sys.argv[3])
