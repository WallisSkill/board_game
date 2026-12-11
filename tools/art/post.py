"""Pillow touch-ups on raw pictures before packing (no new generation). Usage: python post.py"""
from PIL import Image, ImageFilter
import numpy as np

yy, xx = np.mgrid[0:1024, 0:1024]
R = np.hypot(xx - 512, yy - 512)


def arr(im):
    return np.asarray(im).astype(np.float32)


def out(a, path):
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(path)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def table_night():
    """Day card table -> the same table by moonlight."""
    im = Image.open('raw/table_3.png').convert('RGB')
    a, hsv = arr(im) / 255, arr(im.convert('HSV'))
    red = (((hsv[..., 0] < 14) | (hsv[..., 0] > 235)) & (hsv[..., 1] > 110)).astype(np.uint8) * 255
    w = arr(Image.fromarray(red).filter(ImageFilter.GaussianBlur(3)))[..., None] / 255
    lum = (a @ np.array([0.3, 0.55, 0.15]))[..., None]
    cloth = np.clip(lum * 2.2, 0, 1) * np.array([0.42, 0.30, 0.95])
    rest = a * 0.55 + lum * np.array([0.35, 0.42, 0.62])
    out(np.clip(cloth * w + rest * (1 - w), 0, 1) * 0.92 * 255, 'raw/xmscene/table_night_tint.png')


def night_nomoon():
    """Night village without its moon (the Ma Sói effects animate their own moon)."""
    im = Image.open('raw/a_village_night_2.png').convert('RGB')
    a, low = arr(im).copy(), arr(im.filter(ImageFilter.GaussianBlur(12)))
    det, cx, cy, r0 = a - low, 605, 65, 98
    x0, x1, y1 = cx - r0, cx + r0, cy + r0
    t = np.linspace(0, 1, x1 - x0)[None, :, None]
    base = low[:y1, x0 - 8:x0 - 7] * (1 - t) + low[:y1, x1 + 8:x1 + 9] * t
    gy, gx = np.mgrid[0:y1, x0:x1]
    fill = base + det[:y1, x0 - 196:x1 - 196] * np.clip((130 - gy) / 25, 0, 1)[..., None]  # stars from the sky to the left
    m = smooth((r0 - np.hypot(gx - cx, gy - cy)) / 34)[..., None]
    a[:y1, x0:x1] = a[:y1, x0:x1] * (1 - m) + fill * m
    out(a, 'raw/wfx/night_nomoon.png')


def moon():
    """Moon disc with its dark seas lifted (the page masks sprites by brightness), plus a halo."""
    disc = Image.open('raw/wfx/moon_21.png').convert('L').crop((87, 84, 937, 934)).resize((600, 600), Image.LANCZOS)
    body = np.zeros((1024, 1024))
    body[212:812, 212:812] = .62 + .38 * (arr(disc) / 255) ** .8
    m = np.clip((299 - R) / 3, 0, 1)
    halo = .55 * np.exp(-np.clip(R - 296, 0, None) / 70) * np.clip((505 - R) / 120, 0, 1)
    lum = body * m + halo * (1 - m)
    out(np.dstack([lum, lum * .965, lum * .85]) * 255, 'raw/wfxb/moon_cut.png')


def sun():
    """Core of the sun picture, faded out before its outer rings."""
    cx, cy, k = 516, 493, 255
    s = Image.open('raw/wfxb/sun_34.png').convert('RGB').crop((cx - k, cy - k, cx + k, cy + k)).resize((1024, 1024), Image.LANCZOS)
    out(arr(s) * smooth((455 - R) / 170)[..., None], 'raw/wfxb/sun_cut.png')


def shield():
    """Only the luminous inner shield of the picture, with a blue glow around it."""
    cx, cy, k = 530, 585, 290
    s = Image.open('raw/wfxc/shield_42.png').convert('RGB').crop((cx - k, cy - k, cx + k, cy + k)).resize((1024, 1024), Image.LANCZOS)
    a = arr(s) / 255
    blue = np.clip((a[..., 2] - a[..., 0] - .22) / .45, 0, 1) * np.clip((470 - R) / 40, 0, 1)
    glow = arr(Image.fromarray((blue * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(34))) / 255
    o = a * np.array([1, 1.05, 1.05]) * blue[..., None] + np.array([.1, .45, 1.0]) * (glow * (1 - blue) * .6)[..., None]
    out(o * np.clip((505 - R) / 60, 0, 1)[..., None] * 255, 'raw/wfxc/shield_cut.png')


def smoke():
    """Brighter poison smoke on true black."""
    a = arr(Image.open('raw/wfx/smoke_poison_21.png').convert('RGB'))
    out(np.clip(a - 22, 0, None) * 1.55, 'raw/wfx/smoke_poison_lift.png')


def lift():
    """Brighten sprites that the page's brightness mask would otherwise make see-through."""
    for k, gamma in (('bear-growl_1', .5), ('white-wolf_2', .7)):
        a = np.clip(arr(Image.open(f'raw/wsfx/{k}.png').convert('RGB')) - 14, 0, None) / 241
        lum = a.max(axis=2, keepdims=True)
        out(a / np.maximum(lum, 1e-3) * lum ** gamma * np.clip(lum / .03, 0, 1) * 255, f'raw/wsfx/{k}_lift.png')

    # reds and purples count as dark in a brightness mask: push them towards white a little
    for k in ('lovers_1', 'cult_2'):
        a = np.clip(arr(Image.open(f'raw/wsfx/{k}.png').convert('RGB')) - 14, 0, None) / 241
        out((a + .32 * a.max(axis=2, keepdims=True)) * 255, f'raw/wsfx/{k}_lift.png')


for f in (table_night, night_nomoon, moon, sun, shield, smoke, lift):
    f()
    print('done', f.__name__)
