# What the pixel cultivators do and what is about them: the dragon, lotus, cranes, tears in space, clouds, swords, runes, wings and the
# peaks of the entrance. python fx.py [name ...] writes them into the game; public/feats.js, table3d.css and cut.css use them.
import sys
from kit import *

ART = '../../../public/art/nhan-vat/'
INKS = {'teal': hexa('#062028'), 'blue': hexa('#0c1a34')}
AZURE = ramp('#06303a #0c5a5e #169088 #35c2ae #8cf0d6 #e4fff4')
MANE = ramp('#5a2c0c #98541a #d08a2c #f2bc52 #ffe9a0')
BONE = ramp('#7a6a5a #c8b89c #fff6e0')
HORN = ramp('#3a2414 #6e4a28 #a87c48 #dcb87c')
RED = ramp('#3a0610 #7c1020 #c82c34 #f0645a')
TAU = 2 * math.pi


def sheet(frames):
    w = Image.new('RGBA', (sum(f.w for f in frames), frames[0].h))
    x = 0
    for f in frames:
        w.paste(f.image(), (x, 0))
        x += f.w
    return w


def hair(c, line, w, R, base=2):
    m = c.lock(line, w, tip=.05, root=.7, fat=.35)
    c.put(m, R[base]); c.put(m & ~shift(m, 0, -1), R[base - 1]); c.put(m & ~shift(m, 0, 1), R[min(4, base + 1)])
    c.put(c.lock(beside(line, .15 * w), max(1, w * .16)), R[base - 1], m)
    return m


def dragon_head(AZURE=AZURE, MANE=MANE, ink=INKS['teal']):
    """Looks to the left, the mouth open; the neck joins at 56,43."""
    c = Canvas(120, 86)
    # the mane, blown back
    for l, w, k in (('60,34 76,24 92,22 108,14', 9, 1), ('62,40 80,34 98,34 116,27', 10, 1), ('62,46 82,46 100,44 117,46', 10, 1), ('60,52 78,56 94,56 112,62', 10, 1), ('56,56 72,64 86,66 102,74', 9, 1), ('50,58 62,68 76,73 86,82', 8, 1),
                    ('60,31 72,20 86,16 98,8', 8, 2), ('64,38 80,29 96,29 110,21', 8, 2), ('64,43 82,40 100,39 114,37', 8, 2), ('64,48 80,51 98,50 113,54', 8, 2), ('60,54 74,60 90,61 105,68', 8, 2), ('54,57 66,66 80,69 93,78', 7, 2),
                    ('64,36 76,30 88,27', 5, 3), ('64,45 78,46 92,46', 5, 3), ('60,52 72,57 84,59', 5, 3)):
        hair(c, l, w, MANE, k)
    # antlers: the far one first
    for d, dy, k in ((-7, 1, 0), (0, 0, 1)):
        for l, w in (('55,27 59,17 68,10 80,4', 5), ('61,15 58,8 60,1', 3.6), ('69,10 78,11 87,7', 3.4)):
            q = [(x + d, y + dy, s) for x, y, s in pts(l)]
            m = c.part(c.lock(q, w, tip=.3, root=.9, fat=.2), HORN, 1 + k, line=0)
            c.put(c.lock(beside(q, .7), 1.2, tip=.5), HORN[2 + k], m)
    # inside the mouth, the tongue
    c.part(c.shape('13,43! 30,42 50,45 58,51! 52,60 38,64 24,63 17,59!'), RED, 0, [(c.shape('26,48 50,47 56,52 46,59 30,60'), 1)], line=None)
    t = c.lock('54,54 42,56 32,55 24,51 17,53', 6, tip=.15, root=.9)
    c.part(t, RED, 2, [(c.lock('52,53 40,54 30,52.6', 1.4), 3)], line=1)
    # the lower jaw, its teeth and the beard
    for l, w in (('26,68 27,75 33,82', 5), ('33,69 36,77 43,84', 5), ('41,68 46,76 54,81', 5), ('21,66 19,73 22,79', 4)):
        hair(c, l, w, MANE, 2)
    for x, h in ((19, 9), (25, 5), (31, 5), (37, 4), (43, 4)):
        c.part(c.shape([(x - 1.6, 63.4), (x - .6, 63 - h, 1), (x + 1.8, 63.4)]), BONE, 2, [(c.lock([(x + 1.2, 63), (x, 63 - h)], 1), 1)], line=None)
    m = c.shape('66,46! 62,55 53,62 41,64.6 28,65 18,62.4 13.6,58.6! 14,64 19,69.4 30,71.6 43,70.6 55,67 65,58 70,48!')
    c.part(m, AZURE, 2, [(c.shape('14,65 30,69 46,68 60,61 70,50 72,74 14,76'), 1), (c.lock('16,62.6 30,66.6 44,65.6 56,61 64,53', 1.4), 4)], line=0)
    # the upper head
    m = c.shape('8.6,37 9,31 13,27.4 18,27 23,30 30,31.4 38,28 45,22.6 54,21.6 63,26.6 69,35 70,45 66,53! 59,51 52,48.4 42,46 30,45.4 18,45.6 11,43.4!')
    c.part(m, AZURE, 2, [(c.shape('9,40 24,41 44,42 60,47 72,44 72,56 8,56'), 1), (c.lock('13,29 18,28.6 24,32 32,33 40,29.6 48,25 55,24', 2.4), 3), (c.lock('14,28.6 18,28.6', 1.6), 5), (c.lock('41,28.6 48,24.6 54,24', 1.3), 4)], line=0)
    for j in range(5):  # scales on the cheek and the brow
        for i in range(9):
            x, y = 50 + i * 3 + (j % 2) * 1.5, 34 + j * 3
            if 52 < x < 68 and m[min(85, int(y)), min(119, int(x))]:
                c.dots(int(x), int(y), ['ab', '.a'], {'a': AZURE[1], 'b': AZURE[3]})
    for x in (22, 26, 30, 34):  # wrinkles of the snout
        c.put(c.lock([(x, 32.6), (x + 1.6, 36), (x + .6, 39)], 1.2, tip=.6), AZURE[1], m)
    c.part(c.shape('9.6,34 11,30 15,29.6 17.6,32.6 16,36 12,36.4'), AZURE, 3, [(c.shape('12,33 15,32 16,34.4 13,35'), 0), (c.lock('11,31.4 14.6,30.6', 1.2), 5)], line=None)
    c.put(c.lock('10,42.8 20,44.4 32,44.2 44,45 54,47.6 63,51.6', 2, tip=1, root=1), MANE[2]); c.put(c.lock('11,42 20,43.4 32,43.2 44,44 54,46.6', 1, tip=1, root=1), MANE[3])
    # the teeth above: the great fang before the others
    for x, h in ((14.4, 12), (20, 6), (25.6, 5), (31, 5), (36.6, 5), (42, 4), (47, 4)):
        c.part(c.shape([(x - 2, 45), (x + .4, 45 + h, 1), (x + 2.2, 45)]), BONE, 2, [(c.lock([(x + 1.6, 45), (x + .5, 45 + h)], 1), 1)], line=None)
    # the eye under its ridge
    c.part(c.shape('38,36.6! 44,33 51,33.6! 49,38.6 42,39.4'), ramp('#7a2a08 #f0a020 #ffe468'), 1, [(c.shape('41,37 48,36.6 47,39 42,39'), 2)], line=0)
    c.dots(45, 34, ['a', 'a', 'a', 'a', 'a'], {'a': hexa('#1a0608')})
    c.dots(43, 34, ['w'], {'w': hexa('#ffffff')})
    c.part(c.shape('33,35! 39,30 47,27.6 57,25 72,19.6! 65,28 57,31.4 49,33 41,34.6'), AZURE, 3, [(c.lock('36,33.6 44,30 56,27 69,21', 1.4), 5), (c.lock('38,34.4 48,32.4 58,30', 1.2), 1)], line=0)
    # fins behind the cheek
    for l in ('60,37 70,36 82,31', '61,43 72,44 84,42', '59,49 69,53 80,55'):
        c.part(c.lock(l, 5.4, tip=.06, root=.8, fat=.3), AZURE, 3, [(c.lock(beside(l, .7), 1.2), 5)], line=0)
    c.outline(ink)
    # whiskers
    for l in ('13,34 5,33 2.6,24 9,14 6,4', '17,36 8,43 3,53 6,62'):
        w = c.lock(l, 2.2, tip=.35, root=1, fat=.1, level=.4)
        c.put(grow(w) & (c.px[..., 3] == 0), ink); c.put(w, AZURE[4])
    return c


def dragon_body(W=320, H=72, AZURE=AZURE, MANE=MANE, BELLY=None, ink=INKS['teal'], legs=(110, 236)):
    """Straight, the neck on the right: feats.js bends it along his way."""
    c = Canvas(W, H)
    cy = 36
    half = lambda x: max(1.2, 11.6 * min(1, (x - 14) / 120) ** .72 * (1 - .2 * max(0, (x - 215) / 105))) if x > 14 else 0
    # tail tuft
    for l, w in (('24,36 14,30 1,28', 6), ('24,36 12,36 0,37', 7), ('24,36 14,42 2,46', 6), ('24,35 16,26 7,20', 5)):
        hair(c, l, w, MANE, 2)
    # the far legs, then the spines
    leg = lambda x, far: ((c.lock([(x, cy + 4), (x - 8, cy + 15), (x - 2, cy + 22)], 9 if not far else 7, tip=.6, root=1, fat=.1)), (c.lock([(x - 4, cy + 21), (x + 5, cy + 27), (x + 12, cy + 26)], 6, tip=.7, root=.9)))
    def limb(x, far):
        k = 1 if far else 2
        for m in leg(x, far):
            c.part(m, AZURE, k, [(shift(m, 0, 3) & m, max(0, k - 1))], line=0)
        for dx, dy in ((9, 31), (14, 30), (17, 26)):
            c.put(c.lock([(x + dx - 4, cy + 26), (x + dx, cy + dy - 1), (x + dx + 1.6, cy + dy + 3)], 2.2, tip=.2), BONE[1 if far else 2])
        hair(c, [(x - 6, cy + 14, 0), (x - 14, cy + 13, 0), (x - 20, cy + 9, 0)], 4, MANE, 2)
    for x in legs:
        limb(x + 12, True)
    for x in range(30, 318, 8):
        h = 5 + 6 * min(1, (x - 24) / 90)
        y = cy - half(x) + 1.6
        q = c.shape([(x - 3, y + 1, 1), (x - 4, y - h * .5), (x - 8, y - h, 1), (x + 1, y - h * .55), (x + 5, y + 1, 1)])
        c.part(q, MANE, 3, [(shift(q, 1, 1) & q, 2)], line=0)
    y, x = np.mgrid[0:H, 0:W] + .5
    hv = np.array([half(v + .5) for v in range(W)])
    v = (y - cy) / np.maximum(hv, .1)[None, :]
    m = (np.abs(v) < 1) & (hv[None, :] > 0)
    r = np.floor((v + 1) * 5.2).astype(int)  # rows of scales
    cx = (x + (r % 2) * 3) % 6
    fy = (v + 1) * 5.2 - r
    lvl = np.select([v < -.72, v < -.3, v < .16], [3, 3, 2], 1)
    for k in range(6):
        c.px[m & (lvl == k)] = (*AZURE[k], 255)
    edge_ = m & ((cx < 1.1) & (fy > .35) | (fy > .74) & (cx < 2.2) | (fy > .74) & (cx > 5))
    for k in range(1, 6):
        c.px[edge_ & (lvl == k)] = (*AZURE[k - 1], 255)
    c.px[m & (v < -.3) & (v > -.75) & (cx > 2.4) & (cx < 4.4) & (fy < .5)] = (*AZURE[4], 255)
    # the belly in plates
    BELLY = BELLY or MANE
    b = m & (v > .5)
    c.px[b] = (*BELLY[3], 255)
    c.px[b & (v > .78)] = (*BELLY[2], 255)
    c.px[b & (((x + v * 3) % 8) < 1.2)] = (*BELLY[1], 255)
    for x0 in legs:
        limb(x0, False)
        t = c.shape([(x0 - 8, cy + 1), (x0 - 1, cy - 5), (x0 + 7, cy), (x0 + 5, cy + 9), (x0 - 5, cy + 10)])
        c.part(t, AZURE, 2, [(c.shape([(x0 - 6, cy), (x0 - 1, cy - 4), (x0 + 3, cy - 1), (x0 - 2, cy + 4)]), 3)], line=0)
        c.dots(x0 - 3, cy - 2, ['aa.', '.aa'], {'a': AZURE[4]})
    c.outline(ink)
    c.px[:, W - 1] = c.px[:, W - 2]
    return c


def lotus(open_, W=116, H=70):
    """Seen from above and before; open_ from 0 to 1."""
    c = Canvas(W, H)
    P = {'out': ramp('#0e6a74 #2fb8b0 #8cf0de #e4fff6 #ffffff'), 'mid': ramp('#a83a78 #f07cb4 #ffb7dc #ffe6f2 #ffffff'), 'in': ramp('#b8406a #ff86ac #ffc4d0 #fff0e2 #ffffff')}
    cx, cy = W / 2, 42
    for name, n, l, wide, lift, turn in (('out', 12, 54, 9.5, 0, .26), ('mid', 10, 41, 9.5, 5, 0), ('in', 8, 28, 8.6, 10, .39)):
        l *= .34 + .66 * open_
        up = lift + (1 - open_) * 16
        A = sorted((i / n * TAU + turn for i in range(n)), key=lambda a: math.sin(a))
        for a in A:
            dx, dy = math.cos(a), math.sin(a) * .5
            nx, ny = -math.sin(a) * wide * (.5 + .5 * open_), math.cos(a) * wide * .62 * (.5 + .5 * open_)
            bx, by = cx + dx * l * .12, cy - up * .4 + dy * l * .12
            tx, ty = cx + dx * l, cy - up + dy * l
            q = c.shape([(bx - nx * .4, by - ny * .4), (bx + (tx - bx) * .55 - nx, by + (ty - by) * .55 - ny - 1), (tx, ty, 1), (bx + (tx - bx) * .55 + nx, by + (ty - by) * .55 + ny - 1), (bx + nx * .4, by + ny * .4)])
            R = P[name]
            far = math.sin(a) < -.2
            c.part(q, R, 3 if not far else 2, [(c.lock([(bx, by), ((bx + tx) / 2, (by + ty) / 2 - 1), (tx, ty)], 3.4, tip=.3), 4 if not far else 3), (c.shape([(tx, ty), (tx - dx * l * .3 - nx * .8, ty - dy * l * .3 - ny * .8), (tx - dx * l * .2, ty - dy * l * .2), (tx - dx * l * .3 + nx * .8, ty - dy * l * .3 + ny * .8)]), 1)], line=0)
    if open_ > .5:
        s = c.shape([(cx - 9, cy - 9), (cx, cy - 13), (cx + 9, cy - 9), (cx, cy - 4.6)])
        c.part(s, GOLD, 2, [(c.shape([(cx - 6, cy - 9), (cx, cy - 12), (cx + 6, cy - 9), (cx, cy - 7.4)]), 3)], line=0)
        for x, y in ((-5, -9), (-1, -10), (3, -9), (-3, -7), (1, -7)):
            c.dots(int(cx + x), int(cy + y), ['a'], {'a': GOLD[1]})
    c.outline(hexa('#0a3a46'))
    return c


def crane(f, W=72, H=64):
    """Flies to the right; f from 1 (wings up) to -1 (down)."""
    c = Canvas(W, H)
    R, B = ramp('#6c8ca8 #a8c4d8 #dcecf4 #ffffff'), ramp('#0e1822 #22323e #42586a')
    cx, cy = 30, 36
    def wing(far):
        k = 1 if far else 2
        x0, y0 = cx + (6 if far else 1), cy - (3 if far else 1)
        tip = (x0 - 16 - (1 - abs(f)) * 9, y0 - 30 * f * (.86 if far else 1))
        el = (x0 - 1, y0 - 17 * f + (1 - abs(f)) * -5)
        m = c.shape([(x0 + 8, y0, 1), (el[0] + 7, el[1]), (tip[0] + 5, tip[1]), (tip[0], tip[1], 1), (tip[0] - 1, tip[1] + 9 * f), (x0 - 16, y0 - 6 * f), (x0 - 12, y0 + 2, 1)])
        c.part(m, R, k, [(c.lock([(x0 + 5, y0 - 1), (el[0] + 5, el[1] + 1), (tip[0] + 3, tip[1] + 2)], 3, tip=.5), min(3, k + 1)), (c.lock([(x0 - 4, y0), (el[0] - 5, el[1] + 3 * f), (tip[0], tip[1] + 6 * f)], 1.2), k - 1), (c.lock([(x0 - 9, y0), (el[0] - 9, el[1] + 5 * f)], 1.2), k - 1)], line=0)
        for i in range(5):  # the black feathers behind
            t = i / 4
            ex, ey = tip[0] * (1 - t) + (x0 - 14) * t, (tip[1] + 2) * (1 - t) + (y0 - 5 * f) * t
            c.part(c.lock([(ex + 4, ey + f), (ex - 2, ey + 2 * f), (ex - 7, ey + 5 * f)], 3.6, tip=.2), B, 0 if far else 1, line=0)
    wing(True)
    for l in ('18,38 9,41 1,42', '18,40 9,44 2,46'):
        c.put(c.lock(l, 1.6, tip=.7), B[1])
    m = c.shape([(cx - 15, cy + 2, 1), (cx - 7, cy - 4), (cx + 4, cy - 4.6), (cx + 13, cy - 1), (cx + 8, cy + 4), (cx - 4, cy + 6)])
    c.part(m, R, 3, [(c.shape([(cx - 14, cy + 2), (cx, cy + 2), (cx + 12, cy + 1), (cx + 4, cy + 8), (cx - 8, cy + 7)]), 2)], line=0)
    c.part(c.lock('40,35 47,34 52,30 59,29.4', 5, tip=.7, root=1, fat=.1), R, 3, line=0)
    c.put(c.lock('45,35.4 50,32.6 57,30.8', 2.4, tip=.8), B[1])
    c.part(c.shape('56,28 60,25.6 63.6,28 62,31.6 57.6,31.8'), R, 3, line=0)
    c.dots(58, 25, ['.rr.', 'rrrr'], {'r': hexa('#e8303a')})
    c.dots(61, 28, ['e'], {'e': B[0]})
    c.put(c.lock('63,29.4 71,30.6', 2.2, tip=.4, root=1), GOLD[2])
    wing(False)
    c.outline(INKS['blue'])
    return c


def rift(open_, seed, W=84, H=104):
    """A tear in space."""
    rng = np.random.default_rng(5)
    c = Canvas(W, H)
    cx, N = W / 2, 11
    J = rng.uniform(-1, 1, (4, N + 1))
    L, R = [], []
    for i in range(N + 1):
        v = i / N
        w = math.sin(v * math.pi) ** .75 * 21 * open_
        jj = 5 * math.sin(v * math.pi) * open_
        L.append((cx + (.5 - v) * 16 - w + J[0, i] * jj, 8 + v * 88 + J[1, i] * 2, 1))
        R.append((cx + (.5 - v) * 16 + w + J[2, i] * jj, 8 + v * 88 + J[3, i] * 2, 1))
    m = c.shape(L + R[::-1])
    y, x = np.mgrid[0:H, 0:W] + .5
    d = np.hypot((x - cx) / 24, (y - H / 2) / 46) + .12 * np.sin(x * .33 + y * .21 + seed) + .08 * np.sin(y * .4 - x * .2 - seed * 1.7)
    out = grow(grow(m)); hal = grow(grow(grow(out)))
    c.put(hal & (((x + y) // 1).astype(int) % 2 == 0), hexa('#2fa8b8'))
    c.put(out, hexa('#5ff0dc')); c.put(grow(m), hexa('#ffffff'))
    for t, k in ((9, '#07031a'), (.92, '#170a3d'), (.66, '#341a78'), (.42, '#6a34c0'), (.2, '#b06cf4')):
        c.put(m & (d < t), hexa(k))
    r2 = np.random.default_rng(40)
    for i in range(30):
        a, b = int(cx + r2.uniform(-22, 22)), int(H / 2 + r2.uniform(-42, 42))
        if m[max(0, min(H - 1, b)), max(0, min(W - 1, a))] and (i + int(seed)) % 4:
            big = i % 5 == 0
            c.dots(a - big, b - big, ['.w.', 'www', '.w.'] if big else ['w'], {'w': hexa('#ffffff' if i % 3 else '#8cf0ff')})
    # cracks into the air
    r3 = np.random.default_rng(9)
    for i in range(9):
        side = 1 if i % 2 else -1
        v = .14 + .72 * i / 8
        px_, py = cx + (.5 - v) * 16 + side * math.sin(v * math.pi) ** .75 * 21 * open_, 8 + v * 88
        a = (0 if side > 0 else math.pi) + r3.uniform(-.5, .5)
        q = [(px_, py)]
        for j in range(3):
            a += r3.uniform(-.8, .8)
            px_ += math.cos(a) * 6 * open_; py += math.sin(a) * 6 * open_
            q.append((px_, py, 1))
        q[0] = (*q[0], 1)
        c.put(c.lock(q, 1.8, tip=.4, root=1), hexa('#dffcff'))
    return c


def storm(k, W=190, H=76):
    """The cloud the lightning comes from; k: lit from within."""
    c = Canvas(W, H)
    R = [ramp('#0e1230 #1e2650 #35427a #5a6ca8 #90a4d4'), ramp('#1a2a5a #34509a #6c94d8 #b4dcff #ffffff')][k]
    g = np.random.default_rng(3)
    y, x = np.mgrid[0:H, 0:W] + .5
    B = [(W / 2 + (((i * .618034) % 1) - .5) * 146, 40 + g.uniform(-9, 9) - 12 * (1 - abs(((i * .618034) % 1) - .5) * 2), 11 + 10 * g.random()) for i in range(26)]
    B.sort(key=lambda b: b[1])
    for bx, by, r in B:
        r *= 1 - .4 * (abs(bx - W / 2) / 80) ** 2
        d = np.hypot((x - bx), (y - by) * 1.25)
        m = d < r
        c.put(m, R[2]); c.put(m & (np.hypot(x - bx + r * .2, (y - by) * 1.25 + r * .34) > r * .84), R[1])
        c.put(m & (np.hypot(x - bx + r * .24, (y - by) * 1.25 + r * .42) < r * .56), R[3]); c.put(m & (np.hypot(x - bx + r * .3, (y - by) * 1.25 + r * .5) < r * .26), R[4])
    low = (c.px[..., 3] > 0) & ~shift(c.px[..., 3] > 0, 0, -5)
    c.put(low, R[0])
    c.outline(hexa('#080a20'))
    return c


def sword(cs, grip, W=26, H=86):
    """Point up."""
    B, G = ramp(cs), ramp(grip)
    c = Canvas(W, H)
    x = W / 2
    m = c.shape([(x, .6, 1), (x + 4, 9, 1), (x + 3.6, 58, 1), (x - 3.6, 58, 1), (x - 4, 9, 1)])
    c.part(m, B, 2, [(c.shape([(x, 0, 1), (x - 5, 9, 1), (x - 5, 59, 1), (x, 59, 1)]), 3), (c.shape([(x - .6, 6, 1), (x + .6, 6, 1), (x + .6, 58, 1), (x - .6, 58, 1)], level=.4), 1), (c.shape([(x + 2, 8, 1), (x + 5, 9, 1), (x + 5, 58, 1), (x + 2, 58, 1)]), 1)], line=0)
    c.put(c.shape([(x - 3, 9, 1), (x - 2, 9, 1), (x - 2, 40, 1), (x - 3, 40, 1)], level=.4), B[4])
    for y in (14, 22, 30, 38, 46):  # runes along the middle
        c.dots(int(x) - 1, y, ['a.', 'aa', '.a'], {'a': B[4]})
    g = c.shape([(x, 55), (x + 6, 58.6), (x + 12.4, 55.6, 1), (x + 10, 62.6), (x + 4, 64.6), (x - 4, 64.6), (x - 10, 62.6), (x - 12.4, 55.6, 1), (x - 6, 58.6)])
    c.part(g, GOLD, 2, [(c.lock([(x - 11, 57), (x - 6, 60), (x, 57), (x + 6, 60), (x + 11, 57)], 1.4, tip=1, root=1), 3), (c.lock([(x - 9, 62.6), (x, 64), (x + 9, 62.6)], 1.2), 1)], line=0)
    c.dots(int(x) - 2, 58, ['.bb.', 'baab', 'baab', '.bb.'], {'a': B[4], 'b': B[1]})
    h = c.shape([(x - 2.6, 64, 1), (x + 2.6, 64, 1), (x + 2.6, 78, 1), (x - 2.6, 78, 1)])
    c.part(h, G, 1, line=0)
    for y in range(66, 78, 3):
        c.put(c.shape([(x - 3, y + 1, 1), (x + 3, y - .4, 1), (x + 3, y + .8, 1), (x - 3, y + 2.2, 1)], level=.4) & h, G[2])
    c.part(c.shape([(x, 76.6), (x + 4, 80), (x, 84), (x - 4, 80)]), GOLD, 2, [(c.shape([(x - 2, 80), (x, 78), (x + 1, 80), (x - .6, 81)]), 3)], line=0)
    c.outline(tuple(int(v * .5) for v in B[0]))
    return c


SWORDS = {'lam': ('#12407a #3a8ad0 #7accf0 #c0f0ff #ffffff', '#101c4a #22409a #5a84e0'), 'do': ('#6a0a14 #c02430 #f05a50 #ffb09a #fff0e4', '#1c0a10 #4a1420 #96303c'), 'hong': ('#96286a #e060a4 #ff9ccc #ffd6ea #ffffff', '#5a1c54 #a03c90 #e488c8'),
          'tim': ('#3c1a86 #7c46dc #b084ff #e0ccff #ffffff', '#160c30 #34206a #6a48b4'), 'vang': ('#8a5210 #dc9c2c #ffd25c #fff0b0 #ffffff', '#6a1c10 #b04020 #ec8448')}


def level(c, m, a, colour=(255, 255, 255)):
    """A part of a mask: how much of the light behind comes through."""
    c.px[m] = (*colour, a)


def wing(W=128, H=128):
    """The left one, its root at 95% 82%: a mask, coloured by the page."""
    c = Canvas(W, H)
    rx, ry = 121, 105
    for n, l0, l1, wide, r0, lo, hi in ((11, 118, 58, 13, 26, 150, 255), (9, 80, 44, 12, 14, 200, 255), (7, 50, 30, 11, 4, 255, 255)):
        for i in range(n):
            t = i / (n - 1)
            a = math.radians(122 + 78 * t) if n == 11 else math.radians(124 + 72 * t)
            l = l0 + (l1 - l0) * t ** 1.2
            dx, dy = math.cos(a), -math.sin(a)
            bend = -.16 * (1 - t)
            tip = (rx + dx * l + dy * l * bend, ry + dy * l - dx * l * bend - 4)
            q = [(rx + dx * r0 * .3, ry + dy * r0 * .3), (rx + dx * l * .55, ry + dy * l * .55 - 5), tip]
            m = c.lock(q, wide, tip=.28, root=.45, fat=.55)
            level(c, grow(m), 0); level(c, m, lo)
            level(c, m & ~shift(m, 1, 2), hi); level(c, m & ~shift(m, -1, -2), max(90, lo - 80))
            level(c, c.lock(q, 1.1, tip=1, root=1) & m, max(110, lo - 60))
    return c


RUNES = ['.#.###.#.#.####', '###..#.#.#..###', '#.##.##.#.##.##', '.#..#.####.#.#.', '#.#.#.###.#.#.#', '##.#.###.#.#.##', '.##.#..##.#.##.', '###.#.###.#.###']


def array(W=168):
    """The array of runes behind him, a mask as well."""
    c = Canvas(W, W)
    y, x = np.mgrid[0:W, 0:W] + .5
    o = W / 2
    r, a = np.hypot(x - o, y - o), np.arctan2(y - o, x - o)
    for r0, w, k in ((81.5, 1.6, 255), (77.6, .9, 170), (60.5, 1.4, 255), (57, .8, 150), (25, 1.4, 255), (21.6, .8, 160)):
        level(c, np.abs(r - r0) < w * .72, k)
    level(c, (np.abs(r - 79.6) < 1.2) & (np.floor(a / TAU * 72) % 3 == 0), 200)
    P = [(o + 56 * math.cos(i * TAU / 8 + TAU / 16), o + 56 * math.sin(i * TAU / 8 + TAU / 16)) for i in range(8)]
    for i in range(8):
        level(c, c.lock([(*P[i], 1), (*P[(i + 3) % 8], 1)], 1.3, tip=1, root=1, level=.45) & (r > 26), 190)
    for i in range(24):  # the ring of signs
        t = i / 24 * TAU
        cx, cy = o + 69 * math.cos(t), o + 69 * math.sin(t)
        if i % 3 == 0:  # a trigram, lying along the ring
            for j in range(3):
                rr = 69 + (j - 1) * 3.4
                half = 6.2 / rr
                d = np.abs((a - t + math.pi) % TAU - math.pi)
                level(c, (np.abs(r - rr) < .95) & (d < half) & ((d > .02) | ((i // 3 >> j) & 1 == 0)), 255)
        else:
            s = RUNES[i % 8]
            c.dots(int(cx) - 1, int(cy) - 2, [s[j * 3:j * 3 + 3] for j in range(5)], {'#': (255, 255, 255)})
    # the two halves of all things in the middle
    d = r < 18
    up = (y < o) ^ (np.hypot(x - (o - 9), y - o) < 9) ^ False
    yang = d & ((x < o) & (np.hypot(x - o, y - (o + 9)) >= 9) | (np.hypot(x - o, y - (o - 9)) < 9))
    level(c, d & ~yang, 70); level(c, yang, 255)
    level(c, np.hypot(x - o, y - (o - 9)) < 2.8, 60); level(c, np.hypot(x - o, y - (o + 9)) < 2.8, 255)
    return c


def flame(k=0, W=16, H=48):
    c = Canvas(W, H)
    c.move = lambda x, y: (x + math.sin(y * .2 + k * TAU / 4) * 1.6 * (1 - y / H), y)
    for q, a in (('8,1! 11,14 14.6,26 15,37 11.6,45 8,47 4.4,45 1,37 1.6,27 5,17', 130), ('8,13! 10.6,24 12.4,34 11,42 8,45 5,42 3.6,34 5.6,25', 200), ('8,25! 9.8,33 10,40 8,43 6,40 6.4,33', 255)):
        level(c, c.shape(q), a)
    return c


def burst(W=132):
    """A ring of rays round them."""
    c = Canvas(W, W)
    y, x = np.mgrid[0:W, 0:W] + .5
    o = W / 2
    r, a = np.hypot(x - o, y - o), (np.arctan2(y - o, x - o) / TAU + 1) * 16 % 1
    level(c, np.abs(r - 50) < 1.6, 255); level(c, np.abs(r - 46) < .8, 140)
    level(c, (r > 53) & (r < 53 + 11 * (1 - np.abs(a - .5) * 4)), 210)
    level(c, (np.abs(r - 43) < 1) & (np.abs(a - .5) < .2), 170)
    return c


def gust(W=120, H=18):
    c = Canvas(W, H)
    for x in range(W):
        t = x / W
        y = 9 + 5 * math.sin(t * 5.4 + .4) * (1 - t * .4)
        a = min(1, t * 2.2) * min(1, (1 - t) * 4)
        for j in range(2 if .3 < t < .85 else 1):
            c.px[int(y) + j, x] = (255, 255, 255, int(255 * round(a * 4) / 4))
    return c


def petal():
    c = Canvas(9, 7)
    c.dots(0, 0, ['...aab...', '.aabbbcc.', 'aabbbbccd', '.abbcccd.', '..bccd...'], {'a': hexa('#fff0f6'), 'b': hexa('#ffd0e2'), 'c': hexa('#ffa8c8'), 'd': hexa('#e87aa6')})
    return c


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def dither(c, m, v, R):
    """Between the colours of a ramp by a pattern: v from 0 to 1."""
    H, W = v.shape
    y, x = np.mgrid[0:H, 0:W]
    q = np.clip(v, 0, .9999) * (len(R) - 1)
    i = np.floor(q + BAYER[y % 4, x % 4]).astype(int)
    for k in range(len(R)):
        c.px[m & (i == k)] = (*R[k], 255)


def clouds(W=360, H=64, seed=2, R='#8fc4cc #c4e4e6 #e8f8f6 #ffffff'):
    """A bank of cloud, its two ends alike, solid below."""
    c = Canvas(W, H)
    R = ramp(R)
    g = np.random.default_rng(seed)
    y, x = np.mgrid[0:H, 0:W] + .5
    n = W // 4
    B = [(g.uniform(0, W), 26 + 30 * (i / n) ** .6 + g.uniform(-3, 3), 7 + 11 * (i / n) ** .5 * g.uniform(.7, 1.2)) for i in range(n)]
    for bx, by, r in B:
        dx = (x - bx + W / 2) % W - W / 2
        d = np.hypot(dx, (y - by) * 1.3)
        c.put(d < r, R[2]); c.put((d < r) & (np.hypot(dx + r * .2, (y - by) * 1.3 + r * .3) > r * .9), R[1]); c.put(np.hypot(dx + r * .2, (y - by) * 1.3 + r * .36) < r * .6, R[3])
    c.px[(y > 44) & (c.px[..., 3] == 0)] = (*R[2], 255)
    m = y > 52
    dither(c, m, (y - 40) / 16, R[2:])
    return c


def peaks(W=480, H=300):
    """The mountains he comes from: a great moon, peaks in the mist, islands in the air with their halls."""
    c = Canvas(W, H)
    y, x = np.mgrid[0:H, 0:W] + .5
    all_ = np.ones((H, W), bool)
    dither(c, all_, y / H * 1.06, ramp('#0e3148 #14455c #1d5f72 #2f8088 #58a6a4 #92cbc0 #cfe9dc'))
    g = np.random.default_rng(12)
    for i in range(70):
        a, b = int(g.uniform(0, W)), int(g.uniform(0, 120))
        c.dots(a, b, ['.w.', 'www', '.w.'] if i % 9 == 0 else ['w'], {'w': hexa('#bfeee8' if i % 2 else '#ffffff')})
    mx, my = 358, 82
    d = np.hypot(x - mx, y - my)
    for r, k in ((78, '#3f8f94'), (66, '#7fbfb4'), (56, '#d8e8c4')):
        c.put((d < r) & (BAYER[(y.astype(int)) % 4, x.astype(int) % 4] < .5) & (d >= 48), hexa(k))
    c.put(d < 48, hexa('#fff6d4')); c.put((d < 48) & (np.hypot(x - mx + 8, y - my + 8) > 46), hexa('#ffe6ac'))
    for a, b, r in ((340, 70, 6), (372, 92, 9), (352, 104, 4), (378, 64, 4)):
        c.put((np.hypot(x - a, (y - b) * 1.2) < r), hexa('#f6e2ac'))
    def ridge(base, amp, seed, R, snow=None, n=7):
        h = np.random.default_rng(seed)
        top = np.full(W, 1e9)
        for i in range(n):
            px_, w, ht = h.uniform(-20, W + 20), h.uniform(26, 52), h.uniform(.55, 1) * amp
            u = np.abs(np.arange(W) + .5 - px_) / w
            top = np.minimum(top, base - ht * np.clip(1 - u ** 1.25, -1, 1))
        top = np.minimum(top, base) + h.integers(-1, 2, W)
        m = y > top[None, :]
        dep = (y - top[None, :])
        dither(c, m, np.clip(dep / (H - base + amp * .8), 0, 1), R)
        slope = np.gradient(np.convolve(np.pad(top, 3, mode='edge'), np.ones(7) / 7, 'valid'))
        c.put(m & (slope[None, :] < -.25) & (dep < amp * .8) & ((x.astype(int) + (y * 1.6).astype(int)) % 7 < 3), R[1])
        if snow:
            c.put(m & (dep < 9 + 5 * np.sin(x * .9)) & (top[None, :] < base - amp * .5), hexa(snow))
        return top
    ridge(214, 120, 5, ramp('#4f9a9e #6db2b0 #9fd0c6 #cfe9dc'), n=8)
    ridge(238, 116, 21, ramp('#2a7480 #3f8d92 #7cbab2 #c4e6da'), '#d8f2ea', n=6)
    t = ridge(276, 112, 33, ramp('#164a5a #22626e #4a9494 #b4dccf'), n=5)
    for a in range(4, W, 5):  # pines along the nearest ridge
        if t[a] > 170 and g.random() < .7:
            h = g.integers(7, 14)
            for j in range(h):
                w = (j % 4) * .9 + j * .22
                c.put((np.abs(x - a) < w + .6) & (np.floor(y) == int(t[a]) - h + j + 2), hexa('#0f3a48'))
    def island(cx, cy, w, hall):
        rock, grass = ramp('#1a4450 #2c6470 #4a8a8e #7ab4ac'), ramp('#1c6a5a #2f9a78 #6ad09a #b4f0b4')
        m = c.shape([(cx - w, cy, 1), (cx - w * .8, cy + w * .22), (cx - w * .46, cy + w * .4), (cx - w * .3, cy + w * .74), (cx - w * .06, cy + w * 1.05, 1), (cx + w * .12, cy + w * .66), (cx + w * .42, cy + w * .46), (cx + w * .7, cy + w * .2), (cx + w, cy, 1)])
        c.part(m, rock, 1, [(c.lock([(cx - w * .5, cy), (cx - w * .3, cy + w * .4), (cx - w * .1, cy + w)], w * .2), 2), (c.lock([(cx + w * .3, cy), (cx + w * .2, cy + w * .4), (cx, cy + w * .9)], w * .22), 0), (c.lock([(cx - w * .75, cy + 1), (cx - w * .5, cy + w * .3)], w * .1), 3)], line=0)
        m = c.shape([(cx - w - 2, cy), (cx - w * .6, cy - 5), (cx, cy - 7), (cx + w * .6, cy - 5), (cx + w + 2, cy), (cx + w * .6, cy + 4), (cx + w * .2, cy + 3), (cx - w * .2, cy + 6), (cx - w * .6, cy + 3)])
        c.part(m, grass, 2, [(shift(m, 0, 4) & m, 1), (c.lock([(cx - w * .7, cy - 3), (cx, cy - 5), (cx + w * .6, cy - 3)], 2), 3)], line=0)
        if hall:  # a hall of so many storeys
            hx, by = cx - w * .16, cy - 5
            for i in range(hall):
                ww = 13 - i * 2.6
                yy = by - i * 14
                b = c.shape([(hx - ww * .7, yy, 1), (hx - ww * .7, yy - 9, 1), (hx + ww * .7, yy - 9, 1), (hx + ww * .7, yy, 1)])
                c.part(b, ramp('#8a5a3a #e6d2a8 #fff2cc'), 1, [(c.shape([(hx - 2, yy, 1), (hx - 2, yy - 6, 1), (hx + 2, yy - 6, 1), (hx + 2, yy, 1)]), hexa('#7a2a20') if i == 0 else hexa('#ffb84a'))], line=0)
                rf = c.shape([(hx - ww * 1.5, yy - 9.6, 1), (hx - ww * .9, yy - 11.4), (hx - ww * .5, yy - 16, 1), (hx + ww * .5, yy - 16, 1), (hx + ww * .9, yy - 11.4), (hx + ww * 1.5, yy - 9.6, 1), (hx + ww * .7, yy - 8, 1), (hx - ww * .7, yy - 8, 1)])
                c.part(rf, ramp('#5a1a1c #a83a30 #e0664a #ffa070'), 2, [(shift(rf, 0, 3) & rf, 1), (rf & ~shift(rf, 0, 1), 3)], line=0)
            c.put(c.lock([(hx, by - hall * 14 - 6), (hx, by - hall * 14 + 1)], 2, tip=.5, root=1), GOLD[2])
        for dx, h in ((.5, 17), (.72, 12), (-.72, 14)):  # pines
            tx = cx + w * dx
            c.put(c.lock([(tx, cy - 2), (tx, cy - h)], 1.8, tip=1, root=1), HORN[1])
            for j in range(3):
                q = c.shape([(tx - 7 + j * 1.6, cy - h * .45 - j * 4.4), (tx, cy - h * .45 - j * 4.4 - 6), (tx + 7 - j * 1.6, cy - h * .45 - j * 4.4), (tx, cy - h * .45 - j * 4.4 + 2)])
                c.part(q, ramp('#0f4a48 #1f7a66 #52b88a'), 1, [(q & ~shift(q, 1, 2), 2)], line=0)
        for i in range(int(w * .7)):  # water falling from its edge
            c.dots(int(cx + w * .84), int(cy + 3 + i), ['ab' if (i // 2) % 2 else 'ba'], {'a': hexa('#ffffff'), 'b': hexa('#a8ecec')})
    island(74, 96, 50, 3)
    island(438, 168, 38, 2)
    island(226, 58, 20, 0)
    k = clouds(W, 64, 4, '#78b4b8 #b4dcd8 #dcf2ec #ffffff')
    c.stamp(_place(k, W, H, 0, H - 50))
    for a, b, s in ((40, 150, 5), (250, 118, 7), (330, 186, 6), (130, 200, 8)):  # shreds of mist
        q = clouds(90, 26, s, '#8cc6c6 #bfe4de #e4f6f0 #ffffff')
        q.px[17:] = 0
        yy, xx = np.mgrid[0:26, 0:90] + .5
        q.px[np.hypot((xx - 45) / 44, (yy - 10) / 9) > 1] = 0
        c.stamp(_place(q, W, H, a, b))
    return c


def _place(k, W, H, dx, dy):
    o = Canvas(W, H)
    w, h = min(k.w, W - dx), min(k.h, H - dy)
    o.px[dy:dy + h, dx:dx + w] = k.px[:h, :w]
    return o


def glow_dot(r):
    """Light in steps, for the canvas of feats.js: a mask of its strength."""
    n = 2 * r
    y, x = np.mgrid[0:n, 0:n]
    d = np.hypot(x + .5 - r, y + .5 - r) / r
    v = np.clip(1 - d, 0, 1) ** 1.5 * 5
    i = np.clip(np.floor(v + BAYER[y % 4, x % 4] * .9), 0, 5)
    c = Canvas(n, n)
    c.px[..., :3] = 255
    c.px[..., 3] = (i / 5 * 235).astype(np.uint8)
    return c


def save(im, name, k=1):
    im = im.image() if isinstance(im, Canvas) else im
    im = im.resize((im.width * k, im.height * k), 0) if k > 1 else im
    im.save(f'{ART}{name}.webp', lossless=True, quality=95, method=6, exact=False)
    print(name, im.size)


WANT = {
    'rong': lambda: (save(dragon_head(), 'tien/rong-dau'), save(dragon_body(), 'tien/rong-than')),
    'sen': lambda: save(sheet([lotus(o) for o in (.08, .3, .55, .8, 1)]), 'tien/sen'),
    'hac': lambda: save(sheet([crane(f) for f in (1, .55, .05, -.45, -.8)]), 'tien/hac'),
    'xe': lambda: save(sheet([rift(o, s) for o, s in ((.12, 0), (.35, 1), (.6, 2), (.85, 3), (1, 4), (1, 5), (1, 6))]), 'tien/xe'),
    'may': lambda: save(sheet([storm(0), storm(1)]), 'tien/may-set'),
    'kiem': lambda: [save(sword(*v), f'buoc/kiem-{k}', 3) for k, v in SWORDS.items()],
    'canh': lambda: save(wing(), 'tien/canh', 3),
    'tran': lambda: save(array(), 'tien/tran', 4),
    'lua': lambda: save(flame(), 'tien/lua', 3),
    'vong': lambda: save(burst(), 'tien/vong', 3),
    'gio': lambda: save(gust(), 'tien/gio', 3),
    'hoa': lambda: save(petal(), 'tien/canh-hoa', 3),
    'nui': lambda: (save(peaks(), 'tien/nui'), save(clouds(), 'tien/may')),
}
if __name__ == '__main__':
    for k in sys.argv[1:] or WANT:
        WANT[k]()
