# The heads from the side, for gliding: they look where they fly (to the right; the game turns them round). Coordinates as in kit.py:
# the forehead at x 54, the ear at 42, the chin at y 33.
from heads import *


def profile(c, P):
    """The face from the side."""
    S = P['skin']
    c.part(c.shape('41.6,29! 49.6,31! 50.6,40! 47,42 42.6,40!'), S, 1, line=None)
    R = [51, 52, 53, 54, 54, 54, 54, 54, 54, 54, 53, 53, 53, 53, 54, 55, 55, 54, 54, 54, 54, 54, 53, 53, 52, 50]  # the edge of the face, from y 9 down
    L = [40] * 18 + [40, 41, 42, 43, 44, 45, 46, 48]
    f = rows(c, 9, list(zip(L, R)))
    c.part(f, S, 3, line=None)
    c.put(f & ~shift(f, 0, -1), S[2])
    c.put(f & ~shift(f, 1, -1) & rows(c, 27, [(30, 50)] * 9), S[2])
    k = {'L': P.get('lash', INK), 'W': hexa('#fbf8fc'), 'g': hexa('#c3bccd'), 'i': hexa(P['eye'][0]), 'I': hexa(P['eye'][1]), 'w': hexa(P['eye'][2]), 'b': hexa(P['brow'][0]), 'n': S[1], 's': S[2], 'm': hexa(P['lips'][0]), 'M': hexa(P['lips'][1]), 'r': hexa(P.get('blush', '#f4b0a0'))}
    kind = P.get('look', 'stern')
    c.dots(47, 17, {
        'stern': ['bb.....', '.bbbb..', '...bbb.', '.......', '.LLLLL.', '..WiiL.', '..WIi..', '..gwI..', '...ss..'],
        'calm': ['.......', '.bbbbb.', 'b......', '.......', '.LLLLL.', '..WiiL.', '..WIi..', '..gwI..', '...ss..'],
        'lady': ['..bbb..', '.b...b.', '.......', 'L......', '.LLLLL.', '.LWiiL.', '..WIi..', '..gwI..', '...LL..'],
        'cold': ['..bbbb.', '.b.....', '.......', 'L......', '.LLLLL.', '..WiiL.', '..WIi..', '..gwI..', '...ss..'],
        'child': ['..bbb..', '.......', '.......', '..LLLL.', '.LWiiL.', '..WwiL.', '..WiI..', '..gII..', '.......']}[kind], k)
    c.dots(54, 26, ['n'], k)  # under the nose
    if P.get('blush'):
        c.dots(47, 27, ['rr'], k)
    c.dots(51, 28, {'lady': ['..mM', '.mMm'], 'cold': ['...m', '..mM'], 'child': ['....', 'm..m', '.mm.']}.get(kind, ['....', '.mmm']), k)
    return f


def ear_side(c, S, elf=False):
    k = {'b': S[3], 'c': S[2], 'd': S[1]}
    if elf:
        c.dots(33, 17, ['cb......', '.cbb....', '..cbbb..', '..dcbbbb', '...dccbb', '....dcdb', '.....dcb', '......dd'], k)
    else:
        c.dots(39, 21, ['.bb.', 'bccb', 'bdcb', 'bddb', '.cb.', '.b..'], k)


# The hair from the brow over the crown to the nape; down: how far the hair before the ear comes.
def cap(c, P, low=31, ear=False):
    H, S = P['hair'], P['skin']
    m = c.shape(f'52,10.6! 50,5.6 44.6,3.2 37.6,3.8 31.6,7.6 28.4,14 28,21.6 30,29 33.6,35 37.6,37.4! 41.6,34.6 ' + ('39.6,30 38,26 38.4,21.6 41,19.4! 43.4,21.6! 44.6,17.6' if ear else f'43.4,{low}! 45,27 45,21 45.6,16.6') + ' 48.6,12.6')
    c.put(shift(m, 1, 1) & (c.px[..., :3] == S[3]).all(-1), S[2])
    c.put(m, H[2])
    for s, w, k in [('51,9.6 43,11 37,16.6 33,26 32.6,32', 1.4, 1), ('49,6 40,7 33.6,12.6 30.6,21 31,28', 1.3, 1), ('49.6,11 44,14.6 40,20 36.6,28 36,35', 1.4, 1), ('46,4 38,5.6 32,11.6 29.6,18', 1.1, 1), ('46.6,14 43,19 41,25 39.6,33', 1.2, 1),
                    ('44,14.6 38.6,20.6 34.6,29', 1.3, 3), ('40,14 35,20 33.4,26', 1.1, 3)]:
        c.put(c.lock(s, w, tip=.4), H[k], m)
    ring(c, m, H, 43, 20, 15.6, 16.6, .6, .86, clip=rows(c, 0, [(0, c.w - 1)] * 21))
    c.put(m & ~inner(m) & rows(c, 11, [(40, 53)] * 24), H[1])
    return m


def strand(c, H, s, w, base=2):
    n = c.lock(s, w, tip=.08, root=.8)
    c.put(n, H[base]); c.put(n & ~shift(n, 0, -1), H[1]); c.put(n & ~shift(n, 0, 1) & inner(n), H[min(4, base + 1)])


def beads(c, line, a, b, end=None):
    """A string of pearls blown back."""
    p = curve(pts(line), False, 8)
    x0 = y0 = None
    n = 0
    for x, y in p:
        x, y = c.at(x, y)
        x, y = x - c.off[0], y - c.off[1]
        if x0 is None or abs(x - x0) + abs(y - y0) >= 2:
            c.dots(x, y, ['a' if n % 3 else 'b'], {'a': a, 'b': b})
            x0, y0, n = x, y, n + 1
    if end:
        c.dots(x0 - 1, y0 - 1, ['.r.', 'rRr', '.r.'], {'r': end[0], 'R': end[1]})


def s_kiem_thanh(c, P):
    cap(c, P, 34)
    for s, w in (('50.6,9.6 46,14 43.6,21 41,29 36,37', 4.4), ('51,9 49.6,13 47.4,17 44.4,20', 2.6), ('43,15 39,24 33,31 25,34', 3.6)):
        strand(c, P['hair'], s, w)
    c.dots(50, 11, ['.a.', 'abc', '.bb', '.b.'], {'a': hexa('#6a2ad8'), 'b': hexa('#9a5af8'), 'c': hexa('#ecd8ff')})


def s_phoenix(c, P):
    J, R = H('#0c5a4c #1fa088 #7ff0d0'), H('#7a0a18 #d81a2c #ff7a6a')
    for i, (x, y) in enumerate([(26, 6), (28.6, -.4), (34, -4.6), (41, -6.4), (47.6, -5), (53, -1)]):
        q = c.lock([(42 + (x - 42) * .4, 8.6), (42 + (x - 42) * .74, (8 + y) / 2), (x, y)], 6, tip=.25, root=.5, fat=.7)
        c.part(q, GOLD, 2, [(c.lock([(42 + (x - 42) * .5, 7.4), (x, y + 1)], 1.2, tip=.8), 3)], line=0)
        c.dots(round(x + (42 - x) * .16), round(y + 1.6), ['r', 'r'] if i % 2 else ['j', 'j'], {'r': R[1], 'j': J[1]})
    c.part(c.shape('27.6,14.6! 31,8.6 38,5.6 46,5.4 52,7 55.4,10! 54.6,13! 49,10 42,9.4 35,11.6 30,17!'), GOLD, 2, [(c.lock('29,13.6 36,8.4 45,6.6 54,10', 1.3, tip=1, root=1), 3), (c.lock('31,15 38,10 46,8.6 54,12', 1, tip=1, root=1), 1)], line=0)
    c.dots(50, 5, ['.aa.', 'arRa', 'arra', '.aa.'], {'a': GOLD[0], 'r': R[1], 'R': R[2]})
    for x, y in ((43, 7), (35, 9)):
        c.dots(x, y, ['jJ', 'jj'], {'j': J[1], 'J': J[2]})


def s_tan_nuong(c, P):
    cap(c, P, 35)
    strand(c, P['hair'], '45,17 43.6,25 41,33 35,41', 3.4)
    s_phoenix(c, P)
    c.move = lambda x, y: (x, y)
    beads(c, '39,13 37.6,20 33.6,26 27,30', GOLD[2], hexa('#fff6e8'), (hexa('#d81a2c'), hexa('#ff7a6a')))


def s_lam_diep(c, P):
    B = H('#1c3a9a #3f7cf0 #8cc4ff #eef8ff')
    c.base, b0 = (lambda x, y, f=c.base: f(x - 6, y + .6)), c.base
    o, c.off = c.off, (c.off[0] - 6, c.off[1] + 1)
    knot(c, P)
    c.base, c.off = b0, o
    cap(c, P, 36)
    strand(c, P['hair'], '45,17 43.6,25 41,34 35.6,43', 3.2)
    c.dots(36, 3, ['.aaaaaaa.', 'abbbcdcba', '.aaaaaaa.'], {'a': SILVER[0], 'b': SILVER[2], 'c': B[1], 'd': B[3]})
    for x, y in ((46, 14), (47, 13), (48, 13), (49, 12), (50, 12), (51, 11)):
        c.dots(x, y, ['s'], {'s': SILVER[2 if x % 2 else 1]})
    c.dots(51, 11, ['.b.', 'bdb', 'bcb', '.b.'], {'b': B[1], 'c': B[2], 'd': B[3]})
    beads(c, '39,15 37.6,21 33.6,27 28,30', SILVER[2], B[2], (B[1], B[2]))
    beads(c, '37,14 34.6,19 30,23', SILVER[2], B[2])
    butterfly(c, 34, 9, B, True)


def s_ice(c, P):
    B = H('#0e3a9a #2f86f4 #90e0ff #f4ffff')
    for x, y, w in ((33, 1.6, 3), (37, -2.8, 3.4), (42, -6.4, 4), (47, -3, 3.4), (51, 1.6, 3)):
        c.part(c.lock([(42 + (x - 42) * .8, 8), (x, y)], w, tip=.12, root=1, fat=.2), SILVER, 2, [(c.lock([(42 + (x - 42) * .8 - .6, 7), (x - .3, y + 1.6)], 1), 3)], line=0)
    c.part(c.shape('31,8.6! 36,5.4 42,4.4 47.6,5 52.6,7.6! 51.8,10.4! 47,8 42,7.6 36.6,8.6 32,11!'), SILVER, 2, [(c.lock('32,8.4 42,5.4 51.6,8', 1, tip=1, root=1), 3)], line=0)
    c.dots(45, 3, ['..b.', '.bcb', 'bcdc', '.bcb', '..b.'], {'b': B[1], 'c': B[2], 'd': B[3]})


def s_bang_diem(c, P):
    cap(c, P, 34)
    for s, w in (('49.6,10.6 46,15 44,22 41.6,31 36,39', 3.8), ('43,14 39,23 33,30 25,32', 3.4)):
        strand(c, P['hair'], s, w)
    s_ice(c, P)


def s_horn(c, G, s, w=4.6):
    c.part(c.lock(s, w, tip=.1, root=.9, fat=.2), G, 2, [(c.lock(beside(s, .8), 1.4), 3)], line=0)


def s_hoa_ma(c, P):
    h, S = P['hair'], P['skin']
    s_horn(c, GOLD, '49,7 51.6,3 51,-1.6 47.6,-5.6', 4)
    m = c.shape('52.6,11! 51.6,5! 47.4,6 46.6,-1! 42,2.6 37.6,-1.6! 36,3.6 29,1.6! 30,7 23,7.6! 26.6,12 20.4,15! 25.6,18.6 20.6,24! 27,25.6 24,32! 31,32 31,38! 36,35 39.6,38.6! 42.6,33 44,28 44.6,21.6 46,16.6 49,13')
    c.put(shift(m, 1, 1) & (c.px[..., :3] == S[3]).all(-1), S[2])
    c.put(m, h[2])
    for s, w, k in [('51,10 43,11 35,15.6 27,17', 1.6, 1), ('50,7.6 42,7 34,8.4 28,6', 1.5, 1), ('49,11.6 42,16 35,23 28,26', 1.6, 1), ('47,15 42,22 36,29 31,33', 1.5, 1), ('48,6 43,4 40,1.6', 1.3, 1), ('44,23 41,30 38,36', 1.3, 1),
                    ('50.6,8.8 42,9 34,12 27,11', 2, 3), ('49.6,10.8 42,13 34,19 26,21', 2, 3), ('47.6,13.6 42,19 36,26 29,30', 1.9, 3), ('49,5.4 44,3 43,.6', 1.4, 3), ('45,20 41,27 36.6,33', 1.5, 3), ('46,9 38,10.4 32,12', 1.2, 4), ('46,12.6 40,16 34,20', 1.2, 4), ('45,17.6 40,23.6', 1.1, 4)]:
        c.put(c.lock(s, w, tip=.3), h[k], m)
    c.put(m & ~inner(m) & rows(c, 12, [(40, 53)] * 22), h[1])
    s_horn(c, GOLD, '42.6,10 45.6,6 45.6,.6 42,-4.6', 5)
    strand(c, h, '52,10 51,13 48.4,16', 2.2)
    c.dots(51, 11, ['.o', 'oy', 'oy', 'oy', '.o'], {'o': hexa('#f0481a'), 'y': hexa('#ffd04a')})


def s_kiem_dong(c, P):
    h, S = P['hair'], P['skin']
    B = H('#1a5a9a #3aa4e8 #a8e4ff')
    kn = c.shape('39,-5.4 33.6,-3.6 31.6,.6 34,5 39,6 44,5 46.4,.8 44.4,-3.6')
    c.part(kn, h, 2, [(c.lock('34.6,3 34.6,-1 38,-3.6', 1.3), 1), (c.lock('39,4 41,0 44,-1.6', 1.4), 1), (c.lock('35.6,-1.6 39,-3.6 42.6,-2.6', 1.7), 3), (c.lock('37,-2.4 40,-3', 1.1), 4)], line=None)
    cap(c, P, ear=True)
    ear_side(c, S)
    c.part(c.shape('34,3! 44,3! 44.6,5.8! 33.4,5.8!'), B, 1, [(c.lock('34,3.8 44,3.8', 1, tip=1, root=1), 2)], line=0)
    for s in ('34,5 28,7 22,5.6 16,8', '34,5.6 29,10 23,10 18,13.6'):
        q = c.lock(s, 2.6, tip=.6)
        c.put(q, B[1]); c.put(q & ~shift(q, 0, 1), B[2])
    strand(c, h, '51,10.6 50.4,13.4 48.4,15.6', 1.8)


BLOOM = (['.bcb.', 'bcycb', 'cyyyb', 'bcycb', '.b.b.'], ['..aba..', '.bccba.', 'abcycba', 'bcyyycb', 'abcycba', '.bdbdb.', '..a.a..'])


def blooms(c, L):
    F, lf = H('#a02a6a #f068a8 #ffb4d4 #fff0f6'), H('#1e6a4a #46b070 #a8e8a0')
    k = {'a': F[0], 'b': F[1], 'c': F[2], 'd': F[1], 'y': hexa('#ffe27a')}
    for x, y, big in L:
        c.dots(x + 4, y + 3, ['.ab', 'abc', 'bb.'], {'a': lf[0], 'b': lf[1], 'c': lf[2]})
    for x, y, big in L:
        c.dots(x, y, BLOOM[big], k)


def s_tien_tu(c, P):
    cap(c, P, 32)
    strand(c, P['hair'], '51.6,9.6 49.6,14 46.6,19 43.6,22', 3.6)
    blooms(c, [(26, 13, 0), (28, 6, 1), (34, 1, 1), (41, -1, 0), (46, 0, 1), (51, 5, 0)])


def s_ma_ton(c, P):
    R = H('#5a0a12 #b01a22 #f04a3a #ffb09a')
    s_horn(c, R, '49,8 54,6 56.6,1.6 55,-4.6', 4.6)
    cap(c, P, 33)
    for s, w in (('50.6,9.6 46,14 43.6,21 41,29 36,36', 4), ('51,9 49.6,13 47,17', 2.4)):
        strand(c, P['hair'], s, w)
    ear_side(c, P['skin'], True)
    s_horn(c, R, '42,10 47.6,8 50,2.6 47.6,-5', 6)
    c.dots(51, 11, ['aa.', 'rra', 'wra', 'rra', 'aa.'], {'a': R[0], 'r': hexa('#f02a30'), 'w': hexa('#ffc0b0')})


def s_kiem_tien(c, P):
    cap(c, P, 34)
    for s, w in (('49.6,10.6 46,15 44,22 41.6,31 36,39', 3.8), ('43,14 39,25 33,31 25,33', 3.4)):
        strand(c, P['hair'], s, w)
    ear_side(c, P['skin'], True)
    c.part(c.shape('28.6,16! 34,11.6 42,9 49,8.6 54.6,11.6! 54,14.6! 48,12 42,12.4 35,14.6 30,18.6!'), GOLD, 2, [(c.lock('30,15.6 42,10.4 53.6,12', 1, tip=1, root=1), 3)], line=0)
    c.part(c.shape('48,-5! 50.6,-.6 51.6,2! 55,1! 54.6,6.6 52.6,11 50,12.6! 47,10 45,6 43.6,.6! 46.6,2!'), GOLD, 2, [(c.lock('48.4,-3 49.6,3', 1.3), 3), (c.lock('45,3 48,9', 1.1), 3)], line=0)
    c.dots(49, 4, ['.a.', 'aba', 'bcb', 'aba', '.a.'], {'a': hexa('#1c5ac0'), 'b': hexa('#4aa8ff'), 'c': hexa('#e0f8ff')})


SIDE = {'kiem-thanh': s_kiem_thanh, 'tan-nuong': s_tan_nuong, 'lam-diep': s_lam_diep, 'bang-diem': s_bang_diem, 'hoa-ma': s_hoa_ma, 'kiem-dong': s_kiem_dong, 'tien-tu': s_tien_tu, 'ma-ton': s_ma_ton, 'kiem-tien': s_kiem_tien}


def head_side(c, who):
    P = WHO[who]
    profile(c, P)
    SIDE[who](c, P)
