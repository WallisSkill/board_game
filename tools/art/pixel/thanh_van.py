# Thanh Vân: a white coat over the shoulders with a dark lining, broad sash and skirt of deep teal, brown hair tied low behind.
import bodies
from kit import *

INK = hexa('#1b1216')
SKIN = ramp('#8a4a40 #cf8a76 #efb898 #fcdcc0 #fff2e4')
HAIR = ramp('#24130f #40241a #6a4029 #8e5c3a #b98255 #e2b482')
WHITE = ramp('#4c5474 #8b95b6 #bfc9de #e6ecf6 #ffffff')
TEAL = ramp('#0b2a38 #13495a #1f6e7c #35979c #74cfc6')
DARK = ramp('#12121c #1e212e #2f3446 #4a5268 #7a839c')
BLUE = ramp('#1a3478 #2f62c8 #6aa4f4 #c4e2ff')
GOLD = ramp('#7a4a16 #bf8628 #f0c25a #fff2b4')
JADE = ramp('#136a60 #2fb89c #90f2d6 #f0fffa')


def hand_up(c, x, y):
    """Two fingers raised, the others closed: the lowest pixel of the fist is at y."""
    k = {'a': SKIN[4], 'b': SKIN[3], 'c': SKIN[2], 'd': SKIN[1], 'e': SKIN[0]}
    c.dots(x, y - 11, ['..bc...', '..bc...', '..bcd..', '..bcd..', '..bcd..', '..bcdb.', '.abcdbd', 'bbbceed', 'bcbbbcd', '.dbcccd', '..dcdd.', '...ee..'], k)


def head(c):
    """Turned a little to the right."""
    # the hair behind the face
    c.part(c.shape('45,4 38,4.6 32,8.4 28.8,14.6 28,22 28.6,28 31,34! 38,37 47,35 54,30 56.6,20 55,11 50.6,5.4'), HAIR, 1, line=None)
    # neck and face: row by row, so that both cheeks run down to the middle of the chin alike
    c.part(c.shape('43.6,31! 50,31! 50,39! 47,41.4 43.6,39!'), SKIN, 1, line=None)
    face = np.zeros((c.h, c.w), bool)
    for y, (a, b) in enumerate([(38, 54)] * 13 + [(39, 54), (39, 54), (40, 53), (41, 52), (42, 51), (44, 50), (45, 49)], 14):
        face[y, a:b + 1] = True
    c.part(face, SKIN, 3, line=None)
    c.put(face & ~shift(face, 1, 0) & c.shape('30,18! 44,18! 44,40! 30,40!'), SKIN[2])
    c.put(face & ~shift(face, 0, -1), SKIN[2])
    c.dots(37, 21, ['b', 'b', 'c', 'c'], {'b': SKIN[2], 'c': SKIN[1]})
    k = {'L': INK, 'W': hexa('#f7f4f8'), 'g': hexa('#c3bccd'), 'i': hexa('#4a1c10'), 'I': hexa('#c8762c'), 'b': HAIR[0], 'B': HAIR[1], 'n': SKIN[1], 'm': hexa('#9a5048'), 's': SKIN[2]}
    c.dots(38, 18, ['bb.....', '.bbbb..', '...bbb.', '.......', 'LLLLL..', '.LiiiL.', '.WiIiL.', '.gIIi..', '..sss..'], k)
    c.dots(49, 18, ['...bb', '.bbb.', 'bbb..', '.....', '.LLLL', 'Liii.', 'LiIiW', '.IIi.', '.ss..'], k)
    c.dots(47, 27, ['.n', 'n.'], k)
    c.dots(46, 31, ['mmm'], k)

    # the hair in front: one mass that ends in blades, the longest falling between the eyes
    front = c.shape('45,3.6 38,4.4 32.6,8.6 29.6,15 29.4,23 30.6,31 34,40.6! 36.2,34 36.6,28 37.4,22 38.4,16.6! 39.8,20.6! 42.6,16.8 45,13.4! 46.6,16.6 47,20 46.2,24! 48.6,19.6 49.4,14.2! 51,15.6 52.8,18! 53.4,15.4! 54.8,21 54.8,27 53.8,33! 55,32 55.4,38.4! 58,30 58.4,23! 59,18 56.6,10.6 51,5')
    c.put(shift(front, 0, 1) & c.shape('38,14 54,14 54,30 38,30') & (c.px[..., :3] == SKIN[3]).all(-1), SKIN[2])
    c.part(front, HAIR, 2, [
        (c.shape('29,18 31.6,17 32.6,26 34.6,34 34,41 30,33'), 1), (c.lock('46,5 45.4,10 43.4,16', 1.7, root=.8), 1), (c.lock('44,8 40,13 38.6,19', 1.3), 1), (c.lock('41,7 35.6,13 34.4,22 35.4,34', 1.4), 1),
        (c.lock('47,6 49.6,11 51.8,18', 1.3), 1), (c.shape('56,13 59.4,19 58,30 55.4,39 55,29'), 1), (c.lock('46,14 48,17 47.6,20 46.4,23.4', 1.1), 1), (c.lock('43,13 41.6,16.6 40,20', 1.2), 1),
        (c.lock('36,6.4 39.6,4.8 44,4.4', 1.3), 3),
        # the light lies across it in a band
        (c.shape('32.4,13 34.6,11.2 35.6,12 34.4,16.6 33,20 32,17.6'), 3), (c.shape('36.8,11 39.6,8.8 41,9.6 39,13.6 37.6,17.4 36.4,15'), 3), (c.shape('42.2,9 44,8 44.6,9.6 43.6,13 42,16 41.4,13'), 3), (c.shape('46.8,8.4 48.6,8.8 50.2,12 50.8,15.6 48.6,13'), 3), (c.shape('51.6,10 53.4,11.4 55,15 55,19.6 53.4,15.6'), 3),
        (c.lock('34.8,12 33.4,15 33,17.4', 1.3), 4), (c.lock('39.6,9.8 38,12.6 37.4,14.8', 1.3), 4), (c.lock('43.8,9 42.8,12', 1.1), 4), (c.lock('48,9.6 49.6,12.6', 1.1), 4), (c.lock('53,12 54.4,15.6', 1.1), 4)], line=None)
    c.put(front & ~inner(front) & c.shape('35,16 54,14.6 54.6,32 36,36'), HAIR[1])
    # drawn back over the ear to the ribbon
    for s, w, k2 in [('34,24 31.6,28 30.4,32', 1.2, 3), ('33.4,8.8 30.8,13 29.8,17', 1.2, 3)]:
        c.put(c.lock(s, w), HAIR[k2])
    # loose hairs that the wind has caught
    c.put(c.lock('34,7.4 30,7.6 27.4,10', 1.7, tip=.3, level=.35), HAIR[2])
    c.put(c.lock('30,18 27,21 26.4,25', 1.7, tip=.3, level=.35), HAIR[1])


def tail(c, line, w):
    """One short bunch of hair that winds like an S and runs to a point."""
    m = c.lock(line, w, tip=.06, root=.55, fat=.4, level=.42)
    c.put(m, HAIR[2])
    c.put(m & ~shift(m, 0, -2), HAIR[1])
    for d, wide, k, a, b in ((.32, 1.6, 1, 0, 1), (-.02, 1.1, 1, .1, .95), (-.24, 1.7, 3, .05, .9), (.16, 1.5, 3, .1, .85), (-.26, 1.1, 4, .2, .5), (.14, 1.1, 4, .45, .7)):
        q = beside(line, d * w)
        c.put(c.lock(q[int(a * len(q)):max(3, int(b * len(q)))], wide), HAIR[k], m)


def stand(t=0.0, W=88, H=96):
    c = Canvas(W, H)
    b = round(0.6 * math.sin(TAU * t))  # the breath, by whole pixels
    up = lambda x, y: (x, y + b)

    # ---- the tail of hair, blown to the left
    c.move = wind(t, (31, 34), 1.9, 0, 26)
    tail(c, '32,35 28,34.6 24.4,37 22.6,41 22.4,45.4 20.4,49.6 16.4,52 11.6,51', 8.6)

    # ---- the far half of the coat: its lining
    c.move = wind(t, (46, 44), 1.1, 0.8, 40)
    lin = c.shape('36,44! 57,42! 60,54 62,68 65,79! 60,82.6 54,81! 30,80! 33,64')
    c.part(lin, DARK, 1, [(c.lock('57,56 59,68 62,81', 2.6), 2), (c.lock('55,60 56,72 57,81', 2), 0)], line=0)
    c.put(lin & ~shift(lin, -2, 0) & inner(lin) & c.shape('54,40 70,40 70,90 56,90'), GOLD[1])

    # ---- the legs
    c.move = still
    c.part(c.shape('49,80! 55,80! 55,87 57,89.6 60,91.4 60,93.4! 49.4,93.4!'), DARK, 1, [(c.lock('51,82 51.6,91', 1.6), 2), (c.lock('53,91 59,92.4', 1.3), 3)], line=0)
    c.part(c.shape('36.4,80! 42.6,80! 42.8,88 44.6,91 47.4,92.8 47.4,94.6! 36,94.6! 36,89'), DARK, 2, [(c.shape('40.6,80 43,80 43,90 45,94 40.6,94'), 1), (c.lock('39.6,92.4 46,93.4', 1.3), 3)], line=0)

    # ---- the skirt, pleated
    c.move = wind(t, (45, 60), 0.8, 1.4, 32)
    sk = c.shape('38,60! 52.4,60! 55.4,71 59.4,85! 55,88 50.4,86.6! 45,89.4 40,87.6! 35.6,89.6 30,86.4! 33.4,74')
    c.part(sk, TEAL, 2, [(c.shape('48,60 53,60 61,87 51,89 49,74'), 1), (c.lock('41,61 38.6,74 35,89', 2.6), 1), (c.lock('45.6,62 45,75 43,89', 2.2), 1), (c.lock('39.4,62 36.6,74 32.6,87', 1.7), 3), (c.lock('43.6,62 42.4,74 39.6,88', 1.7), 3), (c.lock('48.6,62 49.8,74 49,87', 1.7), 3), (c.lock('51.4,63 54,74 57,86', 1.5), 2), (c.lock('50.4,63 52.4,76 53.6,88', 1.2), 0), (c.lock('42.2,64 40,76 37.4,89', 1.2), 0), (c.lock('47,66 47.2,78 46.4,89', 1), 0)], line=0)
    c.put(sk & ~shift(sk, 0, -2) & inner(sk), TEAL[4])

    # ---- the trunk: white, over a dark collar, crossed by two bands of teal
    c.move = up
    tr = c.shape('35.6,40 41,37.4! 50,37.4! 55.4,40.4 55,48 52.6,58! 38,58! 36.4,49')
    c.part(tr, WHITE, 3, [(c.shape('49,38 57,38 56,59 47,59 50,49'), 2), (c.lock('37.6,46 40,53 41,58', 1.8), 2), (c.lock('54,46 52.6,52 51,58', 1.4), 1)], line=0)
    c.part(c.shape('41.4,36! 50.4,36! 50.6,41 47,47! 42.6,42'), DARK, 2, [(c.shape('46,36 51,36 50.6,42 47,47'), 1)], line=0)
    c.part(c.shape('44,35! 48.6,35! 48.4,39 46.8,41.8! 44.6,39.4'), SKIN, 2, [(c.shape('43,34 50,34 49,38 44,38'), 1)], line=None)
    c.part(c.shape('51.6,37! 49,37! 47.6,45 41.4,57.6! 45,57.6! 50.4,48'), TEAL, 1, [(c.lock('50.4,38 48.6,47 44,57', 1.1), 2)], line=0)
    c.part(c.shape('39,37.6! 41.8,36.6! 45.6,45 51.6,54.6! 49.6,58! 46,57 41,47.4'), TEAL, 2, [(c.lock('40.6,38 44.4,46.6 50,56', 1.3), 3)], line=0)
    c.dots(45, 43 + b, ['.b.', 'bcb', 'aba', '.a.'], {'a': BLUE[1], 'b': BLUE[2], 'c': BLUE[3]})

    # ---- the broad sash, its buckle, its ends and the jade
    c.move = still
    sa = c.shape('37.4,56.6! 53,56.6! 53,63.6! 37.2,63.6!')
    c.part(sa, TEAL, 1, [(c.shape('37,57! 47,57! 47,59! 37,59!'), 3), (c.shape('37,60.4! 49,60.4! 49,61.6! 37,61.6!'), 2), (c.shape('50,57! 54,57! 54,64! 50,64!'), 0)], line=0)
    c.dots(43, 57, ['.aaa.', 'abbba', 'ab*ca', 'abcca', 'accca', '.aaa.'], {'a': GOLD[1], 'b': GOLD[2], 'c': JADE[1], '*': JADE[3]})
    c.move = wind(t, (41, 63), 1.3, 1.0, 18)
    c.part(c.lock('46.6,63 47.4,69 46.8,76', 3.4, tip=.8, root=.8), TEAL, 2, [(c.lock('46.6,64 47,75', 1, tip=1, root=1), 4)], line=0)
    c.put(c.lock('40.6,63 40.4,67', 1.3, tip=1, root=1), GOLD[2])
    c.part(c.shape('38,69 40.4,66.4 42.8,69 40.4,71.6'), JADE, 1, [(c.shape('39,68 41,67.6 40,70'), 3)], line=0)
    c.part(c.lock('40.4,71 40,75 39.4,80', 2.8, tip=.8, root=.5), GOLD, 2, [(c.lock('41,73 40.4,79', 1), 1)], line=None)

    # ---- the near half of the coat, thrown back by the wind
    c.move = wind(t, (35, 44), 1.7, 0.6, 38)
    co = c.shape('37,39 32,43 29.6,52 27,61 21,69 10,74.6! 12.4,77.4 13,80.6! 19,81 22,86! 29,84 33.6,86! 36.4,72 38,56')
    c.part(co, WHITE, 2, [(c.shape('33,62 37.6,58 37,72 34,87 28,86 31,72'), 1), (c.lock('30,60 26,70 16,78', 3), 3), (c.lock('32,63 29,74 22,83', 1.6), 1), (c.lock('28.6,58 24,67.6 13,75', 1.8), 4), (c.lock('33,64 31,75 27,82', 1.2), 3)], line=0)
    c.put(co & ~shift(co, 1, -2) & inner(co) & c.shape('4,72 18,72 36,78 36,90 4,90'), TEAL[2])

    # ---- the near arm: a wide sleeve at his side, the hand half closed
    c.move = still
    c.dots(26, 66, ['.bbbb.', 'bbbccd', 'bcbccd', 'cbcbcd', '.dcdd.'], {'b': SKIN[3], 'c': SKIN[2], 'd': SKIN[1]})
    c.move = lambda x, y: wind(t, (34, 46), 0.9, 0.3, 24)(x, y + b * (y < 50))
    sl = c.shape('37,39.6 32.4,42 30,47.6 28,55 22.6,64.4! 27,68 33.6,67.6! 36.6,60 38.6,52 39,44')
    c.part(sl, WHITE, 3, [(c.shape('36,48 39,46 38,58 34,68 30,68 34,58'), 2), (c.lock('34,52 31.4,60 28,67', 2), 2), (c.lock('36.8,50 35,58 32,67', 1.2), 1), (c.lock('33.4,43 31.4,49 29.6,56', 2.2), 4), (c.lock('30.4,57 27,63', 1.4), 4), (c.lock('37.4,45 35.6,50 33.6,54', 1.2), 1)], line=0)
    c.put(sl & ~shift(sl, 0, -3) & inner(sl) & c.shape('18,60 40,60 40,72 18,72'), TEAL[2])
    c.put(sl & ~shift(sl, 0, -2) & inner(sl) & c.shape('18,60 40,60 40,72 18,72'), TEAL[3])

    # ---- the far arm, raised, two fingers before him
    c.move = lambda x, y: wind(t, (57, 50), 0.9, 1.2, 20)(x, y + b)
    fa = c.shape('53,40 57,42.4 60,47.4! 63.6,48! 65,56 67.6,66! 62,67.6 57.6,63.4 54.6,56 52.6,48')
    c.part(fa, WHITE, 3, [(c.shape('53,46 57,52 60,60 62,68 56,63 52,50'), 2), (c.lock('57,47 60,54 62,62', 1.5), 1), (c.lock('55.4,43 58,47', 1.6), 4), (c.lock('62,50 63.6,57 65,64', 1.8), 4), (c.lock('54.4,50 57,57', 1.2), 1)], line=0)
    c.put(fa & ~shift(fa, 0, -3) & inner(fa) & c.shape('56,60 70,60 70,72 56,72'), TEAL[2])
    c.move = still
    c.part(c.shape('58.4,46! 63.8,46.4! 63.4,50! 58.8,49.6!'), DARK, 2, [(c.lock('59,47.6 63,48', 1, tip=1, root=1), 4)], line=0)
    hand_up(c, 57, 46 + b)

    # ---- the coat on the shoulders, with its broad collar
    c.move = up
    ls = c.shape('42,36.6! 38.6,36.6 33.6,39.4 30.4,44.6 29.6,50! 33,49 36.4,46.6 40,49.4! 42.4,45 42.8,41!')
    c.part(ls, WHITE, 4, [(c.lock('30.4,49 34,45.6 40.6,46', 2.2), 2), (c.lock('33,43 37,39.6', 1.4), 3), (c.lock('39.6,48 42,42', 1.3), 2)], line=0)
    c.put(c.lock('40.6,48.6 42.6,44 42.4,38', 1.3, tip=1, root=1), TEAL[2])
    rs = c.shape('50,36.8! 53,37 57,39.6 59.4,43.4 60,47.6! 56.6,46.6 53.6,48! 51,44 50,40.6!')
    c.part(rs, WHITE, 3, [(c.lock('54,46.4 58.6,46', 1.8), 2), (c.lock('53.4,38.6 57,42', 1.4), 4)], line=0)
    c.put(c.lock('53,47.2 50.8,43 50.4,38', 1.2, tip=1, root=1), TEAL[1])

    h = Canvas(W, H)
    head(h)
    c.stamp(h, 0, 2 + b)
    # the ribbon
    c.dots(29, 33 + b, ['.ab.', 'abca', 'abba', '.ab.', '.ba.', '..a.'], {'a': BLUE[0], 'b': BLUE[1], 'c': BLUE[2]})
    return c


def head_side(c):
    """From the side, looking where he flies."""
    P = bodies.WHO['thanh-van']
    bodies.profile(c, P)
    bodies.cap(c, P, 36)
    # the fringe blown back from the brow, one blade of it before the eye
    for q, w in (('43,13 41,22 39,30 40,38', 5), ('47,10 45,17 42.6,24 41.6,33', 4.6), ('50,8.6 49.4,14 46.6,20 44,25', 4), ('51.6,9 53,12.6 52,17 49,20.6', 3.2)):
        n = c.lock(q, w, tip=.06, root=.8)
        c.put(shift(n, 1, 1) & (c.px[..., :3] == SKIN[3]).all(-1), SKIN[2])
        c.put(n, HAIR[2]); c.put(n & ~shift(n, -1, 0), HAIR[1])
        c.put(c.lock(beside(q, .8), 1.4, tip=.3), HAIR[3], n); c.put(c.lock(beside(q, .8)[2:8], 1), HAIR[4], n)
    c.put(c.lock('36,5 31,4.6 28,7', 1.7, tip=.3, level=.35), HAIR[2])
    c.put(c.lock('31,12 27,14 25,18', 1.7, tip=.3, level=.35), HAIR[1])


def fly(t=0.0, W=139, H=96):
    """Gliding to the right on the wind: one knee drawn up, one hand before him, the other behind."""
    c = Canvas(W, H)
    b = round(0.6 * math.sin(TAU * t))

    # ---- the tail of hair, drawn out by the wind
    c.move = wind(t, (77, 34), 2.4, 0, 30, side=0.1)
    tail(c, '78,35 73,31.6 67,30.6 61,33.4 56,37.4 50,38.6 44,35.6 41,31.4', 8)

    # ---- the coat streaming behind him: under it the dark lining
    c.move = wind(t, (86, 44), 1.4, 0.6, 46, 0.085, 0.1)
    li = c.shape('84,46 70,54 54,62 38,69 24,72 12,79! 22,80 28,84.4! 38,82 48,83! 62,76 76,66 88,56')
    c.part(li, DARK, 1, [(c.lock('74,60 56,70 38,77 22,79', 3.4), 2), (c.lock('78,62 62,73 48,82', 2.2), 0)], line=0)
    c.put(li & ~shift(li, 1, -2) & inner(li) & c.shape('8,74 30,76 52,78 52,90 8,90'), GOLD[1])
    c.move = wind(t, (86, 44), 3.2, 0.6, 46, 0.085, 0.1)
    co = c.shape('92,40 82,40.6 71,44.6 58,48.6 44,49 30,53.4 17,52 7,54.6! 13,58.6 12,65 17,70.6! 27,69.6 34,73.6! 46,69 60,63 75,56 90,49')
    c.part(co, WHITE, 3, [(c.lock('86,50 70,56 52,63 36,69 20,69', 5), 2), (c.lock('80,54 64,60 48,66 34,72', 2.2), 1), (c.lock('84,45.6 68,50.6 50,55.4 32,60.6 14,63', 2.8), 2), (c.lock('78,48.6 62,54 46,58.4 30,63.6', 1.4), 1),
                          (c.lock('88,42 72,46.4 56,50.6 40,51.4 26,55.4 12,55.6', 2.6), 4), (c.lock('80,49.4 64,54.6 48,59.6 34,64.6', 1.4), 4), (c.lock('70,58 56,63.4 42,68', 1.2), 3), (c.lock('54,52.4 42,55 30,58.6', 1), 1), (c.shape('88,50 80,58 70,65.6 60,69.4 50,68.6 54,64.6 58,60 66,54'), 1), (c.shape('80,58 70,65.6 60,69.4 50,68.6 50,71 62,72 74,66 84,58'), 0)], line=0)
    c.put(co & ~shift(co, 2, -1) & inner(co) & c.shape('0,50 22,50 24,64 50,64 50,80 0,80'), TEAL[2])
    c.put(co & ~shift(co, 1, -1) & inner(co) & c.shape('0,50 22,50 24,64 50,64 50,80 0,80'), TEAL[3])

    # ---- the leg behind, stretched out
    c.move = wind(t, (72, 62), 0.9, 1.2, 40, side=0)
    c.part(c.shape('54,72! 58,78.6! 49,85 41,88.6 36.4,92! 34.6,90! 36,86 44,80'), DARK, 1, [(c.lock('54,76 46,82.4 38,89', 1.8), 3), (c.lock('56,78 47,85 40,88.6', 1.4), 0)], line=0)
    # ---- the skirt, blown back over it
    bk = c.shape('70,57! 82,63! 77,72 68,79.6 58,85 47,86.6! 48,82.6 45,79.6! 54,74.6 62,67')
    c.part(bk, TEAL, 1, [(c.lock('74,62 64,72 50,81.6', 3), 2), (c.lock('78,65 68,75.6 54,85', 1.8), 0), (c.lock('71,60 61,70.4 49,79.4', 1.4), 3), (c.lock('76,66 67,75 56,82', 1), 2)], line=0)
    c.put(bk & ~shift(bk, 2, -1) & inner(bk) & c.shape('42,76 56,76 62,90 42,90'), TEAL[4])

    # ---- the leg in front: the knee drawn up, the foot under him
    c.move = still
    c.part(c.shape('86,72! 92.4,73! 90,81 87.4,86! 81.4,85! 83,78'), DARK, 1, [(c.lock('88.4,75 85.4,84', 1.8), 3), (c.lock('91,75 87.4,85', 1.2), 0)], line=0)
    c.part(c.shape('81.6,83.4! 87.6,85! 89,88.6 88.4,91.6! 78.4,89.4! 78.6,86'), DARK, 2, [(c.shape('79,88 88,90 88,92 78,91'), 1), (c.lock('81.6,86 86.6,87.6', 1.3), 3)], line=0)
    c.move = wind(t, (82, 62), 0.7, 2, 30, side=0)
    th = c.shape('71,57! 80,57.6 89,62 97,68.6 97.4,73.6! 91,76.4 83,75.6 76,78 69.6,81.6! 71.6,71')
    c.part(th, TEAL, 2, [(c.shape('72,72 82,70.6 96,73 94,79 68,84'), 1), (c.lock('75,61 85,64.4 94.6,71', 2.6), 3), (c.lock('76,66.6 84,69 92,73.4', 1.4), 1), (c.lock('74,66 73,73 70.6,80', 1.4), 0), (c.lock('78,68.6 77,73 74,78', 1.4), 3), (c.lock('80,59 88,62.6 94.6,68', 1), 4)], line=0)
    c.put(th & ~shift(th, 0, -2) & inner(th), TEAL[4])

    # ---- the far arm, before him, two fingers raised
    c.move = wind(t, (94, 46), 0.9, 1, 24, side=0.2)
    fa = c.shape('90,41 97,42.6 104,45.4! 109,46! 110.6,52 112,60! 106,62.6 101,60 96.6,55 91,51')
    c.part(fa, WHITE, 2, [(c.shape('92,48 100,52 106,63 100,62 92,55'), 1), (c.lock('93,43 100,45.4 105,48.6', 2), 4), (c.lock('107,48 108.4,54 109,60', 2), 3), (c.lock('100,48.6 104,53 105.6,60', 1.3), 1)], line=0)
    c.put(fa & ~shift(fa, 0, -3) & inner(fa) & c.shape('98,54 116,54 116,68 98,68'), TEAL[2])
    c.put(fa & ~shift(fa, 0, -2) & inner(fa) & c.shape('98,54 116,54 116,68 98,68'), TEAL[3])
    c.move = still
    c.part(c.shape('104,43.6! 109.4,43.4! 109.6,47.6! 104.8,48!'), DARK, 2, [(c.lock('105,45 109,44.8', 1, tip=1, root=1), 4)], line=0)
    hand_up(c, 103, 43)

    # ---- the trunk, leaning into the wind
    tr = c.shape('84,41 90,38.6! 97,39.4! 100.4,45 97,53 90,62 85,67! 71,59! 75,50')
    c.part(tr, WHITE, 3, [(c.shape('94,46 101,44 98,55 86,68 80,65'), 2), (c.lock('81,47 78,54 76,60', 2.4), 2), (c.lock('98,48 94,56 88,64', 1.4), 1)], line=0)
    c.part(c.shape('88,37.6! 97,37.6! 97.6,43 94.6,47! 89.4,43'), DARK, 2, [(c.shape('94,37 98,37 98,44 95,47'), 1)], line=0)
    c.part(c.shape('90.6,37! 95.4,37! 95.2,40.6 93.8,43! 91.2,40.6'), SKIN, 1, line=None)
    c.part(c.shape('98.6,39! 95.8,38.6! 93.4,46 82.6,60.6! 86,63! 95.6,51'), TEAL, 1, [(c.lock('96.4,40.4 93,49 85,60.6', 1.1), 2)], line=0)
    c.part(c.shape('85.6,39! 88.6,37.8! 91.4,45.4 93.4,54.4! 90.4,59.6! 88.4,54 87.4,46.6'), TEAL, 2, [(c.lock('87.4,39.4 90,47 91,56', 1.3), 3)], line=0)
    c.dots(92, 44, ['.b.', 'bcb', 'aba', '.a.'], {'a': BLUE[1], 'b': BLUE[2], 'c': BLUE[3]})
    sa = c.shape('74,55.4! 88.6,63! 85.4,69.4! 70.6,61.6!')
    c.part(sa, TEAL, 1, [(c.lock('73.4,57.6 87,64.6', 1.8, tip=1, root=1), 3), (c.shape('85,60 90,63 86,71 81,68'), 0), (c.lock('72,60.4 83,66', 1, tip=1, root=1), 2)], line=0)
    c.dots(79, 60, ['..aa..', '.abba.', 'abb*ca', '.abcca', '..aca.', '...a..'], {'a': GOLD[1], 'b': GOLD[2], 'c': JADE[1], '*': JADE[3]})
    c.move = wind(t, (76, 64), 1.8, 1.0, 18, side=0.1)
    c.part(c.lock('75,63.4 68,66.6 60,67 53,70', 3, tip=.7, root=.8), TEAL, 2, [(c.lock('74,64 67,67 60,67.4 54,69.6', 1, tip=1, root=1), 4)], line=0)

    # ---- the near arm, trailing behind
    c.move = wind(t, (82, 46), 1.4, 0.9, 30, side=0.1)
    x, y = (int(round(v)) for v in c.move(55, 57))
    c.dots(x, y, ['...bbbb', '.bbbccb', 'bcbbbcc', '.cbcccd', '..dcdd.'], {'b': SKIN[3], 'c': SKIN[2], 'd': SKIN[1]})
    sl = c.shape('86,41 80,42.6 73,47 66,51.4 59.6,53.6! 60,58 58,62 53,66.6! 61,67.4 70,63.4 79,55.4 86,49.6')
    c.part(sl, WHITE, 3, [(c.shape('88,48 76,55 64,60 54,65 60,69 80,58'), 2), (c.lock('82,51 71,59 60,65', 1.6), 1), (c.lock('84,43.6 74,49.4 63,54.6', 2.2), 4), (c.lock('80,49 70,56 61,60', 1.2), 4), (c.lock('78,47.4 70,52.6', 1), 2)], line=0)
    c.put(sl & ~shift(sl, 3, -1) & inner(sl) & c.shape('50,52 62,52 66,70 50,70'), TEAL[2])
    c.put(sl & ~shift(sl, 2, -1) & inner(sl) & c.shape('50,52 62,52 66,70 50,70'), TEAL[3])

    # ---- the coat on the shoulders
    c.move = still
    ls = c.shape('90,37! 85.6,37 79,40 74,45.6! 78,47.6 83,46.6 87.4,48.4! 90.6,44 91,40!')
    c.part(ls, WHITE, 4, [(c.lock('76,46 82,44.6 88.4,45.4', 2), 2), (c.lock('80,42 85.4,39', 1.4), 3)], line=0)
    c.put(c.lock('87.6,47.6 90.4,43 90,38', 1.3, tip=1, root=1), TEAL[2])
    c.part(c.shape('97,37.4! 100,38.4 103.4,42 104,46! 100,46.4 97.4,42!'), WHITE, 3, [(c.lock('100,40 102.6,44', 1.3), 4)], line=0)

    h = Canvas(W, H)
    head_side(h)
    c.stamp(h, 46, 2 + b)
    c.dots(74, 32 + b, ['.aa.', 'abca', 'abba', '.ba.', 'ba..'], {'a': BLUE[0], 'b': BLUE[1], 'c': BLUE[2]})
    return c


bodies.WHO['thanh-van'] = dict(skin=SKIN, ink=INK, hair=HAIR, robe=WHITE, trim=TEAL[2:], under=DARK[1:4], skirt=TEAL, sash=TEAL[1:], band=GOLD, gem=[JADE[0], JADE[1], JADE[3]], collar=TEAL[1:], shoe=DARK, low=1, mane=0, look='stern', eye=('#4a1c10', '#c8762c', '#f0b060'), brow=('#24130f', '#40241a'), lips=('#9a5048', '#b0685c'))


def up(t=0.0):
    """From behind: the short tail lies on his back."""
    def back(c, P, t):
        h = Canvas(c.w, c.h)
        h.base, h.move = c.base, wind(t, (46, 36), 2, 0, 26, side=1)
        tail(h, '46,34 42.4,39 41.4,46 45,52.4 48.4,58.6 47,65.6 41.6,69.6', 11)
        c.put(grow(h.px[..., 3] > 0), HAIR[0])
        c.stamp(h)
        c.move = still
        c.dots(41, 34, ['.aaaaaaaa.', 'abbccccbba', 'abbbbbbbba', '.aabbbbaa.', '..ab..ba..', '..ab..ba..', '..ba..ab..', '..a....a..'], {'a': BLUE[0], 'b': BLUE[1], 'c': BLUE[2]})
    return bodies.up('thanh-van', t, back)


def down(t=0.0):
    """Towards you, the tail blown out to the side."""
    def hair(c, P, t):
        c.move = wind(t, (31, 34), 2.2, 0, 26)
        tail(c, '33,34 27,31.6 22,33 18.6,37 13.6,39 8.6,36.4 6.6,31.4', 8.4)

    def top(c, P, t, b):
        h = Canvas(c.w, c.h)
        head(h)
        c.stamp(h, -2, 3 + b)
        c.dots(27, 34 + b, ['.ab.', 'abca', 'abba', '.ab.', '.ba.', '..a.'], {'a': BLUE[0], 'b': BLUE[1], 'c': BLUE[2]})
    return bodies.down('thanh-van', t, top, hair)


def near():
    """His eyes, close: for his entrance (public/cut.js), where a narrow band of it is seen."""
    c = Canvas(150, 100)
    c.put(np.ones((100, 150), bool), SKIN[3])
    side = lambda s, f: mirror(s, 150) if f else pts(s)
    c.put(c.shape('0,60 24,58 34,74 52,100 0,100'), SKIN[2])
    c.put(c.shape(mirror('0,60 24,58 34,74 52,100 0,100', 150)), SKIN[2])
    # the nose
    c.put(c.shape('79,54! 82,66 85,74 80,78! 78,72 79.4,64'), SKIN[2])
    c.put(c.lock('72,78 76,80 81,78', 2, tip=.5), SKIN[1])
    A = ramp('#2a0c08 #5a2410 #a85a1c #e89a3c #ffd890')
    for f in (0, 1):
        # the hollow over the eye, the eye, and what looks out of it
        c.put(c.shape(side('30,40 44,35 60,40 67,48 62,44 46,39.6 34,43', f)), SKIN[2])
        e = c.shape(side('31.6,46.6! 38,41.6 48,40.4 57,43.6 63.6,50.6! 56,53.8 45,54.4 36.6,51', f))
        c.put(e, hexa('#f4eef4'))
        c.put(c.shape(side('30,40 48,38 66,46 65,49 56,46.4 46,44.6 36,45.4', f)), hexa('#b4a4c0'), e)
        y, x = np.mgrid[0:100, 0:150] + .5
        r = np.hypot((x - (101 if f else 49)) / 7.4, (y - 47.4) / 7.8)
        i = (r < 1) & e
        c.put(i, A[0]); c.put(i & (r < .84), A[1]); c.put(i & (r < .84) & (y > 46.4), A[2]); c.put(i & (r < .8) & (y > 49), A[3]); c.put(i & (r < .72) & (y > 51.4), A[4])
        c.put(i & (r < .4), A[0])
        X = 95 if f else 43
        c.put(i & (x > X + 1) & (x < X + 4.6) & (y > 43.4) & (y < 47), hexa('#ffffff'))
        c.put(i & (x > X + 8) & (x < X + 10.4) & (y > 49) & (y < 51), hexa('#ffe8c0'))
        # lids and brow
        c.put(c.shape(side('26,45! 34,41.4 47,37.4 58,40.6 67,51.6! 58,45.4 47,42.4 37,44.6 32,48! 29,47.6', f)), INK)
        c.put(c.lock(side('33,48.6 41,53.6 50,54.8 60,52.4', f), 1.5, tip=.6), SKIN[0])
        c.put(c.lock(side('38,57.4 48,59 58,57', f), 1.4, tip=.3), SKIN[2])
        b = c.shape(side('22,27! 36,26.6 52,31 68,40! 65.6,42.6 52,37.4 38,32.6 26,31', f))
        c.put(b, HAIR[0])
        c.put(c.lock(side('28,28.6 40,29 54,33.6 64,39', f), 1.8, tip=.4), HAIR[1], b)
    # the hair over it
    def blade(s, w, lit=None):
        m = c.lock(s, w, tip=.03, root=1, fat=.05, level=.5)
        c.put(shift(m, 2, 2) & (c.px[..., :3] == SKIN[3]).all(-1), SKIN[2])
        c.put(m, HAIR[2]); c.put(m & ~shift(m, 2, 0), HAIR[1])
        for d, k in ((-.16, 3), (.12, 1), (-.28, 4)):
            c.put(c.lock(beside(s, d * w), max(1.2, w * .09), tip=.2), HAIR[k], m)
    for s, w in (('10,-6 14,30 8,70 14,106', 34), ('140,-6 136,30 143,70 137,106', 34), ('34,-8 26,16 21,42 24,66', 15), ('118,-8 125,16 130,40 127,62', 14), ('60,-8 50,6 44,18 42,29', 14), ('92,-8 101,6 107,17 109,27', 13), ('78,-8 81,14 80,34 71,57', 15), ('70,-8 66,8 66,20 70,33', 10)):
        blade(s, w)
    return c
