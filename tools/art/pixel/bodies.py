# The pixel cultivators whole: standing, gliding to the side, flying up the board (from behind) and down it (towards you).
# What each wears is told in DRESS; the drawing is shared, one cut for the men and one for the ladies.
from side import *

H_ = ramp
DRESS = {
    # robe the outer robe, trim its border, under its lining, skirt what shows between its halves, sash, band the light on it, collar, shoe
    'kiem-thanh': dict(robe=H_('#0c0a14 #1c1828 #2e2840 #4a4164 #6e6292'), trim=H_('#6a5aa0 #cfc6ec #ffffff'), under=H_('#1c0c38 #3c1c78 #6a34c0'), skirt=H_('#262334 #45415a #6a6684 #9490b0 #c0bcd6'), sash=H_('#241640 #43277a #6f45bc #a47cf0'),
                       band=SILVER, gem=H_('#4a1a9a #9a50ff #eed8ff'), collar=H_('#5a5672 #a5a0c0 #d9d5ea #ffffff'), shoe=H_('#0c0a12 #1e1a28 #38324a #5e5678'), cape='wing', near='side', far='waist', low=1, mane=1, sway='#8a3cf0'),
    'hoa-ma': dict(robe=H_('#120a08 #241612 #38241a #563a28 #7c583c'), trim=GOLD[1:], under=H_('#3a060a #7a1014 #b82a1c'), skirt=H_('#1c1614 #342a26 #4e403a #6e5c52 #92806e'), sash=H_('#1c100c #3a2016 #5e3622 #8a5634'),
                   band=GOLD, gem=H_('#7a0c08 #f03a1a #ffc06a'), collar=H_('#2a0a0a #5c1412 #8e2218 #c44a2a'), shoe=H_('#0e0a0a #221814 #40302a #6a5444'), cape='wing', near='side', far='hush', low=5, mane=.8, sway='#ff5a1a', motif='flame'),
    'bang-diem': dict(robe=H_('#3c5284 #7f98c4 #b4c8e4 #dbe7f6 #ffffff'), trim=H_('#2a62c0 #5aa4f0 #b8e4ff'), under=H_('#14286a #2c50a8 #5a8ae0'), skirt=H_('#2e4070 #546ca4 #7e98ca #a8c0e4 #d4e4f8'), sash=H_('#1c3474 #3358a8 #5a86d4 #9cc0f2'),
                      band=SILVER, gem=H_('#0e3ab0 #2f9aff #d8f8ff'), collar=H_('#4a62a0 #9cb4dc #dce8f8 #ffffff'), shoe=H_('#1c2848 #37497a #6078ac #98b0dc'), cape='wing', near='umbrella', far='side', low=13, mane=1),
    'kiem-dong': dict(robe=H_('#0f3f6e #1f74b4 #3aa4e0 #74ccf6 #c4efff'), trim=H_('#8fb8d8 #e6f4ff #ffffff'), under=H_('#0c2e54 #1a5488 #2f7cb8'), skirt=H_('#5a6e96 #96aace #c6d6ec #e8f0fa #ffffff'), sash=H_('#8a4a10 #d08a20 #f4bc4a #ffe69a'),
                      band=GOLD, gem=H_('#136a60 #2fb89c #d8fff0'), collar=H_('#6a86ae #b0c6e2 #e4eefa #ffffff'), shoe=H_('#26324e #3e5078 #6480ac #9ab4d8'), cape=None, near='waist', far='waist', low=14, mane=0, slim=.9, nod=2),
    'ma-ton': dict(robe=H_('#0a080e #18141e #2a2432 #463c50 #6c5e76'), trim=H_('#6a0e16 #c42028 #ff6a4a'), under=H_('#38060c #7a1018 #b8242a'), skirt=H_('#3e060c #7a0e18 #ae1c24 #dc4038 #ff8a6a'), sash=H_('#8a3408 #d86a14 #f89a2c #ffd070'),
                   band=GOLD, gem=H_('#6a0610 #f0202c #ffc0a8'), collar=H_('#4a0810 #96121c #cc2a2c #f05a48'), shoe=H_('#4a060c #92121a #cc2a2a #f4604a'), cape=None, near='waist', far='waist', low=6, mane=.9),
    'kiem-tien': dict(robe=H_('#6e6878 #b2aab4 #dcd6d8 #f4f0ee #ffffff'), trim=GOLD[1:], under=H_('#6e4a1c #b0823a #dcb468'), skirt=H_('#6a645e #a39a8e #cfc6b6 #ece6d8 #ffffff'), sash=H_('#7a4a10 #b87c1e #e4b03c #ffe08a'),
                      band=GOLD, gem=H_('#1a4a9a #3f96f0 #d8f0ff'), collar=H_('#8a5a1c #cc9430 #f2c85a #fff0b0'), shoe=H_('#5a3a10 #a8741c #dcaa3a #ffe08a'), cape=None, near='staff', far='side', low=5, mane=1.1),
    'tan-nuong': dict(lady=1, robe=H_('#5e0812 #a01020 #d4202c #f04a44 #ff8a78'), trim=GOLD[1:], under=H_('#4a060e #82101a #b41e28'), skirt=H_('#b07a48 #dcb07a #f6d8a8 #ffeecc #fffaf0'), sash=H_('#0c5648 #178a74 #34bc9c #8cecd0'),
                      band=GOLD, gem=H_('#8a0a18 #f02a3a #ffc0b0'), collar=H_('#0c5648 #178a74 #34bc9c #8cecd0'), shoe=H_('#6a0a14 #b01a26 #e0403c #ff8a78'), near='waist', far='waist', low=8, mane=.75, motif='flower', open=1),
    'lam-diep': dict(lady=1, robe=H_('#44609a #86a6d8 #bcd4f2 #e2eefc #ffffff'), trim=H_('#2a5cc8 #5c9cf4 #b4dcff'), under=H_('#1e3c86 #3f6cc4 #78a4ec'), skirt=H_('#5478b4 #92b4e2 #c4daf6 #e6f0fe #ffffff'), sash=H_('#16337e #2c5cc0 #5490ec #a4ccff'),
                     band=SILVER, gem=H_('#1a3ab0 #4f9cff #e4f6ff'), collar=H_('#16337e #2c5cc0 #5490ec #a4ccff'), shoe=H_('#2a4a94 #4a78cc #82acf0 #c0dcff'), near='fan', far='side', low=7, mane=.8, motif='lily'),
    'tien-tu': dict(lady=1, robe=H_('#a05a8a #dc9cc2 #f6cce0 #ffecf5 #ffffff'), trim=H_('#d8488c #ff86b8 #ffd0e4'), under=H_('#8a2a60 #c4508c #ee86b4'), skirt=H_('#a83470 #dc649c #f898c0 #ffc4dc #ffecf4'), sash=H_('#96245e #d04688 #f47cae #ffb8d4'),
                    band=GOLD, gem=H_('#1a7a5a #3cc890 #d8ffec'), collar=H_('#96245e #d04688 #f47cae #ffb8d4'), shoe=H_('#8a2a60 #c4508c #ee86b4 #ffc0da'), near='waist', far='waist', low=11, mane=0, braids=1, motif='flower', slim=.94),
}
for w, d in DRESS.items():
    WHO[w].update(d)

HANDS = {
    'half': ['.bbbb.', 'bbbccd', 'bcbccd', 'cbcbcd', '.dcdd.'],
    'fist': ['.bbb.', 'bbbbc', 'bcbcd', '.cccd', '..dd.'],
    'open': ['b.b...', 'bcb.b.', '.bbbcb', '.bbbc.', '.dcc..'],
    'trail': ['...bbbb', '.bbbccb', 'bcbbbcc', '.cbcccd', '..dcdd.'],
}


def key(S):
    return {'b': S[3], 'c': S[2], 'd': S[1], 'a': S[4], 'e': S[0]}


def hand(c, P, kind, x, y, flip=False):
    x, y = c.at(x, y)
    r = HANDS[kind]
    c.dots(x, y, [s[::-1] for s in r] if flip else r, key(P['skin']))


def seal(c, P, x, y):
    """Two fingers raised, the others closed: the lowest pixel of the fist is at y."""
    x, y = c.at(x, y)
    c.dots(x, y - 11, ['..bc...', '..bc...', '..bcd..', '..bcd..', '..bcd..', '..bcdb.', '.abcdbd', 'bbbceed', 'bcbbbcd', '.dbcccd', '..dcdd.', '...ee..'], key(P['skin']))


MOTIF = {'flame': ['..b.', '.bc.', 'bcab', '.bb.'], 'flower': ['.b.', 'bcb', '.b.'], 'lily': ['.a.a.', 'ababa', '.aba.', '..a..'], 'cloud': ['.bb..', 'b..bb', 'bb..b']}


def motif(c, P, x, y, m):
    """A little figure sewn on the cloth."""
    x, y = c.at(x, y)
    T, r, i = P['trim'], MOTIF[P.get('motif', 'cloud')], inner(m)
    if 0 <= x < c.w - 5 and 0 <= y < c.h - 5 and all(i[y + v, x + u] for v, q in enumerate(r) for u, ch in enumerate(q) if ch != '.'):
        c.dots(x, y, r, {'a': T[0], 'b': T[1], 'c': T[2]})


def hem(c, m, T, clip, dx=0, dy=-2):
    """The border along the lower edge of a piece, two pixels: the light one inside."""
    edge(c, m, dx + (dx > 0) - (dx < 0), dy - 1 if dy < 0 else dy, T[0], clip)
    edge(c, m, dx, dy, T[1], clip)


def begin(who, w, h, t, dx=0, ground=94, tall=None):
    """A canvas and the figure's own height: the headdress takes from the body, so all stand equally tall."""
    P = WHO[who]
    c = Canvas(w, h)
    s, q = (55 - P['low']) / 55, P.get('slim', 1)
    c.base = lambda x, y: (46 + dx + (x - 46) * q, ground - (94 - y) * s)
    return c, P, round(.6 * math.sin(TAU * t))


def crown(c, who, dx, dy, draw=head):
    """The head, drawn by itself and laid on."""
    h = sketch(c.w + 40, c.h + 20, 20, 16)
    draw(h, who)
    p = np.zeros_like(h.px)
    for k in range(4):
        p[..., k] = shift(h.px[..., k], dx, dy)
    h.px = p[16:16 + c.h, 20:20 + c.w]
    c.stamp(h)


def pend(c, P, t, x, y, amp=1.3):
    """The jade and its tassel at the belt."""
    G = P['gem']
    c.move = wind(t, (x, y), amp, 1.0, 18)
    c.put(c.lock([(x, y), (x - .2, y + 4)], 1.3, tip=1, root=1), P['band'][2])
    c.part(c.shape([(x - 2.6, y + 6), (x - .2, y + 3.4), (x + 2.2, y + 6), (x - .2, y + 8.6)]), G, 1, [(c.shape([(x - 1.6, y + 5), (x + .4, y + 4.6), (x - .6, y + 7)]), 2)], line=0)
    c.part(c.lock([(x - .2, y + 8), (x - .6, y + 12), (x - 1.2, y + 17)], 2.8, tip=.8, root=.5), P['sash'], 3, [(c.lock([(x + .4, y + 10), (x - .2, y + 16)], 1), 2)], line=None)


def mane(c, P, t, lines, amp=2, root=(44, 24), side=.5):
    """Long hair behind the figure, in a few great bunches."""
    c.move = wind(t, root, amp, 0, 34, side=side)
    a = np.zeros((c.h, c.w), bool)
    for s, w in lines:
        m = bunch(c, s, w, P['hair'])
        e = m & ~inner(m) & a
        c.put(e, P['hair'][1])
        a |= m


def grown(s, k, root):
    """A line drawn out or in from its root by k."""
    return [(root[0] + (x - root[0]) * k, root[1] + (y - root[1]) * k, q) for x, y, q in pts(s)]


# ---- standing ---------------------------------------------------------------------------------------------------------------------
def umbrella(c, t, P, x, y, w=33, tilt=-.16):
    """The great dark blue umbrella: seen a little from below; (x, y) its top."""
    U = H_('#06123a #0f2a70 #1c4cb0 #3f86ea #9ad8ff')
    r = lambda px, py: (x + (px * math.cos(tilt) - py * math.sin(tilt)), y + (px * math.sin(tilt) + py * math.cos(tilt)))
    low = [(-w, 14.6), (-w * .72, 17.4), (-w * .34, 19.4), (0, 20), (w * .34, 19.4), (w * .72, 17.4), (w, 14.6)]
    top = [(-w, 14.6, 1), (-w * .8, 8.6), (-w * .44, 3), (0, 0), (w * .44, 3), (w * .8, 8.6), (w, 14.6, 1)]
    dn = [(w * .84, 15.6), (w * .68, 15.4, 1), (w * .5, 17.2), (w * .34, 16.8, 1), (w * .17, 18), (0, 17.4, 1), (-w * .17, 18), (-w * .34, 16.8, 1), (-w * .5, 17.2), (-w * .68, 15.4, 1), (-w * .84, 15.6)]
    full = lambda L: [(*r(p[0], p[1]), len(p) > 2) for p in L]
    c.put(c.shape(full(top[:1] + low[1:-1] + top[-1:])), U[0])
    m = c.shape(full(top + dn))
    c.put(m, U[2])
    for i, k in enumerate((-.68, -.34, 0, .34, .68)):
        rib = [r(0, 0), r(w * k * .62, 4.4 + 3 * abs(k)), r(w * k, 17.4 - 3 * abs(k))]
        c.put(c.shape(full([(0, 0), (w * k * .6, 4), (w * k, 18), (w * (k + .17), 18), (w * (k + .2) * .6, 5)])), U[1], m) if i % 2 == 0 else None
        c.put(c.lock(rib, 1.2, tip=1, root=1), U[0], m)
    c.put(c.lock([r(-w * .84, 9), r(-w * .5, 4.4), r(-w * .16, 1.8)], 2, tip=.3), U[3], m)
    c.put(c.lock([r(-w * .7, 8), r(-w * .5, 5.4), r(-w * .3, 3.6)], 1.2, tip=.3), U[4], m)
    c.put(c.lock([r(w * .2, 2.4), r(w * .5, 5.6), r(w * .8, 10.6)], 1.4, tip=.3), U[3], m)
    e = m & ~shift(m, 0, -1)
    c.put(e, SILVER[1])
    c.put(e & ~shift(e, 2, 0) & ~shift(e, -2, 0), SILVER[3])
    a, b = r(0, .6), r(0, -3)
    c.put(c.lock([a, b], 2.6, tip=.5, root=1), SILVER[2])
    # drops of ice hanging from the ribs
    for i, k in enumerate((-1, -.68, -.34, .34, .68, 1)):
        gx, gy = r(w * k * .985, 15 + 2.6 * (1 - abs(k)))
        c.dots(round(gx + .5 * math.sin(TAU * t + i)), round(gy), ['a', 'b', 'c'], {'a': SILVER[1], 'b': U[4], 'c': SILVER[3]})
    return r


def fan(c, P, x, y):
    x, y = c.at(x, y)
    T = P['trim']
    m = np.zeros((c.h, c.w), bool)
    yy, xx = np.mgrid[0:c.h, 0:c.w]
    m = np.hypot(xx - x, yy - y) < 7.4
    c.put(m, T[2])
    c.put(m & (np.hypot(xx - x, yy - y) >= 6.1), T[0])
    c.put(m & (np.hypot(xx - x + 2, yy - y + 2) < 3.2), hexa('#eef8ff'))
    c.dots(x - 2, y - 1, ['a.a.a', '.aba.', 'a.a.a'], {'a': T[1], 'b': GOLD[2]})
    c.dots(x, y + 7, ['g', 'g', 'g', 'g', 'g', 'g'], {'g': GOLD[1]})


def sleeve(c, P, s, lights, lo, clip):
    R = P['robe']
    m = c.shape(s)
    c.part(m, R, 3 if R[3][0] > 150 else 2, [(c.shape(lo), 1 if R[3][0] < 150 else 2)] + [(c.lock(l, w), k) for l, w, k in lights], line=0)
    hem(c, m, P['trim'], clip)
    return m


def arms(c, who, P, t, b, side, kind):
    """An arm: side -1 nearer you (on the left), 1 the other."""
    f = (lambda s: pts(s)) if side < 0 else mirror
    lit = 4 if P['robe'][3][0] > 150 else 3
    c.move = lambda x, y: wind(t, (46 + side * 12, 46), .9, .3 if side < 0 else 1.2, 24)(x, y + b * (y < 50))
    if kind in ('side', 'open'):
        if kind == 'side':
            hand(c, P, 'half', 25.6 if side < 0 else 60.6, 65.6, side > 0)
        else:
            hand(c, P, 'open', 20 if side < 0 else 65.4, 61, side < 0)
        sleeve(c, P, f('37,39.6 32.4,42 30,47.6 27.4,55 22,64.4! 26.6,69 34.2,68.6! 36.8,60 38.6,52 39,44'),
               [(f('34,52 31.4,60 28,67'), 2, 1), (f('36.8,50 35,58 32,67'), 1.2, 0), (f('33.4,43 31.4,49 29.6,56'), 2.2, lit), (f('30.4,57 27,63'), 1.4, lit), (f('37.4,45 35.6,50 33.6,54'), 1.2, 1)],
               f('36,48 39,46 38,58 34,68 30,68 34,58'), f('16,61 42,61 42,74 16,74'))
    elif kind == 'waist':
        m = sleeve(c, P, f('37,39.6 32,42 28.4,49 26.4,57 27.6,66! 33,70.6 40,68.6! 44.4,60 45,54.6! 39,52.6 39,46'),
                   [(f('33,43 30.4,49 28.6,57'), 2.4, lit), (f('36.6,47 36,53 31.6,60 30.6,68'), 1.8, 1), (f('38,54 36.4,61 36,69'), 1.6, 1), (f('42,55.4 38,58.6 34,64'), 1.5, lit), (f('40.6,57 39.4,63 38,68'), 1.1, 0)],
                   f('34,60 44,56 42,70 32,71'), f('22,63 46,60 46,76 22,76'))
        if side > 0:
            hand(c, P, 'half', 43.4, 54)
    elif kind == 'fan':
        sleeve(c, P, f('37,39.6 31.4,42.6 27.6,50 26.4,57 28.4,68! 34,71 39.6,67.6! 41,60 40,54.6! 38,52.6 39,46'),
               [(f('33,43 30,49 28.4,57'), 2.4, lit), (f('36.6,47 36,53 31.6,60 30.6,68'), 1.8, 1), (f('38,55 36.4,61 36,69'), 1.4, 1), (f('39,56 35,59.6 32.6,66'), 1.4, lit)], f('34,60 42,56 40,70 32,71'), f('22,63 46,60 46,76 22,76'))
        c.move = still
        fan(c, P, 38, 47)
        hand(c, P, 'fist', 36, 56)
    elif kind in ('umbrella', 'staff'):
        up = kind == 'umbrella'
        hx, hy = (24, 50) if up else (19, 52)
        sleeve(c, P, '37,39.6 32.4,42 28,48.6 23,53! 21.6,58 24.6,66! 31,66.6 35,61! 38.6,54 39,45' if up else '37,39.6 32,41.6 26,46.6 20.6,50.6! 20,57 23,66! 30,67 35,61! 38.6,54 39,45',
               [('33.4,43 29.6,49 25,54', 2.2, lit), ('36,48 32.6,55 27.4,64', 1.8, 1), ('37.4,51 35,58 31,65', 1.2, 0), ('30,52 26,57 25,63', 1.4, lit)], '34,54 39,48 37,60 32,67 28,66', '16,60 40,60 40,72 16,72')
        c.move = still
        x, y = c.at(hx, hy)
        c.dots(x - 2, y - 1, ['.bbb.', 'bbbbc', 'bcccd', 'bbbcd', '.cdd.'], key(P['skin']))
    elif kind in ('hush', 'seal'):
        far = c.shape('53,40 57,42.4 60.6,47.4 62,53! 58.6,55 60,64! 55,67.6 50.6,64.4! 50,56 51,49')
        c.part(far, P['robe'], 2, [(c.lock('57,46 59,51', 2), lit), (c.lock('53.6,50 55,58 55,65', 1.8), 1), (c.lock('57,54 57.4,59 57,64', 1.4), lit)], line=0)
        hem(c, far, P['trim'], '46,60 64,58 64,72 46,72')
        # the forearm bends back up
        fo = c.shape('57,55.6! 61.4,52.4! 55.6,43.6 52.4,41.6! 49.6,45! 52.4,50')
        c.part(fo, P['robe'], 2, [(c.lock('58,53 53.6,46', 1.6), lit)], line=0)
        c.part(c.shape('49.4,44.6! 52.6,40.8! 54.4,42.4! 51.2,46.4!'), P['trim'], 1, line=0)


def man(who, t):
    c, P, b = begin(who, 88, 96, t, tall=1)
    R, T, U, K, A, C, B, low = (P[k] for k in ('robe', 'trim', 'under', 'skirt', 'sash', 'collar', 'shoe', 'low'))
    up = lambda x, y: (x, y + b)
    lit = 4 if R[3][0] > 150 else 3
    if P['near'] == 'umbrella':
        hx, hy = c.at(24, 50)
        B0, c.base = c.base, lambda x, y: (x, y)
        r = umbrella(c, t, P, 47, 5)
        a = r(-1, 17)
        c.put(c.lock([a, (hx + .6, hy + 9)], 1.7, tip=1, root=1, level=.4), SILVER[2])
        c.put(c.lock([(a[0] + 1, a[1]), (hx + 1.6, hy + 9)], 1, tip=1, root=1, level=.4), SILVER[0])
        c.base = B0
    if P['mane']:
        k = P['mane']
        B0 = c.base
        c.base = lambda x, y: (x, y + low)
        mane(c, P, t, [(grown(s, k, (44, 24)), w) for s, w in (('56,18 61,30 61.6,42 59.6,52 62,62', 9), ('40,14 31,28 29,42 28.6,54 25,64 18,72', 14), ('36,14 27,24 23.6,36 22.6,48 18,58 10,63', 11))])
        c.base = B0
    # the back of the robe, seen inside
    c.move = wind(t, (46, 44), 1, .8, 40)
    li = c.shape('36,44! 57,42! 60,54 62.6,68 65,81! 58,85 47,83 36,85.4 28,82! 32,64')
    c.part(li, U, 1, [(c.lock('57,56 59,68 61,82', 2.6), 2), (c.lock('34,62 32,72 31,82', 2), 0), (c.lock('54,64 54.6,83', 2), 0)], line=0)
    # legs
    c.move = still
    c.part(c.shape('49,80! 55,80! 55.4,87 57,89.6 60,91.4 60,93.4! 49.4,93.4!'), B, 1, [(c.lock('51,82 51.6,91', 1.6), 2), (c.lock('53,91 59,92.4', 1.3), 3)], line=0)
    c.part(c.shape('36.4,80! 42.6,80! 42.8,88 44.6,91 47.4,92.8 47.4,94.6! 36,94.6! 36,89'), B, 2, [(c.shape('40.6,80 43,80 43,90 45,94 40.6,94'), 1), (c.lock('39.6,92.4 46,93.4', 1.3), 3)], line=0)
    # the skirt in front
    c.move = wind(t, (45, 60), .7, 1.4, 32)
    sk = c.shape('38,60! 53,60! 55,71 57.4,86! 52,88.6 46.4,87! 41,89 34.4,87! 36,74')
    c.part(sk, K, 2, [(c.shape('48,60 54,60 60,87 50,89 49,74'), 1), (c.lock('41.6,62 40,76 38,88', 2), 1), (c.lock('46,62 46.4,76 45,88', 1.8), 1), (c.lock('43.8,62 43,75 41.4,88', 1.6), 3), (c.lock('49,63 50.4,75 50.6,87', 1.4), 3), (c.lock('47.4,64 48.4,76 47.6,87', 1), 0), (c.lock('42.6,64 41.4,76 39.6,88', 1), 0)], line=0)
    edge(c, sk, 0, -2, K[4])
    # the two halves of the robe from the belt down
    c.move = wind(t, (40, 58), 1.3, .5, 34)
    l = c.shape('37,57! 43.4,59! 42,69 40,79 38.4,88.6! 32,91 23.6,87.4! 28.4,74 33,64')
    c.part(l, R, 2, [(c.shape('41,60 44,60 40,90 35,90 38,74'), 1), (c.lock('36.4,62 32,74 27,87', 2.4), lit), (c.lock('38.6,62 35,76 31.4,89', 1.6), 1), (c.lock('34.4,63 29,75', 1.2), 1), (c.lock('39.6,64 37,77 34.4,89', 1), 0)], line=0)
    hem(c, l, T, '18,80 44,82 44,96 18,96'); edge(c, l, -2, 0, T[1], '38,60 48,58 44,92 34,92')
    motif(c, P, 29.6, 80, l); motif(c, P, 34, 75, l)
    c.move = wind(t, (52, 58), 1.1, 1.3, 34)
    q = c.shape('49.6,59! 54,57! 58,67 62,78 65,87.4! 59,90.6 53.4,88.6! 52.4,76')
    c.part(q, R, 2, [(c.shape('49,60 52,60 57,90 52,90'), 1), (c.lock('54.6,61 58.4,74 62,87', 1.8), lit), (c.lock('52.6,62 55,76 57,89', 1.4), 1), (c.lock('56,64 60.4,77 63.6,86', 1), 1)], line=0)
    hem(c, q, T, '48,82 72,80 72,96 48,96'); edge(c, q, 2, 0, T[1], '46,58 53,58 56,92 50,92')
    motif(c, P, 58, 79, q)
    # the trunk, one side of the collar over the other
    c.move = up
    tr = c.shape('35.6,40 41,37.4! 50,37.4! 55.6,40.4 55,48 52.8,59! 38,59! 36.4,49')
    c.part(tr, R, 3 if lit == 4 else 2, [(c.shape('49,38 57,38 56,59 47,59 50,49'), 2 if lit == 4 else 1), (c.lock('37.6,46 40,53 41,58', 1.8), 1), (c.lock('54,46 52.6,52 51,58', 1.4), 1), (c.lock('38,42 41,50 44,57', 1.4), lit)], line=0)
    c.part(c.shape('42.4,36! 50.6,36! 49.6,43 46.6,48.6! 43,42'), C, 2, [(c.shape('46.6,36 51,36 50,44 46.6,48'), 1)], line=0)
    c.part(c.shape('44,35! 49,35! 48.6,39 46.6,42.4! 44.4,39.4'), P['skin'], 2, [(c.shape('43,34 50,34 49,38 44,38'), 1)], line=None)
    c.part(c.shape('52,37! 49.6,37! 48,45 41.8,57.6! 45.4,57.6! 51,48'), T, 0, [(c.lock('50.8,38 49,47 44,57', 1.1), 1)], line=0)
    c.part(c.shape('39,37.6! 42,36.6! 45.8,45 52,55! 50.4,59! 46.4,57.4 41,47.4'), T, 1, [(c.lock('40.6,38 44.4,46.6 50.6,56', 1.3), 2)], line=0)
    # the sash, its clasp, its ends and the jade
    c.move = still
    sa = c.shape('37.2,56.6! 53.4,56.6! 53.4,64! 37,64!')
    c.part(sa, A, 1, [(c.shape('37,57! 54,57! 54,59! 37,59!'), 2), (c.shape('50,57! 54,57! 54,64! 50,64!'), 0)], line=0)
    c.put(c.shape('37.6,60! 53,60! 53,61! 37.6,61!', level=.4) & sa, P['band'][1])
    x, y = c.at(43, 57)
    c.dots(x, y, ['.aaa.', 'abbba', 'ab*ca', 'abcca', '.aaa.'], {'a': P['band'][1], 'b': P['band'][2], 'c': P['gem'][1], '*': P['gem'][2]})
    c.move = wind(t, (41, 63), 1.3, 1.0, 18)
    for s in ('47.4,63 48.6,71 47.4,81', '45.4,63 45.4,70 44,77'):
        c.part(c.lock(s, 3.4, tip=.8, root=.8), A, 2, [(c.lock(s, 1, tip=1, root=1), 3)], line=0)
    pend(c, P, t, 40.4, 63)
    # the arms, the far one first
    arms(c, who, P, t, b, 1, P['far'])
    arms(c, who, P, t, b, -1, P['near'])
    if P['near'] == 'staff':
        c.move = still
        x, y = c.at(19, 52)
        B0, c.base = c.base, lambda x, y: (x, y)
        st = c.lock([(x + 9, y + 26), (x - 6, y - 19)], 2.2, tip=1, root=1, level=.45)
        c.base = B0
        st &= ~((np.mgrid[0:c.h, 0:c.w][0] >= y - 1) & (np.mgrid[0:c.h, 0:c.w][0] <= y + 2))
        c.put(st, GOLD[1]); c.put(st & ~shift(st, 1, 0), GOLD[2])
        c.dots(x - 11, y - 27, ['....a....', '...aba...', 'a.abcba.a', 'ba.ede.ab', 'baeddeeab', '.aeedeea.', 'cb.eee.bc', '.cbaaabc.', '..cbabc..', '...aba...'], {'a': GOLD[1], 'b': GOLD[2], 'c': GOLD[0], 'd': hexa('#d8f6ff'), 'e': hexa('#46a8f4')})
    # what lies on the shoulders
    c.move = up
    if P['cape'] == 'wing':
        for f, k in ((pts, lit), (mirror, 2)):
            m = c.shape(f('42,36.8! 38,37 32,39.6 26,43.4 20.6,46.6! 25,49.6 28,53.4! 33,50.6 37,51.6! 41,48 42.8,42!'))
            c.part(m, R, 2, [(c.lock(f('38,39.6 31,43 24,47'), 2, tip=.4), lit), (c.lock(f('40,42 34,47 29,51'), 1.8), 1), (c.lock(f('41,44 38,49'), 1.2), 0)], line=0)
            hem(c, m, T, f('16,42 24,42 30,46 42,43 46,56 16,58'))
    crown(c, who, 0, 2 + low + b + P.get('nod', 1))
    if P['far'] == 'hush':
        S = {**key(P['skin']), 'o': P['skin'][0]}
        x, y = 44, 31 + low + b
        c.dots(x, y, ['..oo....', '.obao...', '.obbo...', '.obco...', '.obco...', '.obcoo..', '.obcbco.', 'obacbdbo', 'obbeebdo', 'obcbbcdo', 'ocbbccdo', '.occcdo.', '..oooo..'], S)
    return c


def lady(who, t):
    c, P, b = begin(who, 88, 96, t)
    R, T, U, K, A, C, B, low = (P[k] for k in ('robe', 'trim', 'under', 'skirt', 'sash', 'collar', 'shoe', 'low'))
    up = lambda x, y: (x, y + b)
    lit = 4 if R[3][0] > 150 and R[2][0] > 180 and R[2][1] > 150 else 3
    if P['mane']:
        B0, c.base = c.base, lambda x, y: (x, y + low)
        mane(c, P, t, [(grown(s, P['mane'], (44, 24)), w) for s, w in (('55,18 60,30 60.6,42 58.6,54 61,66', 8), ('40,14 32,28 30.4,42 30,56 26,68 18,78', 13), ('37,14 29,26 26,38 25,50 21,60 14,66', 9))])
        c.base = B0
    # the toes, then the robe down to the ground
    c.move = still
    for x in (39.6, 51.6):
        c.part(c.shape([(x - 4, 91), (x, 89.6), (x + 4, 91), (x + 4.6, 94), (x - 4.4, 94)]), B, 2, [(c.lock([(x - 3, 91.6), (x + 3, 91.6)], 1.2), 3)], line=0)
    c.move = wind(t, (46, 57), .9, .6, 34)
    sk = c.shape('39,57! 53,57! 56.6,68 61.6,80 68,90.6! 61,93.4 54,91 46,92.4 38,91 30,93.6 22,90! 29.6,80 35,68')
    c.part(sk, R, 2, [(c.shape('54,60 58,70 70,92 58,94 52,76'), 1), (c.lock('41,59 36,74 28,90', 2.6), lit), (c.lock('43,60 39,76 33,92', 1.8), 1), (c.lock('39,62 33,76 26,88', 1.3), 1), (c.lock('52,60 57,76 63,91', 1.8), lit), (c.lock('50.6,60 54,78 58,92', 1.5), 0), (c.lock('54,64 60,78 66,89', 1.1), 0)], line=0)
    hem(c, sk, T, '16,84 74,84 74,97 16,97')
    fr = c.shape('43,57! 49.6,57! 51.6,72 55.6,90.6! 51,92.6 46.6,91 42,92.8 37,91! 40.6,74')
    c.part(fr, K, 3, [(c.lock('45,60 43.4,76 40.6,91', 1.8), 4), (c.lock('46.6,60 46.4,76 45,92', 1.6), 2), (c.lock('48.6,60 50,76 52.6,91', 1.8), 2), (c.lock('47.6,62 48.2,78 48.6,91', 1.2), 1), (c.lock('44,62 42,78 39.4,90', 1), 2)], line=0)
    e = fr & ~inner(fr)
    c.put(e & c.shape('36,56 56,56 58,90 34,90'), T[1])
    edge(c, fr, 0, -2, K[2])
    for x, y in ((31, 82), (36, 74), (27.6, 86), (55.6, 76), (60, 84)):
        motif(c, P, x, y, sk)
    # the trunk
    c.move = up
    tr = c.shape('37,40 42,37.6! 50,37.6! 54.8,40 53.8,48 51.8,57! 40.2,57! 38.2,48')
    c.part(tr, R, lit - 1, [(c.shape('50,38 57,38 56,58 48,58 50,49'), 1), (c.lock('39,46 41,52 42,57', 1.6), 1), (c.lock('39.4,42 42,50', 1.4), lit)], line=0)
    c.part(c.shape('42,36.6! 50.6,36.6! 49.6,43 46.6,47.6! 42.8,42'), K, 3, [(c.shape('46.6,36 51,36 50,44 46.6,48'), 2)], line=None)
    c.part(c.shape('43.4,35! 49.4,35! 49.2,40 46.6,43.4! 43.8,40'), P['skin'], 2, [(c.shape('43,34 50,34 49.4,38 43.4,38'), 1)], line=None)
    c.part(c.shape('52,37.4! 49.8,37! 48.2,45 42,55! 45.4,56! 51,48'), C, 1, [(c.lock('51,38.4 49.2,47 44.4,55', 1.1), 2)], line=0)
    c.part(c.shape('39.6,37.6! 42.2,36.8! 46,45 51.6,53.6! 50,57! 46,55 41.6,47'), C, 2, [(c.lock('41,38 44.8,46 50.6,55', 1.3), 3)], line=0)
    # the sash and its ends
    c.move = still
    sa = c.shape('39.4,54! 52.6,54! 53,61! 39,61!')
    c.part(sa, A, 1, [(c.shape('39,54! 53,54! 53,56! 39,56!'), 2), (c.shape('50,54! 54,54! 54,62! 50,62!'), 0)], line=0)
    c.put(c.shape('39,58! 53,58! 53,59! 39,59!', level=.4) & sa, P['band'][2])
    c.move = wind(t, (46, 60), 1.5, .8, 24)
    for s in ('48,60 50.4,70 49.4,79 51,87', '45,60 44,70 45,78 42.6,85'):
        c.part(c.lock(s, 3.6, tip=.8, root=.7), A, 2, [(c.lock(s, 1.1, tip=1, root=1), 3)], line=0)
    pend(c, P, t, 40.6, 61)
    arms(c, who, P, t, b, 1, P['far'])
    arms(c, who, P, t, b, -1, P['near'])
    nod = P.get('nod', 1)
    crown(c, who, 0, 2 + low + b + nod)
    if P.get('braids'):
        braids(c, P, t, 0, 2 + low + b + nod)
    return c


def braids(c, P, t, dx, dy, back=0):
    """Two braids tied off into round tufts, hanging beside the face (blown behind her by back)."""
    B0, off = c.base, c.off
    c.base = (lambda x, y: B0(x, y)) if off != (0, 0) else (lambda x, y: (x + dx, y + dy))
    c.off = (0, 0)
    h, F = P['hair'], ramp('#a02a6a #f068a8 #ffb4d4')
    for side in (1, -1):
        c.move = wind(t, (46 + side * 12, 26), 1.6, side, 20)
        L = [(46 + side * 15, 31, 5.4), (46 + side * 18.6, 40.4, 6.6), (46 + side * 17.6, 50.4, 5), (46 + side * 16, 57, 2.8)]
        if back:
            L = [(32 - i * back, 27 + side * 2.6 - i * (1.6 + side), r) for i, r in enumerate((5, 5.4, 4.8, 3.4))]
        for i, (x, y, r) in enumerate(L):
            m = c.shape([(x + r * math.cos(k * TAU / 8), y + r * .92 * math.sin(k * TAU / 8)) for k in range(8)])
            c.part(m, h, 2, [(c.shape([(x - r, y + 1.6), (x, y + r * .4), (x + r, y + 1.6), (x, y + r)]), 1), (c.lock([(x + r * .1, y - r * .9), (x + r * .4, y), (x + r * .1, y + r * .8)], 1), 1),
                             (c.shape([(x - r * .75, y + .4), (x - r * .5, y - r * .5), (x + r * .1, y - r * .6), (x + r * .1, y - r * .15), (x - r * .3, y)]), 3), (c.lock([(x - r * .5, y - r * .2), (x - r * .1, y - r * .45)], 1.4), 4)], line=None)
            if i:
                q = L[i - 1]
                gx, gy = c.at((x * q[2] + q[0] * r) / (r + q[2]), (y * q[2] + q[1] * r) / (r + q[2]))
                c.dots(gx - 2, gy - 1, ['.bcb.', 'abbba'], {'a': F[0], 'b': F[1], 'c': F[2]})
    c.base, c.off = B0, off


# ---- gliding to the right -----------------------------------------------------------------------------------------------------------
def fly(who, t, held=None):
    """held(c) draws what the trailing hand holds, and gives back what lays the hand on it."""
    P = WHO[who]
    c = Canvas(139, 96)
    b = round(.6 * math.sin(TAU * t))
    low = min(P['low'], 8) + (P['low'] > 4)
    R, T, U, K, A, C, B = (P[k] for k in ('robe', 'trim', 'under', 'skirt', 'sash', 'collar', 'shoe'))
    lit = 4 if R[3][0] > 150 and R[2][0] > 170 and R[2][1] > 150 else 3
    s, girl = (55 - low) / 55, P.get('lady')
    c.base = lambda x, y: (x, 94 - (94 - y) * s)
    if P['mane']:
        B0, c.base = c.base, lambda x, y: (x, y + low)
        mane(c, P, t, [(grown(q, .9 + P['mane'] * .1, (90, 22)), w) for q, w in (('86,27 72,34 60,33 48,38 38,36', 9), ('86,16 70,21 56,19 42,24 28,20 17,23', 12), ('87,22 72,29 58,27 45,32 33,29', 11))], 2.6, (84, 24), .1)
        c.base = B0
    # the robe streaming behind, its lining below it
    c.move = wind(t, (84, 56), 1.4, .6, 46, .085, .1)
    if girl:
        lo = c.shape('88,62 78,74 64,82 48,87 34,87 20,92! 23,85.6 12,84! 26,78 42,75 60,68 74,58')
        c.part(lo, K, 3, [(c.lock('80,68 62,78 44,83 26,86', 3), 2), (c.lock('78,64 60,73 42,79 24,82', 1.8), 4), (c.lock('84,66 66,79 48,85 32,85.6', 1.6), 1), (c.lock('74,64 56,72.6 38,78', 1.2), 2)], line=0)
        edge(c, lo, 2, -1, K[2], '6,76 30,76 30,96 6,96')
    else:
        lo = c.shape('84,58 70,64 54,69 38,75 22,77 11,83! 20,84.4 27,89! 40,85 52,86.4! 66,79 80,70 88,62')
        c.part(lo, U, 1, [(c.lock('74,66 56,75 38,81 22,82.6', 3.4), 2), (c.lock('78,68 62,78 48,84', 2.2), 0)], line=0)
    c.move = wind(t, (86, 52), 2.8, .6, 46, .085, .1)
    ro = c.shape('88,53 76,52.4 62,56.6 48,58.4 34,62 21,60.6 9,63.6! 16,67.6 14.6,73.4 21,78! 32,75.4 42,78.4! 56,75 70,70 84,66')
    c.part(ro, R, lit - 1, [(c.lock('82,60 64,66 46,70.6 28,72.6', 4), 1), (c.lock('78,55 62,60 46,63 30,66.6 16,66', 2.4), lit), (c.lock('80,57.4 62,63.4 44,67.4 28,69.6', 1.4), 1), (c.lock('76,63 58,69.6 44,73.6', 1.6), lit), (c.lock('72,57.6 54,62 36,66', 1), 0), (c.shape('86,62 72,69 58,74 44,77.4 44,81 62,78 78,72 88,66'), 0)], line=0)
    hem(c, ro, T, '2,56 24,56 26,72 54,72 54,84 2,84', 2, -1)
    for x, y in ((26, 70), (36, 72), (46, 70), (22, 64)):
        motif(c, P, x, y, ro)
    if not girl:
        c.move = wind(t, (72, 62), .9, 1.2, 40, side=0)
        c.part(c.shape('54,72! 58,78.6! 49,85 41,88.6 36.4,92! 34.6,90! 36,86 44,80'), B, 1, [(c.lock('54,76 46,82.4 38,89', 1.8), 3), (c.lock('56,78 47,85 40,88.6', 1.4), 0)], line=0)
        bk = c.shape('70,57! 82,63! 77,72 68,79.6 58,85 47,86.6! 48,82.6 45,79.6! 54,74.6 62,67')
        c.part(bk, K, 1, [(c.lock('74,62 64,72 50,81.6', 3), 2), (c.lock('78,65 68,75.6 54,85', 1.8), 0), (c.lock('71,60 61,70.4 49,79.4', 1.4), 3), (c.lock('76,66 67,75 56,82', 1), 2)], line=0)
        edge(c, bk, 2, -1, K[4], '42,76 56,76 62,90 42,90')
        c.move = still
        c.part(c.shape('86,72! 92.4,73! 90,81 87.4,86! 81.4,85! 83,78'), B, 1, [(c.lock('88.4,75 85.4,84', 1.8), 3), (c.lock('91,75 87.4,85', 1.2), 0)], line=0)
        c.part(c.shape('81.6,83.4! 87.6,85! 89,88.6 88.4,91.6! 78.4,89.4! 78.6,86'), B, 2, [(c.shape('79,88 88,90 88,92 78,91'), 1), (c.lock('81.6,86 86.6,87.6', 1.3), 3)], line=0)
        c.move = wind(t, (82, 62), .7, 2, 30, side=0)
        th = c.shape('71,57! 80,57.6 89,62 97,68.6 97.4,73.6! 91,76.4 83,75.6 76,78 69.6,81.6! 71.6,71')
        c.part(th, K, 2, [(c.shape('72,72 82,70.6 96,73 94,79 68,84'), 1), (c.lock('75,61 85,64.4 94.6,71', 2.6), 3), (c.lock('76,66.6 84,69 92,73.4', 1.4), 1), (c.lock('74,66 73,73 70.6,80', 1.4), 0), (c.lock('80,59 88,62.6 94.6,68', 1), 4)], line=0)
        edge(c, th, 0, -2, K[4])
        fl = c.shape('72,56! 82,60! 80,67 73,74 63,79.6! 60,75.6! 66,67')
        c.part(fl, R, 2, [(c.lock('75,60 71,68 62,77', 2), lit), (c.lock('79,62 74,71 65,78', 1.5), 1)], line=0)
        hem(c, fl, T, '56,70 72,70 76,84 56,84', 1, -1)
    else:
        # one knee under the skirt, and the tip of a shoe far behind
        c.move = wind(t, (80, 60), .7, 1.6, 30, side=0)
        th = c.shape('72,56! 82,58 91,64 95,71 90,77.4! 80,78.6 68,82 58,84! 64,74 68,65')
        c.part(th, R, lit - 1, [(c.shape('70,74 82,72 94,73 90,80 58,86'), 1), (c.lock('76,61 86,65 92,71', 2.6), lit), (c.lock('75,66 73,73 64,81', 1.6), 1), (c.lock('79,66 78,73 71,79', 1.4), lit), (c.lock('83,68 82,74 78,78', 1.1), 0)], line=0)
        hem(c, th, T, '54,70 98,72 98,90 54,90', 0, -1)
    # the far arm before the breast, two fingers raised
    c.move = wind(t, (94, 46), .9, 1, 24, side=.2)
    fa = c.shape('90,41 97,42.6 104,45.4! 109,46! 110.6,53 111,62! 105,65.4 100,61.6 96,55 91,51')
    c.part(fa, R, 2, [(c.shape('92,48 100,52 106,63 100,62 92,55'), 1), (c.lock('93,43 100,45.4 105,48.6', 2), lit), (c.lock('107,48 108.4,54 108,61', 2), lit), (c.lock('100,48.6 104,53 104.6,62', 1.3), 1)], line=0)
    hem(c, fa, T, '96,55 116,55 116,70 96,70')
    c.move = still
    seal(c, P, 105, 46.6)
    # the trunk leaning into the wind
    tr = c.shape('84,41 90,38.6! 97,39.4! 100.4,45 97,53 90,62 85,67! 71,59! 75,50')
    c.part(tr, R, lit - 1, [(c.shape('94,46 101,44 98,55 86,68 80,65'), 1), (c.lock('81,47 78,54 76,60', 2.4), lit), (c.lock('98,48 94,56 88,64', 1.4), 0)], line=0)
    c.part(c.shape('88,37.6! 97,37.6! 97.6,43 94.6,47! 89.4,43'), C, 2, [(c.shape('94,37 98,37 98,44 95,47'), 1)], line=0)
    c.part(c.shape('90.6,37! 95.4,37! 95.2,40.6 93.8,43! 91.2,40.6'), P['skin'], 1, line=None)
    X = C if girl else T + T[-1:]
    c.part(c.shape('98.6,39! 95.8,38.6! 93.4,46 82.6,60.6! 86,63! 95.6,51'), X, 1, [(c.lock('96.4,40.4 93,49 85,60.6', 1.1), 2)], line=0)
    c.part(c.shape('85.6,39! 88.6,37.8! 91.4,45.4 93.4,54.4! 90.4,59.6! 88.4,54 87.4,46.6'), X, 2 if girl else 1, [(c.lock('87.4,39.4 90,47 91,56', 1.3), 3 if girl else 2)], line=0)
    sa = c.shape('74,55.4! 88.6,63! 85.4,69.4! 70.6,61.6!')
    c.part(sa, A, 1, [(c.lock('73.4,57.6 87,64.6', 1.8, tip=1, root=1), 2), (c.shape('85,60 90,63 86,71 81,68'), 0), (c.lock('72,60.4 83,66', 1, tip=1, root=1), P['band'][2])], line=0)
    x, y = c.at(79, 60)
    c.dots(x, y, ['..aa..', '.abba.', 'abb*ca', '.abcca', '..aca.', '...a..'], {'a': P['band'][1], 'b': P['band'][2], 'c': P['gem'][1], '*': P['gem'][2]})
    c.move = wind(t, (76, 64), 2.2, 1.0, 20, side=.1)
    for q in ('75,63.4 66,67.6 57,67.6 47,71.6', '74,62 65,63.6 56,62 47,64.6'):
        c.part(c.lock(q, 3.2, tip=.7, root=.8), A, 2, [(c.lock(q, 1, tip=1, root=1), 3)], line=0)
    # the near arm, trailing
    c.move = wind(t, (82, 46), 1.4, .9, 30, side=.1)
    held = held(c) if held else hand(c, P, 'trail', 54, 57)
    sl = c.shape('86,41 80,42.6 73,47 66,51 59,52.6! 59.6,58 57,63 51.6,68.6! 61,69.4 70,64.6 79,56 86,49.6')
    c.part(sl, R, lit - 1, [(c.shape('88,48 76,55 64,60 54,65 60,69 80,58'), 1), (c.lock('82,51 71,59 60,65', 1.6), 0 if lit == 3 else 1), (c.lock('84,43.6 74,49.4 63,54.6', 2.2), lit), (c.lock('80,49 70,56 61,60', 1.2), lit), (c.lock('78,47.4 70,52.6', 1), 1)], line=0)
    hem(c, sl, T, '48,50 63,50 66,72 48,72', 2, -1)
    c.move = still
    if held:
        held()
    if P.get('cape'):
        c.move = wind(t, (90, 42), 1.6, .3, 30, side=.1)
        m = c.shape('91,37! 85,36.8 78,39.4 71,41 63,40.4! 65,45 63,49.6! 72,50.6 80,50.4 86,52! 90.6,46 92,41!')
        c.part(m, R, lit - 1, [(c.lock('88,39.6 78,42.6 68,43', 2), lit), (c.lock('88,46 78,47.6 68,47.4', 1.8), 1)], line=0)
        hem(c, m, T, '58,38 70,38 74,46 92,46 92,56 58,56', 1, -1)
        m = c.shape('97,37.4! 101,38.6 106,42.4 109,47.6! 104,47.6 100.6,50! 98,44!')
        c.part(m, R, 2, [(c.lock('100,40 105,45', 1.4), lit)], line=0)
        hem(c, m, T, '98,44 112,44 112,54 98,54')
    crown(c, who, 46, 2 + low + b, head_side)
    if P.get('braids'):
        braids(c, P, t, 46, 2 + low + b, 9)
    return c


# ---- flying up the board: seen from behind ------------------------------------------------------------------------------------------------
HATS = {'tan-nuong': phoenix, 'lam-diep': knot, 'bang-diem': ice, 'hoa-ma': horns, 'kiem-dong': topknot, 'tien-tu': wreath, 'ma-ton': red_horns, 'kiem-tien': diadem}


def nape(c, P):
    """The back of the head: the hair combed down from the crown."""
    h = P['hair']
    if P.get('look') == 'child' and not P.get('braids'):  # all of it is up in the knot
        m = c.shape('46,3.4 38,4.2 32,8.6 29,15.6 29.4,23 32,29 37,33! 46,31.6 55,33! 60,29 62.6,23 63,15.6 60,8.6 54,4.2')
        c.put(m, h[2])
        for s, w in (('45,31 40,22 41,10', 1.4), ('38,31 33.6,22 37,10', 1.4), ('47,31 52,22 51,10', 1.4), ('54,31 58.4,22 55,10', 1.4)):
            c.put(c.lock(s, w, tip=.6), h[1], m)
        ring(c, m, h, 46, 21, 17.4, 17.6, .56, .86, clip=rows(c, 0, [(0, c.w)] * 21))
        c.dots(41, 3, ['aaaaaaaaaaa', 'bbbbbbbbbbb'], {'a': hexa('#a8e4ff'), 'b': hexa('#3aa4e8')})
        c.put(c.shape('46,40! 50.4,40! 50.4,28! 41.6,28! 41.6,40!') & (c.px[..., 3] == 0), P['skin'][1])
        return m
    m = c.shape('46,3.4 38,4.2 32,8.6 28.8,15.6 28.6,24 29.4,34 31.6,44! 35.4,38 39,49! 42.6,40 46.6,52! 50,40 53.6,49! 57,38 60.6,44! 62.6,34 63.4,24 63.2,15.6 60,8.6 54,4.2')
    c.put(m, h[2])
    for s, w in (('45,8 37,13 32.6,22 33,34', 1.5), ('45.6,8 41,16 38.4,26 39,37', 1.5), ('46.4,8 46.6,20 46,38', 1.4), ('47,8 52,16 54,26 53,37', 1.5), ('47.6,8 55.6,13 59.6,22 59,34', 1.5)):
        c.put(c.lock(s, w, tip=.8, root=.4), h[1], m)
    for s, w, k in (('41,18 35.6,26 35,37', 1.8, 3), ('44,18 42.6,28 40,42', 1.4, 3), ('48,18 49,30 47,46', 1.6, 3), ('51.6,18 57,27 57.6,37', 1.8, 3), ('49.6,20 52.4,30 53,42', 1.2, 3), ('36,24 31.6,30 31.6,38', 1.3, 3)):
        c.put(c.lock(s, w, tip=.3, root=.2), h[k], m)
    ring(c, m, h, 46, 21, 17.4, 17.6, .56, .86, clip=rows(c, 0, [(0, c.w)] * 21))
    return m


def up(who, t, body=None):
    P = WHO[who]
    low, girl = min(P['low'], 8), P.get('lady')
    c = Canvas(106, 115)
    b = round(.6 * math.sin(TAU * t))
    s = (55 - low) / 55
    c.base = lambda x, y: (x + 7, 104 - (94 - y) * s)
    R, T, U, K, A, C, B = (P[k] for k in ('robe', 'trim', 'under', 'skirt', 'sash', 'collar', 'shoe'))
    lit = 4 if R[3][0] > 150 and R[2][0] > 170 and R[2][1] > 150 else 3
    c.move = still
    for q in ('48.6,80! 54.6,80! 55,88 54,92.6! 48.4,92.6! 48,88', '37.6,82! 44.4,82! 44.6,90 43.6,95.4! 37.2,95.4! 37,90'):
        m = c.part(c.shape(q), B, 2, line=0)
        edge(c, m, 0, -3, B[1]); edge(c, m, -2, 0, B[1])
    c.move = wind(t, (46, 60), 1, .8, 34)
    if not girl:
        m = c.shape('37,60! 55,60! 58,74 62,86.4! 54,90.4 46,88 38,91 30,86.4! 34,74')
        c.part(m, K, 1, [(c.lock('42,70 40,88', 2), 2), (c.lock('50,70 53,88', 2), 2), (c.lock('46,70 46,88', 1.4), 0)], line=0)
    # the sleeves, spread like wings
    for f, k in ((pts, lit), (mirror, max(2, lit - 1))):
        c.move = wind(t, (46, 46), 1.8, .4 if f is pts else 1.4, 30)
        hx, hy = (13, 58) if f is pts else (72, 58)
        hand(c, P, 'fist', hx, hy, f is mirror)
        m = c.shape(f('39,39.6 31,42.6 25,49 16,54.6! 16.4,61 21,69! 30,66 36,58 39.6,50'))
        c.part(m, R, lit - 1, [(c.lock(f('35,43 28,50 19,58'), 2.4), k), (c.lock(f('38,48 31,57 23,66'), 2.2), 1), (c.lock(f('36,46 28,55 20,63'), 1.2), 1), (c.lock(f('33,54 28,61 24,66'), 1.3), k)], line=0)
        hem(c, m, T, f('8,50 19,50 26,72 8,72'), 2 if f is pts else -2, -1)
    # the robe down the back
    c.move = wind(t, (46, 58), 1.6, .3, 36)
    m = c.shape('38,40! 54,40! 55.6,50 53.6,58 59,70 69,88.6! 61,93.4 54,90 46,94 38,90 31,93.4 23,88.6! 33,70 38.4,58 36.4,50' if girl else '37,40! 55,40! 56.6,50 54.4,58 59,69 67.6,82.6! 60,87 54,83.4 46.4,88.6 39,83.6 32,87.4 24.4,82.6! 33,69 37.6,58 35.4,50')
    c.part(m, R, lit - 1, [(c.lock('42,62 37,76 30,90', 2.8), lit), (c.lock('45,62 43,78 40,92', 2), 1), (c.lock('40,62 33,75 26,87', 1.5), 1), (c.lock('50,62 55,76 62,90', 2.4), lit), (c.lock('48,62 50.4,78 53,92', 2), 1), (c.lock('52,62 59,76 65,86', 1.5), 0), (c.lock('46.4,64 46.6,78 46.6,92', 1.1), 0)], line=0)
    hem(c, m, T, '14,78 78,78 78,98 14,98')
    for x, y in ((31, 80), (43, 84), (56, 80)):
        motif(c, P, x, y, m)
    # the sash, tied behind
    c.move = still
    m = c.shape('37,56.6! 55,56.6! 55.4,63! 36.6,63!')
    c.part(m, A, 1, [(c.shape('36,57! 56,57! 56,59! 36,59!'), 2)], line=0)
    c.move = wind(t, (46, 60), 1.8, 1, 22)
    for q in ('45,61 41.6,70 43,78 39,87', '47,61 51,69 50,78 54,86'):
        c.part(c.lock(q, 4, tip=.8, root=.6), A, 2, [(c.lock(q, 1.2, tip=1, root=1), 3)], line=0)
    c.move = still
    for q in ('46,60 41,55.6 37,57 38,62! 42,63', '46,60 51,55.6 55,57 54,62! 50,63'):
        c.part(c.shape(q), A, 2, [(c.lock(q[5:q.index('!')], 1.2), 3)], line=0)
    c.part(c.shape('44,58 48,58 48,62.4 44,62.4'), A, 3, line=0)
    if P.get('cape'):
        c.move = wind(t, (46, 40), 1, .2, 24)
        m = c.shape('46,37 36,38 27,42 19,46.6! 25,50.4 29,55! 36,52.6 42,56 46,54.6! 50,56 56,52.6 63,55! 67,50.4 73,46.6! 65,42 56,38')
        c.part(m, R, lit - 1, [(c.lock('40,40 31,44 23,48', 2), lit), (c.lock('42,42 38,48 35,52', 1.6), 1), (c.lock('52,40 61,44 69,48', 1.8), lit), (c.lock('50,42 54,48 57,52', 1.6), 1), (c.lock('46,42 46,53', 1.2), 0)], line=0)
        hem(c, m, T, '14,43 24,44 32,49 46,51 60,49 68,44 78,43 78,60 14,60')
    # the hair down the back, then the head
    c.base = lambda x, y: (x + 7, y + 10 + low + b)
    if P['mane'] and not body:
        k = P['mane'] * (.82 if girl else .86)
        mane(c, P, t, [(grown(q, k, (46, 24)), w) for q, w in (('36,22 30.6,34 30,48 26,60 27,72', 13), ('56,22 61.4,34 62,48 66,60 64,70', 13), ('41,22 38,38 39,54 35,68 37,80', 13), ('51,22 54,38 53,54 57,68 54,79', 13), ('46,22 46.6,40 45.4,56 47,72 45,84', 13))], 2.2, (46, 26), .8)
    c.move = still
    h = sketch(c.w, c.h, 7, 10 + low + b)
    hat = HATS.get(who)
    if hat in (knot, horns, topknot, red_horns):
        hat(h, P)
    if who == 'hoa-ma':
        m = h.shape('46,2 42,4 39,-1! 37.6,4.6 31,3! 31,9 24.6,9.6! 27.6,15 22.4,18.6! 27,22 23,28! 28,30 26,37! 32,36 34,41! 46,39 58,41! 60,36 66,37! 64,30 69,28! 65,22 69.6,18.6! 64.4,15 67.4,9.6! 61,9 61,3! 54.4,4.6 53,-1! 50,4')
        h.put(m, P['hair'][2])
    nape(h, P)
    if hat in (phoenix, ice, wreath, diadem) or P.get('hat'):
        hat(h, P)
    if who == 'lam-diep':
        butterfly(h, 28, 6, ramp('#1c3a9a #3f7cf0 #8cc4ff #eef8ff')); butterfly(h, 57, 6, ramp('#1c3a9a #3f7cf0 #8cc4ff #eef8ff'), True)
        h.dots(41, 3, ['.aaaaaaaaa.', 'abbbcccbbba', '.aaaaaaaaa.'], {'a': SILVER[0], 'b': SILVER[2], 'c': hexa('#3f7cf0')})
    if body:
        body(h, P, t)
    if P.get('braids'):
        braids(h, P, t, 0, 0)
    c.stamp(h)
    return c


# ---- flying down the board: towards you ------------------------------------------------------------------------------------------------------
def down(who, t, top=None, hair=None):
    P = WHO[who]
    low, girl = min(P['low'], 8), P.get('lady')
    c = Canvas(88, 96)
    b = round(.6 * math.sin(TAU * t))
    s = (55 - low) / 55
    c.base = lambda x, y: (x - 2, 94 - (94 - y) * s)
    R, T, U, K, A, C, B = (P[k] for k in ('robe', 'trim', 'under', 'skirt', 'sash', 'collar', 'shoe'))
    lit = 4 if R[3][0] > 150 and R[2][0] > 170 and R[2][1] > 150 else 3
    B0 = c.base
    c.base = lambda x, y: (x - 2, y + low)
    if hair:
        hair(c, P, t)
    elif P['mane']:
        k = .94 if girl else 1
        for f in (pts, mirror):
            mane(c, P, t + (.2 if f is mirror else 0), [(grown(f(q), k, (46, 22)), w) for q, w in (('38,30 29,33 21,42 11,43', 9), ('36,14 24,14 16,21 6,20', 11), ('36,22 25,24 17,32 6,32', 11))], 2.2, (46, 22), .3)
    c.base = B0
    # the robe blown apart, its lining between
    for f in (mirror, pts):
        c.move = wind(t, (46, 58), 2, .5 if f is pts else 1.5, 34, side=.3)
        if not girl:
            m = c.shape(f('38,60! 46,62! 44,74 36,84 25,90! 24,84 17,83! 28,73'))
            c.part(m, U, 1, [(c.lock(f('42,64 36,76 26,86'), 2.4), 2)], line=0)
            m = c.shape(f('37,56.6! 43.6,59! 39,69 31,77.6 18,87! 15.4,81 7.6,78.4! 19,70 30,63'))
        else:
            m = c.shape(f('39,57! 46,57! 46,70 42,82 34,92! 28,89 20,90.4! 18,84.4 10,81! 23,74 33,66'))
        c.part(m, R, lit - 1, [(c.lock(f('38,60 27,70 13,79'), 2.4), lit), (c.lock(f('40,61 31,72 19,83'), 1.8), 1), (c.lock(f('41,63 35,72 26,80'), 1.3), lit if girl else 0)], line=0)
        hem(c, m, T, f('2,74 16,72 24,80 40,84 40,98 2,98'), 1 if f is pts else -1, -1)
        for x, y in ((22, 74), (28, 78)):
            motif(c, P, x if f is pts else 88 - x, y, m)
    c.move = still
    if girl:
        c.move = wind(t, (46, 60), 1, 1, 34)
        m = c.shape('42.6,58! 49.8,58! 53,70 60,87! 54,90.6 47,88.4 40,92 33,88! 39.4,72')
        c.part(m, K, 3, [(c.lock('45,62 42,76 37,90', 2), 4), (c.lock('46.6,62 46,76 44,90', 1.6), 2), (c.lock('48.4,62 51,76 56,89', 1.8), 2), (c.lock('47.4,64 48.6,78 50,88', 1.1), 1)], line=0)
        edge(c, m, 0, -2, K[2]); edge(c, m, 2, 0, T[1], '38,58 46,58 42,92 30,92'); edge(c, m, -2, 0, T[1], '47,58 56,58 64,92 52,92')
        c.move = still
        c.part(c.shape('41,89! 48,89! 49,94! 40,94!'), B, 2, [(c.lock('42,90.6 47,90.6', 1.2, tip=1, root=1), 3)], line=0)
    else:
        # one leg below, the other drawn up towards you
        c.part(c.shape('48.4,76! 54.4,76! 55,86 56,91 54.6,94.6! 48.4,94.6! 48,88'), B, 1, [(c.lock('50,80 50.4,90', 1.6), 2), (c.lock('49.6,92.6 54,92.6', 1.3, tip=1, root=1), 3)], line=0)
        c.move = wind(t, (46, 60), .8, 1, 30)
        m = c.shape('38,60! 53.6,60! 56,70 56.6,81! 50,83.6 44,81.6 38,83! 36,72')
        c.part(m, K, 1, [(c.lock('51,64 53,80', 2), 2), (c.lock('48,64 48,80', 1.6), 0)], line=0)
        c.move = still
        c.part(c.shape('36.4,75! 44.6,75! 44.6,81 45.6,86 43.6,90.6 40,91.6 36.4,90.6 34.6,86 36,81'), B, 2, [(c.shape('35,87.4! 45.4,87.4! 45.4,93! 35,93!'), 0), (c.lock('36.6,84.6 40,83.4 43.6,84.6', 1.8, tip=1, root=1), 3), (c.lock('37.6,77 37.6,82', 1.4), 3), (c.lock('43.4,77 43,82', 1.6), 1), (c.lock('36,87 40,88 44,87', 1, tip=1, root=1), 1)], line=0)
        m = c.shape('37,60! 47,60! 48.6,69 46.6,78 41,80 35,78 33.6,70')
        c.part(m, K, 2, [(c.shape('44,62 50,64 48,80 40,82 44,74'), 1), (c.lock('39,63 37,70 38,76', 2.4), 3), (c.lock('43,64 41.6,72 42,78', 1.2), 1)], line=0)
        edge(c, m, 0, -2, K[3])
    # the arm swept back
    c.move = wind(t, (46, 46), 1.6, .3, 30)
    hand(c, P, 'fist', 11, 57)
    f = pts
    m = c.shape('38,39.6 31,42 25,48 14,53! 15,60 20,68.6! 29,65 35,58 39,50')
    c.part(m, R, lit - 1, [(c.lock('34,43 27,49 18,56', 2.4), lit), (c.lock('38,48 31,56 22,65', 2.2), 1), (c.lock('36,46 28,54 19,61', 1.2), 1), (c.lock('33,53 28,60 23,65', 1.3), lit)], line=0)
    hem(c, m, T, '6,48 18,48 25,72 6,72', 2, -1)
    # the trunk
    c.move = lambda x, y: (x, y + b)
    m = c.shape('36,40 41.4,37.4! 50.6,37.4! 56,40 54.6,48 53,58! 39,58! 37,48')
    c.part(m, R, lit - 1, [(c.shape('50,38 57,38 56,58 48,58 50,49'), 1), (c.lock('38,42 41,51 43,57', 1.5), lit), (c.lock('38,47 40,54', 1.4), 1)], line=0)
    c.part(c.shape('42.4,36! 50.6,36! 49.6,43 46.6,48.6! 43,42'), C if not girl else K, 2, line=None if girl else 0)
    c.part(c.shape('44,35! 49,35! 48.6,39 46.6,42.4! 44.4,39.4'), P['skin'], 2, [(c.shape('43,34 50,34 49,38 44,38'), 1)], line=None)
    X = C if girl else T + T[-1:]
    c.part(c.shape('52,37! 49.6,37! 48,45 41.8,57! 45.4,57! 51,48'), X, 1 if girl else 0, [(c.lock('50.8,38 49,47 44,57', 1.1), 2 if girl else 1)], line=0)
    c.part(c.shape('39,37.6! 42,36.6! 45.8,45 52,54! 50.4,58! 46.4,57 41,47.4'), X, 2 if girl else 1, [(c.lock('40.6,38 44.4,46.6 50.6,56', 1.3), 3 if girl else 2)], line=0)
    c.move = still
    m = c.shape('38,56! 53.4,56! 53.8,63! 37.6,63!')
    c.part(m, A, 1, [(c.shape('37,56! 54,56! 54,58.4! 37,58.4!'), 2), (c.shape('50,56! 55,56! 55,64! 50,64!'), 0)], line=0)
    x, y = c.at(43, 56.4)
    c.dots(x, y, ['.aaa.', 'abbba', 'ab*ca', 'abcca', '.aaa.'], {'a': P['band'][1], 'b': P['band'][2], 'c': P['gem'][1], '*': P['gem'][2]})
    c.move = wind(t, (46, 62), 2.2, 1.0, 20)
    for q in ('48,62 55,69 58,77 65,82', '44,62 38,70 34,75 27,79'):
        c.part(c.lock(q, 3.4, tip=.8, root=.7), A, 2, [(c.lock(q, 1, tip=1, root=1), 3)], line=0)
    # the other arm bent before the breast, two fingers raised
    c.move = wind(t, (57, 50), .7, 1.2, 20)
    m = c.shape('54,39.6 60,42 64.6,48.6 66,56 62,63! 56,66.6 51.6,63! 52,56.6 53,49')
    c.part(m, R, lit - 1, [(c.lock('58,44 62,50 63,57', 2.2), lit), (c.lock('54.6,50 56,58 56,64', 1.8), 1), (c.lock('59,56 58.6,61 57.6,65', 1.4), lit)], line=0)
    hem(c, m, T, '49,59 68,56 68,72 48,72')
    c.move = still
    seal(c, P, 53.6, 57.6)
    if P.get('cape'):
        c.move = wind(t, (46, 40), 1.2, .2, 24)
        for f, k in ((pts, lit), (mirror, max(2, lit - 1))):
            m = c.shape(f('42,36.8! 37,36.8 29,38 21,37.4 15,38.6! 19,43 20.6,48.6! 28,47.4 35,50.6! 40,47 42.6,42!'))
            c.part(m, R, lit - 1, [(c.lock(f('39,39 29,41.6 19,41'), 2, tip=.4), k), (c.lock(f('40,42 32,46 24,46'), 1.8), 1)], line=0)
            hem(c, m, T, f('10,34 20,36 24,45 40,43 44,54 10,54'), 1 if f is pts else -1, -1)
    if top:
        top(c, P, t, b)
    else:
        crown(c, who, -2, 3 + low + b)
    if P.get('braids'):
        braids(c, P, t, -2, 3 + low + b)
    return c


def stand(who, t):
    return (lady if WHO[who].get('lady') else man)(who, t)
