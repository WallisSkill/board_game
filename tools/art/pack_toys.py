"""Bé Mây and the rabbit that carries her (figures/toys.mjs), packed into public/art/nhan-vat/ban.
Usage: python pack_toys.py <rawdir> <public dir>, after: node figures/toys.mjs <rawdir> 400 be-may tho-bay tho-len tho-xuong tho-do be-may-luon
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
sheet('be-may-luon', 4, (344, 330), 2.66, 2.4, 2.3, 75_000, 'luon')  # she alone, in the air: laughing and winking, each with her wings up and down
save(trim(get('be-may-to'), 0.004), f'{out}-to.webp', 60_000)
save(get('be-may-gan'), f'{out}-gan.webp', 60_000)
save(trim(get('tho-bay-to'), 0.004), f'{out}-nhay.webp', 60_000)
