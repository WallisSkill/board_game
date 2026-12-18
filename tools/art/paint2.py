"""Pictures for a game from one list, through a ComfyUI server on 127.0.0.1:8188 (SDXL base), one at a time.

  python paint2.py <list.py> <rawdir> <seeds> [key ...]     paints; what is there already is kept
  python paint2.py <list.py> <rawdir> sheet <out.jpg> [key ...]     a contact sheet of every seed

list.py defines PICTURES = { key: { 'pos', 'neg', 'w', 'h', and optionally 'src' (a sketch in <rawdir>/in/<src>.png that is
painted over) with 'den' (how freely, 0 to 1) } }. FRONT=1 puts them before whatever is waiting. Pictures go to <rawdir>/<key>_<seed>.png. Run it with ComfyUI's own Python."""
import importlib.util, json, os, sys, time, urllib.parse, urllib.request, uuid

HOST = 'http://127.0.0.1:8188'
spec = importlib.util.spec_from_file_location('pictures', sys.argv[1])
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
P, raw, what = mod.PICTURES, sys.argv[2], sys.argv[3]
call = lambda path, data=None, head={}: urllib.request.urlopen(urllib.request.Request(HOST + path, data, head))


def upload(png, w, h):
    from PIL import Image
    im = Image.open(png).convert('RGB')
    im.crop((0, 0, w, h)).save(png)  # sketch.mjs leaves the foot of the browser's window on it
    b = uuid.uuid4().hex
    body = (f'--{b}\r\nContent-Disposition: form-data; name="image"; filename="p2_{b[:8]}.png"\r\nContent-Type: image/png\r\n\r\n').encode() + open(png, 'rb').read() + f'\r\n--{b}--\r\n'.encode()
    return json.load(call('/upload/image', body, {'Content-Type': f'multipart/form-data; boundary={b}'}))['name']


def graph(x, seed, base):
    w = {'1': {'class_type': 'CheckpointLoaderSimple', 'inputs': {'ckpt_name': 'sd_xl_base_1.0.safetensors'}},
         '2': {'class_type': 'CLIPTextEncode', 'inputs': {'text': x['pos'], 'clip': ['1', 1]}},
         '3': {'class_type': 'CLIPTextEncode', 'inputs': {'text': x['neg'], 'clip': ['1', 1]}},
         '4': {'class_type': 'EmptyLatentImage', 'inputs': {'width': x['w'], 'height': x['h'], 'batch_size': 1}},
         '6': {'class_type': 'VAEDecode', 'inputs': {'samples': ['5', 0], 'vae': ['1', 2]}},
         '7': {'class_type': 'SaveImage', 'inputs': {'images': ['6', 0], 'filename_prefix': 'bg_p2'}}}
    if base:
        w['8'] = {'class_type': 'LoadImage', 'inputs': {'image': base}}
        w['4'] = {'class_type': 'VAEEncode', 'inputs': {'pixels': ['8', 0], 'vae': ['1', 2]}}
    w['5'] = {'class_type': 'KSampler', 'inputs': {'model': ['1', 0], 'positive': ['2', 0], 'negative': ['3', 0], 'latent_image': ['4', 0], 'seed': seed, 'steps': 30,
              'cfg': x.get('cfg', 6.5), 'sampler_name': 'dpmpp_2m', 'scheduler': 'karras', 'denoise': x.get('den', 1.0) if base else 1.0}}
    return w


if what == 'sheet':
    from PIL import Image, ImageDraw
    keys = sys.argv[5:] or list(P)
    files = [(k, f) for k in keys for f in sorted(os.listdir(raw)) if f.rsplit('_', 1)[0] == k and f.endswith('.png')]
    cols, t = 8, 220
    im = Image.new('RGB', (cols * t, (len(files) + cols - 1) // cols * (t + 18)), '#222')
    d = ImageDraw.Draw(im)
    for n, (k, f) in enumerate(files):
        a = Image.open(f'{raw}/{f}').convert('RGB')
        a.thumbnail((t - 4, t - 4))
        x, y = n % cols * t, n // cols * (t + 18)
        im.paste(a, (x + 2, y + 2))
        d.text((x + 4, y + t), f[:-4], fill='white')
    im.save(sys.argv[4], quality=88)
    sys.exit(print(len(files), 'pictures'))

os.makedirs(raw, exist_ok=True)
todo, t0, sent = [(k, int(s)) for s in what.split(',') for k in (sys.argv[4:] or P)], time.time(), {}
todo = [(k, s) for k, s in todo if not os.path.exists(f'{raw}/{k}_{s}.png')]
up = {}
for k, s in todo:
    x = P[k]
    if x.get('src') and x['src'] not in up:
        up[x['src']] = upload(f'{raw}/in/{x["src"]}.png', x['w'], x['h'])
    sent[json.load(call('/prompt', json.dumps({'prompt': graph(x, s, up.get(x.get('src'))), 'front': bool(os.environ.get('FRONT'))}).encode(), {'Content-Type': 'application/json'}))['prompt_id']] = (k, s)
n = len(sent)
while sent:
    for pid in list(sent):
        h = json.load(call(f'/history/{pid}'))
        if pid not in h:
            break
        k, s = sent.pop(pid)
        out = h[pid].get('outputs', {}).get('7')
        if not out:
            print('FAILED', k, s)
            continue
        q = urllib.parse.urlencode({a: out['images'][0][a] for a in ('filename', 'subfolder', 'type')})
        open(f'{raw}/{k}_{s}.png', 'wb').write(call('/view?' + q).read())
    time.sleep(1)
print(f'{n} pictures in {time.time() - t0:.0f} s')
