"""BANG! things SDXL cannot build from words (pocket pistols, a musket, a pickaxe, a plain bottle label): draws a shaded
sketch and paints over it with SDXL base. Usage: python wwguide.py <denoises,> <seeds,> [key ...]   (denoise 0 = sketch only)
Results: raw/wwg/<key>_<seed>_<denoise>.png"""
import math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
TAIL = ('isolated on a plain light beige background, wild west, old west, vintage western illustration, painterly, warm golden '
        'light, highly detailed, centered, single object')
NEG = 'scope, telescope, text, letters, watermark, signature, logo, blurry, lowres, frame, border, ugly, hands, people, multiple objects, '
STEEL, DARK, BRASS, WOOD = (150, 152, 156), (74, 74, 80), (196, 150, 70), (122, 70, 36)


class Pad:
    """Parts are drawn upright, each shaded like a rod across its short side, then the whole thing is turned."""
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (1400, 1400), (0, 0, 0, 0))

    def part(self, mask, col, horizontal=True):
        a = np.asarray(mask, dtype=np.float32) / 255
        ys, xs = np.nonzero(a > .5)
        g = np.mgrid[0:1400, 0:1400][0 if horizontal else 1].astype(np.float32)
        lo, hi = (ys.min(), ys.max()) if horizontal else (xs.min(), xs.max())
        t = (g - lo) / max(hi - lo, 1)
        lum = .55 + .75 * np.exp(-((t - .3) / .2) ** 2) - .25 * np.clip((t - .7) / .3, 0, 1)
        rgb = np.clip(np.array(col, dtype=np.float32) * lum[..., None], 0, 255)
        edge = mask.filter(ImageFilter.MaxFilter(7))
        self.im.paste((34, 26, 22, 255), (0, 0), edge)
        self.im.paste(Image.fromarray(rgb.astype(np.uint8)).convert('RGBA'), (0, 0), mask)

    def rod(self, x0, y0, x1, y1, col, r=0):
        m = Image.new('L', (1400, 1400), 0)
        ImageDraw.Draw(m).rounded_rectangle((x0, y0, x1, y1), r, fill=255)
        self.part(m, col, (x1 - x0) > (y1 - y0))

    def poly(self, pts, col, horizontal=True, soft=6):
        m = Image.new('L', (1400, 1400), 0)
        ImageDraw.Draw(m).polygon(pts, fill=255)
        if soft:
            m = m.filter(ImageFilter.GaussianBlur(soft)).point(lambda v: 255 if v > 127 else 0)
        self.part(m, col, horizontal)

    def dot(self, x, y, r, col):
        m = Image.new('L', (1400, 1400), 0)
        ImageDraw.Draw(m).ellipse((x - r, y - r, x + r, y + r), fill=255)
        self.part(m, col)

    def arc(self, box, a0, a1, col, w):
        m = Image.new('L', (1400, 1400), 0)
        ImageDraw.Draw(m).arc(box, a0, a1, fill=255, width=w)
        self.part(m, col)

    def done(self, angle=0, scale=1.0):
        im = self.im.rotate(angle, Image.BICUBIC)
        im = im.crop(im.getbbox())
        s = min(self.w * .86 / im.width, self.h * .8 / im.height) * scale
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        yy, xx = np.mgrid[0:self.h, 0:self.w]
        r = np.hypot((xx - self.w * .5) / self.w, (yy - self.h * .45) / self.h)[..., None]
        out = Image.fromarray((np.array([226, 203, 168]) * (1.04 - .45 * r ** 1.5)).clip(0, 255).astype(np.uint8)).convert('RGB')
        x, y = (self.w - im.width) // 2, (self.h - im.height) // 2
        sh = Image.new('L', out.size, 0)
        sh.paste(im.split()[3], (x + 22, y + 30))
        out.paste((120, 92, 66), (0, 0), sh.filter(ImageFilter.GaussianBlur(20)).point(lambda v: v // 2))
        out.paste(im, (x, y), im)
        return out


def derr():
    p = Pad(832, 1216)
    p.poly([(800, 640), (930, 620), (1010, 700), (1060, 860), (1070, 960), (1000, 1000), (930, 960), (880, 840), (800, 780)], (226, 214, 196))  # grip
    p.poly([(690, 560), (900, 560), (960, 640), (930, 760), (800, 790), (690, 750)], STEEL)                                                   # frame
    p.rod(330, 560, 730, 642, STEEL, 14)   # upper barrel
    p.rod(330, 650, 730, 732, STEEL, 14)   # lower barrel
    p.rod(322, 552, 352, 740, DARK, 8)
    p.poly([(890, 560), (930, 500), (990, 490), (975, 545), (930, 610)], DARK)                                                                # hammer
    p.arc((690, 730, 830, 870), 0, 200, STEEL, 16)
    p.poly([(745, 760), (775, 760), (768, 835), (748, 828)], DARK, soft=2)
    p.dot(820, 680, 20, BRASS)
    return p.done(18)


def pepper():
    p = Pad(832, 1216)
    p.poly([(850, 600), (980, 600), (1060, 720), (1100, 900), (1090, 1010), (1000, 1020), (940, 900), (850, 800)], WOOD)
    p.poly([(740, 540), (930, 540), (980, 640), (940, 800), (790, 820), (740, 780)], STEEL)
    for y, c in ((548, DARK), (738, DARK), (580, STEEL), (704, STEEL), (640, STEEL)):  # barrels side by side around one axis
        p.rod(300, y, 770, y + 62, c, 12)
    p.rod(296, 540, 326, 808, DARK, 8)
    p.rod(640, 536, 672, 812, BRASS, 8)
    p.poly([(900, 545), (940, 480), (1000, 480), (985, 530), (945, 600)], DARK)
    p.arc((770, 780, 900, 910), 0, 360, STEEL, 20)  # ring trigger
    return p.done(40, 1.06)


def spring():
    p = Pad(832, 1216)
    p.poly([(60, 668), (900, 662), (980, 676), (1080, 700), (1340, 760), (1340, 860), (1270, 862), (1060, 770), (940, 742), (60, 712)], WOOD, soft=3)
    p.rod(20, 640, 900, 676, STEEL, 8)
    for x in (190, 420, 650):
        p.rod(x, 634, x + 26, 716, STEEL, 4)
    p.poly([(880, 650), (1000, 660), (1030, 700), (990, 724), (880, 714)], STEEL, soft=3)
    p.poly([(975, 672), (985, 640), (1018, 634), (1012, 654), (1004, 680)], DARK, soft=2)
    p.arc((930, 715, 1030, 800), 0, 180, STEEL, 10)
    p.poly([(972, 740), (986, 740), (980, 782), (970, 780)], DARK, soft=0)
    p.poly([(60, 624), (80, 624), (84, 642), (56, 642)], STEEL, soft=0)
    return p.done(52, 1.12)


def pick():
    p = Pad(1024, 1024)
    p.poly([(672, 330), (728, 330), (736, 1240), (664, 1240)], WOOD, False, 3)
    up = [(700 + 480 * math.sin(t), 820 - 520 * math.cos(t)) for t in np.linspace(-1.12, 1.12, 40)]
    lo = [(700 + 480 * math.sin(t) * .98, 820 - (520 - 92 * math.cos(t / 1.12 * 1.5708)) * math.cos(t)) for t in np.linspace(1.12, -1.12, 40)]
    p.poly(up + lo, STEEL, soft=3)
    p.rod(646, 286, 754, 410, DARK, 16)
    return p.done(-34, 1.05)


def bottle():
    p = Pad(1024, 1024)
    g = (44, 92, 52)
    p.poly([(640, 330), (760, 330), (764, 520), (850, 610), (870, 700), (870, 1230), (530, 1230), (530, 700), (550, 610), (636, 520)], g, False, 12)
    p.rod(632, 318, 768, 360, g, 14)
    p.rod(656, 240, 744, 322, (190, 140, 88), 10)
    p.rod(548, 760, 852, 1090, (226, 208, 168), 12)   # plain label, only a horseshoe on it
    p.arc((622, 835, 778, 1005), 130, 50, (92, 58, 40), 30)   # a horseshoe
    return p.done(0, 1.08)


def feather(p, x, y, n, col, lean=0):
    p.poly([(x, y), (x + 34 + lean * .4, y + n * .35), (x + 30 + lean, y + n * .8), (x + lean, y + n), (x - 28 + lean, y + n * .8), (x - 24 + lean * .4, y + n * .35)], col, False, 5)
    p.poly([(x - 3, y), (x + 3, y), (x + lean + 2, y + n * .92), (x + lean - 2, y + n * .92)], DARK, False, 0)
    tip = [(x + 30 + lean, y + n * .8), (x + lean, y + n), (x - 28 + lean, y + n * .8), (x + lean * .9, y + n * .7)]
    p.poly(tip, (66, 46, 36), False, 3)


def calumet():
    p = Pad(1024, 1024)
    for k, (c, n) in enumerate((((236, 228, 212), 300), ((236, 228, 212), 340), ((176, 52, 40), 250))):
        feather(p, 700 + k * 74, 700, n, c, (k - 1) * 26)
    p.rod(170, 664, 1130, 704, WOOD, 16)
    for x, c in ((640, (60, 130, 150)), (676, (226, 208, 168)), (712, (176, 52, 40)), (748, (226, 208, 168)), (784, (60, 130, 150)), (820, (176, 52, 40)), (856, (226, 208, 168))):
        p.rod(x, 656, x + 34, 712, c, 10)
    p.poly([(1110, 650), (1290, 650), (1290, 716), (1110, 716)], (150, 62, 44))   # red stone bowl
    p.poly([(1168, 500), (1262, 500), (1246, 670), (1184, 670)], (150, 62, 44), False)
    p.rod(1160, 486, 1270, 514, (120, 46, 34), 10)
    return p.done(24, 1.08)


def belt():
    p = Pad(1024, 1024)
    lea = (134, 78, 42)
    p.poly([(120, 470), (420, 520), (700, 534), (980, 520), (1280, 470), (1280, 610), (980, 664), (700, 680), (420, 664), (120, 610)], lea, soft=4)
    for k in range(6):
        for sx in (-1, 1):
            x = 700 + sx * (150 + k * 46)
            y = 604 - (abs(x - 700) / 580) ** 2 * 66
            p.rod(x - 13, y - 66, x + 13, y + 46, BRASS, 12)
            p.rod(x - 22, y - 18, x + 22, y + 16, (104, 58, 32), 4)
    p.rod(612, 500, 788, 712, (196, 198, 204), 30)
    p.rod(654, 548, 746, 664, lea, 14)
    p.poly([(930, 600), (1150, 560), (1150, 760), (1090, 1040), (1010, 1060), (950, 780)], (112, 62, 34), False, 10)   # holster
    p.poly([(960, 606), (1010, 596), (1070, 586), (1120, 580), (1130, 470), (1200, 330), (1130, 300), (1060, 380), (1000, 470)], STEEL, False, 6)
    p.poly([(1078, 470), (1130, 480), (1230, 350), (1210, 280), (1130, 290), (1080, 370)], WOOD, False, 8)
    p.rod(940, 690, 1140, 730, (90, 48, 28), 6)
    return p.done(0, 1.12)


P = {
    'derr': (derr, 'one tiny antique derringer pocket pistol, two short barrels one above the other, pearl grip, engraved silver frame, no cylinder'),
    'pepper': (pepper, 'one antique pepperbox pistol, a bundle of many long barrels side by side, ring trigger, engraved steel, curved walnut grip'),
    'spring': (spring, 'one long antique springfield musket rifle, steel barrel with three bands, full length walnut stock, percussion hammer'),
    'pick': (pick, 'one miner pickaxe, long curved iron head pointed at both ends, worn wooden handle'),
    'bottle': (bottle, 'one dark green glass whiskey bottle with a cork, plain cream paper label with only one dark brown horseshoe on it'),
    'calumet': (calumet, 'one long ceremonial wooden peace pipe with a red stone bowl, hanging eagle feathers and colorful beads'),
    'belt': (belt, 'one brown leather gun belt with a row of brass bullets in loops, big silver buckle, a revolver with a wooden grip in its holster'),
}

if __name__ == '__main__':
    dens, seeds, keys = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:] or list(P)
    os.makedirs(f'{HERE}/raw/wwg', exist_ok=True)
    for k in keys:
        draw, pos = P[k]
        src = f'{HERE}/raw/wwg/in_{k}.png'
        draw().save(src)
        for s in seeds:
            for d in dens:
                if d != '0':
                    subprocess.run([sys.executable, f'{HERE}/img2img.py', src, f'{HERE}/raw/wwg/{k}_{s}_{d}.png', f'{pos}, {TAIL}', NEG, s, d, 'sdxl'], check=True)
