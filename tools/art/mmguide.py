"""Mèo Nổ cards the model does not compose by itself: draws a rough flat sketch, then img2img.py paints over it.
Usage: python mmguide.py <denoise,...> <seed,...> [key ...]   -> raw/mmg2/in_<key>.png and raw/mmg2/<key>_<seed>_<denoise>.png
       python mmguide.py cardback raw/mmo/back2_1.png raw/mmo/back_made.png"""
import math, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
INK = (24, 20, 30)
RAINBOW = [(232, 60, 60), (245, 150, 40), (250, 220, 60), (80, 190, 90), (70, 130, 230), (140, 80, 200)]
TAIL = ('no humans, animal focus, chibi, cartoon, thick outlines, bold lineart, cute, round body, big eyes, vivid colors, simple background, '
        'flat color background, centered, masterpiece, high score, great score, absurdres')
NEG = ('human, 1girl, 1boy, cat ears on human, photorealistic, extra legs, extra tail, multiple views, pattern, card suit, text, letters, numbers, '
       'watermark, signature, logo, lowres, worst quality, low quality, low score, bad score, average score, blurry, jpeg artifacts, frame, border')


class Pad:
    def __init__(self, bg):
        self.im = Image.new('RGB', (1024, 1024), bg)
        self.d = ImageDraw.Draw(self.im)

    def oval(self, x, y, rx, ry, c, w=12):
        self.d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=c, outline=INK, width=w)

    def poly(self, pts, c, w=12):
        self.d.polygon(pts, fill=c)
        self.d.line(list(pts) + [pts[0], pts[1]], fill=INK, width=w, joint='curve')

    def rope(self, pts, c, w, edge=12):
        for width, col in ((w + 2 * edge, INK), (w, c)):
            self.d.line(pts, fill=col, width=width, joint='curve')
            for x, y in (pts[0], pts[-1]):
                self.d.ellipse((x - width / 2, y - width / 2, x + width / 2, y + width / 2), fill=col)

    def card(self, x, y, w, h, rot, c, mark=None):
        a = math.radians(rot)
        pts = [(x + px * math.cos(a) - py * math.sin(a), y + px * math.sin(a) + py * math.cos(a))
               for px, py in ((-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2))]
        self.poly(pts, c, 10)
        if mark:
            self.oval(x, y, w * .24, w * .24, mark, 8)

    def head(self, x, y, r, c, look=(0, 0), mouth='smile', ear=(250, 170, 180)):
        for s in (-1, 1):
            self.poly([(x + s * r * .95, y - r * .25), (x + s * r * .82, y - r * 1.25), (x + s * r * .2, y - r * .8)], c)
            self.d.polygon([(x + s * r * .8, y - r * .45), (x + s * r * .75, y - r * 1.0), (x + s * r * .42, y - r * .75)], fill=ear)
        self.oval(x, y, r, r * .85, c)
        for s in (-1, 1):
            self.oval(x + s * r * .42, y - r * .05, r * .27, r * .3, (255, 255, 255), 8)
            self.oval(x + s * r * .42 + look[0] * r * .1, y - r * .05 + look[1] * r * .1, r * .13, r * .16, INK, 1)
        if mouth == 'open':
            self.oval(x, y + r * .48, r * .2, r * .22, (170, 40, 60), 8)
        else:
            self.d.arc((x - r * .2, y + r * .2, x, y + r * .42), 0, 180, fill=INK, width=8)
            self.d.arc((x, y + r * .2, x + r * .2, y + r * .42), 0, 180, fill=INK, width=8)

    def bomb(self, x, y, r):
        self.rope([(x + r * .4, y - r * .8), (x + r * .7, y - r * 1.25), (x + r * 1.1, y - r * 1.3)], (200, 160, 110), 10, 6)
        self.oval(x, y, r, r, (45, 42, 58))
        self.d.ellipse((x - r * .55, y - r * .6, x - r * .2, y - r * .25), fill=(170, 175, 200))
        self.star(x + r * 1.15, y - r * 1.35, r * .5)

    def star(self, x, y, r, c=(255, 170, 40)):
        self.poly([(x + (r if i % 2 == 0 else r * .5) * math.cos(i * math.pi / 8), y + (r if i % 2 == 0 else r * .5) * math.sin(i * math.pi / 8)) for i in range(16)], c, 7)

    def ring(self, box, a0, a1, c, w):  # thick arc with an outline
        x0, y0, x1, y1 = box
        cx, cy, r = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2
        self.rope([(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(a0, a1 + 1, 3)], c, w)

    def arrow_tip(self, x, y, a, s, c):
        a = math.radians(a)
        self.poly([(x + s * math.cos(a), y + s * math.sin(a)), (x + s * math.cos(a + 2.3), y + s * math.sin(a + 2.3)), (x + s * math.cos(a - 2.3), y + s * math.sin(a - 2.3))], c)


ORANGE, GREY, WHITE, BLACK, CREAM = (245, 150, 60), (150, 155, 170), (250, 246, 240), (60, 56, 70), (255, 246, 225)
GOLD, RED, PURPLE = (250, 200, 60), (225, 60, 55), (130, 80, 190)


def belt():
    p = Pad((255, 225, 130))
    p.poly([(330, 1010), (380, 830), (644, 830), (694, 1010)], RED)
    for i, w in enumerate((330, 270, 210, 150)):  # tiers, widest at the bottom
        y = 620 - i * 135
        p.poly([(512 - w / 2, y), (512 - w / 2, y - 105), (512 - w / 4, y - 60), (512, y - 120), (512 + w / 4, y - 60), (512 + w / 2, y - 105), (512 + w / 2, y)], GOLD)
        p.oval(512, y - 30, 18, 18, RED, 7)
    p.head(512, 760, 190, ORANGE)
    return p


def net():
    p = Pad((255, 220, 110))
    p.oval(260, 830, 170, 180, BLACK)
    p.rope([(350, 760), (520, 690), (700, 520), (800, 420)], BLACK, 78)
    p.card(850, 330, 210, 290, 14, CREAM, RED)
    p.oval(770, 440, 78, 62, BLACK)
    p.head(270, 560, 200, BLACK, (1, -.5))
    return p


def owl():
    p = Pad((110, 190, 240))
    for i in range(5):
        a = math.radians(-160 + i * 35)
        p.card(512 + 400 * math.cos(a), 480 + 360 * math.sin(a), 130, 180, (i - 2) * 22, CREAM, PURPLE)
    p.oval(512, 830, 230, 190, GREY)
    p.head(512, 520, 200, GREY, (0, 1))
    p.oval(512, 385, 185, 92, PURPLE)
    p.oval(512, 385, 34, 42, GOLD, 8)
    p.oval(512, 810, 170, 170, (150, 235, 255))
    p.d.ellipse((430, 710, 500, 770), fill=(255, 255, 255))
    return p


def point():
    p = Pad((255, 165, 80))
    for r, c in ((470, RED), (380, WHITE), (290, RED), (200, WHITE)):
        p.oval(512, 512, r, r, c)
    p.oval(512, 800, 150, 130, GREY)
    p.head(512, 570, 190, GREY, (0, 0), 'open')
    return p


def back():
    p = Pad((255, 165, 80))
    p.ring((220, 220, 804, 804), -20, 255, WHITE, 150)
    p.rope([(420, 235), (520, 190), (640, 215)], ORANGE, 60)
    p.head(800, 420, 165, WHITE, (-1, -1), 'open')
    p.ring((60, 60, 964, 964), 110, 160, RED, 26)
    p.arrow_tip(80, 640, 260, 60, RED)
    return p


def under():
    p = Pad((255, 165, 80))
    p.card(470, 850, 520, 70, -4, RED)
    for i in range(8):
        p.card(600 + (-1) ** i * 14, 770 - i * 78, 420, 62, (-1) ** i * 3, CREAM if i % 2 else (60, 150, 160))
    p.oval(170, 900, 120, 120, GREY)
    p.rope([(200, 850), (270, 850)], GREY, 64)
    p.head(190, 660, 160, GREY, (1, .5))
    return p


def vang():
    p = Pad((150, 215, 250))
    for i, c in enumerate(RAINBOW):
        p.d.line([(420, 500 + i * 22), (600, 520 + i * 22), (740 - i * 12, 620 + i * 18), (850 - i * 24, 1024)], fill=c, width=30, joint='curve')
    p.d.ellipse((520, 930, 1010, 1060), fill=RAINBOW[4], outline=INK, width=12)
    p.oval(230, 840, 160, 170, ORANGE)
    p.head(300, 480, 230, ORANGE, (1, 0))
    p.oval(400, 570, 90, 90, (170, 40, 60))
    for i, c in enumerate(RAINBOW):
        p.d.line([(400, 525 + i * 18), (560, 535 + i * 20)], fill=c, width=22)
    return p


def sort():
    p = Pad((110, 190, 240))
    p.head(512, 350, 220, WHITE, (0, 1))
    for i, (x, c) in enumerate(((230, RED), (512, GOLD), (794, (70, 170, 120)))):
        p.card(x, 740 - (30 if i == 1 else 0), 240, 340, (i - 1) * 8, CREAM, c)
    for x in (370, 654):
        p.oval(x, 620, 58, 48, WHITE)
    return p


def sand():
    p = Pad((130, 220, 180))
    for y in (420, 560, 700, 820):
        p.d.line([(30, y), (250, y)], fill=WHITE, width=18)
    p.rope([(330, 800), (250, 900)], ORANGE, 54)
    p.rope([(560, 820), (690, 900)], ORANGE, 54)
    p.oval(450, 730, 190, 130, ORANGE)
    p.rope([(290, 700), (190, 600)], ORANGE, 40)
    p.rope([(500, 480), (500, 340)], ORANGE, 50)
    p.rope([(740, 480), (700, 340)], ORANGE, 50)
    p.head(620, 580, 180, ORANGE, (1, 0), 'open')
    p.bomb(590, 230, 160)
    return p


def snip():
    p = Pad((140, 220, 170))
    p.bomb(690, 730, 210)
    p.head(270, 480, 200, GREY, (1, .3))
    p.oval(250, 800, 170, 180, GREY)
    p.rope([(420, 640), (620, 520), (850, 360)], RED, 34)
    p.rope([(420, 430), (620, 480), (880, 520)], RED, 34)
    p.poly([(640, 505), (850, 330), (900, 400)], (200, 205, 215))
    p.poly([(640, 475), (900, 480), (880, 560)], (200, 205, 215))
    p.oval(420, 600, 60, 52, GREY)
    return p


# img2img.py waits for each picture, so it goes ahead of a long batch in ComfyUI's queue.
P = {
    'belt': (belt, 'king cat wearing a very tall golden crown with many tiers, crown tower, red gems, red royal cape, proud, yellow background'),
    'net': (net, 'black cat stretching a very long arm to grab a blank card, snatching, mischievous grin, yellow background'),
    'owl': (owl, 'grey fortune teller cat, purple turban with a gold gem, big glowing crystal ball, five blank cards floating in an arc above, blue background'),
    'point': (point, 'scared grey cat in the middle of a big red and white bullseye target, sweatdrop, orange background'),
    'back': (back, 'white cat with orange tail chasing its own tail, body curled in a ring, red curved arrow, orange background'),
    'under': (under, 'grey cat pulling the red card out from the bottom of a tall stack of cards, sneaky, orange background'),
    'vang': (vang, 'orange cat vomiting a rainbow, rainbow stream pouring out of wide open mouth, rainbow puddle, light blue background'),
    'sort': (sort, 'white cat holding three big blank cards in front of it, smirk, choosing, sky blue background'),
    'sand': (sand, 'orange kitten running very fast, carrying a round black bomb with a lit fuse over its head, speed lines, green background'),
    'snip': (snip, 'grey cat holding big red wire cutters next to a round black bomb with a lit fuse, focused, green background'),
}

def cardback(emblem, out):
    """Card back: the cat bomb in the middle of a plain teal card with a cream line and paw prints, the same both ways up."""
    em = Image.open(emblem).convert('RGB')
    w, h, bg = 1000, 1400, em.getpixel((20, 20))
    im = Image.new('RGB', (w, h), bg)
    d = ImageDraw.Draw(im)
    soft = tuple(round(c * .8) for c in bg)
    for j in range(8):
        for i in range(6):
            x, y = 100 + i * 190 - (j % 2) * 95, 110 + j * 170
            d.ellipse((x - 26, y - 6, x + 26, y + 36), fill=soft)
            for dx, dy in ((-34, -14), (-12, -34), (12, -34), (34, -14)):
                d.ellipse((x + dx - 11, y + dy - 13, x + dx + 11, y + dy + 13), fill=soft)
    big = em.resize((860, 860), Image.LANCZOS)
    far = Image.eval(ImageChops.difference(big, Image.new('RGB', big.size, bg)).convert('L'), lambda v: min(255, max(0, v - 14) * 12))
    x0, y0, x1, y1 = far.getbbox()
    im.paste(big, (w // 2 - (x0 + x1) // 2, h // 2 - (y0 + y1) // 2), far)
    d.rounded_rectangle((34, 34, w - 35, h - 35), 70, outline=CREAM, width=16)
    d.rounded_rectangle((64, 64, w - 65, h - 65), 48, outline=INK, width=6)
    im.save(out)


if __name__ == '__main__':
    if sys.argv[1] == 'cardback':
        cardback(f'{HERE}/{sys.argv[2]}', f'{HERE}/{sys.argv[3]}')
        sys.exit()
    dens, seeds, keys = sys.argv[1].split(','), sys.argv[2].split(','), sys.argv[3:] or list(P)
    os.makedirs(f'{HERE}/raw/mmg2', exist_ok=True)
    for k in keys:
        draw, pos = P[k]
        src = f'{HERE}/raw/mmg2/in_{k}.png'
        draw().im.save(src)
        for s in seeds:
            for d in dens:
                if d != '0':
                    subprocess.run([sys.executable, f'{HERE}/img2img.py', src, f'{HERE}/raw/mmg2/{k}_{s}_{d}.png', f'{pos}, {TAIL}', NEG, s, d], check=True)
