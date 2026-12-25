"""Bé Mây and the rabbit that carries her (figures/toys.mjs), packed into public/art/nhan-vat/ban.
Usage: python pack_toys.py <rawdir> <public dir>, after: node figures/toys.mjs <rawdir> 400 be-may tho-bay tho-len tho-xuong tho-do be-may-luon bong-bay be-may-oe may-bay ca-rot tho-to tho-dam mu
Standing she is one picture like everybody else. What moves is a sheet: its moments side by side, the same piece of the scene in each, so
that nothing jumps while public/hop.js shows one after the other."""
import sys
from PIL import Image
from pack2 import onto, save, trim

raw, out = sys.argv[1], sys.argv[2] + '/art/nhan-vat/ban/nv-be-may'
get = lambda n: Image.open(f'{raw}/ve-{n}.png').convert('RGBA')


def sheet(name, many, size, seen, wide, high, limit, to):
    """many moments of one scene; seen: how many lengths high the camera sees, of which wide by high are kept, from the lower edge up."""
    s = Image.new('RGBA', (size[0] * many, size[1]))
    for k in range(many):
        im = get(f'{name}-{k}')
        W, H = im.size
        w, h = wide * H / seen, high * H / seen
        box = im.getbbox()
        assert w <= W and box[0] >= (W - w) / 2 and box[2] <= min(W - 1, (W + w) / 2) and box[1] >= H - h and box[3] < H, (name, k, box)
        s.paste(im.crop((round((W - w) / 2), round(H - h), round((W + w) / 2), H)).resize(size, Image.LANCZOS), (k * size[0], 0))
    save(s, f'{out}-{to}.webp', limit)


save(onto(trim(get('be-may'), 0.004), 260, 285, foot=True), f'{out}.webp', 22_000)
for way in ('bay', 'len', 'xuong'):
    sheet(f'tho-{way}', 5, (255, 320), 3, 2.32, 2.91, 75_000, way)
sheet('tho-do', 3, (255, 320), 3, 2.32, 2.91, 45_000, 'do')  # the rabbit alone, waiting to catch her
# The rest is cut as narrow as its moments allow, the same on both sides of the middle, for it is mirrored. big: how much of her width on the
# board one length is; what is printed goes into table3d.css.
def snug(name, many, size, seen, eye, big, limit, to):
    ims = [get(f'{name}-{k}') for k in range(many)]
    W, H = ims[0].size
    px = H / seen
    b = [im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox() for im in ims]
    half = max(max(W / 2 - x[0], x[2] - W / 2) for x in b) + 3
    top, low = min(x[1] for x in b) - 3, max(x[3] for x in b) + 3
    assert half <= W / 2 and top >= 0 and low <= H, (name, b)
    w, h = 2 * half, low - top
    size = (size, round(size * h / w))
    s = Image.new('RGBA', (size[0] * many, size[1]))
    for k, im in enumerate(ims):
        s.paste(im.crop((round(W / 2 - half), top, round(W / 2 + half), low)).resize(size, Image.LANCZOS), (k * size[0], 0))
    save(s, f'{out}-{to}.webp', limit)
    ground = H - (seen / 2 - eye) * px  # the row of the ground
    print(f'  .fg-{to}: width:{w / px * big * 100:.1f}%;left:{50 - w / px * big * 50:.1f}%;bottom:{-(low - ground) / px * big / 1.096 * 100:.1f}%;aspect-ratio:{size[0]}/{size[1]}')


sheet('be-may-luon', 4, (344, 330), 2.66, 2.4, 2.3, 75_000, 'luon')  # she alone, in the air: laughing and winking, each with her wings up and down
snug('bong-bay', 1, 260, 3.7, 1.66, 0.5, 30_000, 'bong')
snug('be-may-oe', 2, 250, 2.66, 1.18, 0.543, 36_000, 'oe')
snug('may-bay', 1, 340, 3.2, 1.02, 0.6, 32_000, 'may')
snug('ca-rot', 1, 340, 3.1, 1.16, 0.66, 32_000, 'rot')
snug('tho-to', 5, 300, 3.3, 1.24, 0.66, 90_000, 'cuoi')
snug('tho-dam', 2, 260, 3, 1.29, 0.66, 30_000, 'dam')
snug('mu', 1, 280, 2.5, 0.72, 0.62, 22_000, 'mu')
save(trim(get('be-may-to'), 0.004), f'{out}-to.webp', 60_000)
save(get('be-may-gan'), f'{out}-gan.webp', 60_000)
save(trim(get('tho-bay-to'), 0.004), f'{out}-nhay.webp', 60_000)
