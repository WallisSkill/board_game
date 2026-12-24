# The heads of the nine pixel cultivators: colours, the way each wears the hair and what is on it.
from kit import *


def H(s):
    return ramp(s)


def kiem_thanh(c, P):
    curtain(c, P['hair'], P['skin'], 52, 47)
    for s, w, k in [('43.4,11 41,16 40.6,21.4', 1.8, 2), ('36,6 31,7.6 28.4,11.6', 1.7, 2)]:
        c.put(c.lock(s, w, tip=.3, level=.35), P['hair'][k])
    c.dots(44, 11, ['..a..', 'a.b.a', '.bcb.', '..b..', '..a..'], {'a': hexa('#6a2ad8'), 'b': hexa('#9a5af8'), 'c': hexa('#ecd8ff')})


def tan_nuong(c, P):
    drawn_back(c, P['hair'], P['skin'], 47, 45)
    c.dots(45, 13, ['.r.', 'ryr', '.r.'], {'r': hexa('#e0202e'), 'y': GOLD[2]})
    phoenix(c, P)


def phoenix(c, P):
    J, R = H('#0c5a4c #1fa088 #7ff0d0'), H('#7a0a18 #d81a2c #ff7a6a')
    # the phoenix crown: a fan of golden feathers over a band
    for i, (x, y) in enumerate([(27.6, 6.6), (32, 1), (38.4, -3.4), (46, -5.6), (53.6, -3.4), (60, 1), (64.4, 6.6)]):
        q = c.lock([(46 + (x - 46) * .35, 8.4), ((46 + x) / 2 + (x - 46) * .12, (8 + y) / 2), (x, y)], 6.2, tip=.25, root=.5, fat=.7)
        c.part(q, GOLD, 2, [(c.lock([(46 + (x - 46) * .45, 7.4), (x, y + 1)], 1.2, tip=.8), 3)], line=0)
        c.dots(round(x - .5 + (46 - x) * .16), round(y + 1.4), ['r', 'r'] if i % 2 else ['j', 'j'], {'r': R[1], 'j': J[1]})
    bd = c.shape('29,12.4! 34,8.6 40,6.6 46,6 52,6.6 58,8.6 63,12.4! 60.6,15! 55,11.6 50,10 46,9.6 42,10 37,11.6 31.4,15!')
    c.part(bd, GOLD, 2, [(c.lock('30,12.6 38,8.4 46,7.2 54,8.4 62,12.6', 1.3, tip=1, root=1), 3), (c.lock('32,14.2 39,10.8 46,9.4 53,10.8 60,14.2', 1, tip=1, root=1), 1)], line=0)
    c.dots(44, 4, ['.aaa.', 'arrRa', 'arRRa', 'arrra', '.aaa.'], {'a': GOLD[0], 'r': R[1], 'R': R[2]})
    for x in (37, 53):
        c.dots(x, 8, ['jJ', 'jj'], {'j': J[1], 'J': J[2]})
    # strings of pearls at the temples
    for x, n in ((31, 9), (60, 9)):
        for i in range(n):
            c.dots(x, 14 + i * 2, ['a' if i % 3 else 'b', '.'], {'a': GOLD[2], 'b': hexa('#fff6e8')})
        c.dots(x - 1, 32, ['.r.', 'rRr', '.r.'], {'r': R[1], 'R': R[2]})


def butterfly(c, x, y, B, flip=False):
    k = {'a': B[0], 'b': B[1], 'c': B[2], 'd': B[3]}
    r = ['ab...a.', 'bccaab.', 'bcdcabb', '.bccdcb', '..bacb.', '.bcab..', '.ab....']
    c.dots(x, y, [s[::-1] for s in r] if flip else r, k)


def knot(c, P):
    # the knot on the crown of the head
    kn = c.shape('46,-6.6 41.6,-4.8 39,-0.4 41.2,4.6 46,5.6 50.8,4.6 53,-0.4 50.4,-4.8')
    c.part(kn, P['hair'], 2, [(c.lock('42,3 42.6,-1.4 46,-3.6', 1.3), 1), (c.lock('46,4 47,0 50,-2.4', 1.3), 1), (c.lock('43.6,-2.6 46.6,-3.6 49,-2.4', 1.5), 3), (c.lock('44.6,-2.6 47,-3', 1), 4)], line=None)


def lam_diep(c, P):
    B = H('#1c3a9a #3f7cf0 #8cc4ff #eef8ff')
    knot(c, P)
    drawn_back(c, P['hair'], P['skin'], 48, 47)
    c.dots(41, 3, ['.aaaaaaaaa.', 'abbbcdcbbba', '.aaaaaaaaa.'], {'a': SILVER[0], 'b': SILVER[2], 'c': B[1], 'd': B[3]})
    # a thin chain on the forehead with a drop
    for x, y in ((38, 15), (39, 14), (40, 13), (41, 12), (42, 12), (43, 13), (44, 13), (46, 13), (47, 13), (48, 13), (49, 13), (50, 12), (51, 12), (52, 13), (53, 14)):
        c.dots(x, y, ['s'], {'s': SILVER[2 if x % 2 else 1]})
    c.dots(44, 12, ['.b.', 'bdb', 'bcb', '.b.'], {'b': B[1], 'c': B[2], 'd': B[3]})
    butterfly(c, 28, 6, B)
    butterfly(c, 57, 6, B, True)
    for x, n in ((30, 8), (32, 6), (60, 8)):
        for i in range(n):
            c.dots(x, 14 + i * 2, ['a' if i % 2 else 'b'], {'a': SILVER[2], 'b': B[2]})
        c.dots(x, 14 + n * 2, ['b', 'b'], {'b': B[1]})


def bang_diem(c, P):
    B = H('#0e3a9a #2f86f4 #90e0ff #f4ffff')
    kn = c.shape('46,-4 41.6,-2.4 40,1 42,5 46,6 50,5 52,1 50.4,-2.4')
    c.part(kn, P['hair'], 2, [(c.lock('42.6,3 43,-1 46,-2.6', 1.2), 1), (c.lock('46.6,4 48,0 50,-1', 1.2), 1)], line=None)
    drawn_back(c, P['hair'], P['skin'], 50, 47, line=1.4)
    for s, w in (('36.4,11 32.6,19 33.6,29 31.4,39 32,46', 2.6), ('57,13 59.4,22 58.4,32 59.6,41', 2.2)):
        n = c.lock(s, w, tip=.1)
        c.put(n, P['hair'][3]); c.put(n & ~shift(n, 1, 0), P['hair'][1])
    ice(c, P)


def ice(c, P):
    B = H('#0e3a9a #2f86f4 #90e0ff #f4ffff')
    # the crown of ice
    for x, y, w in ((37.4, 1.6, 3), (41.6, -2.8, 3.4), (46, -6.4, 4), (50.4, -2.8, 3.4), (54.6, 1.6, 3)):
        c.part(c.lock([(46 + (x - 46) * .8, 8), (x, y)], w, tip=.12, root=1, fat=.2), SILVER, 2, [(c.lock([(46 + (x - 46) * .8 - .6, 7), (x - .3, y + 1.6)], 1), 3)], line=0)
    c.part(c.shape('36,6.6! 41,5 46,4.4 51,5 56,6.6! 55.4,9.4! 50.6,8 46,7.6 41.4,8 36.6,9.4!'), SILVER, 2, [(c.lock('37,7 46,5.4 55,7', 1, tip=1, root=1), 3)], line=0)
    c.dots(44, 2, ['..b..', '.bcb.', 'bcdcb', '.bcb.', '..b..'], {'b': B[1], 'c': B[2], 'd': B[3]})


def horns(c, P):
    # horns of gold from under the hair
    for s in ('37,8 32.6,5 30.6,0.6 32.4,-5', '55,8 59.4,5 61.4,0.6 59.6,-5'):
        q = c.lock(s, 4.6, tip=.1, root=.9, fat=.2)
        c.part(q, GOLD, 2, [(c.lock(s, 1.3), 3)], line=0)


def hoa_ma(c, P):
    h, S = P['hair'], P['skin']
    horns(c, P)
    # swept up and back like a flame
    m = c.shape('47,12! 44,14.6 40.4,17 38.6,21.6 37.6,28 38,33 35,42! 33,38 29,43! 29.4,36 25,37.6! 27,30 22.4,29! 26,23 22,20.4! 27,16 24.6,11.4! 31,9.6 31,4! 37,5 39,-0.6! 43.4,2.6 47.6,-2.4! 50,2.4 55.6,0.4! 56,5.4 61.6,6! 59.6,11 63.6,14.6! 60.4,18 63.4,24! 59.6,25.6 61.4,32! 57.6,32 57,38! 55,31 55.2,25 54.4,20 52,16')
    shade_brow(c, m, S)
    c.put(m, h[2])
    for s, w, k in [('46,11 38,13.6 33.6,20 31.6,30 30,40', 1.6, 1), ('45,8 36,9.6 30,15.6 26,22', 1.6, 1), ('45,12.4 39.6,16.6 36,23 35.4,34', 1.4, 1), ('46,6 40,4 38.6,1', 1.4, 1), ('30,20 27,27 26.4,34', 1.3, 1),
                    ('48,10 53,8.6 58,8', 1.5, 1), ('48.6,12 54.6,14 60,19 61,23', 1.4, 1), ('50,13.6 55,18 57.6,25 58,33', 1.4, 1), ('48,8 48.6,4 48,0', 1.3, 1),
                    ('42.6,11 35.6,14 31.4,21 29.6,31', 2, 3), ('44,6.4 38,6.6 33,8.4', 1.8, 3), ('44,3.6 41,3 40,1.4', 1.2, 3), ('49.4,7 53.4,4.6 55,2.6', 1.5, 3), ('51,11 57,13.6 61.4,14.6', 1.7, 3), ('53,15.6 57.4,20 59.4,28', 1.6, 3), ('38.6,18.6 36.6,26 35.6,35', 1.3, 3),
                    ('40,13 35,17 32.6,22', 1.2, 4), ('42,7.4 37,8', 1.1, 4), ('53,12.6 57,14.4', 1.1, 4), ('55.6,18.6 58,23', 1, 4), ('50.6,6 53,4.8', 1, 4)]:
        c.put(c.lock(s, w, tip=.3), h[k], m)
    c.put(m & ~inner(m) & rows(c, 11, [(37, 55)] * 24), h[1])
    # one lock over the brow
    for s, w in (('47.6,11 49.6,14 49.4,18 47.4,22.4', 2.2), ('44.4,12 41.4,15 40.4,19.4', 2)):
        n = c.lock(s, w, tip=.1)
        c.put(shift(n, 1, 0) & (c.px[..., :3] == S[3]).all(-1), S[2])
        c.put(n, h[2]); c.put(n & ~shift(n, 1, 0), h[3])
    c.dots(43, 13, ['..o..', '.oy..', '.oyo.', '.oyo.', '..o..'], {'o': hexa('#f0481a'), 'y': hexa('#ffd04a')})


def topknot(c, P):
    h = P['hair']
    kn = c.shape('46,-6.4 40.8,-4.6 38.4,0.2 41,5 46,6 51,5 53.6,0.2 51.2,-4.6')
    c.part(kn, h, 2, [(c.lock('41.6,3 41.6,-1 45,-4', 1.3), 1), (c.lock('46,4 48,0 51,-2', 1.4), 1), (c.lock('42.6,-2 46,-4 49.6,-3', 1.7), 3), (c.lock('44,-2.8 47,-3.4', 1.1), 4)], line=None)


def kiem_dong(c, P):
    h, S = P['hair'], P['skin']
    topknot(c, P)
    m = c.shape('46,3.4 38.4,4.2 32.6,8.4 30,14.6 29.6,21 32,26! 35.4,25! 37,20.6 38,16 41,12.6 46,11.4 51,12.6 54,16 55,20.6 56.6,25! 59,24! 59.8,19 58.6,12.6 54,6 50,3.8')
    shade_brow(c, m, S)
    c.put(m, h[2])
    for s, w, k in [('44.6,11.4 39.6,13 36,18 34.4,24', 1.2, 1), ('43,4.4 36,8.4 32,16 32,23', 1.2, 1), ('48,11.4 53,14 56,20', 1.2, 1), ('49,4.8 55,9.4 58,17', 1.1, 1)]:
        c.put(c.lock(s, w, tip=.4), h[k], m)
    ring(c, m, h, lo=.6, hi=.82, clip=rows(c, 0, [(0, c.w - 1)] * 20))
    c.put(m & ~inner(m) & rows(c, 10, [(37, 55)] * 14), h[1])
    ear(c, S)
    B = H('#1a5a9a #3aa4e8 #a8e4ff')
    c.part(c.shape('41,2.6! 51,2.6! 51.6,5.4! 40.4,5.4!'), B, 1, [(c.lock('41,3.4 51,3.4', 1, tip=1, root=1), 2)], line=0)
    # the ends of its ribbon and a little hair astray
    c.put(c.lock('42,12 41,14.6 42.4,17', 1.5, tip=.3), h[2])


def wreath(c, P):
    F = H('#a02a6a #f068a8 #ffb4d4 #fff0f6')
    # a wreath of blossoms
    lf = H('#1e6a4a #46b070 #a8e8a0')
    for x, y in ((29, 13), (34, 5), (45, 0), (55, 3), (61, 12)):
        c.dots(x, y, ['.ab', 'abc', 'bb.'], {'a': lf[0], 'b': lf[1], 'c': lf[2]})
    big = ['..aba..', '.bccba.', 'abcycba', 'bcyyycb', 'abcycba', '.bdbdb.', '..a.a..']
    sm = ['.bcb.', 'bcycb', 'cyyyb', 'bcycb', '.b.b.']
    k = {'a': F[0], 'b': F[1], 'c': F[2], 'd': F[1], 'y': hexa('#ffe27a')}
    for x, y, r in ((26, 14, sm), (59, 13, sm), (28, 7, big), (56, 6, big), (41, -1, sm), (50, 0, sm), (34, 1, big)):
        c.dots(x, y, r, k)


def tien_tu(c, P):
    h, S = P['hair'], P['skin']
    drawn_back(c, h, S, 38, 36, line=1)
    # bangs to both sides
    for s, w in (('46.6,9 42,11.6 39.6,16 38.4,21', 3.6), ('46,9 50,11.6 53,16 54,21', 3.4)):
        n = c.lock(s, w, tip=.1)
        c.put(shift(n, 0, 1) & (c.px[..., :3] == S[3]).all(-1), S[2])
        c.put(n, h[2]); c.put(n & ~shift(n, 0, -1), h[1])
    wreath(c, P)


def red_horns(c, P):
    R = H('#5a0a12 #b01a22 #f04a3a #ffb09a')
    for s in ('37.4,9 30,8 26,2.6 27,-5.6', '54.6,9 62,8 66,2.6 65,-5.6'):
        q = c.lock(s, 6, tip=.08, root=.95, fat=.2)
        c.part(q, R, 1, [(c.lock(beside(s, 1.2), 1.6), 2), (c.lock(beside(s, 1.4)[4:9], 1), 3)], line=0)
        c.put(q & c.shape('33.4,3! 38,5! 38,12! 31,12!'), R[0]) if s[0] == '3' else c.put(q & c.shape('58.6,3! 54,5! 54,12! 61,12!'), R[0])


def ma_ton(c, P):
    h, S = P['hair'], P['skin']
    R = H('#5a0a12 #b01a22 #f04a3a #ffb09a')
    ear(c, S, elf=True)
    curtain(c, h, S, 44, 41)
    red_horns(c, P)
    c.dots(43, 11, ['.aaa.', 'arrra', 'arwra', 'arrra', '.aaa.'], {'a': R[0], 'r': hexa('#f02a30'), 'w': hexa('#ffc0b0')})


def diadem(c, P):
    # a diadem that rises to a flame
    c.part(c.shape('30.6,13.6! 37,9.6 43,8.6! 46,9.4 49,8.6! 55,9.6 60.4,13.6! 59.6,16! 54,12.4 49,11.8! 46,14.6! 43,11.8! 38,12.4 31.4,16!'), GOLD, 2, [(c.lock('32,13.4 39,10 46,10.6 53,10 59.6,13.4', 1, tip=1, root=1), 3)], line=0)
    c.part(c.shape('46,-5! 48.6,-0.6 50,2! 54.4,0! 53.4,6 50,10 46,12.4! 42,10 38.6,6 37.6,0! 42,2! 43.4,-0.6'), GOLD, 2, [(c.lock('46,-3 46,3', 1.3), 3), (c.lock('39.4,3 43.6,9', 1.1), 3), (c.lock('52.6,3 48.4,9', 1.1), 1)], line=0)
    c.dots(45, 4, ['.a.', 'aba', 'bcb', 'aba', '.a.'], {'a': hexa('#1c5ac0'), 'b': hexa('#4aa8ff'), 'c': hexa('#e0f8ff')})


def kiem_tien(c, P):
    h, S = P['hair'], P['skin']
    drawn_back(c, h, S, 50, 48)
    for s, w in (('35.6,12 32,20 32.6,30 30,40 31.4,49', 3), ('57.4,13 60,22 59,32 60.6,43', 2.6)):
        n = c.lock(s, w, tip=.1)
        c.put(n, h[3]); c.put(n & ~shift(n, 1, 0), h[1])
    ear(c, S, elf=True, near=6)
    diadem(c, P)


WHO = {
    'kiem-thanh': dict(head=kiem_thanh, skin=PALE, ink=hexa('#17121f'), hair=H('#4a4070 #8c82b6 #cdc6e4 #ebe6f8 #ffffff #ffffff'), look='stern', eye=('#1f3aa8', '#4f94ff', '#c8f0ff'), brow=('#3a3454', '#6a6290'), lips=('#b0706e', '#c98a86')),
    'tan-nuong': dict(head=tan_nuong, skin=PALE, ink=hexa('#1c0c12'), hair=BLACK, look='lady', eye=('#3a1210', '#8e4a26', '#ffb868'), brow=('#2c1c24', '#4a3038'), lips=('#c01830', '#e84050'), blush='#f8b4a8'),
    'lam-diep': dict(head=lam_diep, skin=PALE, ink=hexa('#101424'), hair=BLACK, look='lady', eye=('#2a2440', '#6a5a86', '#d8c8f0'), brow=('#2a2430', '#4a4450'), lips=('#c83a54', '#f07488'), blush='#f8bab4'),
    'bang-diem': dict(head=bang_diem, skin=PALE, ink=hexa('#101a30'), hair=H('#33487a #7c96c6 #c4d6ee #e6effa #ffffff #ffffff'), look='stern', eye=('#0e3ab0', '#28a0ff', '#c0fcff'), brow=('#2a3450', '#56688e'), lips=('#a87078', '#c08c90')),
    'hoa-ma': dict(head=hoa_ma, ink=hexa('#1c0a08'), hair=H('#4a0610 #86101a #c41a20 #ee4430 #ff8a5a #ffc09a'), look='stern', eye=('#7a0a10', '#f03028', '#ffc070'), brow=('#3a0c0c', '#5e1614'), lips=('#a84a40', '#c0645a')),
    'kiem-dong': dict(head=kiem_dong, back='45,4 38,4.6 32,8.4 29,14.6 29,21 31,26.6 36,30! 47,30 54,28 57.6,20 55,11 50.6,5.4', ink=hexa('#141420'), hair=H('#120e12 #221c22 #383036 #564c54 #847882 #b0a4ae'), look='child', eye=('#241410', '#5c3a26', '#ffffff'), brow=('#2a1e20', '#4a383a'), lips=('#a8503e', '#c87058'), blush='#f8a890'),
    'tien-tu': dict(head=tien_tu, skin=PALE, ink=hexa('#1c1020'), hair=BLACK, look='child', eye=('#3a1c28', '#8a4a5a', '#ffffff'), brow=('#322630', '#50404a'), lips=('#c84060', '#f08098'), blush='#ffa4b4'),
    'ma-ton': dict(head=ma_ton, ink=hexa('#140a10'), hair=H('#08070c #14121a #24222e #3e3a4c #64607c #9490b4'), look='stern', eye=('#5a0c10', '#e03a24', '#ffd070'), brow=('#140e14', '#2c2028'), lips=('#90443e', '#aa5a50'), mouth=['', 'm...m', '.mmm.']),
    'kiem-tien': dict(head=kiem_tien, ink=hexa('#1c1820'), hair=H('#565468 #9896aa #cfced8 #ecebf2 #ffffff #ffffff'), look='calm', eye=('#3a2410', '#b07a24', '#ffe8a0'), brow=('#6a687a', '#8a889a'), lips=('#a8685c', '#c08478')),
}
for p in WHO.values():
    p.setdefault('skin', SKIN)


def head(c, who):
    P = WHO[who]
    c.part(c.shape(P.get('back', BACK)), P['hair'], 1, line=None)
    face(c, P)
    P['head'](c, P)
