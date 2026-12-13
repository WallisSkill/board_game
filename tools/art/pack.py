"""Compress picked raw images to WebP in the repo and write the manifests.
Usage: python pack.py <repo_public_dir>     (reads picks.json and, if present, picks2.json next to this script)
picks.json:  {"roles": {"wolf": "raw/wolf_22.png", ...}, "scenes": {"village_night": "raw/...png", ...}}
picks2.json: {"<group>": {"<key>": "raw/<group>/<key>_<seed>.png", ...}, ...}  (groups from jobs2.py)
Writes public/img/manifest.js (ROLE_IMG, SCENE_IMG, CARD_IMG), public/img/fx/manifest.js (FX_IMG, Ma Sói effects),
public/art/mien-tay/manifest.js (MT_IMG) and public/art/meo-min/manifest.js (MM_IMG, Mèo Nổ).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
pub = sys.argv[1]
picks = json.load(open(f'{HERE}/picks.json', encoding='utf-8'))
picks2 = json.load(open(f'{HERE}/picks2.json', encoding='utf-8')) if os.path.exists(f'{HERE}/picks2.json') else {}
LIMIT = 150_000
FX_LIMIT = 70_000
SIZES = {'cardback': (400, 600), 'cardback_night': (400, 600), 'home_masoi': (1200, 0), 'home_xepmau': (1200, 0)}  # 0 = keep ratio
ALIASES = {'lovers': 'matchmaker', 'littlegirl': 'girl', 'little_girl': 'girl', 'beartamer': 'bear', 'bear_trainer': 'bear',
           'wolfcub': 'cub', 'wolf_cub': 'cub', 'white_wolf': 'whitewolf', 'wolf_seer': 'wolfseer', 'mute': 'silencer',
           'muter': 'silencer', 'twin': 'twins', 'sisters': 'twins', 'healer': 'doctor', 'cupid': 'matchmaker', 'tanner': 'fool'}
RING = {'r': (229, 56, 59), 'y': (242, 183, 5), 'g': (34, 165, 91), 'b': (47, 111, 224)}


def fit(im, w, h):
    """Resize to cover w x h, then crop (centered horizontally, slightly top-biased vertically)."""
    if not h:
        return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, int((im.height - h) * 0.35)
    return im.crop((x, y, x + w, y + h))


def glow_alpha(im, tint=None):
    """Glow-on-black picture -> RGBA: alpha from brightness, colour un-premultiplied. Optional tint recolours it."""
    a = np.asarray(im.convert('RGB'), dtype=np.float32) / 255
    lum = a.max(axis=2)
    alpha = np.clip((lum - 0.04) / 0.5, 0, 1) ** 0.9
    rgb = np.clip(a / np.maximum(lum[..., None], 1e-3), 0, 1)
    if tint:
        t = np.array(tint, dtype=np.float32) / 255
        core = np.clip((lum - 0.75) / 0.25, 0, 1)[..., None]  # keep a white-hot core
        rgb = t * (1 - core) + core
    # fade the outer edge so nothing is clipped by the square
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    alpha *= np.clip((1.02 - r) / 0.12, 0, 1)
    out = np.dstack([rgb, alpha]) * 255
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def circle(im, size):
    im = fit(im, size, size).convert('RGBA')
    m = Image.new('L', (size * 4, size * 4), 0)
    ImageDraw.Draw(m).ellipse((6, 6, size * 4 - 6, size * 4 - 6), fill=255)
    im.putalpha(m.resize((size, size), Image.LANCZOS))
    return im


def under_label(im, w, h, label=0.2):
    """Mèo Nổ card: the name covers the top of the card, so the subject is found on its flat background and scaled to
    fill the part below; whatever is missing around it is the background carried on."""
    a = np.asarray(im, dtype=np.float32)
    rim = np.concatenate([a[:12].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    far = np.abs(a - np.median(rim, axis=0)).max(axis=2) > 38
    xs, ys = np.nonzero(far.mean(axis=0) > 0.012)[0], np.nonzero(far.mean(axis=1) > 0.012)[0]
    x0, x1, y0, y1 = (xs[0], xs[-1], ys[0], ys[-1]) if len(xs) and len(ys) else (0, im.width, 0, im.height)
    top = round(h * label)
    s = min(w * 0.94 / (x1 - x0 + 1), (h - top) * 0.94 / (y1 - y0 + 1))
    s = max(s, w / im.width)  # a picture that fills its square keeps filling the card
    big = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    cx, cy = (x0 + x1) / 2 * s, (y0 + y1) / 2 * s
    left = round(cx - w / 2)
    if big.width >= w:
        left = min(max(left, 0), big.width - w)
    up = round(cy - top - (h - top) / 2)
    if y1 > im.height * 0.97:  # cut off by the bottom edge: keep that edge at the bottom of the card
        up = big.height - h
    pad = max(0, -left, -up, left + w - big.width, up + h - big.height)
    b = np.pad(np.asarray(big), ((pad, pad), (pad, pad), (0, 0)), mode='edge')
    return Image.fromarray(b[up + pad:up + pad + h, left + pad:left + pad + w])


def save(im, path, limit=LIMIT):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for q in (82, 76, 70, 64, 58, 52, 46, 40):
        im.save(path, 'WEBP', quality=q, method=6, alpha_quality=50)
        if os.path.getsize(path) <= limit:
            break
    print(f'{os.path.getsize(path) // 1024:4d} KB q{q} {os.path.relpath(path, pub)}')


def src(p):
    return Image.open(os.path.join(HERE, p)).convert('RGB')


roles, scenes, cards = {}, {}, {}
mt = {'char': {}, 'role': {}, 'card': {}, 'event': {}, 'item': {}, 'fx': {}}
for rid, p in picks.get('roles', {}).items():
    im = src(p)
    save(fit(im, 512, 640), f'{pub}/img/roles/{rid}.webp')
    save(fit(im, 160, 200), f'{pub}/img/roles/thumb/{rid}.webp')
    roles[rid] = f'/img/roles/{rid}.webp'
for name, p in picks.get('scenes', {}).items():
    w, h = SIZES.get(name, (1600, 0))
    save(fit(src(p), w, h), f'{pub}/img/scenes/{name}.webp')
    scenes[name] = f'/img/scenes/{name}.webp'

fx_img = {}
for key, p in picks2.get('wfx', {}).items():  # Ma Sói effects: opaque, sprites stay on black (masked by brightness in the page)
    im, dest = src(p), f'{pub}/img/fx/{key}.webp'
    if key == 'cardback':
        save(im.resize((640, 896), Image.LANCZOS), dest, 110_000)  # 5:7; the 4% squeeze keeps the border whole
    elif im.width > im.height * 1.3:
        save(fit(im, 1536, 0), dest, 110_000)
    else:
        a = np.asarray(fit(im, 512, 512), dtype=np.float32)
        yy, xx = np.mgrid[0:512, 0:512]
        edge = np.clip((258 - np.maximum(abs(xx - 256), abs(yy - 256))) / 26, 0, 1)[..., None]  # no hard cut at the square's edge
        a = np.clip(a - 10, 0, None) * (255 / 245) * edge
        save(Image.fromarray(a.astype(np.uint8)), dest, FX_LIMIT)
    fx_img[key] = f'/img/fx/{key}.webp'
for key, p in picks2.get('xmfx', {}).items():
    im = src(p)
    full = im.width > im.height * 1.3
    dest = f'{pub}/img/fx/{key}.webp'
    if full:
        save(fit(im, 1600, 0), dest, 120_000)
    elif key == 'ring':
        for c, rgb in RING.items():
            save(glow_alpha(fit(im, 512, 512), rgb), f'{pub}/img/fx/ring_{c}.webp', FX_LIMIT)
            scenes[f'fx_ring_{c}'] = f'/img/fx/ring_{c}.webp'
        continue
    else:
        save(glow_alpha(fit(im, 512, 512)), dest, FX_LIMIT)
    scenes[f'fx_{key}'] = f'/img/fx/{key}.webp'
for key, p in picks2.get('xmcard', {}).items():
    save(circle(src(p), 256), f'{pub}/img/cards/{key}.webp')
    cards[key] = f'/img/cards/{key}.webp'
for key, p in picks2.get('xmscene', {}).items():
    w, h = SIZES.get(key, (1600, 0))
    save(fit(src(p), w, h), f'{pub}/img/scenes/{key}.webp')
    scenes[key] = f'/img/scenes/{key}.webp'

MT = {'mtchar': ('char', 384, 384), 'mtrole': ('role', 256, 256), 'mtitem': ('item', 256, 256),
      'mtcard': ('card', 360, 504), 'mtevent': ('event', 360, 504), 'mtfx': ('fx', 384, 384)}
for g, (kind, w, h) in MT.items():
    for key, p in picks2.get(g, {}).items():
        im = fit(src(p), w, h)
        save(glow_alpha(im) if kind == 'fx' else im, f'{pub}/art/mien-tay/{kind}/{key}.webp', 45_000 if kind == 'fx' else 60_000)
        mt[kind][key] = f'/art/mien-tay/{kind}/{key}.webp'
if 'home' in picks2.get('mthome', {}):
    save(fit(src(picks2['mthome']['home']), 1600, 0), f'{pub}/art/mien-tay/home.webp')
    mt['home'] = '/art/mien-tay/home.webp'

mm = {'card': {}, 'ghost': {}, 'cat': {}, 'move': {}, 'fx': {}}  # Mèo Nổ
for kind in ('cat', 'move'):  # written by pack_mmcats.py
    for f in sorted(os.listdir(f'{pub}/art/meo-min/{kind}')) if os.path.isdir(f'{pub}/art/meo-min/{kind}') else []:
        mm[kind][f[:-5]] = f'/art/meo-min/{kind}/{f}'
for g, kind in (('mmcard', 'card'), ('mmghost', 'ghost')):
    for key, p in picks2.get(g, {}).items():
        save(under_label(src(p), 360, 504), f'{pub}/art/meo-min/{kind}/{key}.webp', 45_000)
        mm[kind][key] = f'/art/meo-min/{kind}/{key}.webp'
for key, p in picks2.get('mmone', {}).items():  # back, home
    save(fit(src(p), *((360, 504) if key == 'back' else (832, 0))), f'{pub}/art/meo-min/{key}.webp', 110_000)
    mm[key] = f'/art/meo-min/{key}.webp'

for a, r in ALIASES.items():
    if r in roles and a not in roles:
        roles[a] = roles[r]
HEAD = '// Generated by the art pipeline (tools/art/pack.py, ComfyUI). Do not edit by hand.\n'
js = (HEAD + '// Maps role ids, scene names and card emblems to images in public/img. art.js falls back to its SVG\n'
      '// drawings for anything missing here. SCENE_IMG keys become html.art-<key> and --art-<key> (see art.js).\n'
      f'export const ROLE_IMG = {json.dumps(roles, indent=2)};\n'
      f'export const SCENE_IMG = {json.dumps(scenes, indent=2)};\n'
      f'export const CARD_IMG = {json.dumps(cards, indent=2)};\n')
open(f'{pub}/img/manifest.js', 'w', encoding='utf-8', newline='\n').write(js)
js = ('// AI-drawn images for the Ma Sói effects (public/fx-werewolf.js), written by tools/art/pack.py.\n'
      '// Every entry is optional: an id missing here keeps the built-in SVG drawing. Files: public/img/fx/<id>.webp.\n'
      '// Backdrops are opaque and cover the screen; sprites are drawn on pure black, which the page masks out by\n'
      '// brightness. Ids and specs: see the comment at the top of public/fx-werewolf.js.\n'
      f'export const FX_IMG = {json.dumps(fx_img, indent=2)};\n')
open(f'{pub}/img/fx/manifest.js', 'w', encoding='utf-8', newline='\n').write(js)
if any(mt[k] for k in mt):
    js = (HEAD + '// Bụi Đỏ (mien-tay) art: MT_IMG[kind][key] -> path. Kinds: char, role, card, event, item, fx; plus home.\n'
          f'export const MT_IMG = {json.dumps(mt, indent=2, ensure_ascii=False)};\n')
    os.makedirs(f'{pub}/art/mien-tay', exist_ok=True)
    open(f'{pub}/art/mien-tay/manifest.js', 'w', encoding='utf-8', newline='\n').write(js)
if mm['card']:
    js = (HEAD + '// Painted pictures for Mèo Nổ: MM_IMG[kind][key] -> path. Kinds: card, ghost, cat, move, fx; plus back and home.\n'
          '// Anything missing here is drawn as SVG by meo-min-art.js.\n'
          f'export const MM_IMG = {json.dumps(mm, indent=2, ensure_ascii=False)};\n')
    os.makedirs(f'{pub}/art/meo-min', exist_ok=True)
    open(f'{pub}/art/meo-min/manifest.js', 'w', encoding='utf-8', newline='\n').write(js)
print('manifest:', len(roles), 'roles (with aliases),', len(scenes), 'scenes,', len(cards), 'cards,',
      sum(len(v) for v in mt.values() if isinstance(v, dict)), 'mien-tay,',
      len(mm['card']) + len(mm['ghost']), 'meo-min cards')
