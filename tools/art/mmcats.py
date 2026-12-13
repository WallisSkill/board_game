"""Mèo Nổ faces (round seat pictures) and the three duel moves: draws a flat sketch, then img2img.py paints over it.
A sketch first, because every head must have the same size and stay inside the circle the page cuts.
Usage: python mmcats.py <denoise,...> <seed,...> [key ...]   -> raw/mmk/in_<key>.png and raw/mmk/<key>_<seed>_<denoise>.png (denoise 0: sketch only)"""
import math, os, subprocess, sys
from PIL import Image, ImageDraw

from mmguide import INK, NEG, RAINBOW, Pad

HERE = os.path.dirname(os.path.abspath(__file__))
WHITE, PINK, RED = (255, 255, 255), (250, 160, 175), (226, 58, 52)
HEAD = ('(cat head only:1.2), face close-up, front view, facing viewer, symmetrical, no humans, animal focus, chibi, cartoon, thick outlines, bold lineart, '
        'cute, big round face, big eyes, vivid colors, simple background, flat color background, centered, masterpiece, high score, great score, absurdres')
MOVE = ('no humans, animal focus, chibi, cartoon, thick outlines, bold lineart, cute, vivid colors, simple background, flat color background, centered, '
        'masterpiece, high score, great score, absurdres')
BG = {'muop': '#2fd0b0', 'mun': '#fff3d6', 'tamthe': '#f6a23a', 'xiem': '#c878e0', 'vang': '#55c6f7', 'kem': '#f2a1a8', 'sua': '#7fb58f',
      'bun': '#e8c98a', 'khoi': '#d98aa6', 'ma': '#27445a', 'pounce': '#f58a2c', 'feint': '#8a55cf', 'dodge': '#1fb8a6'}
X, Y, R = 512, 560, 350  # the head: middle and half width


def ears(p, c, inner=PINK, r=R):
    for s in (-1, 1):
        p.poly([(X + s * r * .97, Y - r * .2), (X + s * r * .8, Y - r * 1.22), (X + s * r * .12, Y - r * .72)], c, 18)
        p.d.polygon([(X + s * r * .8, Y - r * .5), (X + s * r * .72, Y - r * .98), (X + s * r * .4, Y - r * .74)], fill=inner)


def skull(p, c, r=R):
    p.oval(X, Y, r, r * .84, c, 18)


def eyes(p, iris, look=(0, 0), r=R, y=-.02, pupil=.6, white=None):
    for s in (-1, 1):
        x, yy, w = X + s * r * .43, Y + r * y, r * .27
        p.oval(x, yy, w, w * 1.1, white or iris, 14)
        if white:
            p.oval(x + look[0] * w * .4, yy + look[1] * w * .4, w * .5, w * .55, INK, 1)
            continue
        p.oval(x, yy, w * pupil, w * pupil * 1.15, INK, 1)
        p.oval(x - w * .3, yy - w * .4, w * .27, w * .27, WHITE, 1) if iris else None


def glints(p, r=R, y=-.02):
    for s in (-1, 1):
        x, yy, w = X + s * r * .43, Y + r * y, r * .27
        p.d.ellipse((x - w * .6, yy - w * .7, x - w * .05, yy - w * .15), fill=WHITE)


def mouth(p, r=R, nose=PINK):
    p.poly([(X - r * .08, Y + r * .26), (X + r * .08, Y + r * .26), (X, Y + r * .35)], nose, 8)
    for s in (-1, 1):
        a, b = sorted((X, X + s * r * .2))
        p.d.arc((a, Y + r * .3, b, Y + r * .5), 0, 180, fill=INK, width=14)


def whisk(p, c=INK, r=R):
    for s in (-1, 1):
        for dy in (.2, .36):
            p.d.line([(X + s * r * .76, Y + r * dy), (X + s * r * 1.16, Y + r * (dy * 1.5 - .12))], fill=c, width=12)


def tabby(p, c, r=R):
    for dx, n in ((0, .34), (-.2, .24), (.2, .24)):
        p.d.line([(X + r * dx, Y - r * .8), (X + r * dx * .8, Y - r * (.8 - n))], fill=c, width=34)
    for s in (-1, 1):
        for dy in (.1, .3):
            p.d.line([(X + s * r * .95, Y + r * dy), (X + s * r * .78, Y + r * (dy + .02))], fill=c, width=28)


def muop():  # the taco cat: shell behind the head, lettuce and tomato sticking out
    p = Pad(BG['muop'])
    for a in range(-40, 221, 20):
        t = math.radians(a)
        p.oval(X + 375 * math.cos(t), Y + 30 + 320 * math.sin(t), 62, 58, (120, 205, 80), 12)
    p.oval(X, Y + 20, 385, 340, (250, 205, 95), 18)
    for x, y in ((190, 720), (250, 800), (340, 865), (680, 868), (770, 800), (835, 725)):
        p.d.ellipse((x - 14, y - 10, x + 14, y + 10), fill=(214, 150, 50))
    r = 300
    ears(p, (240, 150, 70), (255, 225, 190), r)
    skull(p, (255, 244, 224), r)
    p.d.pieslice((X - r + 16, Y - r * .84 + 16, X + r - 16, Y + r * .84 - 16), 180, 360, fill=(240, 150, 70))
    p.d.polygon([(X - 50, Y + 20), (X, Y - 170), (X + 50, Y + 20)], fill=(255, 244, 224))
    tabby(p, (170, 92, 36), r)
    eyes(p, WHITE, r=r, pupil=.78)
    mouth(p, r)
    p.oval(800, 300, 72, 68, RED, 14)
    return p


def mun():  # half coral, half mint, a slice of watermelon for a chin
    p = Pad(BG['mun'])
    coral, mint = (250, 138, 128), (80, 225, 175)
    ears(p, coral, (255, 225, 130))
    p.poly([(X + R * .97, Y - R * .2), (X + R * .8, Y - R * 1.22), (X + R * .12, Y - R * .72)], mint, 18)
    skull(p, coral)
    p.d.pieslice((X - R + 18, Y - R * .84 + 18, X + R - 18, Y + R * .84 - 18), -90, 90, fill=mint)
    p.d.pieslice((X - 400, Y - 270, X + 400, Y + 400), 0, 180, fill=INK)
    p.d.pieslice((X - 382, Y - 270, X + 382, Y + 382), 0, 180, fill=(64, 170, 60))
    p.d.pieslice((X - 330, Y - 240, X + 330, Y + 328), 0, 180, fill=(225, 250, 190))
    p.d.pieslice((X - 305, Y - 220, X + 305, Y + 302), 0, 180, fill=(250, 80, 85))
    p.d.line([(X - 400, Y + 66), (X + 400, Y + 66)], fill=(250, 80, 85), width=4)
    for x, y in ((-200, 140), (-110, 200), (-20, 150), (80, 215), (170, 140), (0, 262), (-250, 100), (245, 100)):
        p.d.ellipse((X + x - 13, Y + y - 20, X + x + 13, Y + y + 20), fill=INK)
    eyes(p, WHITE, y=-.14, pupil=.82)
    return p


def tamthe():  # the hairy potato
    p = Pad(BG['tamthe'])
    c = (122, 78, 92)
    ears(p, c, (250, 190, 120))
    pts = []
    for k in range(72):
        t, q = 2 * math.pi * k / 72, 1.0 + (.13 if k % 2 else -.02) + .03 * math.sin(k * 2.3)
        pts.append((X + R * q * math.cos(t), Y + R * .84 * q * math.sin(t)))
    p.poly(pts, c, 14)
    for a in (-.2, 0, .2):
        p.d.line([(X + a * 120, Y - 270), (X + a * 420, Y - 395)], fill=INK, width=14)
    eyes(p, None, look=(.1, -1), white=WHITE)
    whisk(p)
    p.d.ellipse((X - 18, Y + 88, X + 18, Y + 112), fill=(250, 140, 130))
    p.d.arc((X - 60, Y + 120, X + 60, Y + 190), 20, 160, fill=INK, width=14)
    return p


def xiem():  # siamese with moustache and beard
    p = Pad(BG['xiem'])
    dark, beard = (74, 46, 38), (176, 122, 82)
    ears(p, dark, (190, 110, 80))
    skull(p, (252, 240, 214))
    pts = []
    for k in range(25):
        t = math.pi * (k / 24 * 1.16 - .08)
        q = 1.16 if k % 2 else 1.02
        pts.append((X - R * q * math.cos(t), Y + 20 + R * 1.0 * q * math.sin(t)))
    p.poly(pts, beard, 16)
    p.oval(X, Y - 10, 255, 150, dark, 1)
    eyes(p, (190, 110, 225), y=-.06, pupil=.6)
    p.d.ellipse((X - 26, Y + 62, X + 26, Y + 92), fill=(30, 20, 20))
    for s in (-1, 1):
        p.poly([(X, Y + 95), (X + s * 110, Y + 85), (X + s * 230, Y + 130), (X + s * 285, Y + 80), (X + s * 250, Y + 190), (X + s * 110, Y + 190)], dark, 12)
    return p


def vang():  # rainbow out of an open mouth
    p = Pad(BG['vang'])
    c = (242, 134, 52)
    ears(p, c, (255, 225, 160))
    skull(p, c)
    tabby(p, (190, 84, 24))
    whisk(p)
    eyes(p, WHITE, y=-.12, pupil=.72)
    p.poly([(X - 45, Y + 45), (X + 45, Y + 45), (X, Y + 78)], PINK, 10)
    p.oval(X, Y + 160, 165, 72, (130, 30, 50), 14)
    w = 46
    p.d.rectangle((X - 3 * w - 14, Y + 165, X + 3 * w + 14, 1024), fill=INK)
    for i, col in enumerate(RAINBOW):
        p.d.rectangle((X - 3 * w + i * w, Y + 150, X - 2 * w + i * w, 1024), fill=col)
    return p


def kem():  # cream white with beige markings, sky blue eyes, a red bow at one ear
    p = Pad(BG['kem'])
    c, d = (255, 243, 220), (236, 206, 164)
    ears(p, c)
    skull(p, c)
    tabby(p, d)
    p.d.ellipse((X - 120, Y + 75, X + 120, Y + 250), fill=(255, 252, 244))
    whisk(p)
    eyes(p, (70, 170, 240))
    mouth(p)
    x, y = X - 215, Y - 285
    p.poly([(x, y), (x + 135, y - 100), (x + 125, y + 85)], RED, 16)
    p.poly([(x, y), (x - 125, y - 70), (x - 120, y + 115)], RED, 16)
    p.oval(x, y, 44, 44, (190, 30, 34), 14)
    return p


def sua():  # white with one grey eye patch, amber eyes, green headband
    p = Pad(BG['sua'])
    c, g = (246, 243, 238), (138, 136, 140)
    ears(p, c)
    p.poly([(X - R * .97, Y - R * .2), (X - R * .8, Y - R * 1.22), (X - R * .12, Y - R * .72)], g, 18)
    skull(p, c)
    p.d.ellipse((X - 305, Y - 160, X - 30, Y + 130), fill=g)
    whisk(p)
    eyes(p, (245, 170, 40), y=.04)
    mouth(p)
    p.d.arc((X - 330, Y - 262, X + 330, Y + 200), 200, 340, fill=INK, width=100)
    p.d.arc((X - 316, Y - 248, X + 316, Y + 214), 200, 340, fill=(24, 140, 70), width=72)
    return p


def bun():  # chocolate, turquoise eyes, gold hoop in one ear
    p = Pad(BG['bun'])
    c = (112, 66, 44)
    ears(p, c, (220, 140, 120))
    skull(p, c)
    p.d.ellipse((X - 130, Y + 60, X + 130, Y + 240), fill=(168, 112, 80))
    whisk(p)
    eyes(p, (80, 235, 215), pupil=.5)
    mouth(p)
    for e, w, col in ((0, 48, INK), (13, 22, (255, 205, 40))):
        p.d.ellipse((X - 405 + e, Y - 275 + e, X - 235 - e, Y - 105 - e), outline=col, width=w)
    return p


def khoi():  # blue grey tabby, yellow eyes, teal beanie with a pompom
    p = Pad(BG['khoi'])
    c, d = (150, 166, 192), (88, 102, 132)
    ears(p, c)
    skull(p, c)
    for s in (-1, 1):
        for dy in (.1, .3):
            p.d.line([(X + s * R * .95, Y + R * dy), (X + s * R * .74, Y + R * (dy + .02))], fill=d, width=30)
    whisk(p)
    eyes(p, (255, 226, 50), y=.08)
    mouth(p)
    p.d.pieslice((X - 262, Y - 428, X + 262, Y + 60), 180, 360, fill=(20, 160, 160), outline=INK, width=18)
    for x in (-130, 0, 130):
        p.d.line([(X + x, Y - 230), (X + x * .7, Y - 360)], fill=(14, 120, 124), width=12)
    p.d.rounded_rectangle((X - 285, Y - 235, X + 285, Y - 130), 50, fill=(12, 110, 116), outline=INK, width=18)
    p.oval(X, Y - 435, 78, 72, (255, 246, 226), 16)
    return p


def ma():  # the ghost: empty dark eyes, no whiskers, a wisp instead of a chin
    p = Pad(BG['ma'])
    c, edge = (214, 240, 255), (120, 196, 240)
    pts = [(165, 900), (150, 560), (205, 130), (410, 290), (614, 290), (819, 130), (874, 560), (859, 900), (760, 800), (650, 925), (512, 810), (374, 925), (264, 800)]
    p.d.polygon(pts, fill=c)
    p.d.line(pts + pts[:2], fill=edge, width=22, joint='curve')
    for s in (-1, 1):
        p.d.polygon([(X + s * 280, 340), (X + s * 285, 220), (X + s * 180, 310)], fill=(150, 205, 240))
        p.d.ellipse((X + s * 155 - 82, 420, X + s * 155 + 82, 610), fill=(24, 52, 80))
        p.d.ellipse((X + s * 155 - 50, 450, X + s * 155 - 4, 500), fill=WHITE)
    p.d.ellipse((X - 48, 660, X + 48, 760), fill=(24, 52, 80))
    return p


def pounce():  # a big paw coming down, claws out, three scratches under it
    p = Pad(BG['pounce'])
    for x, y in ((330, 590), (510, 640), (690, 600)):
        p.poly([(x + 60, y), (x + 50, y + 160), (x - 100, y + 310), (x - 30, y + 130)], WHITE, 16)
    c = (84, 80, 98)
    p.rope([(900, 0), (640, 270)], c, 290, 18)
    for x, y in ((330, 400), (490, 470), (665, 465), (800, 375)):
        p.poly([(x - 52, y + 40), (x + 52, y + 40), (x + 20, y + 120), (x - 45, y + 185)], WHITE, 14)
    p.oval(570, 290, 285, 215, c, 18)
    for x, y in ((330, 400), (490, 470), (665, 465), (800, 375)):
        p.oval(x, y, 92, 86, c, 18)
    p.oval(560, 265, 120, 88, PINK, 12)
    for x, y in ((345, 375), (485, 435), (640, 430), (765, 345)):
        p.d.ellipse((x - 40, y - 34, x + 40, y + 34), fill=PINK)
    return p


def feint():  # one eye shut, a crooked grin
    p = Pad(BG['feint'])
    c = (255, 250, 240)
    ears(p, c)
    skull(p, c)
    whisk(p)
    x, w = X - R * .43, R * .28
    p.oval(x, Y, w, w * 1.05, (150, 240, 90), 14)
    p.oval(x + 22, Y + 8, w * .42, w * .75, INK, 1)
    p.d.ellipse((x - 10, Y - 56, x + 26, Y - 18), fill=WHITE)
    p.d.polygon([(x - 130, Y - 130), (x + 120, Y - 100), (x + 110, Y - 45), (x - 120, Y - 70)], fill=c)
    p.d.line([(x - 120, Y - 62), (x + 108, Y - 36)], fill=INK, width=26)
    x = X + R * .43
    p.d.arc((x - 100, Y - 50, x + 100, Y + 80), 190, 350, fill=INK, width=30)
    p.poly([(X - 28, Y + 88), (X + 28, Y + 88), (X, Y + 118)], PINK, 8)
    p.poly([(X - 110, Y + 150), (X + 40, Y + 165), (X + 205, Y + 75), (X + 150, Y + 200), (X + 20, Y + 235)], WHITE, 14)
    for x in (-30, 50, 120):
        p.d.line([(X + x, Y + 160 - max(0, x - 40) * .5), (X + x, Y + 225 - max(0, x - 40) * .4)], fill=INK, width=8)
    return p


def tube(p, pts, c, w, edge=16):  # Pad.rope leaves gaps on a bend
    for q, col in ((w / 2 + edge, INK), (w / 2, c)):
        for x, y in pts:
            p.d.ellipse((x - q, y - q, x + q, y + q), fill=col)


def curve(a, b, c, n=160):
    return [tuple((1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i] for i in (0, 1)) for t in (k / n for k in range(n + 1))]


def dodge():  # springs aside with its back bent; the wind passes under its belly
    p = Pad(BG['dodge'])
    c = (255, 250, 240)
    for k, w in ((0, 34), (1, 28), (2, 22)):
        for x, y in curve((430 + k * 30, 800 + k * 66), (640 + k * 10, 800 + k * 60), (850 - k * 50, 690 + k * 75)):
            p.d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill=WHITE)
    tube(p, curve((290, 560), (90, 560), (130, 330)), c, 56)
    p.rope([(330, 620), (330, 760), (240, 850)], c, 84, 16)
    p.rope([(620, 590), (760, 660), (870, 590)], c, 80, 16)
    tube(p, curve((600, 500), (400, 350), (290, 620)), c, 230)
    p.rope([(270, 640), (200, 740), (100, 730)], c, 84, 16)
    p.rope([(540, 600), (640, 720), (750, 710)], c, 80, 16)
    p.head(640, 360, 235, c, (-.6, 1), 'open')
    return p


H = {  # key: (sketch, prompt, extra negative)
    'muop': (muop, 'orange and white tabby cat face peeking out of a taco shell, green lettuce frill around its head, slice of tomato, happy smile, turquoise background'),
    'mun': (mun, 'watermelon cat, face half coral pink half mint green, huge black eyes, big slice of red watermelon with black seeds and green rind under its eyes, cream background'),
    'tamthe': (tamthe, 'very hairy messy purple brown cat, scruffy fuzzy fur sticking out, funny small pupils looking up, goofy, orange background'),
    'xiem': (xiem, 'siamese cat with cream fur and dark brown face mask, (big brown mustache:1.2), (huge bushy brown beard:1.3), purple eyes, proud, purple background'),
    'vang': (vang, 'orange tabby cat with wide open mouth, (thick rainbow stream pouring out of its mouth:1.3), surprised wide eyes, sky blue background'),
    'kem': (kem, 'cream colored cat, creamy fur with pale beige tabby stripes, white muzzle, sky blue eyes, (big red ribbon bow on one ear:1.3), sweet smile, pink background'),
    'sua': (sua, 'white cat with one grey fur patch around one eye, amber orange eyes, (green headband across the forehead:1.3), small smile, green background'),
    'bun': (bun, 'chocolate brown cat, dark brown fur, turquoise eyes, (one gold hoop earring on its ear:1.3), calm smile, sand yellow background'),
    'khoi': (khoi, 'blue grey tabby cat, yellow eyes, (teal knitted beanie hat with a cream pompom:1.3), smile, dark pink background'),
    'ma': (ma, '(ghost cat:1.3), pale blue white translucent ghost, glowing pale outline, blank dark empty eyes, dazed, small round open mouth, wispy ragged bottom, dark navy blue background'),
    'pounce': (pounce, 'one huge dark grey cat paw striking down, pink paw pads, long sharp white claws out, three separate white claw slash marks under the paw, orange background'),
    'feint': (feint, 'white cat, (one eye closed, wink:1.4), one green eye open, half-lidded, (sly crooked smirk:1.3), raised eyebrow, purple background'),
    'dodge': (dodge, 'white cat leaping aside to dodge, jumping through the air, bent back, startled eyes, sweatdrop, curved white wind lines under its belly, full body, teal background'),
}
MOVES = ('pounce', 'feint', 'dodge')


def words(k):
    return f'{H[k][1]}, {MOVE if k in ("pounce", "dodge") else HEAD}'


if __name__ == '__main__':
    dens, seeds, keys = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:] or list(H)
    os.makedirs(f'{HERE}/raw/mmk', exist_ok=True)
    neg = NEG + ', body, multiple cats'
    for k in keys:
        src = f'{HERE}/raw/mmk/in_{k}.png'
        H[k][0]().im.save(src)
        for s in seeds:
            for d in dens:
                if d != '0':
                    subprocess.run([sys.executable, f'{HERE}/img2img.py', src, f'{HERE}/raw/mmk/{k}_{s}_{d}.png', words(k), NEG if k in MOVES else neg, s, d], check=True)
