"""Pillow touch-ups on raw pictures before packing (no new generation). Usage: python post.py"""
from PIL import Image, ImageDraw, ImageFilter
import math
import numpy as np

yy, xx = np.mgrid[0:1024, 0:1024]
R = np.hypot(xx - 512, yy - 512)


def arr(im):
    return np.asarray(im).astype(np.float32)


def out(a, path):
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(path)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def table_night():
    """Day card table -> the same table by moonlight."""
    im = Image.open('raw/table_3.png').convert('RGB')
    a, hsv = arr(im) / 255, arr(im.convert('HSV'))
    red = (((hsv[..., 0] < 14) | (hsv[..., 0] > 235)) & (hsv[..., 1] > 110)).astype(np.uint8) * 255
    w = arr(Image.fromarray(red).filter(ImageFilter.GaussianBlur(3)))[..., None] / 255
    lum = (a @ np.array([0.3, 0.55, 0.15]))[..., None]
    cloth = np.clip(lum * 2.2, 0, 1) * np.array([0.42, 0.30, 0.95])
    rest = a * 0.55 + lum * np.array([0.35, 0.42, 0.62])
    out(np.clip(cloth * w + rest * (1 - w), 0, 1) * 0.92 * 255, 'raw/xmscene/table_night_tint.png')


def night_nomoon():
    """Night village without its moon (the Ma Sói effects animate their own moon)."""
    im = Image.open('raw/a_village_night_2.png').convert('RGB')
    a, low = arr(im).copy(), arr(im.filter(ImageFilter.GaussianBlur(12)))
    det, cx, cy, r0 = a - low, 605, 65, 98
    x0, x1, y1 = cx - r0, cx + r0, cy + r0
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    base = low[:y1, x0 - 8:x0 - 7] * (1 - t) + low[:y1, x1 + 8:x1 + 9] * t
    gy, gx = np.mgrid[0:y1, x0:x1]
    fill = base + det[:y1, x0 - 196:x1 - 196] * np.clip((130 - gy) / 25, 0, 1)[..., None]  # stars from the sky to the left
    m = smooth((r0 - np.hypot(gx - cx, gy - cy)) / 34)[..., None]
    a[:y1, x0:x1] = a[:y1, x0:x1] * (1 - m) + fill * m
    out(a, 'raw/wfx/night_nomoon.png')


def moon():
    """Moon disc with its dark seas lifted (the page masks sprites by brightness), plus a halo."""
    disc = Image.open('raw/wfx/moon_21.png').convert('L').crop((87, 84, 937, 934)).resize((600, 600), Image.LANCZOS)
    body = np.zeros((1024, 1024))
    body[212:812, 212:812] = .62 + .38 * (arr(disc) / 255) ** .8
    m = np.clip((299 - R) / 3, 0, 1)
    halo = .55 * np.exp(-np.clip(R - 296, 0, None) / 70) * np.clip((505 - R) / 120, 0, 1)
    lum = body * m + halo * (1 - m)
    out(np.dstack([lum, lum * .965, lum * .85]) * 255, 'raw/wfxb/moon_cut.png')


def sun():
    """Core of the sun picture, faded out before its outer rings."""
    cx, cy, k = 516, 493, 255
    s = Image.open('raw/wfxb/sun_34.png').convert('RGB').crop((cx - k, cy - k, cx + k, cy + k)).resize((1024, 1024), Image.LANCZOS)
    out(arr(s) * smooth((455 - R) / 170)[..., None], 'raw/wfxb/sun_cut.png')


def shield():
    """Only the luminous inner shield of the picture, with a blue glow around it."""
    cx, cy, k = 530, 585, 290
    s = Image.open('raw/wfxc/shield_42.png').convert('RGB').crop((cx - k, cy - k, cx + k, cy + k)).resize((1024, 1024), Image.LANCZOS)
    a = arr(s) / 255
    blue = np.clip((a[..., 2] - a[..., 0] - .22) / .45, 0, 1) * np.clip((470 - R) / 40, 0, 1)
    glow = arr(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(34))) / 255
    o = a * np.array([1, 1.05, 1.05]) * blue[..., None] + np.array([.1, .45, 1.0]) * (glow * (1 - blue) * .6)[..., None]
    out(o * np.clip((505 - R) / 60, 0, 1)[..., None] * 255, 'raw/wfxc/shield_cut.png')


def smoke():
    """Brighter poison smoke on true black."""
    a = arr(Image.open('raw/wfx/smoke_poison_21.png').convert('RGB'))
    out(np.clip(a - 22, 0, None) * 1.55, 'raw/wfx/smoke_poison_lift.png')


def lift():
    """Brighten sprites that the page's brightness mask would otherwise make see-through."""
    for k, gamma in (('bear-growl_1', .5), ('white-wolf_2', .7)):
        a = np.clip(arr(Image.open(f'raw/wsfx/{k}.png').convert('RGB')) - 14, 0, None) / 241
        lum = a.max(axis=2, keepdims=True)
        out(a / np.maximum(lum, 1e-3) * lum ** gamma * np.clip(lum / .03, 0, 1) * 255, f'raw/wsfx/{k}_lift.png')

    # reds and purples count as dark in a brightness mask: push them towards white a little
    for k in ('lovers_1', 'cult_2'):
        a = np.clip(arr(Image.open(f'raw/wsfx/{k}.png').convert('RGB')) - 14, 0, None) / 241
        out((a + .32 * a.max(axis=2, keepdims=True)) * 255, f'raw/wsfx/{k}_lift.png')




# ---- Solid props on black (second effect batch). SDXL base draws them on a flat backdrop; cut them out. ----
def cut(path, tol=26, box=None, seeds=(), erase=(), flip=False, keep=1, size=1024, pad=.07, floor=0, also=(), pockets=0, dark=0):
    """Object on a flat backdrop -> centred on black. The backdrop is flood-filled from the picture's edges (and extra seed
    points); `erase` drops boxes; `also` = (x, y, tol) floods an inner gap or a floor shadow by that pixel's own colour;
    `pockets` = N also opens every enclosed patch of backdrop colour above N pixels; `keep` is how many of the largest pieces stay."""
    from scipy import ndimage as nd
    im = Image.open(path).convert('RGB')
    if box:
        im = im.crop(box)
    a = arr(im)
    h, w = a.shape[:2]
    if dark:  # a dark or strongly coloured object on a pale ground, cast shadow included: its weakest channel decides
        obj = nd.binary_closing(a.min(axis=2) < dark, iterations=4 if dark > 100 else 1)
        holes = nd.binary_fill_holes(obj) & ~obj
        hl, _ = nd.label(holes)
        big = np.bincount(hl.ravel()) > 6000
        big[0] = False
        obj |= holes & ~big[hl]
        keep = 99 if dark < 100 else keep
        lab = np.zeros((h, w), int)
    elif floor:  # already on near-black: brightness decides
        obj = a.max(axis=2) > floor
    else:
        bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), axis=0)
        near = np.abs(a - bg).max(axis=2) < tol
        lab, _ = nd.label(near)
        ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) | {lab[y, x] for x, y in seeds}
        obj = ~np.isin(lab, [i for i in ids if i])
    for x0, y0, x1, y1 in erase:
        obj[y0:y1, x0:x1] = False
    gaps = np.zeros((h, w), bool)
    for x, y, t in also:
        ref = np.median(a[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 3), axis=0)
        glab, _ = nd.label(np.abs(a - ref).max(axis=2) < t)
        if glab[y, x]:
            gaps |= nd.binary_dilation(glab == glab[y, x], iterations=3)
    if pockets and not floor:
        sizes = np.bincount(lab.ravel())
        sizes[0] = 0
        gaps |= nd.binary_dilation((sizes[lab] > pockets) & obj, iterations=2)
    obj = nd.binary_opening(obj & ~gaps, iterations=2)
    lab, n = nd.label(obj)
    if n > keep:
        sizes = nd.sum(obj, lab, range(1, n + 1))
        obj = np.isin(lab, np.argsort(sizes)[::-1][:keep] + 1)
    if not seeds and not dark:
        obj = nd.binary_fill_holes(obj) & ~gaps
    obj = nd.binary_erosion(obj, iterations=2)
    al = nd.gaussian_filter(obj.astype(np.float32), 1.2)
    ys, xs = np.where(obj)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    o = Image.fromarray((a * al[..., None]).clip(0, 255).astype(np.uint8)).crop((x0, y0, x1, y1))
    if flip:
        o = o.transpose(Image.FLIP_LEFT_RIGHT)
    s = size * (1 - 2 * pad) / max(o.size)
    o = o.resize((round(o.width * s), round(o.height * s)), Image.LANCZOS)
    c = Image.new('RGB', (size, size))
    c.paste(o, ((size - o.width) // 2, (size - o.height) // 2))
    return c


def oval(path, cx, cy, rx, ry, size=1024, pad=.04):
    """A round thing seen from above: keep the ellipse, fit it to the square."""
    im = Image.open(path).convert('RGB')
    a = arr(im)
    gy, gx = np.mgrid[0:im.height, 0:im.width]
    a *= np.clip((1 - np.hypot((gx - cx) / rx, (gy - cy) / ry)) * rx / 3, 0, 1)[..., None]
    k = max(rx, ry)
    big = Image.new('RGB', (2 * k, 2 * k))
    big.paste(Image.fromarray(a.astype(np.uint8)), (k - cx, k - cy))
    s = round(size * (1 - 2 * pad))
    c = Image.new('RGB', (size, size))
    c.paste(big.resize((s, s), Image.LANCZOS), ((size - s) // 2,) * 2)
    return c


def lit(im, gamma=.85, gain=1.05):
    """A little brighter, so dark outlines and wood still read at 100 px on a dark stage."""
    return Image.fromarray(((arr(im) / 255) ** gamma * gain * 255).clip(0, 255).astype(np.uint8))


def props():
    out_dir = 'raw/wfx2/'
    lit(cut('raw/wfx2/medicine_54.png', 40)).save(out_dir + 'medicine_cut.png')
    lit(cut('raw/wfx2/crown_53.png', floor=70)).save(out_dir + 'crown_cut.png')
    lit(cut('raw/wfx2/jester_54.png', 30, also=((260, 520, 34), (200, 900, 26), (400, 908, 26), (700, 900, 26)))).save(out_dir + 'jester_cut.png')
    lit(cut('raw/wfx2/medal_53.png', floor=95, box=(300, 400, 740, 960))).save(out_dir + 'medal_cut.png')
    lit(cut('raw/wfx2b/orb_63.png', 30, also=((450, 720, 30), (590, 720, 30), (250, 862, 22), (780, 862, 22)))).save(out_dir + 'orb_cut.png')
    # the animation drops its own slip in, so paint out the drawn one and show the open slot
    b = Image.open('raw/wfx2b/ballot_62.png').convert('RGB')
    d = ImageDraw.Draw(b)
    d.polygon([(366, 88), (640, 88), (655, 246), (400, 222)], fill=b.getpixel((4, 4)))
    d.polygon([(398, 224), (648, 247), (652, 292), (404, 306)], fill=(222, 178, 130))
    d.polygon([(368, 266), (606, 258), (652, 288), (412, 305)], fill=(10, 6, 4))
    d.line([(396, 222), (650, 246)], fill=(10, 6, 4), width=6)
    b.save('raw/wfx2b/ballot_62_empty.png')
    lit(cut('raw/wfx2b/ballot_62_empty.png', 46, also=((230, 772, 24), (380, 840, 24), (600, 880, 24))), 1.15, 1).save(out_dir + 'ballot_cut.png')
    lit(cut('raw/wfx2/gun_54.png', 30, box=(40, 430, 1000, 960), flip=True,
            erase=((0, 0, 960, 12), (0, 0, 425, 115), (0, 0, 150, 190)), pockets=250)).save(out_dir + 'gun_cut.png')
    # two fangs from one drawing, each snapped along a jagged line with the tip knocked aside
    f = cut('raw/wfx2c/fang_71.png', 22, pad=.02)
    a = arr(f)
    yy_, xx_ = np.mgrid[0:1024, 0:1024]
    saw = 600 + .18 * (xx_ - 512) + 34 * (2 * np.abs((xx_ / 62) % 1 - .5) - .5)
    top, tip = (Image.fromarray((a * m[..., None]).astype(np.uint8)) for m in (yy_ < saw, yy_ > saw + 10))
    c = Image.new('RGB', (1024, 1024))

    def put(piece, deg, scale, x, y, mirror):
        p = piece.crop(piece.getbbox())
        p = p.transpose(Image.FLIP_LEFT_RIGHT) if mirror else p
        p = p.resize((round(p.width * scale), round(p.height * scale)), Image.LANCZOS).rotate(deg, Image.BICUBIC, expand=True)
        m = p.convert('L').point(lambda v: 255 if v > 10 else 0).filter(ImageFilter.GaussianBlur(1))
        c.paste(p, (x - p.width // 2, y - p.height // 2), m)

    put(top, 8, .8, 280, 320, True)
    put(tip, 48, .8, 250, 800, True)
    put(top, -8, .8, 744, 320, False)
    put(tip, -16, .8, 700, 800, False)
    lit(c).save(out_dir + 'fang_cut.png')
    # drawn on black already: fade the edge, lift the dark fur
    b = np.clip(arr(Image.open('raw/wfx2a/bear_sleep_52.png').convert('RGB')) - 10, 0, None) / 245
    lum = b.max(axis=2, keepdims=True)
    out(b / np.maximum(lum, 1e-3) * lum ** .62 * np.clip(lum / .04, 0, 1) * smooth((512 - np.hypot(xx - 530, yy - 512)) / 150)[..., None] * 255, out_dir + 'bear_sleep_cut.png')
    # only the violet ring, enlarged to fill the square
    n = Image.open('raw/wfx2a/lens_53.png').convert('RGB').crop((512 - 262, 508 - 262, 512 + 262, 508 + 262)).resize((1024, 1024), Image.LANCZOS)
    out(np.clip(arr(n) - 16, 0, None) * 1.15 * smooth((506 - R) / 50)[..., None], out_dir + 'lens_cut.png')



def more():
    """Emblems for the 33 extra roles."""
    o = 'raw/wfx3/'
    lit(cut(o + 'stab_2.png', 34), .9, 1.05).save(o + 'stab_cut.png')
    # the wolf's claw marks, turned orange for the tiger
    a = arr(Image.open('raw/wfxa/claw_22.png').convert('RGB'))[:, ::-1]
    v, w = a[..., 0], a[..., 1:].min(axis=2)
    out(np.dstack([v, w + (v - w) * .48, w + (v - w) * .02]), o + 'tiger_cut.png')
    for k, gamma in (('ghoul_2', .7), ('gorge_2', .5)):
        g = np.clip(arr(Image.open(o + k + '.png').convert('RGB')) - 12, 0, None) / 243
        lum = g.max(axis=2, keepdims=True)
        out(g / np.maximum(lum, 1e-3) * lum ** gamma * np.clip(lum / .04, 0, 1) * 255, o + k.split('_')[0] + '_cut.png')



def village():
    """Props for fx-ws-village.js that SDXL or Animagine drew directly."""
    v = 'raw/vfx/'
    b = arr(cut(v + 'beads_4.png', dark=82, pad=.02)) / 255
    lum = b.max(axis=2, keepdims=True)
    warm = np.where((b[..., :1] > 2.2 * b[..., 1:2]), b / np.maximum(lum, 1e-3), np.array([1, .66, .36]))  # red tassel stays red, beads turn amber
    out(warm * np.clip(lum * 2.6, 0, 1) ** .8 * np.clip(lum / .05, 0, 1) * 255, v + 'beads_cut.png')
    lit(cut(v + 'lantern_3.png', dark=168)).save(v + 'lantern_cut.png')
    lit(oval(v + 'basket_3.png', 510, 515, 432, 437)).save(v + 'basket_cut.png')
    lit(cut(v + 'cup_1.png', 16, also=((130, 835, 45), (900, 835, 45), (500, 985, 45)))).save(v + 'cup_cut.png')
    lit(oval(v + 'plate_2.png', 515, 505, 486, 478), 1, 1).save(v + 'plate_cut.png')
    # compass: keep the carved rim, clear the star from the middle (the page turns its own needle there)
    c = oval(v + 'compass_2.png', 505, 504, 482, 484)
    a, m = arr(c), smooth((335 - R) / 14)[..., None]
    plain = np.array([236, 216, 176]) * (1.02 - .16 * (R / 335)[..., None]) + np.random.default_rng(1).normal(0, 3, (1024, 1024, 1))
    out(a * (1 - m) + plain * m, v + 'compass_cut.png')
    # cloud ring only: drop the sky outside it, centre the ring
    im = Image.open(v + 'cloud_1.png').convert('RGB')
    a = np.clip(arr(im) - 14, 0, None) / 241
    r = np.hypot(xx - CLOUD[0], yy - CLOUD[1])
    a = a * smooth((CLOUD[2] - r) / 40)[..., None]
    k = CLOUD[2] + 6
    out(a * 255 * 1.08, v + 'cloud_cut.png')
    Image.open(v + 'cloud_cut.png').crop((CLOUD[0] - k, CLOUD[1] - k, CLOUD[0] + k, CLOUD[1] + k)).resize((1024, 1024), Image.LANCZOS).save(v + 'cloud_cut.png')


CLOUD = (568, 378, 424)  # centre and radius of the ring in cloud_1.png


def curse():
    """The Curse (BANG!): the garbled letter and pip in the card's corner become one clean small spade."""
    im = Image.open('raw/mtn3/snake_4.png').convert('RGB')
    ImageDraw.Draw(im).polygon([(66, 134), (140, 130), (176, 282), (112, 294)], fill=im.getpixel((200, 160)))
    t = np.linspace(0, 1, 40)[:, None]
    bez = lambda *p: ((1 - t) ** 3 * p[0] + 3 * t * (1 - t) ** 2 * p[1] + 3 * t * t * (1 - t) * p[2] + t ** 3 * p[3])
    side = np.vstack([bez(*np.array([(0, -100), (14, -52), (78, -20), (78, 28)])), bez(*np.array([(78, 28), (78, 78), (22, 80), (8, 46)])),
                      [(26, 104), (0, 104)]])
    pts = np.vstack([side, side[::-1] * (-1, 1)]) * 1.6 + 200
    pip = Image.new('L', (400, 400), 0)
    ImageDraw.Draw(pip).polygon([tuple(q) for q in pts], fill=255)
    pip = pip.rotate(17, Image.BICUBIC).resize((92, 92), Image.LANCZOS)
    im.paste((10, 8, 10), (72, 138), pip)
    im.save('raw/mtn3/snake_4b.png')


def bullet_hole(im, x, y, r, seed, rim, deep=(12, 9, 8)):
    """A round hole with a torn, lit rim and a few cracks."""
    k, rnd = 4, np.random.default_rng(seed)
    n = r * 5
    pad = im.crop((x - n, y - n, x + n, y + n)).resize((2 * n * k, 2 * n * k), Image.LANCZOS)
    d, c = ImageDraw.Draw(pad), n * k
    blob = lambda q, j: [(c + q * k * rnd.uniform(1 - j, 1 + j) * math.cos(a), c + q * k * rnd.uniform(1 - j, 1 + j) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 22)[:-1]]
    for a in rnd.uniform(0, 2 * math.pi, 7):
        ln, px, py = r * rnd.uniform(1.8, 3.4) * k, c, c
        for t in (.5, .75, 1):
            b = a + rnd.uniform(-.2, .2)
            nx, ny = c + ln * t * math.cos(b), c + ln * t * math.sin(b)
            d.line((px, py, nx, ny), fill=deep, width=round(k * r * .13 * (1.5 - t)))
            px, py = nx, ny
    d.polygon(blob(r * 1.5, .16), fill=tuple(v // 2 for v in rim))
    d.polygon(blob(r * 1.32, .12), fill=rim)
    d.polygon(blob(r, .08), fill=deep)
    im.paste(pad.resize((2 * n, 2 * n), Image.LANCZOS), (x - n, y - n))


def shot_at():
    """Bible and Iron Plate (BANG!): the bullet marks the model leaves out."""
    im = Image.open('raw/mtcard4/bible_1.png').convert('RGB')
    bullet_hole(im, 540, 700, 32, 3, (104, 84, 66))
    im.save('raw/mtcard4/bible_1b.png')
    im = Image.open('raw/mtcard4/plate_4.png').convert('RGB')
    for x, y, r, s in ((330, 620, 27, 5), (505, 480, 24, 8), (470, 800, 29, 12)):
        bullet_hole(im, x, y, r, s, (205, 190, 160))
    im.save('raw/mtcard4/plate_4b.png')


if __name__ == '__main__':
    for f in (table_night, night_nomoon, moon, sun, shield, smoke, lift, props, more, village, curse, shot_at):
        f()
        print('done', f.__name__)
