"""Coup: pictures that need more than words. Needs Pillow and numpy.
python coguide.py back <in.png> <out.png>      mirrors the top left quarter, so the card back is exactly symmetrical
python coguide.py sketch <back.png> <out.png>  draws a rough throne room: table, coins, face down cards, people; img2img.py paints over it
python coguide.py table <painted.png> <out.png> <back.png>  puts the table back into the painted room, for a second, lighter pass
python coguide.py <captain|contessa|ambassador> <in.png> <out.png>  touch-ups of those cards"""
import random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1344, 768


def mirror(im, rim=0.055):  # rim: the model's own border line, cut off first
    im = im.crop((round(im.width * rim), round(im.height * rim), round(im.width * (1 - rim)), round(im.height * (1 - rim)))).resize(im.size, Image.LANCZOS)
    w, h = im.width // 2, im.height // 2
    a = np.asarray(im.convert('RGB'))[:h, :w]
    a = np.concatenate([a, a[:, ::-1]], axis=1)
    return Image.fromarray(np.concatenate([a, a[::-1]], axis=0))


def warp(im, quad, size):
    """Lays a picture into a quad (tl, tr, br, bl) of the scene."""
    src = [(0, 0), (im.width, 0), (im.width, im.height), (0, im.height)]
    m, v = [], []
    for (x, y), (u, t) in zip(quad, src):
        m += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -t * x, -t * y]]
        v += [u, t]
    k = np.linalg.solve(np.array(m, float), np.array(v, float))
    return im.convert('RGBA').transform(size, Image.PERSPECTIVE, k, Image.BICUBIC)


def person(d, x, y, s, c, lean=0):
    """A robed figure seen against the light; y is the table edge in front of them."""
    d.polygon([(x - 46 * s, y), (x - 40 * s, y - 92 * s), (x - 22 * s + lean, y - 122 * s), (x + 22 * s + lean, y - 122 * s), (x + 40 * s, y - 92 * s), (x + 46 * s, y)], fill=c)
    d.polygon([(x - 24 * s + lean, y - 112 * s), (x - 30 * s + lean, y - 140 * s), (x + 30 * s + lean, y - 140 * s), (x + 24 * s + lean, y - 112 * s)], fill=c)
    d.ellipse([x - 16 * s + lean, y - 172 * s, x + 16 * s + lean, y - 128 * s], fill=c)


def sketch(back):
    random.seed(4)
    im = Image.new('RGB', (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):  # dusk behind the window
        t = min(y / 430, 1)
        d.line([(0, y), (W, y)], fill=(int(52 + 190 * t ** 1.6), int(24 + 112 * t ** 2), int(88 - 8 * t)))
    for x, w, top in [(350, 40, 250), (410, 26, 190), (455, 46, 290), (520, 22, 170), (565, 40, 260), (745, 34, 230), (800, 24, 160), (842, 50, 280), (910, 28, 200), (958, 44, 270)]:
        d.polygon([(x, 440), (x + w * .2, top + 40), (x + w / 2, top), (x + w * .8, top + 40), (x + w, 440)], fill=(92, 40, 96))
    d.ellipse([612, 250, 732, 370], fill=(255, 196, 92))
    wall = (30, 16, 44)
    d.rectangle([0, 0, 300, H], fill=wall)
    d.rectangle([W - 300, 0, W, H], fill=wall)
    arch = Image.new('L', (W, H), 255)
    ImageDraw.Draw(arch).ellipse([290, 20, W - 290, 620], fill=0)
    ImageDraw.Draw(arch).rectangle([290, 320, W - 290, H], fill=0)
    im.paste(Image.new('RGB', (W, H), wall), (0, 0), arch)
    d = ImageDraw.Draw(im)
    d.arc([290, 20, W - 290, 620], 180, 360, fill=(176, 122, 48), width=12)
    for x in (290, 470, 874, W - 290):
        d.line([(x, 320 if x in (290, W - 290) else 90), (x, 450)], fill=(150, 100, 44), width=9)
    for x in (60, 190, W - 190, W - 60):
        d.rectangle([x - 22, 0, x + 22, 560], fill=(84, 52, 60))
        d.line([(x - 8, 0), (x - 8, 560)], fill=(190, 130, 56), width=5)
    d.rectangle([0, 440, W, H], fill=(38, 20, 52))
    # throne, tall and dark against the sun
    d.polygon([(606, 450), (612, 250), (640, 196), (672, 160), (704, 196), (732, 250), (738, 450)], fill=(26, 12, 34))
    d.line([(612, 250), (640, 196), (672, 160), (704, 196), (732, 250)], fill=(222, 164, 70), width=6)
    d.rectangle([586, 380, 758, 450], fill=(26, 12, 34))
    for x, s, y, l in [(430, 1.15, 500, 8), (540, .95, 470, 6), (804, .95, 470, -6), (914, 1.15, 500, -8), (310, 1.5, 580, 12), (1034, 1.5, 580, -12)]:
        person(d, x, y, s, (18, 9, 26), l)
    return table(im, back).filter(ImageFilter.GaussianBlur(1.2))


def grain(im):
    """Soft blotches of colour; without them the model keeps the flat look of the sketch."""
    r, n = np.random.default_rng(5), np.zeros((H, W, 3))
    for c, amp in ((4, 26), (12, 22), (40, 18)):
        m = r.normal(size=(H // c + 2, W // c + 2, 3))
        m = (m - m.min()) / (m.max() - m.min()) * 255
        n += (np.asarray(Image.fromarray(m.astype('uint8')).resize((W, H), Image.BICUBIC), float) - 127) / 60 * amp
    return Image.fromarray(np.clip(np.asarray(im, float) + n, 0, 255).astype('uint8'))


def table(im, back, glass=255):
    """The long table with its coins and face down cards, drawn into a picture."""
    random.seed(4)
    d = ImageDraw.Draw(im)
    top = Image.new('L', (W, H), 0)
    ImageDraw.Draw(top).polygon([(520, 455), (824, 455), (1130, H), (214, H)], fill=glass)  # see-through: the floor's reflections become the table's
    im.paste(Image.new('RGB', (W, H), (40, 18, 34)), (0, 0), top)
    d.line([(214, H), (520, 455), (824, 455), (1130, H)], fill=(196, 138, 62), width=5)
    d.line([(262, H), (538, 468), (806, 468), (1082, H)], fill=(120, 78, 44), width=2)
    for q in ([(452, 640), (528, 634), (520, 726), (430, 734)], [(548, 656), (626, 660), (632, 754), (540, 748)], [(786, 636), (862, 644), (888, 736), (800, 728)],
              [(556, 540), (604, 538), (600, 584), (546, 586)], [(752, 538), (800, 542), (814, 588), (760, 584)]):
        im.paste(Image.new('RGB', (W, H), (10, 5, 14)), (6, 8), warp(back, q, (W, H)).getchannel('A').point(lambda v: v // 2))
        c = warp(back, q, (W, H))
        im.paste(c.convert('RGB'), (0, 0), c.getchannel('A'))
    d = ImageDraw.Draw(im)
    spots = [(random.gauss(690, 62), random.uniform(540, 700)) for _ in range(46)] + [(random.uniform(380, 960), random.uniform(600, 740)) for _ in range(12)]
    for x, y in sorted(spots, key=lambda p: p[1]):
        r = 9 + (y - 500) * .05
        d.ellipse([x - r * 1.3, y - r * .3, x + r * 1.5, y + r * .8], fill=(22, 10, 18))
        for k in range(random.choice((1, 1, 2, 4, 6, 8)) if abs(x - 690) < 80 else 1):
            yy = y - k * r * .34
            d.ellipse([x - r, yy - r * .5, x + r, yy + r * .5], fill=(232, 176, 66), outline=(120, 74, 20), width=2)
    return im


def throne(im, cx=611, base=440):
    """An empty throne on its steps, dark against the lit window."""
    d = ImageDraw.Draw(im)
    for k, w in enumerate((150, 122, 96)):
        d.rectangle([cx - w, base - 12 * k, cx + w, base - 12 * k + 13], fill=(34 - 6 * k, 17, 38))
        d.line([(cx - w, base - 12 * k), (cx + w, base - 12 * k)], fill=(150, 98, 52), width=2)
    b = base - 24
    back = [(cx - 40, b), (cx - 44, b - 120), (cx - 58, b - 176), (cx - 26, b - 158), (cx, b - 214), (cx + 26, b - 158), (cx + 58, b - 176), (cx + 44, b - 120), (cx + 40, b)]
    d.polygon(back, fill=(24, 11, 30))
    d.line(back[1:-1], fill=(226, 168, 78), width=4)
    d.polygon([(cx - 26, b - 50), (cx - 28, b - 118), (cx, b - 160), (cx + 28, b - 118), (cx + 26, b - 50)], fill=(74, 26, 84))
    d.rectangle([cx - 62, b - 52, cx - 40, b], fill=(40, 20, 36))
    d.rectangle([cx + 40, b - 52, cx + 62, b], fill=(40, 20, 36))
    d.line([(cx - 64, b - 52), (cx - 38, b - 52)], fill=(214, 152, 70), width=4)
    d.line([(cx + 38, b - 52), (cx + 64, b - 52)], fill=(214, 152, 70), width=4)
    d.rectangle([cx - 40, b - 44, cx + 40, b - 26], fill=(92, 34, 92))
    return im


def star_map(im):
    """Captain: a thin chart of orbits and constellations in the empty sky on both sides of the head."""
    random.seed(7)
    g = Image.new('RGB', im.size)
    d = ImageDraw.Draw(g)
    for r in (300, 345, 420, 520):
        d.ellipse([410 - r, 330 - r, 410 + r, 330 + r], outline=(46, 120, 190), width=2)
    for k in range(24):
        a = k * np.pi / 12
        d.line([(410 + 345 * np.cos(a), 330 + 345 * np.sin(a)), (410 + 356 * np.cos(a), 330 + 356 * np.sin(a))], fill=(90, 170, 230), width=2)
    for pts in ([(38, 150), (92, 218), (70, 318), (140, 372), (112, 470), (40, 520)], [(660, 300), (728, 356), (700, 440), (776, 486), (800, 400)], [(92, 218), (168, 168)]):
        d.line(pts, fill=(70, 150, 215), width=2)
        for x, y in pts:
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(170, 225, 255))
    m = Image.new('L', im.size, 255)
    e = ImageDraw.Draw(m)
    e.ellipse([175, 20, 645, 640], fill=0)  # the head
    e.polygon([(222, 380), (640, 380), (640, 700), (222, 700)], fill=0)  # jaw and neck
    e.polygon([(0, 800), (60, 745), (270, 640), (640, 590), (700, 600), (832, 700), (832, 1168), (0, 1168)], fill=0)
    e.rectangle([600, 0, 832, 250], fill=70)  # the page puts a symbol here
    a = np.asarray(g, float) + np.asarray(g.filter(ImageFilter.GaussianBlur(6)), float) * 1.4
    return Image.fromarray(np.clip(np.asarray(im, float) + a * (np.asarray(m.filter(ImageFilter.GaussianBlur(5)), float) / 255)[..., None], 0, 255).astype('uint8'))


def patch(im, box, dx, dy=0):
    """Covers a box with the picture dx, dy away from it, with a soft edge."""
    x0, y0, x1, y1 = box
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle(box, 12, fill=255)
    return Image.composite(im.transform(im.size, Image.AFFINE, (1, 0, dx, 0, 1, dy)), im, m.filter(ImageFilter.GaussianBlur(6)))


def red_sleeves(im):
    """Contessa: her black sleeves become part of the crimson gown."""
    a = np.asarray(im, float)
    lum, sat = a.mean(axis=2), a.max(axis=2) - a.min(axis=2)
    m = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(m)
    d.polygon([(40, 900), (110, 800), (215, 780), (185, 1168), (40, 1168)], fill=255)
    d.polygon([(580, 800), (600, 730), (720, 735), (832, 800), (832, 1168), (500, 1168), (530, 960)], fill=255)
    w = np.asarray(m.filter(ImageFilter.GaussianBlur(8)), float) / 255 * np.clip((70 - sat) / 30, 0, 1) * np.clip((150 - lum) / 40, 0, 1)
    red = np.stack([26 + lum * 1.75, 4 + lum * .34, 6 + lum * .3], axis=2)
    return Image.fromarray(np.clip(a + (red - a) * w[..., None], 0, 255).astype('uint8'))


FIX = {
    'captain': star_map,
    'contessa': lambda im: red_sleeves(patch(im, (268, 572, 312, 626), -62, 6)),
    'ambassador': lambda im: patch(im, (40, 1085, 200, 1155), 0, -75),  # a scribble that looks like a signature
}


if __name__ == '__main__':
    what, im = sys.argv[1], Image.open(sys.argv[2]).convert('RGB')
    if what == 'table':
        table(throne(im), Image.open(sys.argv[4]), 130).filter(ImageFilter.GaussianBlur(.7)).save(sys.argv[3])
    elif what in FIX:
        FIX[what](im).save(sys.argv[3])
    else:
        (mirror(im) if what == 'back' else grain(sketch(im))).save(sys.argv[3])
