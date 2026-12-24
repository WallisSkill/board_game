# A brush for true pixel figures: shapes are given by their points in pixels of the figure, and land on the grid without soft edges.
import math
import numpy as np
from PIL import Image, ImageDraw

SS = 8


def hexa(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def ramp(s):
    """Colours from the darkest to the lightest."""
    return [hexa(c) for c in s.split()]


def pts(s):
    """'x,y x,y! ...' -> points, ! marks a sharp corner."""
    if not isinstance(s, str):
        return [(p[0], p[1], len(p) > 2 and bool(p[2])) for p in s]
    out = []
    for w in s.split():
        k = w.endswith('!')
        x, y = w.rstrip('!').split(',')
        out.append((float(x), float(y), k))
    return out


def curve(ps, closed=True, n=10):
    """A smooth line through the points (Catmull-Rom), broken at the sharp ones."""
    m, out = len(ps), []
    for i in range(m if closed else m - 1):
        a, b = ps[i], ps[(i + 1) % m]
        p = ps[i - 1] if (closed or i > 0) and not a[2] else a
        q = ps[(i + 2) % m] if (closed or i + 2 < m) and not b[2] else b
        for k in range(n):
            t = k / n
            f = lambda j: 0.5 * (2 * a[j] + (b[j] - p[j]) * t + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * t * t + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * t ** 3)
            out.append((f(0), f(1)))
    if not closed:
        out.append(ps[-1][:2])
    return out


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = np.zeros((h, w, 4), np.uint8)
        self.move = lambda x, y: (x, y)  # bends everything that is drawn (wind, breath)
        self.base = lambda x, y: (x, y)  # where the figure stands and how tall it is, after that
        self.off = (0, 0)  # the same for the pixels set by hand

    def to(self, p):
        return self.base(*self.move(*p))

    def at(self, x, y):
        """The pixel where a point comes to lie, for what is set by hand."""
        return tuple(int(round(v)) for v in self.to((x, y)))

    def _mask(self, poly, level=0.5):
        o = np.zeros((self.h, self.w), bool)
        X, Y = [p[0] for p in poly], [p[1] for p in poly]  # only the part of the canvas it lies on
        x0, y0 = max(0, math.floor(min(X)) - 1), max(0, math.floor(min(Y)) - 1)
        x1, y1 = min(self.w, math.ceil(max(X)) + 2), min(self.h, math.ceil(max(Y)) + 2)
        if x1 <= x0 or y1 <= y0:
            return o
        im = Image.new('L', ((x1 - x0) * SS, (y1 - y0) * SS))
        ImageDraw.Draw(im).polygon([((x - x0) * SS, (y - y0) * SS) for x, y in poly], fill=255)
        a = np.asarray(im, np.float32).reshape(y1 - y0, SS, x1 - x0, SS).mean((1, 3)) / 255
        o[y0:y1, x0:x1] = a >= level
        return o

    def shape(self, s, closed=True, level=0.5):
        return self._mask([self.to(p) for p in curve(pts(s), closed)], level)

    def lock(self, s, w, level=0.42, tip=0.0, root=0.55, fat=0.35):
        """A tapering lock or fold along a line: w its greatest width."""
        c = [self.to(p) for p in curve(pts(s), False, 14)]
        m, L, R = len(c), [], []
        for i, (x, y) in enumerate(c):
            x0, y0 = c[max(0, i - 1)]
            x1, y1 = c[min(m - 1, i + 1)]
            d = math.hypot(x1 - x0, y1 - y0) or 1
            t = i / (m - 1)
            k = root + (1 - root) * math.sin(min(1, t / fat) * math.pi / 2) if t < fat else tip + (1 - tip) * math.cos((t - fat) / (1 - fat) * math.pi / 2) ** 0.8
            r = w * k / 2
            L.append((x - (y1 - y0) / d * r, y + (x1 - x0) / d * r))
            R.append((x + (y1 - y0) / d * r, y - (x1 - x0) / d * r))
        return self._mask(L + R[::-1], level)

    def put(self, m, c, clip=None):
        if clip is not None:
            m = m & clip
        self.px[m] = (*c, 255)
        return m

    def part(self, m, ram, base, marks=(), line=0, soft=None):
        """A piece of the figure: its flat colour, shades and lights cut to it, and a dark line round it (line: which colour; None: no line)."""
        self.put(m, ram[base])
        for s, k in marks:
            self.put(s, ram[k] if isinstance(k, int) else k, m)
        if line is not None:
            e = m & ~inner(m)
            self.px[e] = (*(ram[line] if isinstance(line, int) else line), 255)
        return m

    def dots(self, x, y, rows, key):
        x, y = x + self.off[0], y + self.off[1]
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in key and 0 <= y + j < self.h and 0 <= x + i < self.w:
                    self.px[y + j, x + i] = (*key[ch], 255)

    def stamp(self, o, dx=0, dy=0):
        """Lays another canvas on this one, moved by whole pixels."""
        a = shift(o.px[..., 3] > 0, dx, dy)
        for k in range(3):
            self.px[..., k][a] = shift(o.px[..., k], dx, dy)[a]
        self.px[..., 3][a] = 255

    def comb(self):
        """Takes off the single pixels that hang down or stick out from an edge."""
        a = self.px[..., 3] > 0
        l, r, u, d = (~shift(a, *v) for v in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        self.px[a & ((l & r & d) | (u & d & (l | r)))] = 0

    def outline(self, c=(18, 14, 24)):
        """One dark pixel all round the figure."""
        a = self.px[..., 3] > 0
        e = grow(a) & ~a
        self.px[e] = (*c, 255)

    def image(self, k=1):
        im = Image.fromarray(self.px, 'RGBA')
        return im.resize((self.w * k, self.h * k), 0) if k > 1 else im


def shift(m, dx, dy):
    o = np.zeros_like(m)
    h, w = m.shape
    o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h - max(0, dy), max(0, -dx):w - max(0, dx)]
    return o


def inner(m):
    return m & shift(m, 1, 0) & shift(m, -1, 0) & shift(m, 0, 1) & shift(m, 0, -1)


def grow(m):
    return m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
