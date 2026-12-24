"""What the pictures of paint2.py need before the page can use them; the pack_*.py of each game call these."""
import json, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

L = Image.LANCZOS


def cover(im, w, h, top=0.5, zoom=1.0):
    """Fills w by h, cutting what sticks out; zoom takes a smaller middle."""
    s = max(w / im.width, h / im.height) * zoom
    im = im.resize((round(im.width * s), round(im.height * s)), L)
    x, y = (im.width - w) // 2, int((im.height - h) * top)
    return im.crop((x, y, x + w, y + h))


def save(im, path, limit):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for q in range(88, 34, -6):
        im.save(path, 'WEBP', quality=q, method=6, alpha_quality=90)
        if os.path.getsize(path) <= limit:
            break
    print(f'{os.path.getsize(path) / 1024:6.1f} KB q{q} {im.size} {os.path.basename(path)}')


def cut(im, near=26, soft=14, shadow=0):
    """The thing on a plain light background: transparent wherever the background reaches in from the edge. shadow: how much
    darker than the background a grey pixel may be and still count as background (the shadow on the ground)."""
    a = np.asarray(im.convert('RGB'), np.float32)
    rim = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    bg = np.median(rim, 0)
    d = np.abs(a - bg).max(2)
    flat = a.max(2) - a.min(2) < 26
    back = (d < near) | (flat & (a.mean(2) > bg.mean() - shadow))
    lab, _ = ndimage.label(back)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    out = np.isin(lab, edge[edge > 0])
    keep = ndimage.binary_opening(~out, iterations=3)
    lab, n = ndimage.label(keep)
    if n > 1:  # the biggest piece, and what is not much smaller
        size = ndimage.sum(keep, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i in range(n) if size[i] > 0.06 * size.max()])
    keep = ndimage.binary_erosion(keep, iterations=2)
    al = Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(soft / 10))
    out = im.convert('RGBA')
    out.putalpha(al)
    return out


def trim(im, pad=0.03):
    x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    p = round(max(x1 - x0, y1 - y0) * pad)
    return im.crop((x0 - p, y0 - p, x1 + p, y1 + p))


def onto(im, w, h, foot=False):
    """Fits a cut out thing into w by h, in the middle or standing at the foot."""
    s = min(w / im.width, h / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), L)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    out.paste(im, ((w - im.width) // 2, h - im.height if foot else (h - im.height) // 2))
    return out


def parted(im, floor=1, small_part=0.3):
    """Cut out along its outline and by colour, and where the two do not agree (white fur on grey, a glow round a balloon) water
    settles it: it rises from what is surely the thing and what is surely backdrop, and they meet at the sharpest line between them. floor: nothing
    stands lower than this part of the picture; small_part: how small a piece of it may be beside the biggest."""
    small = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    b = np.asarray(small.filter(ImageFilter.GaussianBlur(0.8)), np.float32)
    h, w = b.shape[:2]
    y = np.arange(h)[:, None] / h
    # The backdrop has a colour of its own on every line of the picture, read off at both sides.
    left, right = (ndimage.gaussian_filter1d(np.median(e, 1), 3, axis=0)[:, None] for e in (b[:, 2:14], b[:, -14:-2]))
    t = np.linspace(0, 1, w)[None, :, None]
    bg = left * (1 - t) + right * t
    line = np.max([np.hypot(ndimage.sobel(b[..., c], 1), ndimage.sobel(b[..., c], 0)) / 8 for c in range(3)], 0)
    shade = (b * bg).sum(2) / (bg * bg).sum(2)
    off = np.abs(b - bg * shade[..., None]).max(2)
    rim = np.zeros((h, w), bool)
    rim[:3] = rim[-3:] = rim[:, :3] = rim[:, -3:] = True

    def reach(m):  # what can be reached from the edge of the picture
        lab, _ = ndimage.label(ndimage.binary_erosion(m | rim, iterations=1, border_value=1))
        return np.isin(lab, np.setdiff1d(np.unique(lab[rim]), 0))

    like = reach(((off < 13) & (shade > 0.88) & (shade < 1.07) & (line < 5)) | ((y > 0.72) & (off < 24) & (shade > 0.2) & (shade < 1.1) & (line < 6)))
    calm = reach((line < 3.2) & (off < 34))  # no line in between
    m = np.zeros((h, w), np.int16)
    m[ndimage.binary_erosion(~calm & ~like, iterations=5)] = 2
    m[(calm & like) | rim] = 1
    keep = ndimage.watershed_ift(np.clip(line * 9, 0, 255).astype(np.uint8), m, np.ones((3, 3), int)) == 2
    keep = ndimage.binary_opening(keep, iterations=1)
    lab, n = ndimage.label(~keep)  # holes: only what is exactly the backdrop, between legs or behind a handle, stays one
    for i in range(1, n + 1):
        q = lab == i
        if not (q & rim).any() and not (q.sum() > 260 and np.abs(b - bg).max(2)[q].mean() < 12):
            keep |= q
    low = round(h * 0.8)
    keep[low:] = ndimage.binary_opening(keep, iterations=5)[low:]
    keep[round(h * floor):] = False
    lab, n = ndimage.label(keep)
    size = ndimage.sum(keep, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i in range(n) if size[i] > small_part * size.max()])
    al = Image.fromarray((ndimage.binary_erosion(keep) * 255).astype('uint8')).resize(im.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.4))
    o = im.convert('RGBA')
    o.putalpha(al)
    return trim(o, 0.004)


def rim(im, color, width):
    """A line round a cut out thing, so that it stands out on the board."""
    a = im.getchannel('A')
    big = a.filter(ImageFilter.MaxFilter(width * 2 + 1)).filter(ImageFilter.GaussianBlur(1))
    out = Image.new('RGBA', im.size, color + (0,))
    out.putalpha(big)
    return Image.alpha_composite(out, im)


def dye(im, ramp):
    """Paints the same thing in another colour: light and shade stay, the colour comes from a ramp from dark to light."""
    a = np.asarray(im, np.float32)
    v = a[..., :3].max(2) * 0.72 + a[..., :3].min(2) * 0.28
    al = a[..., 3] > 200
    lo, hi = np.percentile(v[al], 1), np.percentile(v[al], 99.6)
    t = np.clip((v - lo) / (hi - lo), 0, 1)
    c = np.array([[int(x[i:i + 2], 16) for i in (1, 3, 5)] for _, x in ramp], np.float32)
    at = [p for p, _ in ramp]
    rgb = np.stack([np.interp(t, at, c[:, i]) for i in range(3)], 2)
    return Image.fromarray(np.dstack([rgb, a[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA')


def glow(im, size, black=16, edge=0.16):
    """Something painted on black: transparent where it is dark, and fading out towards the edge of the picture."""
    a = np.asarray(cover(im.convert('RGB'), size, size), np.float32)
    m = a.max(2)
    al = ndimage.gaussian_filter(np.clip((m - black) / (110 - black), 0, 1) ** 0.8, 1.2)  # smooth: grain in it weighs a lot
    y, x = np.mgrid[-1:1:size * 1j, -1:1:size * 1j]
    al *= np.clip((1 - np.hypot(x, y) / 1.12) / edge, 0, 1)
    rgb = np.clip(a / np.maximum(al, 0.25)[..., None], 0, 255)
    return Image.fromarray(np.dstack([rgb, al * 255]).astype('uint8'), 'RGBA')


def manifest(path, name, data, by):
    open(path, 'w', encoding='utf-8', newline='\n').write(f'// Generated by tools/art/{by}. Do not edit by hand.\nexport const {name} = {json.dumps(data, indent=2, ensure_ascii=False)};\n')
