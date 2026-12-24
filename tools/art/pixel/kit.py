# What the pixel cultivators share: colours, wind, the face, ways to do the hair, hands. Coordinates are those of a standing figure:
# the middle at x 46, shoulders at y 39, waist at 58, ground at 94.
import math
from brush import *

TAU = 2 * math.pi
INK = hexa('#1b1216')
SKIN = ramp('#8a4a40 #cf8a76 #efb898 #fcdcc0 #fff2e4')
PALE = ramp('#8a4c50 #d2928a #f0c0b0 #fde4d6 #fff6ee')
BLACK = ramp('#0b0a12 #181622 #2a2836 #45435a #6e6c8a #a4a2c0')
GOLD = ramp('#6e3a12 #bf8628 #f0c25a #fff2b4')
SILVER = ramp('#4a5478 #8f9cc0 #cfd8ec #ffffff')


def wind(t, root, amp, lag=0.0, fall=30.0, turn=0.09, side=0.5):
    """What hangs from root sways the more the farther it is from it."""
    def f(x, y):
        d = math.hypot(x - root[0], y - root[1])
        w = amp * min(1.6, d / fall) ** 1.4 * math.sin(TAU * t - d * turn - lag)
        return x + w * side, y + w
    return f


def still(x, y):
    return x, y


def mirror(s, a=92):
    """The same points on the other side of the middle."""
    return [(a - x, y, k) for x, y, k in pts(s)]


def beside(line, d):
    """The same line, d pixels to its side (less and less towards the end)."""
    p = curve(pts(line), False, 6)
    out = []
    for i, (x, y) in enumerate(p):
        (x0, y0), (x1, y1) = p[max(0, i - 1)], p[min(len(p) - 1, i + 1)]
        n = math.hypot(x1 - x0, y1 - y0) or 1
        k = d * math.cos(i / (len(p) - 1) * math.pi / 2) ** 0.7
        out.append((x - (y1 - y0) / n * k, y + (x1 - x0) / n * k))
    return out


def bunch(c, line, w, H, tip=.06, root=.7, fat=.4, light=1):
    """A bunch of hair along a line, running to a point: shade below, two lights along it."""
    m = c.lock(line, w, tip=tip, root=root, fat=fat, level=.42)
    c.put(m, H[2])
    c.put(m & ~shift(m, 0, -2), H[1])
    for d, wide, k, a, b in ((.34, w * .16, 1, 0, 1), (-.02, 1.2, 1, .08, .95), (-.24, w * .17, 3, .05, .9), (.17, w * .15, 3, .1, .8), (-.26, 1.1, 4, .2, .55), (.15, 1.1, 4, .4, .66)):
        if k < 3 or light:
            q = beside(line, d * w)
            c.put(c.lock(q[int(a * len(q)):max(3, int(b * len(q)))], max(1.1, wide)), H[k], m)
    return m


def edge(c, m, dx, dy, colour, clip=None):
    """A border on that side of a piece, inside its line."""
    e = m & ~shift(m, dx, dy) & inner(m)
    return c.put(e if clip is None else e & c.shape(clip), colour)


def rows(c, y, spans):
    m = np.zeros((c.h, c.w), bool)
    for i, (a, b) in enumerate(spans, y):
        m[i + c.off[1], max(0, a + c.off[0]):b + 1 + c.off[0]] = True
    return m


def sketch(w, h, dx=0, dy=0):
    """A canvas whose drawing is moved by whole pixels."""
    c = Canvas(w, h)
    c.base, c.off = (lambda x, y: (x + dx, y + dy)), (dx, dy)
    return c


# ---- the face, turned a very little to the right; x 38 to 54, chin at y 33 --------------------------------------------------------
def face(c, P):
    S = P.get('skin', SKIN)
    c.part(c.shape('43.6,31! 50,31! 50,40! 47,42 43.6,40!'), S, 1, line=None)
    f = rows(c, 9, [(41, 51), (40, 52), (39, 53), (39, 53)] + [(38, 54)] * 14 + [(39, 54), (39, 54), (40, 53), (41, 52), (42, 51), (44, 50), (45, 49)])
    c.part(f, S, 3, line=None)
    c.put(f & ~shift(f, 1, 0) & rows(c, 14, [(30, 44)] * 24), S[2])
    c.put(f & ~shift(f, 0, -1), S[2])
    k = {'L': P.get('lash', INK), 'W': hexa('#fbf8fc'), 'g': hexa('#c3bccd'), 'i': hexa(P['eye'][0]), 'I': hexa(P['eye'][1]), 'w': hexa(P['eye'][2]), 'b': hexa(P['brow'][0]), 'B': hexa(P['brow'][1]), 'n': S[1], 's': S[2],
         'm': hexa(P['lips'][0]), 'M': hexa(P['lips'][1]), 'r': hexa(P.get('blush', '#f4b0a0'))}
    kind = P.get('look', 'stern')
    if kind == 'stern':  # half-closed, the brows drawn down
        c.dots(38, 18, ['bb.....', '.bbbb..', '...bbb.', '.......', 'LLLLL..', '.LiiiL.', '.WiIiL.', '.gIwi..', '..sss..'], k)
        c.dots(49, 18, ['...bb', '.bbb.', 'bbb..', '.....', '.LLLL', 'Liii.', 'LiIiW', '.IwI.', '.ss..'], k)
    elif kind == 'calm':  # open, level brows
        c.dots(38, 18, ['.bbbb..', 'b...bb.', '.......', '.LLLLL.', 'LLiiiL.', '.WiIiL.', '.gIwI..', '..ss...'], k)
        c.dots(49, 18, ['.bbbb', 'bb...', '.....', 'LLLLL', 'LiiiL', 'LiIiW', '.IwI.', '..ss.'], k)
    elif kind == 'lady':  # long lashes, thin brows
        c.dots(37, 18, ['...bbb..', '..b...b.', '........', 'L.LLLL..', '.LLiiiL.', '..WiIiL.', '..gIwI..', '...LL...'], k)
        c.dots(49, 18, ['.bbb..', 'b...b.', '......', '.LLLLL', 'LiiiL.', 'LiIiW.', '.IwI..', '..LL..'], k)
    elif kind == 'cold':  # a long level lid, thin brows: calm and far away
        c.dots(37, 18, ['..bbbb..', '.b......', '........', 'L.......', '.LLLLLL.', '..WiiiL.', '..gIiI..', '...IwI..', '...ss...'], k)
        c.dots(49, 18, ['bbbb..', '....b.', '......', '.....L', 'LLLLL.', 'LiiiW.', '.IiIg.', '.IwI..', '..ss..'], k)
    else:  # round eyes of a child
        c.dots(38, 17, ['.bbb...', '.......', '.......', '..LLLL.', '.LiwiL.', '.LiiiL.', '.WiiIL.', '.gIII..', '.......'], k)
        c.dots(49, 17, ['..bbb', '.....', '.....', 'LLLL.', 'LiwiL', 'LiiiL', 'LiIIW', '.III.', '.....'], k)
    if P.get('blush'):
        c.dots(39, 26, ['rr'], k)
        c.dots(52, 26, ['rr'], k)
    c.dots(47, 27, ['.n', 'n.'] if kind in ('stern', 'calm', 'cold') else ['n'], k)
    c.dots(45, 30, P.get('mouth', {'stern': ['', '.mmm.'], 'calm': ['', '.mmm.'], 'lady': ['.m.m.', '.MmM.', '..s..'], 'cold': ['.mmm.', '..M..'], 'child': ['m...m', '.mmm.']}[kind]), k)
    return f


def ring(c, m, H, cx=45.4, cy=20, rx=16, ry=16, lo=.62, hi=.86, pat=(2, 0, 3, 1, 3, 0, 2, 1, 3, 1, 0, 3, 1, 2), k=30, clip=None):
    """The light that lies across the hair in a band, broken by its strands."""
    y, x = np.mgrid[0:c.h, 0:c.w] + .5
    cx, cy = cx + c.off[0], cy + c.off[1]
    a, r = np.arctan2((y - cy) / ry, (x - cx) / rx), np.hypot((x - cx) / rx, (y - cy) / ry)
    p = np.array(pat)[np.floor((a / TAU + 1) * k).astype(int) % len(pat)]
    mid = (lo + hi) / 2 + (p % 2) * .05 - .025
    half = (hi - lo) / 2 * (.35 + p * .24)
    in_ = m & (np.abs(r - mid) < half)
    if clip is not None:
        in_ &= clip
    c.put(in_, H[3])
    c.put(m & in_ & (np.abs(r - mid) < half * .5) & (p > 1), H[4])


def shade_brow(c, front, S, d=1):
    """The hair's shadow on the forehead."""
    c.put(shift(front, 0, d) & (c.px[..., :3] == S[3]).all(-1) & rows(c, 8, [(37, 55)] * 22), S[2])


BACK = '45,4 38,4.6 32,8.4 28.8,14.6 28,22 28.6,28 31,34! 38,37 47,35 54,30 56.6,20 55,11 50.6,5.4'


def curtain(c, H, S, left=50, right=46, wide=1.0):
    """Parted in the middle, falling on both sides of the face in long locks."""
    a = c.shape(f'47,3.6 39,4.2 32.4,8.6 29.2,15 28.6,24 29,{left - 14} 30.4,{left - 5} 33,{left}! 35.4,{left - 8} 36.8,34 37.4,27 38.6,22.4 41.4,18.4 44.6,14 47,8.6!')
    b = c.shape(f'46.4,3.6 52.6,4.4 57.4,9 59.6,15 60,24 59.6,{right - 12} 58.6,{right - 4} 57,{right}! 55.6,{right - 8} 55.2,31 55.2,26 54.4,21.6 52,17.6 49,13.6 46.6,8.6!')
    m = a | b
    shade_brow(c, m, S)
    c.put(m, H[2])
    for s, w, k in [(f'45.6,6 38,11 34.6,20 33.4,31 32.6,{left - 3}', 1.5, 1), (f'46,8.6 40.6,14 37,20.6 36,30 34.6,{left - 9}', 1.4, 1), (f'41,5.4 33.6,12 31.4,22 31,34 31.6,{left - 4}', 1.3, 1),
                    (f'48,6 54,11.6 57,19.6 57.4,30 57,{right - 3}', 1.4, 1), ('47.4,8.6 51.6,14.6 55.6,20.6 56.4,29', 1.2, 1), ('46.6,3.6 46.8,6 46.6,9', 1.3, 0)]:
        c.put(c.lock(s, w, tip=.4), H[k], m)
    ring(c, m, H, clip=rows(c, 0, [(0, c.w - 1)] * 24))
    for s, w, k in [(f'35,24 34,32 33,{left - 7}', 1.5, 3), (f'30.6,24 30,32 31,{left - 9}', 1.2, 3), (f'58.4,23 58.6,31 58,{right - 7}', 1.3, 3), (f'35,27 34.2,33 33.6,{left - 12}', 1, 4)]:
        c.put(c.lock(s, w, tip=.3), H[k], m)
    c.put(m & ~inner(m) & rows(c, 10, [(37, 55)] * 26), H[1])
    return m


def drawn_back(c, H, S, left=44, right=42, side=True, line=0):
    """Combed back from the forehead, a thin lock before each ear."""
    y = line
    m = c.shape(f'46,3.4 38.6,4.2 32.4,8.4 29.2,14.6 28.4,22 29.4,29 32,34! 36,33 37.4,27 37.6,21.6 38.6,16.6 41,{13 + y} 44.6,{11.4 + y} 46.6,{10.4 + y}! 48.6,{11.4 + y} 51.6,{13 + y} 54,16.6 54.8,21.6 55,28 56.6,32! 59,26 59.8,20 58.6,12.6 54,6 50,3.8')
    shade_brow(c, m, S)
    c.put(m, H[2])
    for s, w, k in [('45.4,10.6 39.6,12.6 35.6,17.6 34,26 34,32', 1.3, 1), ('44,5 37,9 32.6,16 31.4,26', 1.3, 1), ('41.6,12.6 38,14.6 36.6,20 36,29', 1.1, 1), ('46.4,10.6 45,7 45.4,3.6', 1.2, 1),
                    ('48,10.8 53,13 56,18 56.6,26', 1.3, 1), ('49,5 54.6,8.6 58,15 58,24', 1.2, 1)]:
        c.put(c.lock(s, w, tip=.4), H[k], m)
    ring(c, m, H, lo=.6, hi=.84, clip=rows(c, 0, [(0, c.w - 1)] * 23))
    c.put(m & ~inner(m) & rows(c, 10, [(37, 55)] * 26), H[1])
    if side:
        for s, w in ((f'37.4,17 36,24 36.6,32 35.4,{left - 5} 36.4,{left}', 3), (f'55,17 56.2,24 55.4,32 56.4,{right - 4} 55.4,{right}', 2.6)):
            n = c.lock(s, w, tip=.1, root=.7)
            c.put(n, H[2]); c.put(n & ~shift(n, 1, 0), H[1]); c.put(n & ~shift(n, -1, 0) & inner(n), H[3])
            m = m | n
    return m


def ear(c, S, right=True, elf=False, near=0):
    k = {'b': S[3], 'c': S[2], 'd': S[1]}
    if elf and near:  # the tip of it, out through the hair beside the face
        c.dots(33, 20, ['cb..', 'dcbb', '.dcb', '..dc'], k)
        c.dots(56, 20, ['..bc', 'bbcd', 'bcd.', 'cd..'], k)
        return
    if elf:  # long and pointed, out through the hair
        c.dots(24, 19, ['cb......', 'dcbb....', '.dcbbbb.', '..dcccbb', '...ddcbb', '....ddcb', '......dd'], k)
        c.dots(58, 19, ['......bc', '....bbcd', '.bbbbcd.', 'bbcccd..', 'bbcdd...', 'bcdd....', 'dd......'], k)
        return
    c.dots(35, 21, ['.bb', 'bcb', 'bdc', 'bcc', '.cb', '..c'], k)
    if right:
        c.dots(55, 21, ['bb.', 'bcb', 'cdb', 'ccb', 'bc.', 'c..'], k)
