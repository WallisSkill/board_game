# The pixel cultivators as files of the game: python make.py <who>|all [--out dir]. Each pixel of the figure is 3 of the picture; the
# game's flight to the side looks to the left. What is painted: standing, gliding to the side (bay),
# up the board from behind (len) and down it towards you (xuong).
import sys
import bodies, thanh_van, han_nguyet
from brush import *

N, K = 12, 3
OUT = '../../../public/art/nhan-vat/tu/'
WAYS = (('stand', ''), ('fly', '-bay'), ('up', '-len'), ('down', '-xuong'))


OWN = {'thanh-van': thanh_van, 'han-nguyet': han_nguyet}  # who has a drawing of their own


def draw(who, way, t):
    c = getattr(OWN[who], way)(t) if who in OWN else getattr(bodies, way)(who, t)
    if who != 'thanh-van' or way in ('up', 'down'):
        c.comb()
    c.outline(bodies.WHO[who]['ink'])
    return c


def film(who, way, k=K):
    f = [draw(who, way, i / N).image(k) for i in range(N)]
    return [im.transpose(Image.FLIP_LEFT_RIGHT) for im in f] if way == 'fly' else f


def save(f, path):
    f[0].save(path, save_all=True, append_images=f[1:], duration=110, loop=0, lossless=True, quality=90, method=6)


if __name__ == '__main__':
    out = sys.argv[3] if len(sys.argv) > 3 else OUT
    for who in list(bodies.WHO) if sys.argv[1] == 'all' else [sys.argv[1]]:
        for way, end in WAYS:
            f = film(who, way)
            save(f, f'{out}nv-{who}{end}.webp')
        if who == 'thanh-van':  # larger for his entrance and his frame in the shop, and his eyes
            save(film(who, 'stand', 8), f'{out}nv-{who}-to.webp')
            thanh_van.near().image(8).convert('RGB').save(f'{out}nv-{who}-gan.webp', lossless=True, quality=90, method=6)
