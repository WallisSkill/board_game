# Hàn Nguyệt: a white dress under a short cape of silver lace, a high collar with a blue stone, ribbons of lilac silk, a small lotus crown
# of silver and a sword of ice in her hand. Seen from behind and flying towards you, bodies.py draws her.
import bodies, heads, side
from bodies import *

FROST, LILAC = ramp('#1a4aa8 #3f92f4 #94dcff #f2fcff'), ramp('#4c4096 #7c6cd4 #b6aaf6 #ece6ff')
MOON = ramp('#46588e #92a8d8 #d6e6fb #ffffff')
R = ramp('#5e6694 #a0a8d2 #d0d8f0 #f0f3fd #ffffff')
VEIL = ramp('#3c62b4 #74a6ea #aed4fb #dcf0ff #ffffff')


def leaf(c, a, b, w, k=FROST[2]):
    """A petal of the crown from its root to its tip."""
    q = [a, ((a[0] + b[0]) / 2 + (b[0] - 46) * .08, (a[1] + b[1]) / 2), b]
    c.part(c.lock(q, w, tip=.06, root=.7, fat=.5), MOON, 2, [(c.lock(q[:2], w * .5, tip=.4), k), (c.lock([q[1], b], 1.1, tip=.5), 3)], line=0)


def crown_of(c, dx=0, back=False):
    """No wider than the hair: the knot, five petals of silver before it, a small feather to each side."""
    h = P['hair']
    kn = c.shape([(x + dx, y, k) for x, y, k in pts('46,-4.4 42.2,-3.2 40.4,.4 41.8,4 46,5.6 50.2,4 51.6,.4 49.8,-3.2')])
    c.part(kn, h, 2, [(c.lock([(43.4 + dx, 3), (42.6 + dx, 0), (45 + dx, -2.6)], 1.2), 1), (c.lock([(48 + dx, 3), (49.4 + dx, 0), (48.4 + dx, -2.4)], 1.2), 1), (c.lock([(43.6 + dx, -1.6), (47 + dx, -3)], 1.4), 3)], line=None)


def feathers(c, f, dx=0):
    for s, w, k in (('41,8.6 35.4,8 31.6,10 29.6,13.6', 2.8, LILAC), ('41,7 35.6,4.4 31,5.6 27.6,9.6', 3.4, MOON)):
        q = [(x + dx, y, v) for x, y, v in (pts(s) if f < 0 else mirror(s))]
        c.part(c.lock(q, w, tip=.06, root=.7, fat=.4), k, 2, [(c.lock(q[1:], 1.2, tip=.3), FROST[2] if k is MOON else LILAC[1])], line=0)


def petals(c, dx=0, back=False):
    for x, y, w in ((37, 3, 2.8), (55, 3, 2.8), (41, .4, 3.2), (51, .4, 3.2), (46, -1.8, 4)):
        leaf(c, (46 + (x - 46) * .62 + dx, 7.4), (x + dx, y), w)
    if back:
        return
    c.part(c.shape([(x + dx, y, k) for x, y, k in pts('35.6,8! 41,6.2 46,5.6 51,6.2 56.4,8! 55,10! 49.6,8.8 46,11.6! 42.4,8.8 37,10!')]), MOON, 2, [(c.lock([(37 + dx, 8), (46 + dx, 6.6), (55 + dx, 8)], 1, tip=1, root=1), 3)], line=0)
    c.dots(45 + dx, 5, ['.b.', 'bdb', '.b.'], {'b': FROST[1], 'd': FROST[3]})


def drop(c, x, y):
    c.dots(x - 1, y, ['.a.', '.b.', 'bcb', 'bcb', '.b.'], {'a': MOON[3], 'b': FROST[1], 'c': FROST[3]})


def front(c, P):
    crown_of(c)
    curtain(c, P['hair'], P['skin'], 54, 50)
    for s, w in (('38.4,18 36.6,25 37.2,32 35.6,38 36.4,43', 2.2), ('54.2,17 56,24 55.4,31 56.6,37 55.8,41', 2)):
        n = c.lock(s, w, tip=.1, root=.7)
        c.put(n, P['hair'][2]); c.put(n & ~shift(n, 1, 0), P['hair'][1])
    feathers(c, -1); feathers(c, 1); petals(c)
    c.dots(46, 14, ['b', 'd', 'b'], {'b': FROST[1], 'd': FROST[2]})
    drop(c, 34, 29); drop(c, 58, 29)


def profile_(c, P):
    crown_of(c, -5)
    cap(c, P, 38)
    strand(c, P['hair'], '46,16 44,24 42,33 37,44', 3.4)
    strand(c, P['hair'], '51.6,10 49.8,14 47.6,20 46.6,27', 2)
    feathers(c, -1, -2); petals(c, -3)
    c.dots(52, 13, ['b', 'd', 'b'], {'b': FROST[1], 'd': FROST[2]})
    beads(c, '40,23 38,28 34,31', MOON[2], FROST[2], (FROST[1], FROST[2]))


WHO['han-nguyet'] = P = dict(head=front, skin=PALE, ink=hexa('#121428'), hair=ramp('#0a0b16 #171a2e #282c48 #434a76 #7080b8 #a8b8e8'), look='cold', eye=('#1a2a6a', '#3f78d0', '#c8eeff'), brow=('#23233a', '#40405e'), lips=('#b83a56', '#e0687e'), blush='#f6bcbc',
                             lady=1, robe=R, trim=ramp('#6a78c0 #a8c0f0 #ecf4ff'), under=LILAC[:3], skirt=VEIL, sash=ramp('#4c4096 #7c6cd4 #b6aaf6 #ece6ff'), band=MOON, gem=FROST[1:], collar=ramp('#5a68b0 #a8b8e4 #e2eafc #ffffff'),
                             shoe=ramp('#6a78a8 #b0bee2 #e8effc #ffffff'), low=5, mane=.95, motif='lily', hat=1, cape='lace')
side.SIDE['han-nguyet'] = profile_
HATS['han-nguyet'] = lambda c, P: (crown_of(c), feathers(c, -1), feathers(c, 1), petals(c, 0, True))


def blade(c, x, y, a, n=32, wide=3.2):
    """A sword of ice held at (x, y), pointing along a (0 to the right, down is positive)."""
    keep, c.base, c.move = (c.base, c.move), still, still
    u, v = math.cos(a), math.sin(a)
    p = lambda d, s=0, k=1: (x + u * d - v * s, y + v * d + u * s, k)
    m = c.shape([p(3, -wide / 2), p(n * .86, -wide / 2.4), p(n), p(n * .86, wide / 2.4), p(3, wide / 2)], level=.4)
    c.put(m, FROST[2])
    c.put(c.shape([p(3, -wide / 2), p(n * .86, -wide / 2.4), p(n), p(3)], level=.4) & m, FROST[3])
    c.put(c.lock([p(4, .3), p(n * .6, .3)], 1, tip=1, root=1), FROST[1], m)
    c.put(grow(m) & ~m, FROST[0])
    c.part(c.lock([p(-7), p(2)], 2.4, tip=1, root=1), LILAC, 1, line=0)
    c.part(c.lock([p(3.4, -4.4, 0), p(4.4, 0, 0), p(3.4, 4.4, 0)], 2.6, tip=.6, root=.6), MOON, 2, [(c.lock([p(3.4, -3), p(3.6, 3)], 1, tip=1, root=1), 3)], line=0)
    c.base, c.move = keep


def grip(c, x, y):
    c.dots(x - 2, y - 2, ['.bbb.', 'bbbbc', 'bcccd', 'bbbcd', '.cdd.'], key(P['skin']))


def silk(c, t, line, w, k=LILAC, lag=.8, amp=1.5, side=.5):
    c.move = wind(t, pts(line)[0][:2], amp, lag, 24, .09, side)
    c.part(c.lock(line, w, tip=.7, root=.7), k, 2, [(c.lock(line, 1.1, tip=1, root=1), 3)], line=0)


def brooch(c, x, y):
    x, y = c.at(x, y)
    c.dots(x - 2, y - 2, ['.s.s.', 'sWbWs', '.bdb.', 'sWbWs', '..b..', '..c..', '..b..'], {'s': MOON[1], 'W': MOON[3], 'b': FROST[1], 'c': FROST[2], 'd': FROST[3]})


def stand(t=0.0):
    c, _, b = begin('han-nguyet', 88, 96, t)
    T, A, B, low = P['trim'], P['sash'], P['shoe'], P['low']
    up = lambda x, y: (x, y + b)
    B0, c.base = c.base, lambda x, y: (x, y + low)
    mane(c, P, t, [('55,18 60.6,30 61.4,42 59,53 62,64', 9), ('39,14 31,28 29.4,42 29.6,55 25,67 17,77', 14), ('36,14 28,26 25,38 24.4,50 20,60 12.6,66', 10)])
    c.base = B0
    # the boots, then a veil of ice blue, and the white dress open over it
    c.move = still
    for x in (40.6, 50.8):
        c.part(c.shape([(x - 3.6, 86, 1), (x + 3.4, 86, 1), (x + 4.4, 91.6), (x + 4.4, 94, 1), (x - 4.4, 94, 1), (x - 4, 90)]), B, 2, [(c.lock([(x - 2, 87), (x - 2, 92)], 1.4), 3), (c.lock([(x - 3, 93.4), (x + 4, 93.4)], 1, tip=1, root=1), 1)], line=0)
    c.move = wind(t, (46, 57), .8, 1, 34)
    m = c.shape('41,57! 51,57! 54,72 58.6,88.6! 53,90.6 49.6,87.6! 46,91 42.4,87.6! 39,90.6 33.6,88.6! 38,72')
    c.part(m, VEIL, 2, [(c.shape('48,58 54,58 61,90 52,92 50,74'), 1), (c.lock('44,60 41.4,74 37.4,89', 2.2), 3), (c.lock('46.4,60 46,76 46,89', 1.4), 4), (c.lock('48.4,60 50.6,74 54,88', 1.6), 2), (c.lock('43,64 40.6,77 39,88', 1), 1), (c.lock('47.6,62 48.6,76 49.4,87', 1), 0)], line=0)
    edge(c, m, 0, -2, VEIL[4])
    for f, lag, k in ((mirror, 1.4, 3), (pts, .5, 4)):
        c.move = wind(t, (46, 57), 1.2, lag, 34)
        m = c.shape(f('39,57! 45.4,57! 43.4,68 39.6,78 34.8,90.4! 30.6,93 27,91! 23,92.6 17.6,88.4! 26,79 34,67'))
        c.part(m, R, 3, [(c.lock(f('41.4,59 35,74 26,90'), 2.6), k), (c.lock(f('43.6,59 38.6,75 32,91'), 1.7), 2), (c.lock(f('40,60 32,75 22,88'), 1.3), 1), (c.lock(f('42.6,64 38,77 34.4,89'), 1), 1)], line=0)
        hem(c, m, T, f('10,84 24,85 40,86 40,98 10,98'))
        edge(c, m, -2 if f is pts else 2, 0, T[1], f('38,56 47,56 41,92 31,92'))
        for x, y in ((29, 81), (35, 73)):
            motif(c, P, x if f is pts else 87 - x, y, m)
    # the trunk, laced, and the high collar
    c.move = up
    m = c.shape('37,40 42,37.6! 50,37.6! 54.8,40 53.6,48 51.6,57! 40.4,57! 38.4,48')
    c.part(m, R, 3, [(c.shape('50,38 57,38 56,58 49,58 51,49'), 2), (c.shape('42.6,40 49.4,40 49,47 46,52 43,47'), VEIL[2]), (c.shape('46.4,40 49.4,40 49,47 46,52'), VEIL[1]), (c.lock('39.6,47 42.4,52 43,57', 1.2), 1), (c.lock('52.6,47 49.8,52 49,57', 1.2), 1)], line=0)
    c.part(c.shape('42.4,35! 50.2,35! 50.6,40! 46.4,42.4 42,40!'), P['collar'], 2, [(c.shape('46.8,34 51,34 51,42 46.8,43'), 1)], line=0)
    c.part(c.shape('44.6,34! 48.4,34! 48,38 46.4,40! 44.8,38'), P['skin'], 2, [(c.shape('43,34 50,34 49,36.6 43,36.6'), 1)], line=None)
    # the sash, its long ends
    c.move = still
    m = c.shape('39.6,54.4! 52.6,54.4! 53,61! 39,61!')
    c.part(m, A, 1, [(c.shape('39,54.6! 53,54.6! 53,57! 39,57!'), 2), (c.shape('50,55! 54,55! 54,62! 50,62!'), 0)], line=0)
    silk(c, t, '44.6,60 42.6,69 44.4,78 41,87', 3.4); silk(c, t, '47.8,60 50.6,69 49.4,78 52.6,87', 3.4)
    x, y = c.at(43.4, 54.6)
    c.dots(x, y, ['.sss.', 'ssbss', 'sbdbs', 'ssbss', '.sss.'], {'s': MOON[3], 'b': FROST[1], 'c': FROST[2], 'd': FROST[3]})
    # the far arm, the sword held low beside her
    c.move = still
    x, y = c.at(65.4, 64.4)
    blade(c, x, y, 1.1, 30)
    c.move = lambda x, y: wind(t, (58, 46), .9, 1.2, 24)(x, y + b * (y < 50))
    sleeve(c, P, '54.6,39.6 59.6,42 62.4,48 65.4,55 69.4,61! 66.6,65.6 66,73! 60.6,74.6 56.6,70! 55,60 53.4,48', [('58.4,43 61,50 65.4,59', 2.2, 4), ('56,49 58.4,60 61,72', 1.7, 2), ('60,56 62.6,64 63,72', 1.3, 1)], '53,48 57,52 62,66 62,75 57,71', '54,65 72,65 72,80 54,80')
    c.move = still
    grip(c, x, y)
    # the near arm in a long wide sleeve
    c.move = lambda x, y: wind(t, (34, 46), .9, .3, 24)(x, y + b * (y < 50))
    hand(c, P, 'half', 22.6, 67.4)
    sleeve(c, P, '37.4,39.6 32.4,42 29.4,48 26.4,56 20,65! 22,70 20,77.6! 27,79 34.6,74! 37.2,62 38.6,52 39,44', [('33,43 30.4,50 26,60', 2.4, 4), ('34.6,51 31.6,62 26.6,74', 1.8, 2), ('36.8,52 34.6,63 31.6,74', 1.2, 1), ('28.6,60 25.4,67 24,75', 1.4, 4)], '36,50 39,48 38,62 34,75 29,78 33,60', '12,68 42,66 42,84 12,84')
    # the cape of lace on her shoulders
    c.move = up
    for f, k in ((mirror, 3), (pts, 4)):
        m = c.shape(f('42.6,37! 38,37.2 32.6,39.8 28.6,44.6 26.6,51! 30.4,51.4 33,54.4! 36.4,51.2 40,52! 41.6,46 43,41!'))
        c.part(m, R, k, [(c.lock(f('41,41 37.4,46 35.6,51'), 1.4), 2), (c.lock(f('36.6,40 32,45 29.6,49'), 1.2), k - 1 if k == 4 else 4)], line=0)
        hem(c, m, T, f('24,48 31,48.4 36,48.6 43,48 43,58 24,58'))
        x, y = c.at(*((33.6, 43) if f is pts else (58.4, 43)))
        c.dots(x - 1, y - 1, ['.b.', 'bdb', '.b.'], {'b': FROST[1], 'd': FROST[3]})
    brooch(c, 46.4, 43.4)
    bodies.crown(c, 'han-nguyet', 0, 2 + low + b + 1)
    return c


def fly(t=0.0):
    """As bodies.fly has it for a lady, the sword drawn back in the hand behind her."""
    def held(c):
        x, y = c.at(55.4, 59)
        blade(c, x, y, math.pi - .12, 42)
        return lambda: grip(c, x, y)
    return bodies.fly('han-nguyet', t, held)


def armed(c, x, y, a, n):
    """The sword behind the hand that is already there."""
    k = Canvas(c.w, c.h)
    blade(k, x, y, a, n)
    k.stamp(c)
    return k


def up(t=0.0):
    c = bodies.up('han-nguyet', t)
    return armed(c, 83, 73, .95, 30)


def down(t=0.0):
    def hair(c, P, t):  # lifted by the wind to both sides, in one mass
        for f in (pts, mirror):
            mane(c, P, t + (.2 if f is mirror else 0), [(f(q), w) for q, w in (('42,30 34,42 29,52 20,59', 10), ('40,22 31,34 24,45 12,50', 12), ('38,14 29,22 21,34 8,37', 11))], 2.2, (46, 22), .3)
    c = bodies.down('han-nguyet', t, None, hair)
    return armed(c, 11.6, 62, 1.75, 27)
