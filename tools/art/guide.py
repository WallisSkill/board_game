"""Rough Pillow shapes for things the models do not know; img2img.py then paints over them. Usage: python guide.py"""
from PIL import Image, ImageDraw, ImageFilter
import math, random


def trap():
    im = Image.new('RGB', (1024, 1024)); d = ImageDraw.Draw(im)
    steel, dark, hi = (150, 160, 178), (62, 68, 84), (228, 234, 244)
    for sx in (-1, 1):  # flat springs left and right
        x = 512 + sx * 400
        d.polygon([(512 + sx * 230, 640), (x, 590), (x + sx * 60, 640), (x, 700), (512 + sx * 230, 700)], fill=dark, outline=hi, width=6)
    d.ellipse((212, 560, 812, 800), fill=dark, outline=steel, width=26)        # base ring
    d.ellipse((402, 630, 622, 730), fill=(120, 74, 44), outline=hi, width=8)   # trigger plate
    def jaw(cy, ry, up):
        pts = [(512 - 320 * math.cos(t), cy - up * ry * math.sin(t)) for t in [math.pi * k / 40 for k in range(41)]]
        d.line(pts, fill=dark, width=64, joint='curve'); d.line(pts, fill=steel, width=46, joint='curve')
        for k in range(1, 12):
            t = math.pi * k / 12; x, y = 512 - 320 * math.cos(t), cy - up * ry * math.sin(t)
            tx, ty = x + (512 - x) * .30, y + (cy - y) * .42
            nx, ny = -math.sin(math.atan2(ty - y, tx - x)) * 30, math.cos(math.atan2(ty - y, tx - x)) * 30
            d.polygon([(x - nx, y - ny), (x + nx, y + ny), (tx, ty)], fill=hi, outline=dark, width=5)
        d.line([(a, b - 12) for a, b in pts], fill=hi, width=7, joint='curve')
    jaw(650, 430, 1); jaw(700, 210, -1)
    im.save('raw/wfx3/guide_trap.png')


def bite():
    random.seed(4)
    im = Image.new('RGB', (1024, 1024)); d = ImageDraw.Draw(im)
    holes = []
    for up in (1, -1):
        for k, a in enumerate((20, 48, 76, 104, 132, 160)):
            t = math.radians(a); big = k in (1, 4)
            holes.append((512 - 300 * math.cos(t), 512 - up * (110 + 190 * math.sin(t)), 62 if big else 38, 92 if big else 56, math.degrees(math.atan2(-up * math.sin(t), -math.cos(t))) + 90))
    for x, y, *_ in holes:  # veins running outwards
        for _ in range(3):
            px, py, a = x, y, math.atan2(y - 512, x - 512) + random.uniform(-.7, .7)
            for s in range(7):
                a += random.uniform(-.5, .5); nx, ny = px + 24 * math.cos(a), py + 24 * math.sin(a)
                d.line((px, py, nx, ny), fill=(190, 20, 36), width=max(2, 11 - s)); px, py = nx, ny
    glow = im.filter(ImageFilter.GaussianBlur(14)); im = Image.blend(im, glow, .4)
    for x, y, rx, ry, ang in holes:
        h = Image.new('RGBA', (260, 260)); e = ImageDraw.Draw(h)
        e.ellipse((130 - rx, 130 - ry, 130 + rx, 130 + ry), fill=(255, 60, 60, 255)); e.ellipse((130 - rx * .55, 130 - ry * .6, 130 + rx * .55, 130 + ry * .6), fill=(255, 214, 190, 255))
        h = h.rotate(-ang, Image.BICUBIC); im.paste(h, (round(x) - 130, round(y) - 130), h)
    b = im.filter(ImageFilter.GaussianBlur(26))
    from PIL import ImageChops
    ImageChops.add(im, b).save('raw/wfx3/guide_bite.png')


def jail():
    im = Image.new('RGB', (1024, 1024)); d = ImageDraw.Draw(im)
    def bar(x0, y0, x1, y1, upright):
        n = (x1 - x0) if upright else (y1 - y0)
        for k in range(n):  # rounded steel shading across the bar
            t = k / n; c = 62 + 170 * math.exp(-((t - .34) / .2) ** 2)
            box = (x0 + k, y0, x0 + k, y1) if upright else (x0, y0 + k, x1, y0 + k)
            d.line(box, fill=(int(c * .92), int(c * .96), int(c)))
    for k in range(6):
        x = 170 + k * 128
        bar(x, 90, x + 44, 940, True)
    for y in (170, 800):
        bar(120, y, 904, y + 58, False)
    d.arc((432, 360, 592, 580), 180, 360, fill=(205, 212, 224), width=30)   # padlock
    d.rounded_rectangle((392, 470, 632, 690), 26, fill=(196, 142, 48), outline=(255, 222, 140), width=12)
    d.ellipse((488, 530, 536, 578), fill=(40, 24, 8)); d.polygon([(500, 560), (524, 560), (534, 640), (490, 640)], fill=(40, 24, 8))
    im.save('raw/wfx3/guide_jail.png')


if __name__ == '__main__':
    trap(); bite(); jail()
